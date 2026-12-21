"""Interview Hub CRM: managerlar uchun akkauntlar, umumiy nomzodlar bazasi (aiohttp).

Alohida sayt, botga bog'liq emas. Ishga tushirish: server.py.

Bitrix24 kabi ishlaydi:
  1. Kompaniya egasi saytni ochadi va SETUP_CODE (Railway o'zgaruvchisi) bilan o'zini
     administrator sifatida ro'yxatdan o'tkazadi. Bu faqat bir marta, baza bo'sh bo'lganda.
  2. Administrator "Xodimlar" bo'limida taklif havolasi yaratadi va managerga yuboradi.
  3. Manager havolani ochib ismi, logini va parolini kiritadi, keyin o'z akkaunti bilan kiradi.

Huquqlar: administrator hamma nomzodni ko'radi, mas'ulni almashtiradi, o'chiradi, xodimlarni boshqaradi.
Manager faqat o'ziga biriktirilgan nomzodlar bilan ishlaydi.

  GET  /             sahifa (index.html)
  *    /api/...      JSON API. POST so'rovlarda "X-CRM: 1" sarlavhasi shart (CSRF himoyasi).
  GET  /health       Railway tekshiruvi uchun.
"""
import asyncio
import hashlib
import hmac
import json
import logging
import os
import secrets
import sqlite3
import time
from contextlib import closing
from datetime import datetime, timezone

from aiohttp import web

log = logging.getLogger("interviewhub.crm")

HERE = os.path.dirname(os.path.abspath(__file__))
PAGE = os.path.join(HERE, "index.html")
COOKIE = "ih_crm"
SESSION_TTL = 30 * 86400
INVITE_TTL = 7 * 86400
PBKDF2_ITER = 240_000

FLOW = ["new", "contacted", "screening", "payment", "study", "interview", "hired"]
STAGES = FLOW + ["lost"]
STAGE_NAME = {"new": "Yangi lid", "contacted": "Bog'lanildi", "screening": "Skrining", "payment": "To'lov kutilmoqda",
              "study": "O'qishda", "interview": "Intervyu", "hired": "Ishga joylashdi", "lost": "Rad etildi"}
PAID_FROM = FLOW.index("study")  # shu bosqichdan boshlab to'langan hisoblanadi
EVENT_KINDS = {"note", "call", "msg"}
LEAD_TEXT = {"name": 120, "phone": 40, "tg": 60, "source": 60, "english": 10, "comment": 2000}


def now_iso():
    return datetime.now(timezone.utc).isoformat(timespec="seconds")


def money(n):
    return f"{int(n or 0):,}".replace(",", " ") + " so'm"


# ---------------------------------------------------------------- baza
def init_tables(db):
    with closing(db()) as con:
        con.executescript(
            """
            CREATE TABLE IF NOT EXISTS crm_users (
                id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, login TEXT UNIQUE NOT NULL,
                pass_hash TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'manager', active INTEGER DEFAULT 1,
                created_at TEXT, last_login TEXT);
            CREATE TABLE IF NOT EXISTS crm_sessions (
                token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, expires REAL NOT NULL, created_at TEXT);
            CREATE TABLE IF NOT EXISTS crm_invites (
                token_hash TEXT PRIMARY KEY, role TEXT, user_id INTEGER, created_by INTEGER,
                created_at TEXT, expires REAL, used_at TEXT);
            CREATE TABLE IF NOT EXISTS crm_leads (
                id INTEGER PRIMARY KEY AUTOINCREMENT, owner_id INTEGER, created_by INTEGER,
                name TEXT NOT NULL, phone TEXT DEFAULT '', tg TEXT DEFAULT '', source TEXT DEFAULT '',
                english TEXT DEFAULT '', positions TEXT DEFAULT '[]', amount INTEGER DEFAULT 0,
                amount_manual INTEGER DEFAULT 0, comment TEXT DEFAULT '',
                stage TEXT DEFAULT 'new', max_stage INTEGER DEFAULT 0, lost_reason TEXT DEFAULT '',
                paid_at TEXT, stage_at TEXT, created_at TEXT, updated_at TEXT);
            CREATE INDEX IF NOT EXISTS ix_crm_leads_owner ON crm_leads (owner_id);
            CREATE TABLE IF NOT EXISTS crm_events (
                id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, user_id INTEGER,
                kind TEXT, text TEXT, at TEXT);
            CREATE INDEX IF NOT EXISTS ix_crm_events_lead ON crm_events (lead_id);
            CREATE TABLE IF NOT EXISTS crm_tasks (
                id INTEGER PRIMARY KEY AUTOINCREMENT, lead_id INTEGER NOT NULL, created_by INTEGER,
                title TEXT, due TEXT, done INTEGER DEFAULT 0, done_at TEXT, created_at TEXT);
            CREATE INDEX IF NOT EXISTS ix_crm_tasks_lead ON crm_tasks (lead_id);
            """
        )
        con.execute("DELETE FROM crm_sessions WHERE expires < ?", (time.time(),))
        con.commit()


def hash_pw(pw):
    salt = secrets.token_bytes(16)
    dk = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt, PBKDF2_ITER)
    return f"pbkdf2${PBKDF2_ITER}${salt.hex()}${dk.hex()}"


def check_pw(pw, stored):
    try:
        _, it, salt, dk = stored.split("$")
        got = hashlib.pbkdf2_hmac("sha256", pw.encode(), bytes.fromhex(salt), int(it))
        return hmac.compare_digest(got.hex(), dk)
    except (ValueError, AttributeError):
        return False


def sha(s):
    return hashlib.sha256(s.encode()).hexdigest()


def public_user(r, full=False):
    u = {"id": r["id"], "name": r["name"], "role": r["role"], "active": bool(r["active"])}
    if full:
        u.update(login=r["login"], created_at=r["created_at"], last_login=r["last_login"])
    return u


# ---------------------------------------------------------------- yordamchilar
class Bad(Exception):
    pass


def jerr(msg, status=400):
    return web.json_response({"error": msg}, status=status)


async def body(request):
    try:
        data = await request.json()
    except (json.JSONDecodeError, UnicodeDecodeError):
        raise Bad("JSON noto'g'ri")
    if not isinstance(data, dict):
        raise Bad("JSON noto'g'ri")
    return data


def text(v, limit, field="maydon"):
    s = ("" if v is None else str(v)).strip()
    if len(s) > limit:
        raise Bad(f"{field} juda uzun")
    return s


def clean_login(v):
    s = text(v, 80, "Login").lower()
    if len(s) < 3 or any(c.isspace() for c in s):
        raise Bad("Login kamida 3 belgi, bo'sh joysiz bo'lsin (email yoki telefon)")
    return s


def clean_pw(v):
    s = "" if v is None else str(v)
    if len(s) < 8:
        raise Bad("Parol kamida 8 belgidan iborat bo'lsin")
    if len(s) > 200:
        raise Bad("Parol juda uzun")
    return s


def client_ip(request):
    return request.headers.get("X-Forwarded-For", request.remote or "").split(",")[0].strip()


def is_https(request):
    return request.secure or request.headers.get("X-Forwarded-Proto") == "https"


def current_user(request):
    tok = request.cookies.get(COOKIE, "")
    if not tok:
        return None
    with closing(request.app["crm_db"]()) as con:
        r = con.execute(
            "SELECT u.* FROM crm_sessions s JOIN crm_users u ON u.id=s.user_id "
            "WHERE s.token_hash=? AND s.expires>? AND u.active=1", (sha(tok), time.time())).fetchone()
    return dict(r) if r else None


def start_session(request, resp, user_id):
    tok = secrets.token_urlsafe(32)
    with closing(request.app["crm_db"]()) as con:
        con.execute("INSERT INTO crm_sessions VALUES (?,?,?,?)", (sha(tok), user_id, time.time() + SESSION_TTL, now_iso()))
        con.execute("UPDATE crm_users SET last_login=? WHERE id=?", (now_iso(), user_id))
        con.commit()
    resp.set_cookie(COOKIE, tok, max_age=SESSION_TTL, httponly=True, secure=is_https(request), samesite="Lax", path="/")


@web.middleware
async def crm_guard(request, handler):
    """/api/* uchun: xatolarni JSON qiladi, POST'da CSRF sarlavhasini tekshiradi."""
    if not request.path.startswith("/api/"):
        return await handler(request)
    if request.method == "POST" and request.headers.get("X-CRM") != "1":
        return jerr("csrf", 403)
    try:
        resp = await handler(request)
    except Bad as e:
        return jerr(str(e))
    except web.HTTPException as e:
        if e.status < 400:
            raise
        return jerr("Topilmadi" if e.status == 404 else (e.text or e.reason), e.status)
    resp.headers["Cache-Control"] = "no-store"
    return resp


def need(role=None):
    def deco(fn):
        async def wrapped(request):
            u = current_user(request)
            if not u:
                return jerr("Kirish kerak", 401)
            if role and u["role"] != role:
                return jerr("Bu amal faqat administrator uchun", 403)
            request["user"] = u
            return await fn(request)
        return wrapped
    return deco


def can_see(u, lead):
    return u["role"] == "admin" or lead["owner_id"] == u["id"]


def get_lead(con, u, lead_id):
    r = con.execute("SELECT * FROM crm_leads WHERE id=?", (lead_id,)).fetchone()
    if not r or not can_see(u, r):
        raise web.HTTPNotFound(text="topilmadi")
    return dict(r)


def add_event(con, lead_id, user_id, kind, txt):
    con.execute("INSERT INTO crm_events (lead_id,user_id,kind,text,at) VALUES (?,?,?,?,?)",
                (lead_id, user_id, kind, txt, now_iso()))


def lead_out(r):
    d = dict(r)
    d["positions"] = json.loads(d.get("positions") or "[]")
    d["amount_manual"] = bool(d.get("amount_manual"))
    return d


# ---------------------------------------------------------------- sahifa
async def crm_page(request):
    try:
        with open(PAGE, encoding="utf-8") as f:
            doc = f.read()
    except FileNotFoundError:
        return web.Response(text="index.html topilmadi", status=500)
    return web.Response(text=doc, content_type="text/html",
                        headers={"Cache-Control": "no-store", "X-Frame-Options": "DENY",
                                 "Referrer-Policy": "no-referrer", "X-Robots-Tag": "noindex"})


async def health(request):
    return web.Response(text="ok")


# ---------------------------------------------------------------- kirish, ro'yxatdan o'tish
_fails = {}
MAX_FAILS, LOCK_SEC = 10, 300


def throttle(request):
    ip, now = client_ip(request), time.time()
    fails = [t for t in _fails.get(ip, []) if now - t < LOCK_SEC]
    _fails[ip] = fails
    if len(fails) >= MAX_FAILS:
        raise Bad("Ko'p noto'g'ri urinish. 5 daqiqadan keyin qayta urinib ko'ring.")
    return ip


async def failed(ip):
    _fails.setdefault(ip, []).append(time.time())
    await asyncio.sleep(1)


async def api_me(request):
    with closing(request.app["crm_db"]()) as con:
        has_users = con.execute("SELECT 1 FROM crm_users LIMIT 1").fetchone() is not None
    u = current_user(request)
    return web.json_response({"user": public_user(u, full=True) if u else None, "setup_needed": not has_users})


async def api_setup(request):
    """Birinchi administrator (kompaniya egasi). Faqat baza bo'sh bo'lsa va SETUP_CODE to'g'ri bo'lsa."""
    ip = throttle(request)
    d = await body(request)
    code = request.app["setup_code"]
    if not code:
        raise Bad("Serverda SETUP_CODE o'zgaruvchisi o'rnatilmagan")
    if not hmac.compare_digest(str(d.get("code", "")).strip().encode(), code.encode()):
        await failed(ip)
        raise Bad("Maxfiy kod noto'g'ri (Railway'dagi SETUP_CODE)")
    name, login, pw = text(d.get("name"), 80, "Ism"), clean_login(d.get("login")), clean_pw(d.get("password"))
    if not name:
        raise Bad("Ismni kiriting")
    with closing(request.app["crm_db"]()) as con:
        if con.execute("SELECT 1 FROM crm_users LIMIT 1").fetchone():
            raise Bad("Administrator allaqachon ro'yxatdan o'tgan. Kirish sahifasidan foydalaning.")
        cur = con.execute("INSERT INTO crm_users (name,login,pass_hash,role,created_at) VALUES (?,?,?,'admin',?)",
                          (name, login, hash_pw(pw), now_iso()))
        con.commit()
        uid = cur.lastrowid
    log.info("crm: administrator ro'yxatdan o'tdi (id %s)", uid)
    resp = web.json_response({"ok": True})
    start_session(request, resp, uid)
    return resp


async def api_login(request):
    ip = throttle(request)
    d = await body(request)
    login = str(d.get("login", "")).strip().lower()
    with closing(request.app["crm_db"]()) as con:
        r = con.execute("SELECT * FROM crm_users WHERE login=?", (login,)).fetchone()
    if not r or not check_pw(str(d.get("password", "")), r["pass_hash"]):
        await failed(ip)
        raise Bad("Login yoki parol noto'g'ri")
    if not r["active"]:
        raise Bad("Akkauntingiz o'chirilgan. Administratorga murojaat qiling.")
    _fails.pop(ip, None)
    resp = web.json_response({"ok": True})
    start_session(request, resp, r["id"])
    return resp


async def api_logout(request):
    tok = request.cookies.get(COOKIE, "")
    if tok:
        with closing(request.app["crm_db"]()) as con:
            con.execute("DELETE FROM crm_sessions WHERE token_hash=?", (sha(tok),))
            con.commit()
    resp = web.json_response({"ok": True})
    resp.del_cookie(COOKIE, path="/")
    return resp


def find_invite(con, token):
    r = con.execute("SELECT * FROM crm_invites WHERE token_hash=?", (sha(token or ""),)).fetchone()
    if not r or r["used_at"] or r["expires"] < time.time():
        raise Bad("Havola eskirgan yoki allaqachon ishlatilgan. Administratordan yangisini so'rang.")
    return r


async def api_invite_info(request):
    with closing(request.app["crm_db"]()) as con:
        inv = find_invite(con, request.match_info["token"])
        u = con.execute("SELECT name, login FROM crm_users WHERE id=?", (inv["user_id"],)).fetchone() if inv["user_id"] else None
    return web.json_response({"role": inv["role"], "reset": bool(u), "name": u["name"] if u else "", "login": u["login"] if u else ""})


async def api_register(request):
    """Taklif havolasi orqali yangi xodim yoki parolni tiklash."""
    ip = throttle(request)
    d = await body(request)
    pw = clean_pw(d.get("password"))
    with closing(request.app["crm_db"]()) as con:
        try:
            inv = find_invite(con, d.get("token"))
        except Bad:
            await failed(ip)
            raise
        if inv["user_id"]:  # parolni tiklash
            uid = inv["user_id"]
            con.execute("UPDATE crm_users SET pass_hash=?, active=1 WHERE id=?", (hash_pw(pw), uid))
            con.execute("DELETE FROM crm_sessions WHERE user_id=?", (uid,))
        else:
            name, login = text(d.get("name"), 80, "Ism"), clean_login(d.get("login"))
            if not name:
                raise Bad("Ismni kiriting")
            if con.execute("SELECT 1 FROM crm_users WHERE login=?", (login,)).fetchone():
                raise Bad("Bu login band. Boshqasini tanlang.")
            role = inv["role"] if inv["role"] in ("admin", "manager") else "manager"
            uid = con.execute("INSERT INTO crm_users (name,login,pass_hash,role,created_at) VALUES (?,?,?,?,?)",
                              (name, login, hash_pw(pw), role, now_iso())).lastrowid
        con.execute("UPDATE crm_invites SET used_at=? WHERE token_hash=?", (now_iso(), inv["token_hash"]))
        con.commit()
    resp = web.json_response({"ok": True})
    start_session(request, resp, uid)
    return resp


# ---------------------------------------------------------------- ma'lumot
@need()
async def api_data(request):
    u = request["user"]
    with closing(request.app["crm_db"]()) as con:
        if u["role"] == "admin":
            leads = [lead_out(r) for r in con.execute("SELECT * FROM crm_leads ORDER BY id")]
            users = [public_user(r, full=True) for r in con.execute("SELECT * FROM crm_users ORDER BY id")]
        else:
            leads = [lead_out(r) for r in con.execute("SELECT * FROM crm_leads WHERE owner_id=? ORDER BY id", (u["id"],))]
            users = [public_user(r) for r in con.execute("SELECT * FROM crm_users ORDER BY id")]
        ids = [l["id"] for l in leads]
        events, tasks = {}, []
        if ids:
            ph = ",".join("?" * len(ids))
            for r in con.execute(f"SELECT * FROM crm_events WHERE lead_id IN ({ph}) ORDER BY id DESC", ids):
                events.setdefault(r["lead_id"], []).append(dict(r))
            tasks = [dict(r) | {"done": bool(r["done"])} for r in con.execute(f"SELECT * FROM crm_tasks WHERE lead_id IN ({ph})", ids)]
    for l in leads:
        l["timeline"] = events.get(l["id"], [])
    return web.json_response({"me": public_user(u, full=True), "users": users, "leads": leads, "tasks": tasks})


def apply_fields(con, u, lead, d):
    """Nomzod maydonlarini yangilaydi. lead=None bo'lsa yangi yaratiladi."""
    vals = {}
    for k, lim in LEAD_TEXT.items():
        if k in d:
            vals[k] = text(d[k], lim, k)
    if "positions" in d:
        p = d["positions"]
        if not isinstance(p, list) or len(p) > 3 or not all(isinstance(x, str) and len(x) < 30 for x in p):
            raise Bad("Lavozimlar noto'g'ri")
        vals["positions"] = json.dumps(p)
    if "amount" in d:
        try:
            vals["amount"] = max(0, min(int(d["amount"] or 0), 10**10))
        except (TypeError, ValueError):
            raise Bad("Summa noto'g'ri")
    if "amount_manual" in d:
        vals["amount_manual"] = 1 if d["amount_manual"] else 0
    if "owner_id" in d and u["role"] == "admin":
        oid = d["owner_id"]
        r = con.execute("SELECT name FROM crm_users WHERE id=?", (oid,)).fetchone() if oid else None
        if not r:
            raise Bad("Mas'ul xodim topilmadi")
        if lead and lead["owner_id"] != oid:
            add_event(con, lead["id"], u["id"], "stage", f"Mas'ul: {r['name']}")
        vals["owner_id"] = oid
    if lead is not None and "name" in vals and not vals["name"]:
        raise Bad("Ism bo'sh bo'lmasin")
    vals["updated_at"] = now_iso()
    if lead is None:
        if not vals.get("name"):
            raise Bad("Ismni kiriting")
        vals.setdefault("owner_id", u["id"])
        vals.update(created_by=u["id"], created_at=now_iso(), stage_at=now_iso(), stage="new", max_stage=0)
        cols = ",".join(vals)
        lid = con.execute(f"INSERT INTO crm_leads ({cols}) VALUES ({','.join('?' * len(vals))})", list(vals.values())).lastrowid
        add_event(con, lid, u["id"], "created", "Nomzod qo'shildi")
        return lid
    con.execute(f"UPDATE crm_leads SET {','.join(k + '=?' for k in vals)} WHERE id=?", [*vals.values(), lead["id"]])
    return lead["id"]


@need()
async def api_lead_create(request):
    d = await body(request)
    with closing(request.app["crm_db"]()) as con:
        lid = apply_fields(con, request["user"], None, d)
        con.commit()
    return web.json_response({"ok": True, "id": lid})


@need()
async def api_lead_update(request):
    d = await body(request)
    u = request["user"]
    with closing(request.app["crm_db"]()) as con:
        lead = get_lead(con, u, int(request.match_info["id"]))
        apply_fields(con, u, lead, d)
        con.commit()
    return web.json_response({"ok": True})


def set_stage(con, u, lead, to, reason=""):
    if to not in STAGES:
        raise Bad("Bosqich noto'g'ri")
    if lead["stage"] == to:
        return
    ts = now_iso()
    upd = {"stage": to, "stage_at": ts, "updated_at": ts}
    if to == "lost":
        upd["lost_reason"] = text(reason, 200, "Sabab") or "Boshqa"
        add_event(con, lead["id"], u["id"], "stage", f"{STAGE_NAME[lead['stage']]} → Rad etildi ({upd['lost_reason']})")
    else:
        upd["lost_reason"] = ""
        upd["max_stage"] = max(lead["max_stage"] or 0, FLOW.index(to))
        add_event(con, lead["id"], u["id"], "stage", f"{STAGE_NAME[lead['stage']]} → {STAGE_NAME[to]}")
        if FLOW.index(to) >= PAID_FROM and not lead["paid_at"]:
            upd["paid_at"] = ts
            add_event(con, lead["id"], u["id"], "pay", f"To'lov qabul qilindi: {money(lead['amount'])}")
    con.execute(f"UPDATE crm_leads SET {','.join(k + '=?' for k in upd)} WHERE id=?", [*upd.values(), lead["id"]])


@need()
async def api_lead_stage(request):
    d = await body(request)
    u = request["user"]
    with closing(request.app["crm_db"]()) as con:
        lead = get_lead(con, u, int(request.match_info["id"]))
        set_stage(con, u, lead, d.get("stage"), d.get("reason", ""))
        con.commit()
    return web.json_response({"ok": True})


@need()
async def api_lead_pay(request):
    d = await body(request)
    u = request["user"]
    with closing(request.app["crm_db"]()) as con:
        lead = get_lead(con, u, int(request.match_info["id"]))
        if d.get("paid"):
            if not lead["amount"]:
                raise Bad("Avval summani kiriting")
            if not lead["paid_at"]:
                con.execute("UPDATE crm_leads SET paid_at=?, updated_at=? WHERE id=?", (now_iso(), now_iso(), lead["id"]))
                add_event(con, lead["id"], u["id"], "pay", f"To'lov qabul qilindi: {money(lead['amount'])}")
                lead["paid_at"] = now_iso()
            if lead["stage"] != "lost" and FLOW.index(lead["stage"]) < PAID_FROM:
                set_stage(con, u, lead, "study")
        elif lead["paid_at"]:
            con.execute("UPDATE crm_leads SET paid_at=NULL, updated_at=? WHERE id=?", (now_iso(), lead["id"]))
            add_event(con, lead["id"], u["id"], "pay", "To'lov bekor qilindi")
        con.commit()
    return web.json_response({"ok": True})


@need()
async def api_lead_event(request):
    d = await body(request)
    u = request["user"]
    kind = d.get("kind") if d.get("kind") in EVENT_KINDS else "note"
    txt = text(d.get("text"), 4000, "Matn")
    if not txt:
        raise Bad("Matn bo'sh")
    with closing(request.app["crm_db"]()) as con:
        lead = get_lead(con, u, int(request.match_info["id"]))
        add_event(con, lead["id"], u["id"], kind, txt)
        con.execute("UPDATE crm_leads SET updated_at=? WHERE id=?", (now_iso(), lead["id"]))
        con.commit()
    return web.json_response({"ok": True})


@need("admin")
async def api_lead_delete(request):
    lid = int(request.match_info["id"])
    with closing(request.app["crm_db"]()) as con:
        get_lead(con, request["user"], lid)
        for t in ("crm_events", "crm_tasks"):
            con.execute(f"DELETE FROM {t} WHERE lead_id=?", (lid,))
        con.execute("DELETE FROM crm_leads WHERE id=?", (lid,))
        con.commit()
    return web.json_response({"ok": True})


def parse_due(v):
    try:
        dt = datetime.fromisoformat(str(v).replace("Z", "+00:00"))
    except ValueError:
        raise Bad("Sana noto'g'ri")
    if dt.tzinfo is None:
        dt = dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc).isoformat(timespec="seconds")


@need()
async def api_task_create(request):
    d = await body(request)
    u = request["user"]
    title = text(d.get("title"), 200, "Vazifa") or "Qayta bog'lanish"
    due = parse_due(d.get("due"))
    with closing(request.app["crm_db"]()) as con:
        lead = get_lead(con, u, int(d.get("lead_id") or 0))
        con.execute("INSERT INTO crm_tasks (lead_id,created_by,title,due,created_at) VALUES (?,?,?,?,?)",
                    (lead["id"], u["id"], title, due, now_iso()))
        add_event(con, lead["id"], u["id"], "task", f"Vazifa: {title}")
        con.commit()
    return web.json_response({"ok": True})


def get_task(con, u, tid):
    t = con.execute("SELECT * FROM crm_tasks WHERE id=?", (tid,)).fetchone()
    if not t:
        raise web.HTTPNotFound(text="topilmadi")
    get_lead(con, u, t["lead_id"])
    return t


@need()
async def api_task_update(request):
    d = await body(request)
    u = request["user"]
    with closing(request.app["crm_db"]()) as con:
        t = get_task(con, u, int(request.match_info["id"]))
        done = bool(d.get("done"))
        con.execute("UPDATE crm_tasks SET done=?, done_at=? WHERE id=?", (int(done), now_iso() if done else None, t["id"]))
        if done and not t["done"]:
            add_event(con, t["lead_id"], u["id"], "task", f"Bajarildi: {t['title']}")
        con.commit()
    return web.json_response({"ok": True})


@need()
async def api_task_delete(request):
    u = request["user"]
    with closing(request.app["crm_db"]()) as con:
        t = get_task(con, u, int(request.match_info["id"]))
        con.execute("DELETE FROM crm_tasks WHERE id=?", (t["id"],))
        con.commit()
    return web.json_response({"ok": True})


# ---------------------------------------------------------------- xodimlar (admin)
def make_invite(con, admin_id, role="manager", user_id=None):
    tok = secrets.token_urlsafe(24)
    con.execute("INSERT INTO crm_invites (token_hash,role,user_id,created_by,created_at,expires) VALUES (?,?,?,?,?,?)",
                (sha(tok), role, user_id, admin_id, now_iso(), time.time() + INVITE_TTL))
    return tok


@need("admin")
async def api_invite_create(request):
    d = await body(request)
    role = "admin" if d.get("role") == "admin" else "manager"
    with closing(request.app["crm_db"]()) as con:
        tok = make_invite(con, request["user"]["id"], role)
        con.commit()
    return web.json_response({"ok": True, "token": tok, "days": INVITE_TTL // 86400})


@need("admin")
async def api_user_update(request):
    d = await body(request)
    me = request["user"]
    uid = int(request.match_info["id"])
    with closing(request.app["crm_db"]()) as con:
        r = con.execute("SELECT * FROM crm_users WHERE id=?", (uid,)).fetchone()
        if not r:
            raise web.HTTPNotFound(text="topilmadi")
        if uid == me["id"] and ("active" in d or "role" in d):
            raise Bad("O'zingizning rolingiz yoki holatingizni o'zgartira olmaysiz")
        if "name" in d:
            name = text(d["name"], 80, "Ism")
            if name:
                con.execute("UPDATE crm_users SET name=? WHERE id=?", (name, uid))
        if "role" in d:
            con.execute("UPDATE crm_users SET role=? WHERE id=?", ("admin" if d["role"] == "admin" else "manager", uid))
        if "active" in d:
            con.execute("UPDATE crm_users SET active=? WHERE id=?", (1 if d["active"] else 0, uid))
            if not d["active"]:
                con.execute("DELETE FROM crm_sessions WHERE user_id=?", (uid,))
        con.commit()
    return web.json_response({"ok": True})


@need("admin")
async def api_user_reset(request):
    uid = int(request.match_info["id"])
    with closing(request.app["crm_db"]()) as con:
        if not con.execute("SELECT 1 FROM crm_users WHERE id=?", (uid,)).fetchone():
            raise web.HTTPNotFound(text="topilmadi")
        tok = make_invite(con, request["user"]["id"], None, uid)
        con.commit()
    return web.json_response({"ok": True, "token": tok, "days": INVITE_TTL // 86400})


@need("admin")
async def api_import(request):
    """Eski brauzer versiyasidagi (localStorage) JSON zaxirani bazaga ko'chirish."""
    d = await body(request)
    u = request["user"]
    leads, tasks = d.get("leads"), d.get("tasks") or []
    if not isinstance(leads, list) or not isinstance(tasks, list):
        raise Bad("Fayl formati noto'g'ri")
    ren = {"updater": "update", "dispatch_bt": "dispatch"}
    idmap, n = {}, 0
    with closing(request.app["crm_db"]()) as con:
        for l in leads:
            if not isinstance(l, dict) or not str(l.get("name", "")).strip():
                continue
            stage = l.get("stage") if l.get("stage") in STAGES else "new"
            vals = dict(
                owner_id=u["id"], created_by=u["id"], name=text(l.get("name"), 120), phone=text(l.get("phone"), 40),
                tg=text(l.get("tg"), 60), source=text(l.get("source"), 60), english=text(l.get("english"), 10),
                positions=json.dumps([ren.get(p, p) for p in (l.get("positions") or [])][:3]),
                amount=int(l.get("amount") or 0), amount_manual=1 if l.get("amountManual") else 0,
                comment=text(l.get("comment"), 2000), stage=stage, max_stage=int(l.get("maxStage") or 0),
                lost_reason=text(l.get("lostReason"), 200), paid_at=l.get("paidAt"),
                stage_at=l.get("stageAt") or now_iso(), created_at=l.get("createdAt") or now_iso(), updated_at=now_iso())
            lid = con.execute(f"INSERT INTO crm_leads ({','.join(vals)}) VALUES ({','.join('?' * len(vals))})",
                              list(vals.values())).lastrowid
            idmap[l.get("id")] = lid
            for e in reversed(l.get("timeline") or []):
                if isinstance(e, dict):
                    con.execute("INSERT INTO crm_events (lead_id,user_id,kind,text,at) VALUES (?,?,?,?,?)",
                                (lid, u["id"], text(e.get("kind"), 20), text(e.get("text"), 4000), e.get("at") or now_iso()))
            n += 1
        for t in tasks:
            if isinstance(t, dict) and t.get("leadId") in idmap:
                con.execute("INSERT INTO crm_tasks (lead_id,created_by,title,due,done,done_at,created_at) VALUES (?,?,?,?,?,?,?)",
                            (idmap[t["leadId"]], u["id"], text(t.get("title"), 200), parse_due(t.get("due")),
                             int(bool(t.get("done"))), t.get("doneAt"), t.get("createdAt") or now_iso()))
        con.commit()
    return web.json_response({"ok": True, "imported": n})


# ---------------------------------------------------------------- ulash
def setup_crm(app, db, setup_code):
    """Marshrutlarni ulaydi. setup_code: birinchi administrator ro'yxatdan o'tishi uchun maxfiy kod."""
    app["setup_code"] = setup_code
    init_tables(db)
    app["crm_db"] = db
    app.middlewares.append(crm_guard)
    r = app.router
    r.add_get("/", crm_page)
    r.add_get("/health", health)
    r.add_get("/api/me", api_me)
    r.add_post("/api/setup", api_setup)
    r.add_post("/api/login", api_login)
    r.add_post("/api/logout", api_logout)
    r.add_get("/api/invite/{token}", api_invite_info)
    r.add_post("/api/register", api_register)
    r.add_get("/api/data", api_data)
    r.add_post("/api/leads", api_lead_create)
    r.add_post(r"/api/leads/{id:\d+}", api_lead_update)
    r.add_post(r"/api/leads/{id:\d+}/stage", api_lead_stage)
    r.add_post(r"/api/leads/{id:\d+}/pay", api_lead_pay)
    r.add_post(r"/api/leads/{id:\d+}/event", api_lead_event)
    r.add_post(r"/api/leads/{id:\d+}/delete", api_lead_delete)
    r.add_post("/api/tasks", api_task_create)
    r.add_post(r"/api/tasks/{id:\d+}", api_task_update)
    r.add_post(r"/api/tasks/{id:\d+}/delete", api_task_delete)
    r.add_post("/api/invites", api_invite_create)
    r.add_post(r"/api/users/{id:\d+}", api_user_update)
    r.add_post(r"/api/users/{id:\d+}/reset", api_user_reset)
    r.add_post("/api/import", api_import)

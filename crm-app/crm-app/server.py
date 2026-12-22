"""Interview Hub CRM: alohida veb-sayt. Botga bog'liq emas.

Muhit o'zgaruvchilari (Railway → Variables):
  SETUP_CODE  birinchi administrator ro'yxatdan o'tishi uchun maxfiy kod (majburiy)
  DB_PATH     baza fayli, masalan /data/crm.db (volume ichida, aks holda deploy'da o'chib ketadi)
  PORT        Railway o'zi beradi
"""
import logging
import os
import sqlite3

from aiohttp import web

import crm

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("interviewhub.crm")

DB_PATH = os.getenv("DB_PATH", os.path.join(os.path.dirname(os.path.abspath(__file__)), "crm.db"))
SETUP_CODE = os.getenv("SETUP_CODE", "").strip().strip('"').strip("'").strip()


def db():
    con = sqlite3.connect(DB_PATH, timeout=10)
    con.row_factory = sqlite3.Row
    return con


def main():
    if os.path.dirname(DB_PATH):
        os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with db() as con:
        con.execute("PRAGMA journal_mode=WAL")
    if not SETUP_CODE:
        log.warning("SETUP_CODE o'rnatilmagan: birinchi administrator ro'yxatdan o'ta olmaydi")
    app = web.Application(client_max_size=4 * 1024 * 1024)
    crm.setup_crm(app, db, SETUP_CODE)
    port = int(os.getenv("PORT", "8080"))
    log.info("CRM ishga tushdi: port %s, baza %s", port, DB_PATH)
    web.run_app(app, host="0.0.0.0", port=port, access_log=None, print=None)


if __name__ == "__main__":
    main()

# Interview Hub

Telegram bot + Mini App: nomzodlarni ro'yxatdan o'tkazish, screening (o'tdi / o'tmadi) va logistika kompaniyalariga intervyu tayyorlash.

## Tuzilma

| Fayl / papka | Nima |
|---|---|
| `index.html`, `pricing.js`, `materials/` | Telegram Mini App. GitHub Pages orqali ishlaydi: https://sammakh.github.io/interviewhub-app/ |
| `sayt/` | Qiziqtiruvchi ommaviy sayt (narx va ofertasiz): https://sammakh.github.io/interviewhub-app/sayt/. 3D hikoya: `sahna.js` (sahnalar), `three.js` (three 0.188.0 yig'masi, qo'lda tahrirlanmaydi), `shahar.js` (interaktiv shahar, rasmlari `shahar/` da), `ovoz.js` (barcha ovoz effektlari, audio faylsiz). `xarita.html` — vakansiyalar xaritasi; undagi e'lonlar yangilansa, `index.html` dagi sonlar (375, 5, 370, `LAV`) va `sahna.js` dagi `BELGI` foizlari ham yangilanadi. "Bugungi vakansiyalar" shu fayldagi bugungi sanali e'lonlardan o'zi yig'iladi; bugungisi bo'lmasa, "Eng yangi" deb oxirgi 10 tasi chiqadi |
| `interviewhub-bot/bot.py` | Telegram bot (aiogram 3): `/start` ro'yxatdan o'tish, `/status`, admin uchun `/pending`, `/export` va qaror tugmalari |
| `interviewhub-bot/banner.png`, `avatar.png` | Bot banneri (/start) va avatar |
| `interviewhub-bot/config.env.example` | Sozlamalar namunasi |
| `crm-app/` | CRM sayti (botga bog'liq emas): voronka, vazifalar, statistika, har bir xodimga login-parol |

## Admin dashboard

https://interviewhub-bot-production.up.railway.app/admin — parol Railway'dagi `ADMIN_PASSWORD` o'zgaruvchisida.

Ko'rinadi: anketa va video, skrining qarori, tanlangan pozitsiyalar va summa, to'lov holati (tasdiqlash tugmasi),
ilovada o'tkazilgan vaqt, darslar progressi (%), test urinishlari, CSV eksport.
Ilova ma'lumotlarni `interviewhub-bot/web.py` dagi `/api/*` ga yuboradi (Telegram initData imzosi bilan tekshiriladi).
Narxlar `index.html` (`PRICES`) va `web.py` (`PRICES`) da bir xil bo'lishi kerak.

## CRM sayti (`crm-app/`)

Alohida veb-sayt: o'z serveri va bazasi bor, bot va Telegram kerak emas.

**Railway'da ishga tushirish (bir marta):**
1. Loyiha ichida **New → GitHub Repo** → `sammakh/interviewhub-app` (yangi servis).
2. Servis → **Settings → Root Directory**: `/crm-app`. **Config-as-code → Railway Config File**: `/crm-app/railway.json`.
3. Servis → o'ng tugma → **Attach Volume**, mount path: `/data`.
4. **Variables**: `SETUP_CODE` = o'zingiz o'ylab topgan maxfiy kod; `DB_PATH` = `/data/crm.db`.
5. **Settings → Networking → Generate Domain**. Shu manzil CRM sayti bo'ladi.

**Foydalanish:**
1. Saytni birinchi ochganda "Kompaniyani ro'yxatdan o'tkazish" chiqadi: `SETUP_CODE`, ismingiz, login va parol. Siz administrator bo'lasiz.
2. **Xodimlar → "+ Manager taklif qilish"** → havolani managerga yuboring. U ismi, logini, parolini kiritadi (havola 7 kun, bir marta).
3. Keyin hamma saytga o'z login-paroli bilan kiradi.
4. Parolni unutsa: Xodimlar → "Parolni tiklash". Ishdan ketsa: "O'chirish" (nomzodlari saqlanadi).

Manager faqat o'ziga biriktirilgan nomzodlarni ko'radi; administrator hammasini ko'radi.

**Google Sheets jadvalidan import:** jadvalda Fayl → Yuklab olish → CSV ("Lidlar" varag'i), keyin CRM → ⋯ → "Google Sheets jadvalidan import".
Telefon bo'yicha takrorlar qo'shilmaydi, shuning uchun yangi lidlar uchun qayta-qayta import qilish mumkin.
Lid jadvaldagi "Menejer" ustunidagi xodimga tushadi; u hali CRMda bo'lmasa, lid vaqtincha administratorda turadi
va xodim ro'yxatdan o'tishi bilan avtomatik unga o'tadi ("Basito" = Abdulbosit). Ism mos kelmasa: Xodimlar → "Biriktirish".

## Botni ishga tushirish

```bash
cd interviewhub-bot
cp config.env.example config.env   # BOT_TOKEN va ADMIN_IDS ni yozing
pip install -r requirements.txt
python3 bot.py
```

## Railway'da ishga tushirish

1. railway.com → **New Project → Deploy from GitHub repo** → `sammakh/interviewhub-app`.
2. Servis → **Settings**:
   - **Root Directory**: `/interviewhub-bot`
   - **Config-as-code → Railway Config File**: `/interviewhub-bot/railway.json` (yoki **Custom Start Command**: `python bot.py`)
3. Servis → o'ng tugma → **Attach Volume**, mount path: `/data` (nomzodlar bazasi saqlanib qolishi uchun).
4. **Variables**:
   - `BOT_TOKEN` — @BotFather bergan token
   - `ADMIN_IDS` — admin Telegram ID lari, vergul bilan
   - `DB_PATH` = `/data/data.db`
5. Deploy. Logda `Bot ishga tushdi` chiqsa — tayyor. GitHub'ga har push qilinganda Railway o'zi qayta deploy qiladi.

Faqat **1 ta** nusxa ishlashi kerak: bot boshqa joyda (masalan, Mac'da) ham ishlab tursa, Telegram `Conflict` xatosini beradi.

`config.env` GitHub'ga yuklanmaydi (`.gitignore`da). Bu repo ochiq (public) — tokenni hech qachon repoga qo'shmang.

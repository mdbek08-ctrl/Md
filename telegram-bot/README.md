# Telegram bot (Mini App)

/start bosilganda bot salomlashadi va "Ochish" tugmasini chiqaradi. Tugma va chap pastdagi Menu tugmasi saytni (WEBAPP_URL) Telegram ichida Mini App qilib ochadi.

## Ishga tushirish

1. **Python o'rnating** (3.9 yoki yangi): https://www.python.org/downloads/ — Windows'da o'rnatishda **"Add Python to PATH"** belgisini qo'ying.
2. **Bot token oling**: Telegram'da @BotFather ga `/newbot` yozing, nom bering, u bergan tokenni nusxalang.
3. **Terminalni shu papkada oching** (`telegram-bot`).
4. **Virtual muhit yarating va yoqing**:
   - Windows: `python -m venv venv` keyin `venv\Scripts\activate`
   - Mac/Linux: `python3 -m venv venv` keyin `source venv/bin/activate`
5. **Kutubxonalarni o'rnating**: `pip install -r requirements.txt`
6. **.env fayl yarating**: `.env.example` ni nusxalab nomini `.env` qiling, ichiga tokeningizni yozing.
7. **Botni ishga tushiring**: `python bot.py` — keyin Telegram'da botingizga `/start` yozing.

To'xtatish: terminalda `Ctrl+C`.

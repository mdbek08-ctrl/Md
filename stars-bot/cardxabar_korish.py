"""@CardXabarBot'ning oxirgi 20 ta xabarini YASHIRIN ko'rinishda chiqaradi.

Nima uchun: parserni haqiqiy xabar formatiga moslash uchun.
- Hamma raqamlar X bilan almashtiriladi (summa, balans, karta).
- Katta harfli so'zlar (ism-familiya bo'lishi mumkin) yashiriladi.
- Hech kimga hech narsa yozilmaydi, faqat o'qiladi.

Birinchi marta ishga tushganda Telegram telefon raqamingiz va kodni so'raydi.
Ularni FAQAT shu qora oynaga o'zingiz yozasiz, chatga yozmang.
"""
import asyncio
import re

from telethon import TelegramClient

from config import load_config

CURRENCIES = {"UZS", "USD", "RUB", "EUR", "KZT"}


def mask(text: str) -> str:
    def hide_caps(m):
        word = m.group(0)
        return word if word in CURRENCIES else "▒" * len(word)
    # katta harfli so'zlar (lotin va kirill) - ism bo'lishi mumkin
    text = re.sub(r"\b[A-ZА-ЯЁЎҚҒҲ]{2,}\b", hide_caps, text)
    return re.sub(r"\d", "X", text)


async def main():
    cfg = load_config()
    if not cfg.tg_api_id or not cfg.tg_api_hash:
        print("Avval .env fayliga TG_API_ID va TG_API_HASH ni yozing (README.txt ga qarang).")
        return
    client = TelegramClient(cfg.tg_session, cfg.tg_api_id, cfg.tg_api_hash, receive_updates=False)
    await client.start()  # birinchi marta telefon va kod so'raydi
    try:
        entity = await client.get_entity("CardXabarBot")
        print("=" * 60)
        print(f"@CardXabarBot raqamli ID: {entity.id}   (bot: {getattr(entity, 'bot', False)})")
        print(f"Shu raqamni .env fayliga yozing:  CARDXABAR_BOT_ID={entity.id}")
        print("=" * 60)
        async for msg in client.iter_messages(entity, limit=20):
            flags = []
            if msg.out:
                flags.append("O'ZIM YOZGAN")
            if msg.fwd_from:
                flags.append("FORWARD")
            if msg.edit_date:
                flags.append("TAHRIRLANGAN")
            if msg.sender_id != entity.id:
                flags.append("BOSHQA JO'NATUVCHI")
            print(f"\n--- xabar #{msg.id}  {msg.date:%Y-%m-%d %H:%M} UTC  {' '.join(flags)}")
            print(mask(msg.message or "(matnsiz xabar)"))
        print("\nTayyor. Yuborishdan oldin o'qib chiqing: ism yoki boshqa shaxsiy narsa qolgan "
              "bo'lsa, o'chirib tashlang.")
    finally:
        await client.disconnect()


if __name__ == "__main__":
    asyncio.run(main())

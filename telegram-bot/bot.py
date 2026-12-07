import asyncio
import logging
import os

from aiogram import Bot, Dispatcher
from aiogram.filters import CommandStart
from aiogram.types import (
    InlineKeyboardButton,
    InlineKeyboardMarkup,
    MenuButtonWebApp,
    Message,
    WebAppInfo,
)
from dotenv import load_dotenv

# .env fayldan sozlamalarni o'qiymiz
load_dotenv()
BOT_TOKEN = os.getenv("BOT_TOKEN")
WEBAPP_URL = os.getenv("WEBAPP_URL")

if not BOT_TOKEN or not WEBAPP_URL:
    raise SystemExit("Xatolik: .env faylida BOT_TOKEN va WEBAPP_URL ni yozing!")

dp = Dispatcher()


@dp.message(CommandStart())
async def start(message: Message):
    # "Ochish" tugmasi - bosilganda sayt Mini App bo'lib ochiladi
    keyboard = InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(text="Ochish", web_app=WebAppInfo(url=WEBAPP_URL))]
        ]
    )
    await message.answer(
        f"Assalomu alaykum, {message.from_user.first_name}! 👋\n\n"
        "Botimizga xush kelibsiz. Saytni ochish uchun pastdagi "
        "\"Ochish\" tugmasini bosing.",
        reply_markup=keyboard,
    )


async def main():
    logging.basicConfig(level=logging.INFO)
    bot = Bot(token=BOT_TOKEN)

    # Chatning pastki chap burchagidagi Menu tugmasini ham saytga ulaymiz
    await bot.set_chat_menu_button(
        menu_button=MenuButtonWebApp(text="Ochish", web_app=WebAppInfo(url=WEBAPP_URL))
    )

    print("Bot ishga tushdi! To'xtatish uchun Ctrl+C bosing.")
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())

"""Telegram bot: telefondan noutbukni boshqarish.

Ishga tushirish:  python bot.py   (yoki ishga_tushirish.bat)
"""
from __future__ import annotations

import asyncio
import io
import logging
import tempfile
import threading
import time
import uuid
from logging.handlers import RotatingFileHandler
from pathlib import Path

from telegram import InlineKeyboardButton, InlineKeyboardMarkup, Update
from telegram.constants import ChatAction
from telegram.ext import (
    Application,
    CallbackQueryHandler,
    CommandHandler,
    ContextTypes,
    MessageHandler,
    filters,
)

from agent import config, tools, voice
from agent.brain import UI, Agent

# ------------------------------------------------------------------ jurnal
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    handlers=[
        logging.StreamHandler(),
        RotatingFileHandler(config.LOG_DIR / "agent.log", maxBytes=5_000_000, backupCount=3, encoding="utf-8"),
    ],
)
logging.getLogger("httpx").setLevel(logging.WARNING)
log = logging.getLogger("bot")

HELP = """\
Salom! Men noutbukingizni boshqaruvchi agentman 🤖

Menga oddiy so'z bilan yozing yoki ovozli xabar yuboring. Masalan:
• Ish stolida qanday fayllar bor?
• Yuklanmalardagi eng oxirgi PDF faylni menga yubor
• Chrome'ni ochib, YouTube'da o'zbek musiqasini qo'y
• Ovozni pasaytir
• Batareya necha foiz?
• 30 daqiqadan keyin kompyuterni o'chir
• Ekranda nima ochiq turibdi?
• Ertaga Toshkentda ob-havo qanday?

Buyruqlar:
/ekran — ekran rasmini yuborish
/holat — batareya, xotira, disk
/ovoz — javoblarni ovozli qilish (yoq/o'chir)
/stop — bajarilayotgan ishni to'xtatish
/yangi — suhbatni yangidan boshlash
/qulf — kompyuterni darhol qulflash

Xavfli amallardan oldin (o'chirish, fayl yozish, buyruqlar) sizdan "Ha/Yo'q" so'rayman.
Favqulodda holat: sichqonchani ekranning chap yuqori burchagiga olib boring — agent to'xtaydi."""

agent = Agent()
state = {
    "busy": False,
    "stop": False,
    "voice_replies": False,
}
pending: dict[str, dict] = {}  # tasdiq kutayotgan savollar
only_owner = filters.User(user_id=list(config.ALLOWED_USER_IDS))


def _chunks(text: str, size: int = 4000):
    while text:
        yield text[:size]
        text = text[size:]


# ------------------------------------------------------------------ buyruqlar
async def cmd_start(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text(HELP)


async def cmd_new(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    if state["busy"]:
        await update.message.reply_text("Hozir ish bajarilyapti. Avval /stop bosing.")
        return
    agent.reset()
    await update.message.reply_text("🆕 Suhbat yangidan boshlandi.")


async def cmd_stop(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    if state["busy"]:
        state["stop"] = True
        for item in pending.values():
            item["answer"] = False
            item["event"].set()
        await update.message.reply_text("⏹ To'xtatilmoqda...")
    else:
        await update.message.reply_text("Hozir hech qanday ish bajarilmayapti.")


async def cmd_screen(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    from agent import computer

    png = await asyncio.to_thread(computer.screenshot_png_bytes)
    await update.message.reply_document(document=io.BytesIO(png), filename="ekran.png", caption="🖥 Hozirgi ekran")


async def cmd_status(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text(await asyncio.to_thread(tools.system_info))


async def cmd_lock(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    await update.message.reply_text(tools.power("lock"))


async def cmd_voice(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    state["voice_replies"] = not state["voice_replies"]
    await update.message.reply_text(
        "🔊 Endi javoblarni ovozli ham yuboraman." if state["voice_replies"]
        else "🔇 Ovozli javoblar o'chirildi (ovozli xabarga baribir ovoz bilan javob beraman)."
    )


# ------------------------------------------------------------------ tasdiq tugmalari
async def on_button(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    q = update.callback_query
    if q.from_user.id not in config.ALLOWED_USER_IDS:
        await q.answer("Ruxsat yo'q", show_alert=True)
        return
    try:
        key, answer = q.data.split(":", 1)
    except ValueError:
        await q.answer()
        return
    item = pending.get(key)
    if not item:
        await q.answer("Bu savol eskirgan.")
        await q.edit_message_reply_markup(None)
        return
    item["answer"] = answer == "yes"
    item["event"].set()
    await q.answer("Qabul qilindi")
    mark = "✅ Ruxsat berildi" if item["answer"] else "❌ Rad etildi"
    await q.edit_message_text(f"{q.message.text}\n\n{mark}")


# ------------------------------------------------------------------ asosiy ish
async def handle_task(update: Update, ctx: ContextTypes.DEFAULT_TYPE, text: str, reply_voice: bool) -> None:
    chat_id = update.effective_chat.id
    bot = ctx.bot
    loop = asyncio.get_running_loop()

    if state["busy"]:
        await update.message.reply_text("⏳ Oldingi ish hali tugamadi. Kuting yoki /stop bosing.")
        return
    state["busy"] = True
    state["stop"] = False

    status_msg = await update.message.reply_text("🤔 O'ylayapman...")
    last_status = {"text": "", "at": 0.0}

    def run(coro):
        return asyncio.run_coroutine_threadsafe(coro, loop).result(timeout=60)

    def notify(msg: str) -> None:
        for part in _chunks(msg):
            run(bot.send_message(chat_id, part))

    def set_status(s: str) -> None:
        now = time.time()
        if s == last_status["text"] or now - last_status["at"] < 1.5:
            return
        last_status.update(text=s, at=now)
        try:
            run(status_msg.edit_text(s))
        except Exception:  # noqa: BLE001
            pass

    def confirm(question: str) -> bool:
        key = uuid.uuid4().hex[:10]
        item = {"event": threading.Event(), "answer": False}
        pending[key] = item
        kb = InlineKeyboardMarkup([[
            InlineKeyboardButton("✅ Ha", callback_data=f"{key}:yes"),
            InlineKeyboardButton("❌ Yo'q", callback_data=f"{key}:no"),
        ]])
        run(bot.send_message(chat_id, question, reply_markup=kb))
        ok = item["event"].wait(config.APPROVAL_TIMEOUT)
        pending.pop(key, None)
        if not ok:
            run(bot.send_message(chat_id, "⌛ Javob bo'lmadi — amal bekor qilindi."))
            return False
        return item["answer"]

    ui = UI(notify=notify, confirm=confirm, should_stop=lambda: state["stop"], status=set_status)

    try:
        await bot.send_chat_action(chat_id, ChatAction.TYPING)
        answer = await asyncio.to_thread(agent.ask, text, ui)
    except Exception as e:  # noqa: BLE001
        log.exception("Agent xatosi")
        answer = f"❌ Kutilmagan xato: {e}"
    finally:
        state["busy"] = False
        try:
            await status_msg.delete()
        except Exception:  # noqa: BLE001
            pass

    for part in _chunks(answer):
        await update.message.reply_text(part)

    # Agent yuborishni so'ragan fayllar
    while tools.outbox:
        path = tools.outbox.pop(0)
        try:
            with open(path, "rb") as f:
                await bot.send_document(chat_id, document=f, filename=path.name)
        except Exception as e:  # noqa: BLE001
            await update.message.reply_text(f"Faylni yuborib bo'lmadi ({path.name}): {e}")

    if reply_voice or state["voice_replies"]:
        audio = await voice.synthesize(answer)
        if audio:
            with open(audio, "rb") as f:
                await bot.send_voice(chat_id, voice=f)


async def on_text(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    await handle_task(update, ctx, update.message.text, reply_voice=False)


async def on_voice(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    media = update.message.voice or update.message.audio
    tmp = Path(tempfile.gettempdir()) / f"tg_voice_{media.file_unique_id}.ogg"
    file = await media.get_file()
    await file.download_to_drive(tmp)
    note = await update.message.reply_text("🎙 Ovozni tinglayapman...")
    try:
        text = await voice.transcribe_async(tmp)
    except Exception as e:  # noqa: BLE001
        log.exception("Transkripsiya xatosi")
        await note.edit_text(f"Ovozni tushunib bo'lmadi: {e}")
        return
    finally:
        tmp.unlink(missing_ok=True)
    if not text:
        await note.edit_text("Ovozli xabarda gap eshitilmadi. Qaytadan yuboring.")
        return
    await note.edit_text(f"🎙 Siz: {text}")
    await handle_task(update, ctx, text, reply_voice=True)


async def on_file(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    """Telefondan yuborilgan fayl/rasm noutbukdagi Downloads\\Telegram papkasiga saqlanadi."""
    msg = update.message
    folder = Path.home() / "Downloads" / "Telegram"
    folder.mkdir(parents=True, exist_ok=True)
    if msg.document:
        tg_file = await msg.document.get_file()
        name = msg.document.file_name or f"fayl_{msg.document.file_unique_id}"
    else:
        photo = msg.photo[-1]
        tg_file = await photo.get_file()
        name = f"rasm_{time.strftime('%Y%m%d_%H%M%S')}.jpg"
    dest = folder / name
    await tg_file.download_to_drive(dest)
    caption = (msg.caption or "").strip()
    if caption:
        await handle_task(update, ctx, f"Men senga fayl yubordim, u shu yerga saqlandi: {dest}\n\n{caption}", False)
    else:
        await msg.reply_text(f"📥 Saqlandi: {dest}")


async def on_stranger(update: Update, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    user = update.effective_user
    log.warning("Begona foydalanuvchi: id=%s username=%s", user.id if user else None, user.username if user else None)
    if update.message:
        await update.message.reply_text("Bu shaxsiy bot. Sizda ruxsat yo'q.")


async def on_error(update: object, ctx: ContextTypes.DEFAULT_TYPE) -> None:
    log.error("Telegram xatosi: %s", ctx.error)


def main() -> None:
    app = (
        Application.builder()
        .token(config.TELEGRAM_BOT_TOKEN)
        .concurrent_updates(True)  # /stop va tasdiq tugmalari ish paytida ham ishlashi uchun
        .build()
    )
    app.add_handler(CommandHandler(["start", "yordam", "help"], cmd_start, filters=only_owner))
    app.add_handler(CommandHandler(["yangi", "new"], cmd_new, filters=only_owner))
    app.add_handler(CommandHandler("stop", cmd_stop, filters=only_owner))
    app.add_handler(CommandHandler(["ekran", "screen"], cmd_screen, filters=only_owner))
    app.add_handler(CommandHandler(["holat", "status"], cmd_status, filters=only_owner))
    app.add_handler(CommandHandler(["ovoz", "voice"], cmd_voice, filters=only_owner))
    app.add_handler(CommandHandler(["qulf", "lock"], cmd_lock, filters=only_owner))
    app.add_handler(CallbackQueryHandler(on_button))
    app.add_handler(MessageHandler(only_owner & (filters.VOICE | filters.AUDIO), on_voice))
    app.add_handler(MessageHandler(only_owner & (filters.Document.ALL | filters.PHOTO), on_file))
    app.add_handler(MessageHandler(only_owner & filters.TEXT & ~filters.COMMAND, on_text))
    app.add_handler(MessageHandler(~only_owner, on_stranger))
    app.add_error_handler(on_error)

    log.info("Agent ishga tushdi. Model: %s. Telegram'da botga yozing.", config.MODEL)
    app.run_polling(allowed_updates=Update.ALL_TYPES, drop_pending_updates=True)


if __name__ == "__main__":
    main()

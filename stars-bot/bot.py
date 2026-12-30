"""@md_stars_bot - Telegram Stars sotadigan bot.

2-bosqich: to'lov CardXabar xabari orqali AVTOMATIK tasdiqlanadi,
Stars'ni hozircha admin qo'lda yuboradi va «Stars yuborildi» tugmasini bosadi.
"""
import asyncio
import logging
import re

from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.fsm.context import FSMContext
from aiogram.fsm.state import State, StatesGroup
from aiogram.types import CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message

import db as dbm
from card_watcher import CardWatcher
from config import check_config, load_config
from payments import PaymentProcessor, money

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(name)s: %(message)s")
log = logging.getLogger("bot")

cfg = load_config()
db = dbm.DB(cfg.db_path)
dp = Dispatcher()
watcher: CardWatcher | None = None

PACKAGES = [50, 100, 250, 500, 1000]
USERNAME_RE = re.compile(r"^@?([A-Za-z][A-Za-z0-9_]{3,31})$")


class Buy(StatesGroup):
    custom_amount = State()
    recipient = State()


def kb(rows) -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(inline_keyboard=[
        [InlineKeyboardButton(text=t, callback_data=d) for t, d in row] for row in rows])


def is_admin(user_id: int) -> bool:
    return user_id == cfg.admin_id


async def price_per_star() -> int:
    return int(await db.get_setting("price_per_star", str(cfg.price_per_star)) or 0)


async def card_number() -> str:
    return await db.get_setting("card_number", cfg.card_number) or ""


async def orders_open() -> tuple[bool, str]:
    """Yangi buyurtma olish mumkinmi va mumkin bo'lmasa sababi."""
    if await db.get_setting("paused", "0") == "1":
        return False, "Hozir buyurtmalar vaqtincha qabul qilinmayapti."
    if watcher is None or not watcher.is_healthy():
        return False, "Hozir to'lovni tekshirish tizimi ishlamayapti."
    if await price_per_star() <= 0 or not await card_number():
        return False, "Narx yoki karta hali sozlanmagan."
    return True, ""


# ===================== MIJOZ =====================

@dp.message(CommandStart())
async def start(message: Message, state: FSMContext):
    await state.clear()
    await db.save_user(message.from_user.id, message.from_user.username, message.from_user.first_name)
    price = await price_per_star()
    rows = [[(f"⭐ {n}", f"pkg:{n}") for n in PACKAGES[:3]],
            [(f"⭐ {n}", f"pkg:{n}") for n in PACKAGES[3:]],
            [("✏️ Boshqa miqdor", "pkg:custom")]]
    price_line = f"1 Stars narxi: {money(price)} so'm\n\n" if price else ""
    await message.answer(
        f"Assalomu alaykum, {message.from_user.first_name}! 👋\n"
        "Bu yerda Telegram Stars sotib olishingiz mumkin.\n\n"
        f"{price_line}Nechta Stars kerak?\n\nYordam: {cfg.support}",
        reply_markup=kb(rows))


@dp.callback_query(F.data.startswith("pkg:"))
async def choose_package(call: CallbackQuery, state: FSMContext):
    await call.answer()
    choice = call.data.split(":", 1)[1]
    if choice == "custom":
        await state.set_state(Buy.custom_amount)
        await call.message.answer(f"Nechta Stars kerak? Raqam bilan yozing (kamida {cfg.min_stars}).")
        return
    await ask_recipient(call.message, state, int(choice), call.from_user.username)


@dp.message(Buy.custom_amount)
async def custom_amount(message: Message, state: FSMContext):
    text = (message.text or "").strip()
    if not text.isdigit() or int(text) < cfg.min_stars or int(text) > 100000:
        await message.answer(f"Iltimos, {cfg.min_stars} dan 100 000 gacha raqam yozing.")
        return
    await ask_recipient(message, state, int(text), message.from_user.username)


async def ask_recipient(message: Message, state: FSMContext, stars: int, own_username: str | None):
    await state.update_data(stars=stars)
    await state.set_state(Buy.recipient)
    rows = [[(f"🙋 O'zimga (@{own_username})", "rcp:self")]] if own_username else []
    await message.answer(
        f"⭐ {stars} Stars.\n\nStars qaysi Telegram username'ga yuborilsin?\n"
        "Masalan: @username", reply_markup=kb(rows) if rows else None)


@dp.callback_query(Buy.recipient, F.data == "rcp:self")
async def recipient_self(call: CallbackQuery, state: FSMContext):
    await call.answer()
    if not call.from_user.username:
        await call.message.answer("Sizda username yo'q. Username'ni yozib yuboring.")
        return
    await make_order(call.message, state, call.from_user.id, call.from_user.username)


@dp.message(Buy.recipient)
async def recipient_text(message: Message, state: FSMContext):
    match = USERNAME_RE.match((message.text or "").strip())
    if not match:
        await message.answer("Username noto'g'ri. Masalan: @username (5-32 belgi, lotin harflari).")
        return
    await make_order(message, state, message.from_user.id, match.group(1))


async def make_order(message: Message, state: FSMContext, user_id: int, recipient: str):
    data = await state.get_data()
    await state.clear()
    ok, reason = await orders_open()
    if not ok:
        await message.answer(f"😔 {reason}\nKeyinroq urinib ko'ring yoki {cfg.support} ga yozing.")
        return
    old = await db.active_order_of(user_id)
    if old:
        await message.answer("Sizda to'lanmagan buyurtma bor. Avval uni to'lang yoki bekor qiling.")
        await send_order_card(message, old)
        return
    order = await db.create_order(user_id, recipient, data["stars"], await price_per_star(),
                                  ttl_seconds=cfg.order_ttl_min * 60)
    if order is None:
        await message.answer(f"Hozir buyurtma ochib bo'lmadi. {cfg.support} ga yozing.")
        await notify_admin("⚠️ Bu narxda bo'sh summa qolmadi (24 soatda 999 ta buyurtma).")
        return
    await send_order_card(message, order)


async def send_order_card(message: Message, order):
    card = await card_number()
    await message.answer(
        f"🧾 Buyurtma #{order['id']}\n"
        f"⭐ {order['stars']} Stars → @{order['recipient']}\n\n"
        f"💳 Karta (Uzcard): <code>{card}</code>\n"
        f"💰 Aynan shu summani o'tkazing: <b>{money(order['amount'])} so'm</b>\n\n"
        f"❗ Summa so'migacha aniq bo'lsin, aks holda to'lov avtomatik topilmaydi.\n"
        f"⏳ {cfg.order_ttl_min} daqiqa ichida o'tkazing.\n"
        "Chek yuborish shart emas: to'lov avtomatik tekshiriladi.",
        parse_mode="HTML",
        reply_markup=kb([[("❌ Bekor qilish", f"cancel:{order['id']}")]]))


@dp.callback_query(F.data.startswith("cancel:"))
async def cancel_order(call: CallbackQuery):
    order = await db.get_order(int(call.data.split(":")[1]))
    if not order or order["user_id"] != call.from_user.id:
        await call.answer()
        return
    if await db.set_status(order["id"], dbm.CANCELLED, only_from=(dbm.AWAITING,)):
        await call.answer("Bekor qilindi")
        await call.message.answer(
            f"❌ Buyurtma #{order['id']} bekor qilindi.\n"
            "Agar pul o'tkazgan bo'lsangiz, darhol " + cfg.support + " ga yozing.")
    else:
        await call.answer("Bu buyurtmani endi bekor qilib bo'lmaydi", show_alert=True)


# ===================== ADMIN =====================

@dp.message(Command("admin"))
async def admin_menu(message: Message):
    if not is_admin(message.from_user.id):
        return
    counts = await db.count_by_status()
    paused = await db.get_setting("paused", "0") == "1"
    healthy = watcher is not None and watcher.is_healthy()
    lines = [
        "🛠 Admin panel",
        f"Narx: {money(await price_per_star())} so'm / 1 Stars",
        f"Karta: {await card_number() or '—'}",
        f"Buyurtmalar: {'⏸ pauzada' if paused else '▶️ qabul qilinmoqda'}",
        f"CardXabar o'qish: {'✅ ishlayapti' if healthy else '🚨 ishlamayapti'}",
        "",
        f"To'lov kutilmoqda: {counts.get(dbm.AWAITING, 0)}",
        f"To'langan, Stars yuborilishi kerak: {counts.get(dbm.PAID, 0)}",
        f"Bajarilgan: {counts.get(dbm.DONE, 0)}",
        "",
        "Buyruqlar: /narx 210 · /karta 8600... · /pauza · /davom · /tolangan",
    ]
    await message.answer("\n".join(lines))


@dp.message(Command("narx"))
async def set_price(message: Message, command: CommandObject):
    if not is_admin(message.from_user.id):
        return
    arg = (command.args or "").replace(" ", "")
    if not arg.isdigit() or int(arg) <= 0:
        await message.answer(f"Hozirgi narx: {money(await price_per_star())} so'm.\n"
                             "O'zgartirish: /narx 210  (1 Stars narxi, so'mda)")
        return
    await db.set_setting("price_per_star", int(arg))
    await message.answer(f"✅ Yangi narx: {money(int(arg))} so'm / 1 Stars")


@dp.message(Command("karta"))
async def set_card(message: Message, command: CommandObject):
    if not is_admin(message.from_user.id):
        return
    digits = re.sub(r"\D", "", command.args or "")
    if len(digits) != 16:
        await message.answer(f"Hozirgi karta: {await card_number() or '—'}\n"
                             "O'zgartirish: /karta 8600 1234 5678 9012")
        return
    pretty = " ".join(digits[i:i + 4] for i in range(0, 16, 4))
    await db.set_setting("card_number", pretty)
    warn = ""
    if digits[-4:] != cfg.card_last4:
        warn = (f"\n\n⚠️ DIQQAT: .env dagi CARD_LAST4={cfg.card_last4}, bu karta esa "
                f"...{digits[-4:]}. To'lovlar topilmaydi! .env ni ham o'zgartiring va botni qayta ishga tushiring.")
    await message.answer(f"✅ Yangi karta: {pretty}{warn}")


@dp.message(Command("pauza"))
async def pause(message: Message):
    if is_admin(message.from_user.id):
        await db.set_setting("paused", "1")
        await message.answer("⏸ Yangi buyurtmalar to'xtatildi. Ochiq buyurtmalar ishlashda davom etadi.")


@dp.message(Command("davom"))
async def resume(message: Message):
    if is_admin(message.from_user.id):
        await db.set_setting("paused", "0")
        await message.answer("▶️ Yangi buyurtmalar yana qabul qilinadi.")


@dp.message(Command("tolangan"))
async def paid_list(message: Message):
    if not is_admin(message.from_user.id):
        return
    rows = await db.orders_by_status(dbm.PAID)
    if not rows:
        await message.answer("Stars kutayotgan to'langan buyurtma yo'q.")
    for order in rows:
        await send_paid_to_admin(order)


async def send_paid_to_admin(order):
    await bot.send_message(
        cfg.admin_id,
        f"💰 To'landi! Buyurtma #{order['id']}\n"
        f"⭐ {order['stars']} Stars → @{order['recipient']}\n"
        f"Summa: {money(order['amount'])} so'm\n\n"
        "Stars'ni yuboring va tugmani bosing:",
        reply_markup=kb([[("✅ Stars yuborildi", f"done:{order['id']}")],
                         [("↩️ Pulni qaytardim", f"refund:{order['id']}")]]))


@dp.callback_query(F.data.startswith("done:") | F.data.startswith("refund:"))
async def admin_finish(call: CallbackQuery):
    if not is_admin(call.from_user.id):
        await call.answer()
        return
    action, order_id = call.data.split(":")
    order = await db.get_order(int(order_id))
    new = dbm.DONE if action == "done" else dbm.REFUNDED
    if not order or not await db.set_status(order["id"], new, only_from=(dbm.PAID,)):
        await call.answer("Bu buyurtma allaqachon yopilgan", show_alert=True)
        return
    await call.answer("Saqlandi")
    await call.message.edit_reply_markup(reply_markup=None)
    if new == dbm.DONE:
        await call.message.answer(f"✅ #{order['id']} bajarildi.")
        text = (f"🎉 {order['stars']} Stars @{order['recipient']} ga yuborildi!\n"
                "Xaridingiz uchun rahmat.")
    else:
        await call.message.answer(f"↩️ #{order['id']} - pul qaytarildi deb belgilandi.")
        text = f"↩️ Buyurtma #{order['id']} bo'yicha pulingiz qaytarildi. Savol bo'lsa: {cfg.support}"
    await safe_send(order["user_id"], text)


# ===================== XABARLAR VA FON ISHLARI =====================

bot: Bot  # main() da yaratiladi


async def safe_send(chat_id: int, text: str):
    try:
        await bot.send_message(chat_id, text)
    except Exception as exc:
        log.warning("Xabar yuborilmadi (%s): %s", chat_id, exc)


async def notify_admin(text: str):
    await safe_send(cfg.admin_id, text)


async def on_paid(order):
    await safe_send(order["user_id"],
                    f"✅ To'lov qabul qilindi (buyurtma #{order['id']}).\n"
                    f"⭐ {order['stars']} Stars tez orada @{order['recipient']} ga yuboriladi.")
    await send_paid_to_admin(order)


async def expiry_loop():
    while True:
        for order in await db.expire_old():
            await safe_send(order["user_id"],
                            f"⌛ Buyurtma #{order['id']} {cfg.order_ttl_min} daqiqada to'lanmagani "
                            "uchun yopildi.\nAgar pul o'tkazgan bo'lsangiz, " + cfg.support + " ga yozing.")
        await asyncio.sleep(30)


async def start_watcher(processor: PaymentProcessor):
    """Telethon'ni ulaydi. Ulanmasa, bot ishlaydi, lekin yangi buyurtma olmaydi."""
    global watcher
    from telethon import TelegramClient
    client = TelegramClient(cfg.tg_session, cfg.tg_api_id, cfg.tg_api_hash, receive_updates=False)
    await client.connect()
    if not await client.is_user_authorized():
        await notify_admin("🚨 Telegram akkauntingizga kirilmagan. Avval cardxabar_korish.bat ni "
                           "ishga tushiring. Hozircha yangi buyurtmalar qabul qilinmaydi.")
        return
    watcher = CardWatcher(client, db, processor, cfg.cardxabar_bot_id, notify_admin,
                          poll_seconds=cfg.poll_seconds, alarm_seconds=cfg.watcher_alarm_seconds)
    # Avval o'tkazib yuborilgan xabarlar o'qiladi, keyin muddati o'tganlar yopiladi
    await watcher.tick()
    asyncio.create_task(watcher.run_forever())


async def main():
    global bot
    problems = check_config(cfg)
    if problems:
        print("Sozlamalarda xato:\n - " + "\n - ".join(problems))
        print("\n.env faylini to'ldiring (README.txt ga qarang).")
        return
    await db.open()
    bot = Bot(cfg.bot_token)
    processor = PaymentProcessor(db, cfg.card_last4, notify_admin, on_paid)
    try:
        await start_watcher(processor)
    except Exception as exc:
        log.exception("Telethon ulanmadi")
        await notify_admin(f"🚨 CardXabar o'qish ishga tushmadi: {exc}")
    asyncio.create_task(expiry_loop())
    await notify_admin("🤖 Bot ishga tushdi.")
    try:
        await dp.start_polling(bot)
    finally:
        await db.close()


if __name__ == "__main__":
    asyncio.run(main())

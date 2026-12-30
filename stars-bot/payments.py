"""To'lovni tasdiqlash: CardXabar xabarini buyurtmaga bog'lash.

Qoidalar:
- faqat ➕ kirim, UZS va CARD_LAST4 ga mos karta;
- summa so'migacha aniq teng;
- xabar buyurtma ochilganidan KEYIN kelgan bo'lsin;
- har bir xabar faqat bir marta ishlatiladi;
- yopilgan (bekor qilingan / muddati o'tgan) buyurtmaga kech tushgan pul avtomatik bajarilmaydi;
- mos buyurtma topilmasa yoki xabar tushunarsiz bo'lsa, admin'ga aytiladi.
"""
import asyncio
from dataclasses import dataclass
from decimal import Decimal

import card_parser
import db as dbm

# Natijalar (card_messages.outcome)
PAID = "paid"                 # buyurtma to'landi
IGNORED = "ignored"           # chiqim yoki boshqa karta/valyuta - to'lov emas
UNCLEAR = "unclear"           # tushunarsiz -> admin
NO_ORDER = "no_order"         # mos buyurtma yo'q -> admin
LATE = "late"                 # yopilgan buyurtmaga kech tushdi -> admin
DUPLICATE = "duplicate"       # buyurtma allaqachon to'langan -> admin


@dataclass
class Result:
    outcome: str
    order: object = None
    text_for_admin: str | None = None


class PaymentProcessor:
    def __init__(self, database: dbm.DB, card_last4: str, notify_admin, notify_paid):
        """notify_admin(text) va notify_paid(order) - async funksiyalar (bot xabar yuboradi)."""
        self.db = database
        self.card_last4 = card_last4
        self.notify_admin = notify_admin
        self.notify_paid = notify_paid
        self.lock = asyncio.Lock()  # bir vaqtda faqat bitta xabar ko'riladi

    async def handle(self, msg_id: int, msg_date: int, text: str | None) -> Result:
        async with self.lock:
            if await self.db.card_message_seen(msg_id):
                return Result(DUPLICATE)
            parsed = card_parser.parse(text)
            result = await self._decide(msg_id, msg_date, parsed)
            await self.db.save_card_message(
                msg_id, msg_date, parsed.kind, parsed.amount, parsed.card_last4,
                result.outcome, result.order["id"] if result.order else None)
        # Xabarlar lock'dan tashqarida yuboriladi
        if result.outcome == PAID:
            await self.notify_paid(result.order)
        if result.text_for_admin:
            await self.notify_admin(result.text_for_admin)
        return result

    async def _decide(self, msg_id: int, msg_date: int, p: card_parser.ParsedMessage) -> Result:
        if p.kind == card_parser.EXPENSE:
            return Result(IGNORED)
        if p.kind != card_parser.INCOME:
            return Result(UNCLEAR, text_for_admin=(
                f"⚠️ CardXabar xabarini tushunmadim (xabar #{msg_id}): {p.reason}.\n"
                "To'lov hisoblanmadi. Tekshirib ko'ring."))
        if p.currency != "UZS":
            return Result(IGNORED)
        if p.card_last4 != self.card_last4:
            return Result(IGNORED)
        if p.amount != p.amount.to_integral_value():
            return Result(NO_ORDER, text_for_admin=(
                f"⚠️ {p.amount} so'm tushdi (tiyini bor). Mos buyurtma yo'q, "
                "avtomatik bajarilmadi."))

        amount = int(p.amount)
        order = await self.db.find_order_by_amount(amount, before=msg_date)
        if order is None:
            return Result(NO_ORDER, text_for_admin=(
                f"⚠️ {money(amount)} so'm tushdi, lekin bu summada ochiq buyurtma topilmadi.\n"
                "Hech narsa yuborilmadi."))

        status = order["status"]
        on_time = msg_date <= order["expires_at"]
        if status in (dbm.AWAITING, dbm.EXPIRED) and on_time:
            # (EXPIRED + vaqtida = dastur o'chiq paytda, lekin vaqtida to'langan)
            if await self.db.mark_paid(order["id"], msg_id, msg_date):
                return Result(PAID, order=await self.db.get_order(order["id"]))
        if order["paid_msg_id"] == msg_id:  # avval belgilangan, xabar yozilmay qolgan
            return Result(PAID, order=order)
        if status in (dbm.AWAITING, dbm.EXPIRED, dbm.CANCELLED):
            if status == dbm.AWAITING:  # muddati o'tgan, lekin hali yopilmagan edi
                await self.db.set_status(order["id"], dbm.EXPIRED, only_from=(dbm.AWAITING,))
            return Result(LATE, order=order, text_for_admin=(
                f"⚠️ Yopilgan buyurtma #{order['id']} ({order['stars']} Stars, "
                f"@{order['recipient']}) uchun {money(amount)} so'm KECH tushdi.\n"
                "Avtomatik bajarilmadi. Mijoz bilan o'zingiz gaplashing."))
        return Result(DUPLICATE, order=order, text_for_admin=(
            f"⚠️ Buyurtma #{order['id']} allaqachon to'langan, lekin yana {money(amount)} so'm tushdi.\n"
            "Avtomatik hech narsa qilinmadi."))


def is_trusted(msg, cardxabar_bot_id: int) -> bool:
    """Faqat @CardXabarBot'ning o'zi yuborgan oddiy xabarlar.
    Forward qilingan, tahrirlangan, o'zim yozgan va boshqa bot orqali kelganlar - yo'q."""
    if getattr(msg, "out", False):
        return False
    if getattr(msg, "fwd_from", None) is not None:
        return False
    if getattr(msg, "edit_date", None) is not None:
        return False
    if getattr(msg, "via_bot_id", None) is not None:
        return False
    if getattr(msg, "sender_id", None) != cardxabar_bot_id:
        return False
    if getattr(msg, "chat_id", None) != cardxabar_bot_id:
        return False
    return True


def money(value: int | Decimal) -> str:
    return f"{int(value):,}".replace(",", " ")

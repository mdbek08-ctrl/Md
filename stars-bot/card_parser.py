"""CardXabar xabarini tushunish.

DIQQAT: bu format internetdagi namunaga qarab yozilgan:
    ➕ 381 216.00 UZS
    💳 ***4625
Haqiqiy xabarlarni `cardxabar_korish.py` bilan ko'rib, kerak bo'lsa shu faylni moslaymiz.
Shubhali har qanday holat UNKNOWN bo'ladi va to'lov hisoblanmaydi.
"""
import re
from dataclasses import dataclass
from decimal import Decimal, InvalidOperation

INCOME = "income"    # ➕ kirim
EXPENSE = "expense"  # ➖ chiqim
UNKNOWN = "unknown"  # tushunarsiz

PLUS_SIGNS = ("➕", "+")
MINUS_SIGNS = ("➖", "−", "-")

# "381 216.00 UZS", "381216 UZS", "381 216,00 UZS"
AMOUNT_RE = re.compile(r"(\d[\d\s\u00a0\u202f]*(?:[.,]\d[\d\s\u00a0\u202f]*)*)\s*([A-Z]{3})\b")
CARD_RE = re.compile(r"\*{2,}\s?(\d{4})\b")


@dataclass
class ParsedMessage:
    kind: str
    amount: Decimal | None = None
    currency: str | None = None
    card_last4: str | None = None
    reason: str = ""


def _to_decimal(raw: str) -> Decimal | None:
    s = re.sub(r"[\s\u00a0\u202f]", "", raw)
    if "," in s and "." in s:          # 381,216.00 -> vergul minglik ajratgich
        s = s.replace(",", "")
    elif "," in s:                     # 381216,00 -> vergul kasr belgisi
        head, _, tail = s.rpartition(",")
        if len(tail) != 2 or "," in head:
            return None
        s = f"{head}.{tail}"
    if s.count(".") > 1:
        return None
    try:
        return Decimal(s)
    except InvalidOperation:
        return None


def _sign_lines(lines: list[str], signs: tuple[str, ...]) -> list[str]:
    return [ln for ln in lines if ln.lstrip().startswith(signs)]


def parse(text: str | None) -> ParsedMessage:
    if not text or not text.strip():
        return ParsedMessage(UNKNOWN, reason="bo'sh xabar")
    lines = [ln.strip() for ln in text.splitlines() if ln.strip()]
    plus = _sign_lines(lines, PLUS_SIGNS)
    minus = _sign_lines(lines, MINUS_SIGNS)

    if minus and not plus:
        return ParsedMessage(EXPENSE, reason="chiqim")
    if not plus:
        return ParsedMessage(UNKNOWN, reason="➕ qatori yo'q")
    if minus or len(plus) > 1:
        return ParsedMessage(UNKNOWN, reason="bir nechta summa qatori")

    # Summa FAQAT ➕ qatoridan olinadi (balans qatori hech qachon to'lov emas)
    found = AMOUNT_RE.findall(plus[0])
    if len(found) != 1:
        return ParsedMessage(UNKNOWN, reason="➕ qatorida summa topilmadi")
    amount = _to_decimal(found[0][0])
    if amount is None or amount <= 0:
        return ParsedMessage(UNKNOWN, reason="summa o'qilmadi")

    cards = {m for ln in lines for m in CARD_RE.findall(ln)}
    if len(cards) != 1:
        return ParsedMessage(UNKNOWN, amount=amount, currency=found[0][1],
                             reason="karta raqami topilmadi yoki bir nechta")

    return ParsedMessage(INCOME, amount=amount, currency=found[0][1], card_last4=cards.pop())

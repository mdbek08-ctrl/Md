"""Sozlamalar .env faylidan o'qiladi. Maxfiy narsalar kodda yozilmaydi."""
import os
from dataclasses import dataclass

from dotenv import load_dotenv

load_dotenv()


def _int(name: str, default: int) -> int:
    value = os.getenv(name, "").strip()
    return int(value) if value else default


@dataclass(frozen=True)
class Config:
    bot_token: str
    admin_id: int
    support: str
    # Narx va karta (keyin /narx va /karta bilan o'zgartirish mumkin)
    price_per_star: int
    card_number: str
    card_last4: str
    # Buyurtma
    min_stars: int
    order_ttl_min: int
    # Telethon (CardXabar xabarlarini o'qish)
    tg_api_id: int
    tg_api_hash: str
    tg_session: str
    cardxabar_bot_id: int
    poll_seconds: int
    watcher_alarm_seconds: int
    db_path: str


def load_config() -> Config:
    return Config(
        bot_token=os.getenv("BOT_TOKEN", "").strip(),
        admin_id=_int("ADMIN_ID", 0),
        support=os.getenv("SUPPORT", "@maxmarajab0v").strip(),
        price_per_star=_int("PRICE_PER_STAR", 0),
        card_number=os.getenv("CARD_NUMBER", "").strip(),
        card_last4=os.getenv("CARD_LAST4", "").strip(),
        min_stars=_int("MIN_STARS", 50),
        order_ttl_min=_int("ORDER_TTL_MIN", 60),
        tg_api_id=_int("TG_API_ID", 0),
        tg_api_hash=os.getenv("TG_API_HASH", "").strip(),
        tg_session=os.getenv("TG_SESSION", "cardxabar").strip(),
        cardxabar_bot_id=_int("CARDXABAR_BOT_ID", 0),
        poll_seconds=_int("POLL_SECONDS", 10),
        watcher_alarm_seconds=_int("WATCHER_ALARM_SECONDS", 120),
        db_path=os.getenv("DB_PATH", "stars.db").strip(),
    )


def check_config(cfg: Config) -> list[str]:
    """Bo'sh yoki noto'g'ri sozlamalar ro'yxati (bo'sh ro'yxat = hammasi joyida)."""
    problems = []
    if not cfg.bot_token:
        problems.append("BOT_TOKEN yozilmagan")
    if not cfg.admin_id:
        problems.append("ADMIN_ID yozilmagan")
    if not (cfg.card_last4.isdigit() and len(cfg.card_last4) == 4):
        problems.append("CARD_LAST4 4 ta raqam bo'lishi kerak")
    if not cfg.tg_api_id or not cfg.tg_api_hash:
        problems.append("TG_API_ID va TG_API_HASH yozilmagan")
    if not cfg.cardxabar_bot_id:
        problems.append("CARDXABAR_BOT_ID yozilmagan (cardxabar_korish.py ko'rsatadi)")
    return problems

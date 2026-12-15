"""Sozlamalar: .env faylidan o'qiladi."""
from __future__ import annotations

import os
from pathlib import Path

from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent.parent
load_dotenv(BASE_DIR / ".env")


def _req(name: str) -> str:
    value = os.getenv(name, "").strip()
    if not value:
        raise SystemExit(
            f"XATO: .env faylida {name} yozilmagan. README.md dagi ko'rsatmaga qarang."
        )
    return value


def _int_list(raw: str) -> set[int]:
    ids = set()
    for part in raw.replace(" ", "").split(","):
        if part:
            ids.add(int(part))
    return ids


TELEGRAM_BOT_TOKEN = _req("TELEGRAM_BOT_TOKEN")
# Faqat shu Telegram foydalanuvchi(lar)i botni boshqara oladi.
ALLOWED_USER_IDS = _int_list(_req("ALLOWED_USER_IDS"))

MODEL = os.getenv("CLAUDE_MODEL", "claude-sonnet-5-5")
# low | medium | high | xhigh | max — Sonnet 5.5 uchun "medium" narx va sifat o'rtasida yaxshi muvozanat.
EFFORT = os.getenv("CLAUDE_EFFORT", "medium")

# Ovozli javob: Microsoft Edge ovozlari (bepul). O'zbekcha: uz-UZ-MadinaNeural / uz-UZ-SardorNeural
TTS_VOICE = os.getenv("TTS_VOICE", "uz-UZ-MadinaNeural")
# Nutqni matnga aylantirish modeli (kompyuterda ishlaydi): tiny, base, small, medium
WHISPER_MODEL = os.getenv("WHISPER_MODEL", "small")
VOICE_LANGUAGE = os.getenv("VOICE_LANGUAGE", "uz")

# Ekran rasmining eng uzun tomoni (piksel). 1366 — sifat va narx o'rtasida yaxshi muvozanat.
SCREENSHOT_LONG_EDGE = int(os.getenv("SCREENSHOT_LONG_EDGE", "1366"))

# Bitta topshiriqda modelga necha marta murojaat qilish mumkin (cheksiz aylanishdan himoya).
MAX_STEPS = int(os.getenv("MAX_STEPS", "60"))

# Tasdiq kutish vaqti (soniya). Javob bo'lmasa — rad etilgan hisoblanadi.
APPROVAL_TIMEOUT = int(os.getenv("APPROVAL_TIMEOUT", "180"))

LOG_DIR = BASE_DIR / "logs"
LOG_DIR.mkdir(exist_ok=True)

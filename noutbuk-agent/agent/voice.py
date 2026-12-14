"""Ovoz: Telegram ovozli xabarini matnga aylantirish va javobni ovozga aylantirish."""
from __future__ import annotations

import asyncio
import logging
import tempfile
from pathlib import Path

from . import config

log = logging.getLogger("voice")
_model = None


def _whisper():
    global _model
    if _model is None:
        from faster_whisper import WhisperModel

        log.info("Whisper modeli yuklanmoqda (%s)... birinchi marta biroz vaqt oladi", config.WHISPER_MODEL)
        _model = WhisperModel(config.WHISPER_MODEL, device="cpu", compute_type="int8")
    return _model


def transcribe(audio_path: Path) -> str:
    """Ovozli xabarni matnga aylantiradi (kompyuterning o'zida, internetsiz)."""
    lang = config.VOICE_LANGUAGE or None
    if lang == "auto":
        lang = None
    segments, _info = _whisper().transcribe(str(audio_path), language=lang, vad_filter=True, beam_size=5)
    return " ".join(s.text.strip() for s in segments).strip()


def _clean_for_speech(text: str) -> str:
    for ch in "*_`#>|":
        text = text.replace(ch, "")
    return text[:2500]


async def synthesize(text: str) -> Path | None:
    """Matnni ovozli faylga (mp3) aylantiradi. Microsoft Edge ovozlari, bepul, internet kerak."""
    try:
        import edge_tts

        out = Path(tempfile.gettempdir()) / "agent_javob.mp3"
        await edge_tts.Communicate(_clean_for_speech(text), config.TTS_VOICE).save(str(out))
        return out
    except Exception as e:  # noqa: BLE001
        log.warning("Ovoz yaratib bo'lmadi: %s", e)
        return None


async def transcribe_async(audio_path: Path) -> str:
    return await asyncio.to_thread(transcribe, audio_path)

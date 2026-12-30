import os
import sys
from dataclasses import dataclass, field
from datetime import datetime, timezone

import pytest

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

import db as dbm  # noqa: E402
from payments import PaymentProcessor  # noqa: E402

BOT_ID = 777000111
CARD = "4625"


@dataclass
class FakeMsg:
    id: int
    ts: int
    message: str
    sender_id: int = BOT_ID
    chat_id: int = BOT_ID
    out: bool = False
    fwd_from: object = None
    edit_date: object = None
    via_bot_id: object = None

    @property
    def date(self):
        return datetime.fromtimestamp(self.ts, tz=timezone.utc)


@dataclass
class FakeClient:
    """Telethon o'rniga: CardXabar chatidagi xabarlar ro'yxati."""
    messages: list = field(default_factory=list)
    fail: bool = False

    def iter_messages(self, entity, limit=None, min_id=0, reverse=False):
        assert entity == BOT_ID, "faqat CardXabar chati o'qilishi kerak"
        if self.fail:
            raise ConnectionError("tarmoq yo'q")
        items = sorted((m for m in self.messages if m.id > min_id), key=lambda m: m.id,
                       reverse=not reverse)
        if limit:
            items = items[:limit]

        async def gen():
            for m in items:
                yield m
        return gen()


def income(amount: str, card: str = CARD, cur: str = "UZS", balance: str = "1 234 567.89") -> str:
    return (f"🟢 Пополнение\n➕ {amount} {cur}\n💳 ***{card}\n"
            f"🕓 12:30 01.01.2027\n💰 {balance} UZS")


class Recorder:
    def __init__(self):
        self.admin = []
        self.paid = []

    async def notify_admin(self, text):
        self.admin.append(text)

    async def notify_paid(self, order):
        self.paid.append(order["id"])


@pytest.fixture
async def env(tmp_path):
    database = dbm.DB(str(tmp_path / "test.db"))
    await database.open()
    rec = Recorder()
    proc = PaymentProcessor(database, CARD, rec.notify_admin, rec.notify_paid)
    yield database, proc, rec
    await database.close()

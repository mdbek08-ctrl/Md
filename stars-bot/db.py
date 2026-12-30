"""Baza (SQLite). Hamma vaqtlar UTC bo'yicha, soniyalarda (unix time)."""
import random
import time
import uuid

import aiosqlite

# Buyurtma holatlari
AWAITING = "awaiting_payment"  # to'lov kutilmoqda
PAID = "paid"                  # pul tushdi, Stars yuborilishi kerak
DONE = "done"                  # Stars yuborildi
REFUNDED = "refunded"          # admin pulni qaytardi
EXPIRED = "expired"            # 1 soatda to'lanmadi
CANCELLED = "cancelled"        # mijoz bekor qildi

DAY = 24 * 60 * 60
MAX_EXTRA_SOM = 999  # summani noyob qilish uchun qo'shiladigan eng ko'p so'm

SCHEMA = """
CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS users (
    user_id    INTEGER PRIMARY KEY,
    username   TEXT,
    first_name TEXT,
    created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS orders (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id         INTEGER NOT NULL,
    recipient       TEXT NOT NULL,
    stars           INTEGER NOT NULL,
    price_per_star  INTEGER NOT NULL,
    amount          INTEGER NOT NULL,          -- aniq summa, so'mda
    status          TEXT NOT NULL,
    idempotency_key TEXT NOT NULL UNIQUE,      -- o'zgarmas kalit (Stars yuborishda kerak)
    created_at      INTEGER NOT NULL,
    expires_at      INTEGER NOT NULL,
    paid_at         INTEGER,
    paid_msg_id     INTEGER UNIQUE,            -- qaysi CardXabar xabari bilan to'langan
    updated_at      INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS orders_amount ON orders (amount, created_at);
CREATE TABLE IF NOT EXISTS card_messages (
    msg_id     INTEGER PRIMARY KEY,            -- har bir xabar faqat bir marta
    msg_date   INTEGER NOT NULL,
    kind       TEXT NOT NULL,
    amount     TEXT,
    card_last4 TEXT,
    outcome    TEXT NOT NULL,
    order_id   INTEGER,
    handled_at INTEGER NOT NULL
);
"""


def now() -> int:
    return int(time.time())


class DB:
    def __init__(self, path: str):
        self.path = path
        self.conn: aiosqlite.Connection | None = None

    async def open(self):
        self.conn = await aiosqlite.connect(self.path)
        self.conn.row_factory = aiosqlite.Row
        await self.conn.executescript(SCHEMA)
        await self.conn.commit()

    async def close(self):
        if self.conn:
            await self.conn.close()

    # ---------- sozlamalar ----------
    async def get_setting(self, key: str, default: str | None = None) -> str | None:
        cur = await self.conn.execute("SELECT value FROM settings WHERE key = ?", (key,))
        row = await cur.fetchone()
        return row["value"] if row else default

    async def set_setting(self, key: str, value: str):
        await self.conn.execute(
            "INSERT INTO settings (key, value) VALUES (?, ?) "
            "ON CONFLICT(key) DO UPDATE SET value = excluded.value",
            (key, str(value)),
        )
        await self.conn.commit()

    # ---------- foydalanuvchilar ----------
    async def save_user(self, user_id: int, username: str | None, first_name: str | None):
        await self.conn.execute(
            "INSERT INTO users (user_id, username, first_name, created_at) VALUES (?, ?, ?, ?) "
            "ON CONFLICT(user_id) DO UPDATE SET username = excluded.username, "
            "first_name = excluded.first_name",
            (user_id, username, first_name, now()),
        )
        await self.conn.commit()

    # ---------- buyurtmalar ----------
    async def get_order(self, order_id: int):
        cur = await self.conn.execute("SELECT * FROM orders WHERE id = ?", (order_id,))
        return await cur.fetchone()

    async def active_order_of(self, user_id: int):
        cur = await self.conn.execute(
            "SELECT * FROM orders WHERE user_id = ? AND status = ? ORDER BY id DESC LIMIT 1",
            (user_id, AWAITING),
        )
        return await cur.fetchone()

    async def create_order(self, user_id: int, recipient: str, stars: int,
                           price_per_star: int, ttl_seconds: int, at: int | None = None):
        """Yangi buyurtma. Summa oxirgi 24 soatdagi HECH BIR buyurtmada
        (bekor qilingan va tugaganlari ham) takrorlanmaydi."""
        at = now() if at is None else at
        base = stars * price_per_star
        cur = await self.conn.execute(
            "SELECT amount FROM orders WHERE created_at > ? AND amount BETWEEN ? AND ?",
            (at - DAY, base + 1, base + MAX_EXTRA_SOM),
        )
        used = {row["amount"] for row in await cur.fetchall()}
        free = [base + extra for extra in range(1, MAX_EXTRA_SOM + 1) if base + extra not in used]
        if not free:
            return None  # bu narxda bo'sh summa qolmadi
        amount = random.choice(free[:50])  # eng kichik bo'sh summalardan biri
        cur = await self.conn.execute(
            "INSERT INTO orders (user_id, recipient, stars, price_per_star, amount, status, "
            "idempotency_key, created_at, expires_at, updated_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (user_id, recipient, stars, price_per_star, amount, AWAITING,
             f"md-stars-{uuid.uuid4()}", at, at + ttl_seconds, at),
        )
        await self.conn.commit()
        return await self.get_order(cur.lastrowid)

    async def set_status(self, order_id: int, new: str, only_from: tuple[str, ...]) -> bool:
        """Holatni faqat ruxsat etilgan holatdan o'zgartiradi. True = o'zgardi."""
        marks = ",".join("?" * len(only_from))
        cur = await self.conn.execute(
            f"UPDATE orders SET status = ?, updated_at = ? WHERE id = ? AND status IN ({marks})",
            (new, now(), order_id, *only_from),
        )
        await self.conn.commit()
        return cur.rowcount == 1

    async def expire_old(self, at: int | None = None) -> list:
        """Muddati o'tgan to'lanmagan buyurtmalarni yopadi va ularni qaytaradi."""
        at = now() if at is None else at
        cur = await self.conn.execute(
            "SELECT * FROM orders WHERE status = ? AND expires_at <= ?", (AWAITING, at))
        rows = await cur.fetchall()
        for row in rows:
            await self.conn.execute(
                "UPDATE orders SET status = ?, updated_at = ? WHERE id = ? AND status = ?",
                (EXPIRED, at, row["id"], AWAITING))
        await self.conn.commit()
        return rows

    async def find_order_by_amount(self, amount: int, before: int):
        """Shu summadagi, xabardan OLDIN ochilgan, oxirgi 24 soatdagi buyurtma."""
        cur = await self.conn.execute(
            "SELECT * FROM orders WHERE amount = ? AND created_at < ? AND created_at > ? "
            "ORDER BY created_at DESC LIMIT 1",
            (amount, before, before - DAY),
        )
        return await cur.fetchone()

    async def mark_paid(self, order_id: int, msg_id: int, paid_at: int) -> bool:
        cur = await self.conn.execute(
            "UPDATE orders SET status = ?, paid_at = ?, paid_msg_id = ?, updated_at = ? "
            "WHERE id = ? AND status IN (?, ?) AND paid_msg_id IS NULL",
            (PAID, paid_at, msg_id, now(), order_id, AWAITING, EXPIRED),
        )
        await self.conn.commit()
        return cur.rowcount == 1

    async def orders_by_status(self, status: str, limit: int = 20) -> list:
        cur = await self.conn.execute(
            "SELECT * FROM orders WHERE status = ? ORDER BY id DESC LIMIT ?", (status, limit))
        return await cur.fetchall()

    async def count_by_status(self) -> dict:
        cur = await self.conn.execute("SELECT status, COUNT(*) AS n FROM orders GROUP BY status")
        return {row["status"]: row["n"] for row in await cur.fetchall()}

    # ---------- CardXabar xabarlari ----------
    async def card_message_seen(self, msg_id: int) -> bool:
        cur = await self.conn.execute("SELECT 1 FROM card_messages WHERE msg_id = ?", (msg_id,))
        return await cur.fetchone() is not None

    async def save_card_message(self, msg_id: int, msg_date: int, kind: str, amount,
                                card_last4, outcome: str, order_id: int | None) -> bool:
        """Xabarni yozadi. False = bu xabar avval yozilgan (ikkinchi marta ishlatilmaydi)."""
        cur = await self.conn.execute(
            "INSERT OR IGNORE INTO card_messages "
            "(msg_id, msg_date, kind, amount, card_last4, outcome, order_id, handled_at) "
            "VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            (msg_id, msg_date, kind, None if amount is None else str(amount),
             card_last4, outcome, order_id, now()),
        )
        await self.conn.commit()
        return cur.rowcount == 1

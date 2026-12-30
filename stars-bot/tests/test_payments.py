"""To'lovni tasdiqlash testlari (haqiqiy tarmoq va pulsiz)."""
from decimal import Decimal

import card_parser
import db as dbm
import payments
from card_watcher import HEALTH_KEY, LAST_ID_KEY, CardWatcher
from conftest import BOT_ID, FakeClient, FakeMsg, income

T0 = 1_800_000_000  # buyurtma ochilgan vaqt
HOUR = 3600


async def new_order(database, at=T0, stars=100, price=210, user=1):
    return await database.create_order(user, "buyer", stars, price, ttl_seconds=HOUR, at=at)


def fmt(amount: int) -> str:
    return f"{amount:,}".replace(",", " ") + ".00"


# ---------- parser ----------

def test_parser_income_sample():
    p = card_parser.parse(income("381 216.00"))
    assert p.kind == card_parser.INCOME
    assert p.amount == Decimal("381216.00") and p.currency == "UZS" and p.card_last4 == "4625"


def test_parser_expense_is_not_payment():
    p = card_parser.parse("🔴 Оплата\n➖ 21 000.00 UZS\n💳 ***4625\n💰 500 000.00 UZS")
    assert p.kind == card_parser.EXPENSE


def test_parser_uses_only_plus_line_not_balance():
    p = card_parser.parse(income("5 000.00", balance="21 001.00"))
    assert p.amount == Decimal("5000.00")


def test_parser_balance_only_message_is_unknown():
    assert card_parser.parse("💰 Balans: 21 001.00 UZS\n💳 ***4625").kind == card_parser.UNKNOWN


def test_parser_garbage_is_unknown():
    assert card_parser.parse("Salom").kind == card_parser.UNKNOWN
    assert card_parser.parse("").kind == card_parser.UNKNOWN
    assert card_parser.parse("➕ 100.00 UZS\n➕ 200.00 UZS\n💳 ***4625").kind == card_parser.UNKNOWN


# ---------- asosiy qoidalar ----------

async def test_exact_amount_pays_once(env):
    database, proc, rec = env
    order = await new_order(database)
    r = await proc.handle(10, T0 + 60, income(fmt(order["amount"])))
    assert r.outcome == payments.PAID
    assert (await database.get_order(order["id"]))["status"] == dbm.PAID
    assert rec.paid == [order["id"]]


async def test_one_som_less_or_more_does_not_pay(env):
    database, proc, rec = env
    order = await new_order(database)
    for i, delta in enumerate((-1, +1)):
        r = await proc.handle(20 + i, T0 + 60, income(fmt(order["amount"] + delta)))
        assert r.outcome == payments.NO_ORDER
    assert (await database.get_order(order["id"]))["status"] == dbm.AWAITING
    assert rec.paid == [] and len(rec.admin) == 2


async def test_same_message_twice_pays_once(env):
    database, proc, rec = env
    order = await new_order(database)
    text = income(fmt(order["amount"]))
    await proc.handle(30, T0 + 60, text)
    r2 = await proc.handle(30, T0 + 60, text)
    assert r2.outcome == payments.DUPLICATE
    assert rec.paid == [order["id"]]


async def test_second_payment_same_amount_goes_to_admin(env):
    database, proc, rec = env
    order = await new_order(database)
    await proc.handle(31, T0 + 60, income(fmt(order["amount"])))
    r = await proc.handle(32, T0 + 120, income(fmt(order["amount"])))
    assert r.outcome == payments.DUPLICATE
    assert rec.paid == [order["id"]] and len(rec.admin) == 1


async def test_expense_and_balance_are_not_payment(env):
    database, proc, rec = env
    order = await new_order(database)
    amt = fmt(order["amount"])
    r1 = await proc.handle(40, T0 + 60, f"➖ {amt} UZS\n💳 ***4625\n💰 900 000.00 UZS")
    r2 = await proc.handle(41, T0 + 60, income("1 000.00", balance=amt))
    assert r1.outcome == payments.IGNORED
    assert r2.outcome == payments.NO_ORDER  # 1000 so'm buyurtmasi yo'q
    assert (await database.get_order(order["id"]))["status"] == dbm.AWAITING


async def test_other_card_or_currency_ignored(env):
    database, proc, rec = env
    order = await new_order(database)
    amt = fmt(order["amount"])
    assert (await proc.handle(50, T0 + 60, income(amt, card="9999"))).outcome == payments.IGNORED
    assert (await proc.handle(51, T0 + 60, income(amt, cur="USD"))).outcome == payments.IGNORED
    assert rec.paid == []


async def test_message_before_order_is_not_matched(env):
    database, proc, rec = env
    order = await new_order(database)
    r = await proc.handle(60, T0 - 5, income(fmt(order["amount"])))
    assert r.outcome == payments.NO_ORDER
    assert rec.paid == []


async def test_late_payment_to_expired_order_goes_to_admin(env):
    database, proc, rec = env
    order = await new_order(database)
    await database.expire_old(at=T0 + HOUR + 1)
    r = await proc.handle(70, T0 + HOUR + 100, income(fmt(order["amount"])))
    assert r.outcome == payments.LATE
    assert (await database.get_order(order["id"]))["status"] == dbm.EXPIRED
    assert rec.paid == [] and "KECH" in rec.admin[-1]


async def test_late_payment_before_expiry_job_ran(env):
    database, proc, rec = env
    order = await new_order(database)  # yopish ishi hali ishlamagan
    r = await proc.handle(71, T0 + HOUR + 100, income(fmt(order["amount"])))
    assert r.outcome == payments.LATE
    assert (await database.get_order(order["id"]))["status"] == dbm.EXPIRED


async def test_payment_to_cancelled_order_goes_to_admin(env):
    database, proc, rec = env
    order = await new_order(database)
    await database.set_status(order["id"], dbm.CANCELLED, only_from=(dbm.AWAITING,))
    r = await proc.handle(72, T0 + 60, income(fmt(order["amount"])))
    assert r.outcome == payments.LATE and rec.paid == []


async def test_paid_on_time_while_offline_still_counts(env):
    database, proc, rec = env
    order = await new_order(database)
    await database.expire_old(at=T0 + HOUR + 1)  # dastur o'chiq edi, keyin yopildi
    r = await proc.handle(73, T0 + 600, income(fmt(order["amount"])))  # pul vaqtida tushgan
    assert r.outcome == payments.PAID


async def test_unclear_message_goes_to_admin(env):
    database, proc, rec = env
    await new_order(database)
    r = await proc.handle(80, T0 + 60, "➕ ??? UZS")
    assert r.outcome == payments.UNCLEAR and rec.admin


# ---------- summa noyobligi va muddati ----------

async def test_amount_never_repeats_within_24h_even_if_closed(env):
    database, proc, rec = env
    first = await new_order(database)
    await database.set_status(first["id"], dbm.CANCELLED, only_from=(dbm.AWAITING,))
    amounts = {first["amount"]}
    for i in range(30):
        o = await new_order(database, at=T0 + 60 + i, user=100 + i)
        assert o["amount"] not in amounts
        amounts.add(o["amount"])


async def test_amount_can_repeat_after_24h(env, monkeypatch):
    database, proc, rec = env
    monkeypatch.setattr(dbm.random, "choice", lambda seq: seq[0])  # eng kichik bo'sh summa
    first = await new_order(database, at=T0, user=1)
    same_day = await new_order(database, at=T0 + dbm.DAY - 1, user=2)
    assert same_day["amount"] != first["amount"]
    next_day = await new_order(database, at=T0 + dbm.DAY + 1, user=3)
    assert next_day["amount"] == first["amount"]  # 24 soatdan keyin bo'shadi


async def test_unpaid_order_closes_after_one_hour(env):
    database, proc, rec = env
    order = await new_order(database)
    assert await database.expire_old(at=T0 + HOUR - 1) == []
    closed = await database.expire_old(at=T0 + HOUR)
    assert [o["id"] for o in closed] == [order["id"]]


# ---------- CardXabar o'quvchisi ----------

def make_watcher(database, proc, rec, client, clock=lambda: 0.0):
    return CardWatcher(client, database, proc, BOT_ID, rec.notify_admin,
                       poll_seconds=1, alarm_seconds=120, clock=clock)


async def test_fake_or_forwarded_messages_rejected(env):
    database, proc, rec = env
    order = await new_order(database)
    amt = income(fmt(order["amount"]))
    client = FakeClient([FakeMsg(1, T0 - 100, "eski")])
    w = make_watcher(database, proc, rec, client)
    await w.first_run_setup()
    client.messages += [
        FakeMsg(2, T0 + 60, amt, sender_id=12345),              # boshqa odam
        FakeMsg(3, T0 + 60, amt, fwd_from=object()),            # forward
        FakeMsg(4, T0 + 60, amt, out=True, sender_id=555),      # o'zim yozgan
        FakeMsg(5, T0 + 60, amt, edit_date=object()),           # tahrirlangan
        FakeMsg(6, T0 + 60, amt, via_bot_id=42),                # boshqa bot orqali
    ]
    assert await w.poll_once() == 5
    assert (await database.get_order(order["id"]))["status"] == dbm.AWAITING
    assert rec.paid == []


async def test_first_run_ignores_old_messages_and_catches_up_after_restart(env):
    database, proc, rec = env
    old_order = await new_order(database, at=T0 - 7200, user=5)
    client = FakeClient([FakeMsg(1, T0 - 7000, income(fmt(old_order["amount"])))])
    w = make_watcher(database, proc, rec, client)
    assert await w.first_run_setup() is True
    assert await w.poll_once() == 0  # eski xabar to'lov deb olinmadi
    assert rec.paid == []

    # dastur o'chiq paytda yangi buyurtma to'landi
    order = await new_order(database, user=6)
    client.messages.append(FakeMsg(2, T0 + 60, income(fmt(order["amount"]))))
    w2 = make_watcher(database, proc, rec, client)  # qayta ishga tushdi
    assert await w2.first_run_setup() is False
    assert await w2.poll_once() == 1
    assert rec.paid == [order["id"]]
    assert await database.get_setting(LAST_ID_KEY) == "2"
    assert await w2.poll_once() == 0  # ikkinchi marta ishlanmaydi
    assert rec.paid == [order["id"]]


async def test_watcher_outage_blocks_orders_and_alerts_admin(env):
    database, proc, rec = env
    t = {"now": 0.0}
    client = FakeClient()
    w = make_watcher(database, proc, rec, client, clock=lambda: t["now"])
    await w.tick()
    assert w.is_healthy()
    client.fail = True
    t["now"] = 60
    await w.tick()
    assert rec.admin == []           # hali qisqa uzilish
    t["now"] = 130
    await w.tick()
    assert not w.is_healthy()
    assert await database.get_setting(HEALTH_KEY) == "0" and "uzilib" in rec.admin[-1]
    client.fail = False
    t["now"] = 140
    await w.tick()
    assert w.is_healthy() and "tiklandi" in rec.admin[-1]


def test_dump_script_hides_numbers_and_names():
    from cardxabar_korish import mask
    out = mask("➕ 381 216.00 UZS\n💳 ***4625\nОтправитель: IVANOV IVAN\n💰 1 234 567.89 UZS")
    assert "381" not in out and "4625" not in out and "IVANOV" not in out and "567" not in out
    assert "➕ XXX XXX.XX UZS" in out

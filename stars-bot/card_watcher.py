"""CardXabar xabarlarini o'qish (Telethon, sizning akkauntingizdan).

- Faqat @CardXabarBot chati o'qiladi (raqamli ID bo'yicha). Boshqa chatlar o'qilmaydi.
- Hech kimga hech narsa yozilmaydi.
- Har necha soniyada yangi xabarlar so'raladi. Dastur o'chib yonsa,
  oxirgi ko'rilgan xabardan keyingilarini o'qib chiqadi.
- Birinchi ishga tushishda eski xabarlar to'lov deb olinmaydi.
- O'qish uzilib qolsa, yangi buyurtmalar to'xtatiladi va admin'ga aytiladi.
"""
import asyncio
import logging

import payments

log = logging.getLogger("card_watcher")

LAST_ID_KEY = "cardxabar_last_msg_id"
HEALTH_KEY = "cardxabar_ok"  # "1" = o'qish ishlayapti, "0" = uzilgan


class CardWatcher:
    def __init__(self, client, database, processor: payments.PaymentProcessor,
                 cardxabar_bot_id: int, notify_admin, poll_seconds: int = 10,
                 alarm_seconds: int = 120, clock=None):
        self.client = client          # Telethon TelegramClient (testda soxta obyekt)
        self.db = database
        self.processor = processor
        self.bot_id = cardxabar_bot_id
        self.notify_admin = notify_admin
        self.poll_seconds = poll_seconds
        self.alarm_seconds = alarm_seconds
        self.clock = clock or (lambda: asyncio.get_running_loop().time())
        self.last_ok = None
        self.alarm_sent = False
        self.setup_done = False
        self.last_success = None

    def is_healthy(self) -> bool:
        """Yangi buyurtma olish mumkinmi: oxirgi muvaffaqiyatli o'qish yaqinda bo'lganmi."""
        return (self.last_success is not None
                and self.clock() - self.last_success < self.alarm_seconds)

    async def first_run_setup(self) -> bool:
        """Birinchi ishga tushish: eng oxirgi xabar ID'sini eslab qoladi, eskilarini
        to'lov deb olmaydi. True = birinchi marta edi."""
        if await self.db.get_setting(LAST_ID_KEY) is not None:
            return False
        latest = 0
        async for msg in self.client.iter_messages(self.bot_id, limit=1):
            latest = msg.id
        await self.db.set_setting(LAST_ID_KEY, latest)
        log.info("Birinchi ishga tushish: %s gacha bo'lgan eski xabarlar e'tiborga olinmaydi", latest)
        return True

    async def poll_once(self) -> int:
        """Yangi xabarlarni o'qib, ishlab chiqadi. Nechta xabar ko'rilganini qaytaradi."""
        last_id = int(await self.db.get_setting(LAST_ID_KEY, "0"))
        seen = 0
        async for msg in self.client.iter_messages(self.bot_id, min_id=last_id, reverse=True):
            if msg.id <= last_id:
                continue
            if payments.is_trusted(msg, self.bot_id):
                await self.processor.handle(msg.id, int(msg.date.timestamp()), msg.message)
            else:
                log.info("Xabar #%s ishonchsiz (forward/tahrir/o'zim/boshqa), o'tkazildi", msg.id)
            last_id = msg.id
            await self.db.set_setting(LAST_ID_KEY, last_id)  # har xabardan keyin saqlanadi
            seen += 1
        return seen

    async def tick(self):
        """Bir marta so'rash + sog'lomlikni kuzatish."""
        now = self.clock()
        if self.last_ok is None:
            self.last_ok = now
        try:
            if not self.setup_done:
                await self.first_run_setup()
                self.setup_done = True
            await self.poll_once()
        except Exception as exc:  # tarmoq uzilishi va h.k.
            log.warning("CardXabar o'qishda xato: %s", exc)
            if now - self.last_ok >= self.alarm_seconds and not self.alarm_sent:
                await self.db.set_setting(HEALTH_KEY, "0")
                self.alarm_sent = True
                await self.notify_admin(
                    "🚨 CardXabar xabarlarini o'qish uzilib qoldi. Yangi buyurtmalar "
                    "to'xtatildi. Internet va kompyuterni tekshiring.")
            return
        self.last_ok = now
        self.last_success = now
        if await self.db.get_setting(HEALTH_KEY, "1") != "1":
            await self.db.set_setting(HEALTH_KEY, "1")
            self.alarm_sent = False
            await self.notify_admin("✅ CardXabar o'qish tiklandi. Yangi buyurtmalar yana qabul qilinadi.")

    async def run_forever(self):
        while True:
            await self.tick()
            await asyncio.sleep(self.poll_seconds)

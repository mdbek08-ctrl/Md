# Noutbuk agent — telefondan Telegram orqali kompyuterni boshqarish

Windows noutbukingizda ishlaydigan shaxsiy AI agent. Telefoningizdan Telegram'da yozasiz yoki ovozli xabar yuborasiz — agent noutbukda bajaradi va javob qaytaradi.

**Nimalar qila oladi:**

- 💬 Savollaringizga javob beradi (kerak bo'lsa internetdan qidiradi: ob-havo, yangiliklar, narxlar)
- 📁 Fayllar: qidirish, o'qish (Word, PDF, matn), yozish, ko'chirish, Korzinaga yuborish, **faylni telefoningizga yuborish**
- 🚀 Dasturlarni ochish/yopish, saytlarni ochish
- 🖥 **Ekranni ko'rib ishlash**: brauzerda qidirish, tugmalarni bosish, matn yozish, aylantirish
- 🔊 Ovoz balandligi, musiqani to'xtatish/davom ettirish
- 🔋 Batareya, xotira, disk holati
- ⚡ Kompyuterni o'chirish, qayta yoqish, uxlatish, qulflash
- 🎙 Ovozli xabarni tushunadi va ovozli javob qaytaradi (o'zbek tilida)
- 📥 Telefondan yuborgan fayl yoki rasmingizni noutbukka saqlaydi

---

## 1-qadam. Python o'rnatish

1. https://www.python.org/downloads/ saytiga kiring va **Python 3.12** ni yuklab oling.
2. O'rnatishda birinchi oynaning pastidagi **"Add python.exe to PATH"** belgisini albatta qo'ying.
3. "Install Now" tugmasini bosing.

## 2-qadam. Claude API kalitini olish

Agentning "miyasi" — Claude. Unga ulanish uchun kalit kerak:

1. https://console.anthropic.com saytida ro'yxatdan o'ting (bu claude.ai hisobidan alohida).
2. **Billing** bo'limida hisobni to'ldiring. Boshlash uchun 5–10 dollar yetadi.
3. **API Keys** → **Create Key** tugmasini bosing va kalitni nusxalab oling (`sk-ant-...` bilan boshlanadi).
   Kalit faqat bir marta ko'rsatiladi. Uni hech kimga bermang.

> Agar kompyuteringizda `ant` dasturi o'rnatilgan bo'lsa, kalit o'rniga `ant auth login` buyrug'i bilan brauzer orqali kirish ham mumkin. Bu holda `.env` faylidagi `ANTHROPIC_API_KEY` qatorini o'chirib qo'ying.

**Taxminiy narxlar** (standart model — Claude Sonnet 5.5):

| Ish | Taxminiy narx |
|---|---|
| Oddiy savol yoki buyruq | 0,5–1,5 sent |
| Fayllar bilan ishlash | 1–3 sent |
| Ekranni ko'rib bajariladigan ish (10–20 qadam) | 5–20 sent |

Kuniga 10–20 ta oddiy buyruq bilan 5 $ taxminan 1–2 oyga yetadi.

Modelni `.env` faylida o'zgartirish mumkin:
- `CLAUDE_MODEL=claude-opus-5-5` — eng aqlli, lekin 2 baravar qimmat;
- `CLAUDE_MODEL=claude-haiku-5-5` — eng arzon, oddiy buyruqlar uchun yetarli.

## 3-qadam. Telegram bot yaratish

1. Telegram'da **@BotFather** ni oching va `/newbot` deb yozing.
2. Botga nom bering (masalan "Mening noutbugim") va username bering (`_bot` bilan tugashi kerak, masalan `mening_noutbuk_bot`).
3. BotFather sizga **token** beradi (`1234567890:AAH...` ko'rinishida). Uni nusxalab oling.
4. **@userinfobot** ni oching va `/start` bosing. U sizning **ID raqamingizni** beradi (masalan `123456789`).
   Shu ID tufayli botni faqat siz boshqara olasiz.

## 4-qadam. Sozlash

1. Ushbu `noutbuk-agent` papkasini noutbukingizga ko'chiring (masalan `C:\noutbuk-agent`).
   GitHub'dan: **Code → Download ZIP**, keyin arxivdan chiqaring.
2. Papka ichidagi `.env.example` faylidan nusxa oling va nomini **`.env`** qiling.
   (Fayl kengaytmalari ko'rinmasa: Explorer → **Ko'rinish / View** → "File name extensions" belgisini yoqing.)
3. `.env` faylini Bloknot (Notepad) bilan oching va 3 ta qatorni to'ldiring:

```
ANTHROPIC_API_KEY=sk-ant-sizning-kalitingiz
TELEGRAM_BOT_TOKEN=1234567890:AAH-sizning-tokeningiz
ALLOWED_USER_IDS=123456789
```

## 5-qadam. Ishga tushirish

**`ishga_tushirish.bat`** fayliga ikki marta bosing.

- Birinchi marta kerakli kutubxonalar o'rnatiladi. Bu 3–10 daqiqa oladi.
- "Agent ishga tushdi" yozuvi chiqsa, Telegram'da botingizni oching va `/start` bosing.
- Birinchi ovozli xabarda nutqni tanish modeli yuklab olinadi (~500 MB, bir marta).

Qora oyna ochiq turgan paytda agent ishlaydi.

### Kompyuter yoqilganda o'zi ishga tushsin

**`avtostart_yoqish.bat`** ni bir marta ishga tushiring. Shundan keyin agent har safar Windows'ga kirganingizda oynasiz, fonda ishga tushadi.
O'chirish uchun **`avtostart_ochirish.bat`** ni ishga tushiring.

> Noutbuk uxlab qolsa yoki qopqog'i yopilsa, agent javob bermaydi. Uzoqdan boshqarmoqchi bo'lsangiz:
> **Sozlamalar → Tizim → Quvvat** bo'limida "Uyqu rejimi"ni "Hech qachon" qiling (zaryadga ulanganda).

---

## Foydalanish

Oddiy so'z bilan yozing yoki gapiring:

- "Ish stolimda nima bor?"
- "Yuklanmalardagi eng oxirgi PDF faylni menga yubor"
- "Hujjatlar papkasidan 'shartnoma' degan faylni top va qisqacha mazmunini ayt"
- "Chrome'ni ochib YouTube'da Yulduz Usmonova qo'shiqlarini qo'y"
- "Ovozni 50 foizga tushir"
- "Ekranda nima ochiq?"
- "1 soatdan keyin kompyuterni o'chir"
- "Ertaga Samarqandda ob-havo qanday?"

**Buyruqlar:**

| Buyruq | Vazifasi |
|---|---|
| `/ekran` | Ekran rasmini yuboradi |
| `/holat` | Batareya, xotira, disk |
| `/ovoz` | Javoblarni har doim ovozli ham yuborish (yoqish/o'chirish) |
| `/stop` | Bajarilayotgan ishni to'xtatadi |
| `/yangi` | Suhbatni yangidan boshlaydi |
| `/qulf` | Kompyuterni darhol qulflaydi |

---

## Xavfsizlik

- **Faqat siz** boshqara olasiz. Boshqa odamlar botga yozsa, rad etiladi va bu `logs\agent.log` fayliga yoziladi.
- Quyidagi amallardan oldin bot sizdan **✅ Ha / ❌ Yo'q** so'raydi:
  - fayl yozish, ko'chirish, o'chirish (o'chirilgan fayl Korzinaga tushadi, butunlay yo'qolmaydi);
  - dasturni yopish;
  - kompyuterni o'chirish, qayta yoqish, uxlatish;
  - PowerShell buyruqlari (faqat o'qiydigan oddiy `Get-...` buyruqlari bundan mustasno);
  - har bir topshiriqda ekranni boshqarishni boshlash.
- 3 daqiqa ichida javob bermasangiz, amal bekor qilinadi.
- Agent pul to'lash, sizning nomingizdan xabar yoki email yuborish, parol kiritishdan oldin to'xtab, sizdan so'raydi.
- **Favqulodda to'xtatish:** sichqonchani ekranning **chap yuqori burchagiga** olib boring yoki Telegram'da `/stop` yozing.
- `.env` faylida kalitlaringiz bor. Uni hech kimga bermang va internetga yuklamang.
- Barcha amallar `logs\agent.log` fayliga yoziladi.

> ⚠️ **Muhim:** agent haqiqiy kompyuteringizni boshqaradi. Anthropic ekranni boshqarish uchun alohida, cheklangan kompyuter yoki virtual mashinani tavsiya qiladi. Shaxsiy noutbukda ishlatsangiz, tasdiq so'rovlarini diqqat bilan o'qing. Muhim hisoblar (bank, pochta) ochiq turgan paytda ekranni boshqarishga ruxsat bermang.

---

## Qo'shimcha sozlamalar (`.env` faylida)

| Sozlama | Ma'nosi |
|---|---|
| `CLAUDE_MODEL` | `claude-sonnet-5-5` (standart), `claude-opus-5-5`, `claude-haiku-5-5` |
| `CLAUDE_EFFORT` | `low`, `medium` (standart), `high`, `xhigh`, `max`. Qanchalik yuqori bo'lsa, shuncha aqlliroq, lekin sekinroq va qimmatroq |
| `TTS_VOICE` | Javob ovozi: `uz-UZ-MadinaNeural` (ayol), `uz-UZ-SardorNeural` (erkak), `ru-RU-SvetlanaNeural` |
| `WHISPER_MODEL` | Nutqni tanish: `base` (tez), `small` (standart), `medium` (aniqroq, sekinroq) |
| `VOICE_LANGUAGE` | Ovozli xabar tili: `uz`, `ru`, `en` yoki `auto` |
| `MAX_STEPS` | Bitta topshiriqdagi eng ko'p qadamlar soni (standart 60) |

## Muammolar

| Muammo | Yechim |
|---|---|
| "Python topilmadi" | Python'ni qayta o'rnating va "Add python.exe to PATH" belgisini qo'ying |
| Bot javob bermayapti | Qora oyna ochiqmi? `.env` dagi token to'g'rimi? `logs\agent.log` ni ko'ring |
| "API kaliti noto'g'ri" | `ANTHROPIC_API_KEY` ni tekshiring, console.anthropic.com da hisobda mablag' bormi |
| O'zbekcha ovoz yaxshi tushunilmayapti | `WHISPER_MODEL=medium` qiling yoki aniqroq gapiring. Rus tilida yaxshiroq tushunadi |
| Ekranda noto'g'ri joyni bosyapti | Bir nechta monitor bo'lsa, faqat asosiy monitor ishlatiladi |

## Tuzilishi

```
noutbuk-agent/
├── bot.py              Telegram bot (kirish nuqtasi)
├── agent/
│   ├── brain.py        Claude bilan suhbat va asboblarni chaqirish sikli
│   ├── tools.py        Fayllar, dasturlar, PowerShell, quvvat boshqaruvi
│   ├── computer.py     Ekranni ko'rish, sichqoncha va klaviatura
│   ├── voice.py        Ovoz → matn (Whisper), matn → ovoz (Edge TTS)
│   └── config.py       .env sozlamalari
├── ishga_tushirish.bat
├── avtostart_yoqish.bat / avtostart_ochirish.bat
└── .env.example
```

@md_stars_bot — Telegram Stars sotadigan bot
=============================================

HOZIRGI HOLAT (2-bosqich)
- Mijoz Stars miqdori va username'ni tanlaydi, bot karta va aniq summani ko'rsatadi.
- Pul tushganda bot @CardXabarBot xabarini o'qib, buyurtmani O'ZI tasdiqlaydi.
- Stars'ni hozircha SIZ qo'lda yuborasiz va botdagi «✅ Stars yuborildi» tugmasini bosasiz.
- Avtomatik Stars yuborish (PayStars) keyingi bosqichda qo'shiladi.

MAXFIY FAYLLAR — hech kimga bermang, chatga yozmang, GitHub'ga yuklamang:
  .env            (token va kalitlar)
  cardxabar.session  (Telegram akkauntingizga kirish kaliti! Parol bilan teng)
  stars.db        (buyurtmalar bazasi)


O'RNATISH (bir marta)
---------------------

1-qadam. Python o'rnating
  https://www.python.org/downloads/ dan yuklab oling.
  O'rnatishda pastdagi «Add python.exe to PATH» belgisini ALBATTA qo'ying.

2-qadam. Bot papkasini kompyuterga oling
  GitHub sahifasida yashil «Code» tugmasi -> «Download ZIP».
  ZIP ichidagi stars-bot papkasini masalan C:\stars-bot ga chiqarib qo'ying.

3-qadam. Kerakli ma'lumotlarni to'plang
  a) BOT_TOKEN: Telegram'da @BotFather -> /mybots -> @md_stars_bot -> «API Token».
  b) ADMIN_ID: @userinfobot ga /start yozing, u sizning raqamli ID'ingizni ko'rsatadi.
  c) TG_API_ID va TG_API_HASH: https://my.telegram.org ga telefon raqamingiz bilan kiring
     -> «API development tools» -> ilova yarating (nomi istalgan) -> api_id va api_hash.
  d) CARD_NUMBER va CARD_LAST4: mijozlar pul o'tkazadigan Uzcard karta.

4-qadam. .env faylini yarating
  env.txt ni Bloknot (Notepad) bilan oching, qiymatlarni yozing.
  «Файл -> Сохранить как», fayl turi: «Все файлы (*.*)», nomi: .env
  (Diqqat: nomi «.env.txt» bo'lib qolmasin.)

5-qadam. Telegram akkauntingizga ulaning va CardXabar ID'sini oling
  cardxabar_korish.bat ni ikki marta bosing.
  Qora oyna telefon raqamingizni, keyin Telegram yuborgan kodni so'raydi.
  Ularni FAQAT shu oynaga o'zingiz yozasiz.
  Oyna «CARDXABAR_BOT_ID=...» qatorini ko'rsatadi — uni .env ga yozing.
  Oyna oxirgi 20 ta xabarni yashirin ko'rinishda (raqamlar X bilan) chiqaradi.
  Shu matnni nusxalab Claude'ga yuboring — parser haqiqiy formatga moslanadi.
  Yuborishdan oldin o'qib chiqing: ism yoki shaxsiy narsa qolgan bo'lsa, o'chiring.


ISHGA TUSHIRISH
---------------
  start.bat ni ikki marta bosing. Qora oyna ochiq turgan vaqtda bot ishlaydi.
  Botga «🤖 Bot ishga tushdi» xabari keladi.
  Oynani yopsangiz, bot to'xtaydi. Qayta yoqsangiz, o'tkazib yuborgan to'lovlarni o'qib chiqadi.


ADMIN BUYRUQLARI (faqat ADMIN_ID egasi uchun)
---------------------------------------------
  /admin      holat: narx, karta, buyurtmalar, CardXabar o'qish ishlayaptimi
  /narx 210   1 Stars narxini o'zgartirish (so'mda)
  /karta ...  mijozlarga ko'rsatiladigan kartani o'zgartirish
  /pauza      yangi buyurtmalarni to'xtatish
  /davom      yangi buyurtmalarni qayta yoqish
  /tolangan   to'langan, lekin Stars yuborilmagan buyurtmalar

  Har to'langan buyurtma uchun sizga xabar keladi:
  «✅ Stars yuborildi» yoki «↩️ Pulni qaytardim» tugmasini bosasiz.


QANDAY HIMOYALANGAN
-------------------
  - Faqat @CardXabarBot'ning o'zi yuborgan xabar hisobga olinadi (raqamli ID bo'yicha).
    Forward qilingan, tahrirlangan, o'zingiz yozgan xabarlar hisobga olinmaydi.
  - Faqat ➕ kirim, UZS va CARD_LAST4 kartasi. ➖ chiqim va balans hech qachon to'lov emas.
  - Summa so'migacha aniq bo'lishi kerak. Har buyurtma summasi 24 soat ichida takrorlanmaydi.
  - To'lanmagan buyurtma 1 soatda yopiladi. Yopilgandan keyin tushgan pul avtomatik
    bajarilmaydi — sizga xabar keladi.
  - Mos buyurtma topilmasa yoki xabar tushunarsiz bo'lsa — sizga xabar keladi.
  - CardXabar o'qish 2 daqiqadan ko'proq uzilsa, yangi buyurtmalar to'xtaydi va sizga xabar keladi.
  - Bot mijozga pulni o'zi qaytarmaydi.
  - Bot sizning Telegram akkauntingizdan faqat @CardXabarBot chatini o'qiydi va hech kimga yozmaydi.


TESTLAR (ixtiyoriy)
-------------------
  venv\Scripts\python -m pip install -r requirements-test.txt
  venv\Scripts\python -m pytest

Yordam: @maxmarajab0v

# Shara-Bara Mall — sayt xarajatlari

Bu yerda saytni internetga chiqarish va yuritish qancha turishi taxminan yozilgan.
Narxlar 2026-yil dekabrida ochiq manbalardan olingan va **o‘zgarishi mumkin**: to‘lashdan oldin xizmat ko‘rsatuvchining o‘z saytida tekshiring.

## Qisqacha

| Nima | Qancha | Qachon to‘lanadi |
|---|---|---|
| Server (hosting) | **≈ 140 000–200 000 so‘m/oy** (O‘zbekistondagi VPS) yoki **≈ 6 €/oy** (xorijiy VPS) | har oy |
| Domen (masalan, `sharabara.uz`) | `.uz` uchun mahalliy registratorda narxni tekshiring; xalqaro registratorlarda ≈ 100 $/yil | har yili |
| SSL sertifikat (https, “qulf” belgisi) | **bepul** (Let’s Encrypt) | — |
| Telegram bot (buyurtma xabarlari) | **bepul** | — |
| Click / Payme orqali onlayn to‘lov | har bir to‘lovdan **komissiya** (foizi shartnomada belgilanadi) | har to‘lovda |
| SMS orqali tasdiqlash (ixtiyoriy) | har bir SMS uchun to‘lov (provayderdan so‘rang) | ishlatganingizda |
| Mahsulot rasmlari | o‘zingiz telefonda suratga olsangiz — bepul | — |

**Eng arzon ishonchli variant:** O‘zbekistondagi VPS + `.uz` domen. Oyiga taxminan 140–200 ming so‘m, yiliga bir marta domen to‘lovi.

## 1. Server (hosting) — 3 ta variant

### A. O‘zbekistondagi VPS — tavsiya etiladi
- Narxi: **≈ 140 000–200 000 so‘m/oy**. Misollar: Billur CloudServer 1 — 140 300 so‘m/oy, Ahost VDS Cloud 50 — 200 000 so‘m/oy (narxlar katalog saytlaridan olingan, eskirgan bo‘lishi mumkin).
- Afzalligi: server Toshkentda, sayt O‘zbekistondagi mijozlar uchun tez ochiladi (TAS-IX tarmog‘i). Mijozlar ma’lumotlari ham O‘zbekistonda qoladi.
- Ma’lumotlar bazasi (SQLite) va yuklangan rasmlar serverning o‘zida saqlanadi, qo‘shimcha xizmat kerak emas.

### B. Xorijiy VPS (masalan, Hetzner, Germaniya)
- Narxi: **≈ 6 €/oy** (Hetzner CX23, IPv4 manzil bilan; ayrim manbalarga ko‘ra bu tarif vaqtincha buyurtma qilinmayapti).
- Arzonroq, lekin server uzoqda — O‘zbekistonda sayt biroz sekinroq ochilishi mumkin.
- Shaxsiy ma’lumotlar qonunini hisobga oling (pastda, 5-band).

### C. Vercel (Next.js ishlab chiquvchilarining xostingi)
- **Bepul “Hobby” tarifi faqat shaxsiy, notijorat loyihalar uchun.** Internet-do‘kon tijorat loyihasi, shuning uchun **Pro tarif kerak: 20 $/oy** (har bir jamoa a’zosi uchun).
- Vercel’da SQLite ishlamaydi va yuklangan rasmlar saqlanib qolmaydi. Shuning uchun qo‘shimcha kerak bo‘ladi: tashqi PostgreSQL baza (masalan, Neon) va rasmlar uchun xotira (Vercel Blob). Ikkalasida ham kichik do‘konga yetadigan bepul limit bor, oshsa pullik.
- Afzalligi: serverni boshqarish shart emas. Kamchiligi: qimmatroq, server xorijda.

## 2. Domen
- `.uz` domenlarni UZINFOCOM ro‘yxatga oladi. Mahalliy registratorlarda (ahost.uz, webname.uz va boshqalar) narx so‘mda, ularning saytida tekshiring.
- Xalqaro registratorlarda `.uz` qimmat: INWX — 100,74 $/yil, Hosterion — 126 €/yil. Shuning uchun mahalliy registratordan olish ma’qul.
- `.uz` domenni ro‘yxatdan o‘tkazish uchun O‘zbekistonda yashash yoki faoliyat yuritish talab qilinadi.

## 3. Onlayn to‘lov (Click, Payme)
- Ulanish uchun tadbirkor (YaTT yoki MChJ) sifatida to‘lov tizimi bilan shartnoma tuziladi.
- Har bir to‘lovdan komissiya olinadi. Foiz ochiq e’lon qilinmaydi, shartnomada belgilanadi: Payme Business va Click merchant bo‘limidan so‘rang.
- Demo-versiyada Click va Payme uchun joy tayyor (“Tez orada” deb turibdi). Shartnoma bo‘lgach, ulab beramiz.

## 4. Bepul qismlar
- **SSL sertifikat** (https) — Let’s Encrypt orqali bepul, avtomatik yangilanadi.
- **Telegram bot** — bepul. Har bir yangi buyurtma darhol sizning Telegram’ingizga keladi.
- **Dastur kodi** — Next.js, Prisma, Tailwind CSS: hammasi bepul va ochiq kodli.

## 5. Mijozlar ma’lumotlari va qonun
- “Shaxsga doir ma’lumotlar to‘g‘risida”gi qonunning 27¹-moddasi ilgari O‘zbekiston fuqarolari ma’lumotlarini faqat O‘zbekistondagi serverlarda saqlashni talab qilgan.
- 2026-yil 27-martdan kuchga kirgan o‘zgarishlarga (O‘RQ-1125) ko‘ra, majburiy mahalliy saqlash biometrik, genetik va telekom ma’lumotlariga qoldirilgan. Boshqa ma’lumotlarni (ism, telefon, manzil) chet elda saqlash **ma’lum shartlar bajarilganda** mumkin.
- Eng xavfsiz yo‘l — **O‘zbekistondagi server** (A variant). Xorijiy serverni tanlasangiz, shartlarni yurist bilan aniqlashtiring.

## Manbalar
- Vercel Hobby tarifi (faqat notijorat): https://vercel.com/docs/plans/hobby
- Vercel narxlari (Pro — 20 $/oy): https://vercel.com/pricing
- Ahost.uz VDS Cloud 50 tarifi: https://www.whtop.com/plans/ahost.uz/98799
- Billur CloudServer 1 tarifi: https://www.whtop.com/plans/billur.com/98458
- Hetzner CX23 narxi: https://betterstack.com/community/guides/web-servers/hetzner-cloud-review/
- `.uz` domen narxi (INWX): https://inwx.com/en/uz-domain
- `.uz` domen narxi (Hosterion): https://hosterion.com/domains/uz
- Shaxsiy ma’lumotlarni chet elda saqlashga ruxsat (2026): https://kun.uz/ru/news/2026/03/28/xraneniye-nekotoryx-personalnyx-dannyx-za-predelami-uzbekistana-razresheno
- Shaxsiy ma’lumotlar qonuni o‘zgarishlari: https://www.spot.uz/ru/2026/03/27/personal-data/

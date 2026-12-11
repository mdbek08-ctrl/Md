# Shara-Bara Mall — internet-do‘kon (demo)

Bu papkada **Shara-Bara Mall** universal do‘koni uchun saytning **demo-versiyasi** joylashgan.
Demo dizaynni va asosiy imkoniyatlarni ko‘rib chiqish uchun mo‘ljallangan. Ma’qul bo‘lsa, shu asosda to‘liq sayt quriladi (Next.js + Prisma + Telegram bot).

> Eski `Shveyniy.uz` loyihasi (repozitoriy ildizidagi fayllar) alohida loyiha. Bu papka unga hech qanday ta’sir qilmaydi.

## Demoda nimalar bor

**Mijoz uchun**
- Bosh sahifa: aksiyalar slayderi, kategoriyalar, “Yangi mahsulotlar”, “Ko‘p sotilganlar”, “Chegirmadagi mahsulotlar”
- Katalog: kategoriya va subkategoriyalar; narx, brend va mavjudligi bo‘yicha filtr; saralash (ommabop / arzon / qimmat / yangi); sahifalash
- Qidiruv: yozayotganda takliflar chiqadi, lotin va kirill yozuvida ishlaydi
- Mahsulot sahifasi: rasmlar galereyasi, eski narx ustidan chizilgan chegirma, tavsif, xususiyatlar jadvali, o‘lcham va rang tanlash, omborda bor/yo‘qligi, o‘xshash mahsulotlar
- Savat (brauzerda saqlanadi), buyurtma berish (+998 raqam tekshiriladi), buyurtma raqami bilan “qabul qilindi” sahifasi
- Ro‘yxatdan o‘tish, kirish va “Mening buyurtmalarim”
- “Biz haqimizda”, “Aloqa”, “Yetkazib berish va qaytarish” sahifalari
- O‘zbek va rus tillari (yuqoridagi UZ / RU tugmasi), telefonda pastki menyu

**Admin panel** (saytda “Admin panelni ko‘rish” havolasi, demo parol: `admin`)
- Statistika: bugungi va oylik buyurtmalar soni va summasi, 14 kunlik grafik, omborda kam qolganlar
- Buyurtmalar: holatlar Yangi → Tasdiqlangan → Yetkazilmoqda → Bajarildi / Bekor qilindi; Telegram’ga boradigan xabar ko‘rinishi
- Mahsulotlar: qo‘shish, tahrirlash, o‘chirish, rasm yuklash, o‘lcham va ranglar, qoldiqni tez o‘zgartirish
- Kategoriyalar, bannerlar, Excel/CSV orqali ko‘p mahsulotni birdaniga yuklash, do‘kon sozlamalari

**Demoning cheklovlari:** hamma narsa faqat siz ochgan brauzerda saqlanadi, buyurtmalar hech qayerga yuborilmaydi, Telegram xabari faqat ko‘rinish sifatida ko‘rsatiladi.
Mahsulot rasmlari — DummyJSON ochiq test xizmatidan olingan vaqtinchalik namunalar, narxlar ham namunaviy. To‘liq saytda o‘z rasmlaringiz va narxlaringiz bo‘ladi.

## Demoni kompyuterda ochish

Odatda buning keragi yo‘q: demo havola orqali ochiladi. Lekin kompyuterda ko‘rmoqchi bo‘lsangiz:

1. Kompyuteringizga [Node.js](https://nodejs.org) o‘rnating (“LTS” versiyasi).
2. **Terminal** oching. Windows’da: Pusk → “PowerShell” deb yozing. Mac’da: Launchpad → “Terminal”.
3. Terminalda shu papkaga o‘ting (yo‘lni o‘zingizniki bilan almashtiring):

```bash
cd Md/shara-bara/demo
```

4. Saytni ishga tushiring:

```bash
npx --yes serve -l 5173 .
```

5. Brauzerda oching: http://localhost:5173

## Mijozga ko‘rsatish

Tayyor sayt `shara-bara-sayt.zip` arxivida (uni yaratish: `demo` papkasida `npm run dist`).

**1-usul — o‘z havolangiz bilan, bepul (Netlify):**
1. https://app.netlify.com/drop sahifasini oching va bepul hisob oching.
2. `shara-bara-sayt.zip` faylini ochmasdan, to‘g‘ridan-to‘g‘ri sahifadagi ramkaga sichqoncha bilan sudrab tashlang
   (yoki “file” havolasini bosib, shu zip faylni tanlang).
3. Bir necha soniyada `https://...netlify.app` havolasi paydo bo‘ladi — shuni mijozga yuborasiz.
4. Nomini chiroyli qilish: Site configuration → Change site name → masalan `sharabara-demo`.
   Havola `https://sharabara-demo.netlify.app` bo‘ladi.

**2-usul — internetsiz, o‘z kompyuteringizda:** arxivni oching va `index.html` faylini ikki marta bosing — sayt brauzerda ochiladi.

## Dasturchi uchun: fayllar tuzilishi

```
shara-bara/
├── XARAJATLAR.md        hosting, domen va boshqa xarajatlar
└── demo/
    ├── index.html       sahifa qobig‘i
    ├── data.js          kategoriyalar, mahsulotlar, bannerlar (uz/ru) — keyin Prisma seed bo‘ladi
    ├── app.js           yig‘ilgan skript (src/js dan avtomatik)
    ├── styles.css       yig‘ilgan Tailwind CSS
    ├── icons.js         Lucide ikonkalari
    ├── img/p/           mahsulot rasmlari (WebP)
    └── src/
        ├── input.css    Tailwind manbasi: ranglar, shrift
        ├── js/          1-core (yordamchilar, savat), 2-shop (mijoz sahifalari),
        │                3-admin (admin panel), 4-boot (marshrutlar, hodisalar)
        ├── build-js.mjs, build-icons.mjs
```

O‘zgartirgandan keyin qayta yig‘ish (terminalda, `demo` papkasida):

```bash
npm install
```

```bash
npm run build
```

## Keyingi qadamlar (demo ma’qul bo‘lsa)

1. Asosiy sayt va katalog — Next.js (App Router) + TypeScript + Tailwind, Prisma + SQLite
2. Savat va buyurtma — server tomonida tekshiruv, buyurtmalar bazada
3. Admin panel — parol `.env` faylida, rasmlar serverga yuklanadi
4. Telegram bot — yangi buyurtma darhol xabar bo‘lib keladi; botni yaratish bo‘yicha qadam-baqadam yo‘riqnoma
5. SEO va optimizatsiya — meta teglar, Open Graph, sitemap.xml, robots.txt, schema.org, `/katalog/kiyim-kechak` kabi URL’lar

Keyinroq aniqlanadigan narsalar: Telegram username, ish vaqti, domen, yetkazib berish narxi.

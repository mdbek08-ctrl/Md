# Saytni shveyniy.uz domenida ishga tushirish

Umumiy yo'l to'rt qadam: **domen → server → DNS → o'rnatish skripti**. Skript qolganini o'zi qiladi:
Node.js, nginx, bepul SSL (HTTPS), avtomatik ishga tushish va har kungi zaxira nusxa.

Kerak bo'ladi: ~1 soat vaqt (DNS yangilanishini kutish bundan tashqari), pasport ma'lumotlari (domen uchun)
va bank kartasi (domen va server to'lovi uchun).

---

## 1. Domen: shveyniy.uz

`.uz` domenlarini faqat **akkreditatsiyadan o'tgan registratorlar** sotadi. Ularning ro'yxati
.uz zonasi ma'muri **cctld.uz** saytida. Istalgan birini tanlang (narxi va xizmati har xil).

- Ro'yxatdan o'tishda **to'liq ism-sharif** (yoki kompaniya nomi) kerak, ba'zida pasport nusxasi so'raladi.
- Registrator **NS (DNS) serverlarni** so'raydi — registratorning o'z DNS serverlarini tanlang
  (keyin 3-qadamdagi yozuvlarni o'sha registrator panelida qo'shasiz).
- Domen muddatini **o'z vaqtida uzaytiring** (avto-uzaytirishni yoqing): `.uz` domeni to'lanmasa,
  muddati tugashidan biroz oldin o'chirilishi mumkin.

## 2. Server (VPS)

- Tizim: **Ubuntu 24.04 LTS** (22.04 ham bo'ladi).
- Boshlash uchun yetarli: **1 vCPU, 1–2 GB RAM, 20 GB disk**.
- Server **O'zbekistondagi data-markazda** bo'lgani ma'qul: sayt mijozlarga tezroq ochiladi, buyurtmalardagi
  shaxsiy ma'lumotlar (ism, telefon, manzil) ham mamlakat ichida saqlanadi.
- Provayder sizga **IP manzil** va **root paroli** (yoki SSH kalit) beradi. Quyidagi buyruqlarda
  `SERVER_IP` o'rniga shu IP manzilni yozing.

## 3. DNS: domenni serverga ulash

Registrator panelida domeningizga ikkita **A yozuvi** qo'shing:

| Turi | Nomi (Host) | Qiymati       |
|------|-------------|---------------|
| A    | `@`         | `SERVER_IP`   |
| A    | `www`       | `SERVER_IP`   |

Yozuvlar 15 daqiqadan bir necha soatgacha tarqaladi. Tekshirish (kompyuteringizda):

```
nslookup shveyniy.uz
```

Javobda serveringiz IP manzili chiqsa — tayyor.

## 4. O'rnatish

Kompyuteringizdan serverga ulaning (Windows'da PowerShell, macOS/Linux'da Terminal):

```
ssh root@SERVER_IP
```

Serverda quyidagilarni ketma-ket bajaring:

```
apt-get update && apt-get install -y git
git clone https://github.com/mdbek08-ctrl/Md.git
cd Md
sudo bash deploy/setup.sh
```

Skript bir nechta savol beradi (Enter bosilsa qavs ichidagi qiymat olinadi):

| Savol | Nima yozish kerak |
|-------|-------------------|
| Domen | Enter (`shveyniy.uz`) |
| Sayt nomi | Enter (`Shveyniy.uz`) yoki boshqa nom — keyin admin paneldan ham o'zgartirsa bo'ladi |
| Email | SSL sertifikat haqidagi xabarlar uchun (ixtiyoriy) |
| Bosh admin telefoni | O'zingizning raqamingiz, masalan `+998901234567` — admin panelga shu bilan kirasiz |
| Parol | Kamida 8 belgi. Bo'sh qoldirsangiz skript o'zi yaratib, oxirida ko'rsatadi |
| Namuna mahsulotlar | `yo'q` — haqiqiy do'kon uchun (`ha` desangiz sinov mahsulotlari qo'shiladi) |

3–5 daqiqadan keyin skript sayt manzili va admin login ma'lumotlarini ko'rsatadi.

> DNS hali tarqalmagan bo'lsa, skript saytni HTTPS'siz o'rnatadi va ogohlantiradi.
> DNS tayyor bo'lgach `sudo bash deploy/setup.sh` ni qayta ishga tushiring — SSL qo'shiladi.

Skript nima qiladi:

- Node.js 24, nginx, certbot o'rnatadi; server vaqtini Toshkentga qo'yadi.
- Saytni `/opt/shveyniy` ga joylaydi va `shveyniy` nomli xizmat qilib ishga tushiradi
  (server qayta yuklansa yoki sayt to'xtab qolsa, o'zi qayta yonadi).
- `shveyniy.uz` va `www.shveyniy.uz` uchun bepul Let's Encrypt sertifikatini oladi (o'zi yangilanib turadi),
  `http://` va `www.` manzillarni `https://shveyniy.uz` ga yo'naltiradi.
- Har kuni soat 03:30 da baza va rasmlarning zaxira nusxasini oladi (14 kun saqlanadi).

## 5. Ishga tushirgandan keyin — albatta qiling

`https://shveyniy.uz/admin` ga kiring va:

1. **Sozlamalar** — telefon raqamlar, manzil, ish vaqti, Telegram/Instagram havolalari, dollar kursi.
   Hozir u yerda namuna qiymatlar turibdi — mijozlar ularni ko'radi, shuning uchun birinchi navbatda almashtiring.
2. **Mahsulotlar** — haqiqiy mahsulotlarni rasmlari, narxi va qoldig'i bilan qo'shing
   (kategoriyalar va brendlar tayyor turibdi, keraklisini qo'shing yoki o'chiring).
3. **Bannerlar** — bosh sahifadagi katta slaydlar (rasm, matn, havola).
4. **Foydalanuvchilar** — kerak bo'lsa boshqa adminlarni qo'shing.
5. **Matnlar**: ma'lumot sahifalari (Biz haqimizda, Yetkazib berish va to'lov, Kafolat, Savollar),
   bosh sahifadagi tavsif bloklari va "3 yilgacha kafolat" yozuvi hozircha namuna matn. Kafolat muddati,
   yetkazib berish shartlari va narxi kabi o'z shartlaringizni yozib yuboring — moslab beramiz.

## Yangilash (saytga o'zgarish kiritilganda)

```
ssh root@SERVER_IP
cd Md && git pull
sudo bash deploy/setup.sh
```

Savol berilmaydi; baza, yuklangan rasmlar va sozlamalar saqlanib qoladi.

## Zaxira nusxalar

Nusxalar serverda: `/var/backups/shveyniy/` (masalan `2026-12-20_0330.tar.gz`). Server buzilsa ham
yo'qolmasligi uchun vaqti-vaqti bilan kompyuteringizga ham yuklab oling:

```
scp root@SERVER_IP:/var/backups/shveyniy/*.tar.gz .
```

Qo'lda nusxa olish: `sudo bash /opt/shveyniy/deploy/backup.sh /opt/shveyniy /var/backups/shveyniy`

Nusxadan tiklash (serverda):

```
sudo systemctl stop shveyniy
sudo mkdir -p /tmp/tiklash && sudo tar -xzf /var/backups/shveyniy/NUSXA.tar.gz -C /tmp/tiklash
sudo cp /tmp/tiklash/shop.db /opt/shveyniy/data/shop.db
sudo rm -f /opt/shveyniy/data/shop.db-wal /opt/shveyniy/data/shop.db-shm
sudo cp -r /tmp/tiklash/uploads/. /opt/shveyniy/public/uploads/
sudo chown -R shveyniy:shveyniy /opt/shveyniy/data /opt/shveyniy/public/uploads
sudo systemctl start shveyniy
```

## Muammo bo'lsa

| Buyruq | Nima uchun |
|--------|-----------|
| `systemctl status shveyniy` | Sayt ishlayaptimi |
| `journalctl -u shveyniy -n 100` | Saytning oxirgi xabarlari va xatolari |
| `sudo systemctl restart shveyniy` | Saytni qayta ishga tushirish |
| `sudo nginx -t` | nginx sozlamasini tekshirish |
| `sudo certbot certificates` | SSL sertifikat holati va muddati |

Sozlamalar fayli: `/etc/shveyniy.env` (sessiya kaliti shu yerda — hech kimga bermang).

## Bilib qo'ying

- **Click / Payme**: hozir xaridor buyurtmada to'lov usulini tanlaydi, xolos — pul avtomatik yechilmaydi.
  Haqiqiy onlayn to'lov uchun Click yoki Payme bilan shartnoma (merchant) tuzish kerak, keyin ulab beriladi.
- **Huquqiy sahifalar**: onlayn savdo uchun "Ommaviy oferta" va "Maxfiylik siyosati" sahifalarini qo'shish tavsiya etiladi.
- **Kod ochiq**: GitHub repozitoriy hozir public. Unda parol yoki maxfiy kalit yo'q — ular serverning o'zida yaratiladi.

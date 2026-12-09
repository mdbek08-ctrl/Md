// Ma'lumot sahifalari (uz / ru / en). Matnni shu yerdan tahrirlash mumkin.
module.exports = {
  about: {
    title: ['Biz haqimizda', 'О нас', 'About us'],
    body: [
      `<p><b>{site}</b> — tikuv mashinalari, overloklar, kashta mashinalari va ularning ehtiyot qismlarini sotuvchi do'kon. Biz uy bekalaridan tortib yirik tikuv sexlarigacha — barcha mijozlarga xizmat ko'rsatamiz.</p>
       <ul><li>Janome, Brother, Juki, Jack, Singer va boshqa brendlar</li><li>1000 dan ortiq ehtiyot qismlar doim omborda</li><li>Ustalarimiz mashinani bepul sozlab beradi</li><li>Ulgurji xaridorlar uchun maxsus narxlar</li></ul>`,
      `<p><b>{site}</b> — магазин швейных машин, оверлоков, вышивальных машин и запчастей к ним. Мы обслуживаем всех — от домашних мастериц до крупных швейных цехов.</p>
       <ul><li>Janome, Brother, Juki, Jack, Singer и другие бренды</li><li>Более 1000 запчастей всегда на складе</li><li>Наши мастера бесплатно настроят машину</li><li>Специальные цены для оптовых покупателей</li></ul>`,
      `<p><b>{site}</b> is a store of sewing machines, overlockers, embroidery machines and their spare parts. We serve everyone — from home sewists to large garment workshops.</p>
       <ul><li>Janome, Brother, Juki, Jack, Singer and other brands</li><li>More than 1000 spare parts always in stock</li><li>Our technicians set up your machine for free</li><li>Special prices for wholesale buyers</li></ul>`
    ]
  },
  delivery: {
    title: ['Yetkazib berish va to‘lov', 'Доставка и оплата', 'Delivery and payment'],
    body: [
      `<h3>Yetkazib berish</h3><ul><li><b>Toshkent bo'ylab</b> — buyurtma kuni yoki ertasiga. 1 000 000 so'mdan ortiq buyurtmalarga bepul.</li><li><b>Viloyatlarga</b> — BTS yoki O'zbekiston pochtasi orqali, 1–3 kun.</li><li><b>Olib ketish</b> — do'konimizdan istalgan vaqtda ish soatlarida.</li></ul>
       <h3>To'lov</h3><ul><li>Naqd pul</li><li>Uzcard / Humo kartalari</li><li>Click va Payme</li><li>Muddatli to'lov — 12 oygacha</li></ul>`,
      `<h3>Доставка</h3><ul><li><b>По Ташкенту</b> — в день заказа или на следующий день. Бесплатно при заказе от 1 000 000 сум.</li><li><b>В регионы</b> — через BTS или Почту Узбекистана, 1–3 дня.</li><li><b>Самовывоз</b> — из нашего магазина в рабочее время.</li></ul>
       <h3>Оплата</h3><ul><li>Наличными</li><li>Картами Uzcard / Humo</li><li>Click и Payme</li><li>Рассрочка — до 12 месяцев</li></ul>`,
      `<h3>Delivery</h3><ul><li><b>Tashkent</b> — same or next day. Free for orders over 1 000 000 UZS.</li><li><b>Regions</b> — via BTS or Uzbekistan Post, 1–3 days.</li><li><b>Pickup</b> — from our store during working hours.</li></ul>
       <h3>Payment</h3><ul><li>Cash</li><li>Uzcard / Humo cards</li><li>Click and Payme</li><li>Installments — up to 12 months</li></ul>`
    ]
  },
  warranty: {
    title: ['Kafolat va qaytarish', 'Гарантия и возврат', 'Warranty and returns'],
    body: [
      `<p>Barcha tikuv mashinalariga 1 yildan 3 yilgacha rasmiy kafolat beriladi. Kafolat davrida nosozlik bo'lsa, servis markazimiz bepul ta'mirlaydi.</p><p>Mahsulotni 10 kun ichida, ishlatilmagan holda va qadoqi bilan qaytarish yoki almashtirish mumkin.</p>`,
      `<p>На все швейные машины действует официальная гарантия от 1 до 3 лет. При неисправности в гарантийный период наш сервис бесплатно отремонтирует машину.</p><p>Товар можно вернуть или обменять в течение 10 дней, если он не был в использовании и сохранена упаковка.</p>`,
      `<p>All sewing machines come with an official 1 to 3 year warranty. If something breaks during the warranty period, our service center repairs it for free.</p><p>Products can be returned or exchanged within 10 days if unused and in original packaging.</p>`
    ]
  },
  faq: {
    title: ['Ko‘p beriladigan savollar', 'Частые вопросы', 'FAQ'],
    // [savol, javob] — har biri [uz, ru, en]. Bosh sahifa va FAQ sahifasida chiqadi.
    items: [
      [['Mashinani sotib olishdan oldin sinab ko‘rsam bo‘ladimi?', 'Можно ли проверить машину перед покупкой?', 'Can I test a machine before buying?'],
        ['Ha, do‘konimizda istalgan mashinani sinab ko‘rishingiz mumkin. Ustamiz uni sozlab, ishlatishni ko‘rsatib beradi.', 'Да, любую машину можно проверить в нашем магазине. Мастер настроит её и покажет, как работать.', 'Yes, you can try any machine in our store. A technician will set it up and show you how it works.']],
      [['Ehtiyot qismni qanday tanlayman?', 'Как подобрать запчасть?', 'How do I choose a spare part?'],
        ['Mashinangiz modelini Telegram orqali yuboring — mos qismni topib beramiz.', 'Отправьте модель вашей машины в Telegram — подберём подходящую деталь.', 'Send your machine model on Telegram and we will find the right part.']],
      [['Muddatli to‘lov qanday ishlaydi?', 'Как работает рассрочка?', 'How do installments work?'],
        ['Pasport bilan rasmiylashtiriladi, 3, 6 yoki 12 oyga, boshlang‘ich to‘lovsiz.', 'Оформляется по паспорту на 3, 6 или 12 месяцев без первого взноса.', 'Arranged with your passport for 3, 6 or 12 months, with no down payment.']],
      [['Viloyatlarga yetkazib berasizmi?', 'Доставляете ли вы в регионы?', 'Do you deliver to the regions?'],
        ['Ha, BTS yoki O‘zbekiston pochtasi orqali 1–3 kunda. Toshkent bo‘ylab — buyurtma kuni yoki ertasiga.', 'Да, через BTS или Почту Узбекистана за 1–3 дня. По Ташкенту — в день заказа или на следующий день.', 'Yes, via BTS or Uzbekistan Post in 1–3 days. In Tashkent, the same or the next day.']],
      [['Kafolat qancha muddatga beriladi?', 'Какой срок гарантии?', 'How long is the warranty?'],
        ['Tikuv mashinalariga 1 yildan 3 yilgacha rasmiy kafolat beriladi. Kafolat davrida servis markazimiz bepul ta’mirlaydi.', 'На швейные машины действует официальная гарантия от 1 до 3 лет. В гарантийный период наш сервис ремонтирует бесплатно.', 'Sewing machines come with an official 1 to 3 year warranty. During the warranty our service center repairs them for free.']],
      [['Ulgurji xaridorlar uchun maxsus narx bormi?', 'Есть ли специальные цены для оптовых покупателей?', 'Are there special prices for wholesale buyers?'],
        ['Ha, tikuv sexlari va ulgurji xaridorlar uchun maxsus narxlar bor. Qo‘ng‘iroq qiling yoki Telegramda yozing.', 'Да, для швейных цехов и оптовых покупателей есть специальные цены. Позвоните нам или напишите в Telegram.', 'Yes, garment workshops and wholesale buyers get special prices. Call us or message us on Telegram.']]
    ]
  }
};

// Bosh sahifadagi "Kiyim turiga qarab uskuna tanlang" bo'limi.
// svg — kiyimning chizmasi (viewBox 0 0 400 440). Asosiy kontur rangi va qalinligi CSS orqali beriladi.
// spots — rasmdagi qizil nuqtalar: x, y (% da), op — operatsiya nomi [uz, ru, en],
// product — tavsiya qilinadigan mahsulot slug'i (topilmasa, cat kategoriyasidagi eng ommabop mahsulot olinadi).
const RED = '#d0202a';
const stitch = d => `<path d="${d}" fill="none" stroke="${RED}" stroke-dasharray="7 6"/>`;

module.exports = [
  {
    id: 'tshirt',
    name: ['Futbolka', 'Футболка', 'T-shirt'],
    svg: `
      <path d="M152 38C168 80 232 80 248 38L318 62C340 82 364 112 386 150L338 180C326 160 314 146 300 136L304 404C236 414 164 414 96 404L100 136C86 146 74 160 62 180L14 150C36 112 60 82 82 62Z"/>
      <path d="M152 38Q200 54 248 38C232 80 168 80 152 38Z" fill="#dfe2e6"/>
      <path d="M157 46C174 92 226 92 243 46" fill="none"/>
      ${stitch('M376 141L330 169M24 141L70 169M100 390C166 400 234 400 300 390M252 47L316 69')}`,
    spots: [
      { x: 71, y: 11.6, op: ['Yelka choki', 'Плечевой шов', 'Shoulder seam'], product: 'jack-e4s-industrial-overlock-4-thread', cat: 'overlok' },
      { x: 50, y: 18.2, op: ['Yoqani (bo‘yin) tikish', 'Втачивание горловины', 'Neckline binding'], product: 'janome-ml-744d-overlocker', cat: 'overlok' },
      { x: 89, y: 36.8, op: ['Yeng uchini bukish', 'Подгибка рукава', 'Sleeve hem'], product: 'jack-a4f-lockstitch-with-auto-trimmer', cat: 'sanoat' },
      { x: 75.5, y: 63.6, op: ['Yon choklar', 'Боковые швы', 'Side seams'], product: 'jack-e4s-industrial-overlock-4-thread', cat: 'overlok' },
      { x: 50, y: 90.5, op: ['Etakni bukish', 'Подгибка низа', 'Bottom hem'], product: 'juki-ddl-8100e-industrial-lockstitch', cat: 'sanoat' }
    ]
  },
  {
    id: 'shirt',
    name: ['Ko‘ylak', 'Рубашка', 'Shirt'],
    svg: `
      <path d="M150 42L178 28L222 28L250 42L322 66C344 120 362 220 380 322L346 334C334 250 318 190 302 150L304 410L96 410L98 150C82 190 66 250 54 334L20 322C38 220 56 120 78 66Z"/>
      <path d="M178 28Q200 38 222 28L200 58Z" fill="#dfe2e6"/>
      <path d="M200 58V410M214 76V410M118 150H166V196L142 208L118 196ZM376 304L344 316M24 304L56 316" fill="none"/>
      <path d="M200 58L178 28L150 42L164 96ZM200 58L222 28L250 42L236 96Z" fill="#fff"/>
      ${[112, 166, 220, 274, 328, 382].map(y => `<circle cx="207" cy="${y}" r="4.5" fill="#fff"/>`).join('')}
      ${stitch('M100 398H300M118 161H166M254 50L320 73')}`,
    spots: [
      { x: 58, y: 14.1, op: ['Yoqa tikish', 'Пришивание воротника', 'Collar'], product: 'juki-ddl-8100e-industrial-lockstitch', cat: 'sanoat' },
      { x: 51.75, y: 37.7, op: ['Tugma teshigi (petlya)', 'Петля для пуговицы', 'Buttonhole'], product: 'janome-excellent-stitch-300-computerized', cat: 'maishiy' },
      { x: 35.5, y: 40.5, op: ['Cho‘ntak qo‘yish', 'Настрочка кармана', 'Pocket'], product: 'jack-a4f-lockstitch-with-auto-trimmer', cat: 'sanoat' },
      { x: 90, y: 70.9, op: ['Manjet', 'Манжета', 'Cuff'], product: 'typical-gc6150m-industrial-machine', cat: 'sanoat' },
      { x: 75.75, y: 59.1, op: ['Yon choklarni yo‘rmash', 'Обмётка боковых швов', 'Overlocking side seams'], product: 'jack-e4s-industrial-overlock-4-thread', cat: 'overlok' }
    ]
  },
  {
    id: 'jeans',
    name: ['Jinsi shim', 'Джинсы', 'Jeans'],
    svg: `
      <path d="M106 34H294L298 72L320 420H224L203 180Q200 176 197 180L176 420H80L102 72Z"/>
      <path d="M102 72H298M200 72V160M104 92Q142 96 150 72M296 92Q258 96 250 72M122 30h10v52h-10ZM268 30h10v52h-10Z" fill="none"/>
      <circle cx="210" cy="53" r="6" fill="#fff"/>
      ${stitch('M214 72V140Q214 158 200 164M83 406H175M225 406H317M291 86L311 400')}`,
    spots: [
      { x: 38, y: 11.8, op: ['Kamar tikish', 'Притачивание пояса', 'Waistband'], product: 'jack-a4f-lockstitch-with-auto-trimmer', cat: 'sanoat' },
      { x: 53.5, y: 29.1, op: ['Zamok (shirinka) choki', 'Строчка гульфика', 'Fly stitching'], product: 'aurora-a-8600h-heavy-duty', cat: 'sanoat' },
      { x: 32, y: 20, op: ['Cho‘ntak', 'Карман', 'Pocket'], product: 'juki-ddl-8100e-industrial-lockstitch', cat: 'sanoat' },
      { x: 76.5, y: 68.2, op: ['Ichki choklarni yo‘rmash', 'Обмётка швов', 'Overlocking seams'], product: 'jack-e4s-industrial-overlock-4-thread', cat: 'overlok' },
      { x: 32.5, y: 92.3, op: ['Pochani bukish — jinsi ignasi', 'Подгибка низа — игла для джинсы', 'Leg hem — denim needle'], product: 'schmetz-jeans-needles-130-705h-j-100', cat: 'ignalar' }
    ]
  },
  {
    id: 'dress',
    name: ['Libos', 'Платье', 'Dress'],
    svg: `
      <path d="M146 30H176C186 64 214 64 224 30H254C258 80 266 120 282 150L344 410C260 432 140 432 56 410L118 150C134 120 142 80 146 30Z"/>
      <path d="M176 30Q200 40 224 30C214 64 186 64 176 30Z" fill="#dfe2e6"/>
      <path d="M118 150C170 162 230 162 282 150M172 88L178 142M228 88L222 142" fill="none"/>
      <g fill="none" stroke="${RED}">
        <circle cx="252" cy="300" r="6" fill="${RED}"/>
        <circle cx="252" cy="284" r="9"/><circle cx="266" cy="292" r="9"/><circle cx="266" cy="308" r="9"/>
        <circle cx="252" cy="316" r="9"/><circle cx="238" cy="308" r="9"/><circle cx="238" cy="292" r="9"/>
        <path d="M240 326C222 336 210 354 206 374M218 350C208 342 196 344 190 350C200 358 212 356 218 350"/>
        <circle cx="160" cy="250" r="4" fill="${RED}"/><circle cx="160" cy="240" r="6"/><circle cx="169" cy="253" r="6"/><circle cx="151" cy="253" r="6"/>
      </g>
      ${stitch('M62 398C140 416 260 416 338 398')}`,
    spots: [
      { x: 50, y: 12.7, op: ['Bo‘yin o‘yig‘ini ishlash', 'Обработка горловины', 'Neckline finishing'], product: 'brother-modern-37-sewing-machine', cat: 'maishiy' },
      { x: 50, y: 36.1, op: ['Belbog‘ choki', 'Шов по талии', 'Waist seam'], product: 'janome-1225s-sewing-machine', cat: 'maishiy' },
      { x: 63, y: 68.2, op: ['Kashta bezak', 'Вышивка', 'Embroidery'], product: 'brother-innov-is-m240ed-embroidery', cat: 'kashta' },
      { x: 28, y: 92.3, op: ['Etakni yo‘rmash', 'Обмётка подола', 'Hem overlocking'], product: 'janome-ml-744d-overlocker', cat: 'overlok' }
    ]
  }
];

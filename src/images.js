// Mahsulotlar uchun namuna SVG rasmlar generatori (haqiqiy rasmlar admin paneldan yuklanadi)
const fs = require('fs');
const path = require('path');

const wrap = (inner, bg = '#f6f6f8') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400">
<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="${bg}"/></linearGradient>
  <linearGradient id="sh" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<ellipse cx="200" cy="330" rx="150" ry="16" fill="#000" opacity=".07"/>
${inner}
</svg>`;

const shapes = {
  machine: (c, a) => wrap(`
  <rect x="60" y="250" width="280" height="70" rx="14" fill="${c}"/>
  <rect x="60" y="250" width="280" height="22" rx="10" fill="url(#sh)"/>
  <path d="M90 250 V120 a40 40 0 0 1 40 -40 H300 a40 40 0 0 1 40 40 V180 H290 V140 H150 V250 Z" fill="${c}"/>
  <path d="M100 240 V125 a30 30 0 0 1 30 -30 H300" stroke="#fff" stroke-opacity=".35" stroke-width="6" fill="none"/>
  <rect x="290" y="170" width="44" height="50" rx="8" fill="${a}"/>
  <rect x="306" y="220" width="6" height="34" fill="#9aa0a6"/>
  <rect x="300" y="248" width="20" height="5" rx="2" fill="#5f6368"/>
  <circle cx="110" cy="160" r="26" fill="#fff" opacity=".9"/><circle cx="110" cy="160" r="12" fill="${a}"/>
  <rect x="170" y="110" width="90" height="40" rx="8" fill="#fff" opacity=".92"/>
  <rect x="180" y="120" width="40" height="8" rx="4" fill="${a}"/><rect x="180" y="134" width="64" height="6" rx="3" fill="#c7c9cc"/>
  <rect x="60" y="300" width="280" height="8" fill="#000" opacity=".08"/>
  <circle cx="240" cy="72" r="12" fill="#fff" stroke="${c}" stroke-width="6"/>`),

  industrial: (c, a) => wrap(`
  <rect x="30" y="270" width="340" height="20" rx="4" fill="#c9a77a"/>
  <rect x="30" y="286" width="340" height="12" fill="#a8865b"/>
  <path d="M80 270 V150 a30 30 0 0 1 30 -30 H300 V200 H270 V160 H130 V270 Z" fill="${c}"/>
  <rect x="270" y="190" width="50" height="40" rx="6" fill="${c}"/>
  <rect x="290" y="230" width="7" height="34" fill="#9aa0a6"/>
  <circle cx="92" cy="140" r="34" fill="#3c4043"/><circle cx="92" cy="140" r="14" fill="${a}"/>
  <rect x="300" y="110" width="12" height="80" fill="#5f6368"/>
  <path d="M306 110 q-30 -40 10 -60" stroke="${a}" stroke-width="4" fill="none"/>
  <circle cx="320" cy="48" r="14" fill="${a}"/>
  <rect x="150" y="300" width="100" height="26" rx="5" fill="#3c4043"/>`),

  overlock: (c, a) => wrap(`
  <rect x="80" y="230" width="240" height="90" rx="20" fill="${c}"/>
  <rect x="80" y="230" width="240" height="26" rx="12" fill="url(#sh)"/>
  <rect x="110" y="170" width="160" height="70" rx="16" fill="${c}"/>
  ${[0, 1, 2, 3].map(i => `<rect x="${122 + i * 38}" y="90" width="8" height="80" fill="#9aa0a6"/><ellipse cx="${126 + i * 38}" cy="${150}" rx="16" ry="24" fill="${['#e53935', '#1e88e5', '#fdd835', '#43a047'][i]}"/>`).join('')}
  <rect x="110" y="86" width="160" height="10" rx="5" fill="#5f6368"/>
  <circle cx="290" cy="275" r="20" fill="#fff" opacity=".9"/><circle cx="290" cy="275" r="8" fill="${a}"/>
  <rect x="110" y="270" width="120" height="10" rx="5" fill="#fff" opacity=".5"/>`),

  embroidery: (c, a) => wrap(`
  <rect x="40" y="250" width="320" height="70" rx="14" fill="${c}"/>
  <path d="M70 250 V120 a40 40 0 0 1 40 -40 H310 a30 30 0 0 1 30 30 V180 H290 V140 H130 V250 Z" fill="${c}"/>
  <rect x="160" y="100" width="110" height="70" rx="8" fill="#202124"/>
  <path d="M190 140 q25 -30 50 0 q-25 30 -50 0" fill="${a}"/>
  <rect x="150" y="262" width="160" height="40" rx="6" fill="none" stroke="#5f6368" stroke-width="6"/>
  <path d="M200 282 l10 -10 l10 10 l10 -10 l10 10 l10 -10" stroke="${a}" stroke-width="4" fill="none"/>
  <rect x="300" y="175" width="30" height="40" rx="6" fill="${a}"/>`),

  needle: (c, a) => wrap(`
  ${[0, 1, 2, 3, 4].map(i => `<g transform="translate(${110 + i * 45} 70) rotate(${-8 + i * 4})">
    <rect x="-8" y="0" width="16" height="70" rx="3" fill="${c}"/>
    <rect x="-4" y="70" width="8" height="150" fill="#b0b4b9"/>
    <rect x="-1.5" y="80" width="3" height="16" rx="1.5" fill="#fff"/>
    <path d="M-4 220 L0 245 L4 220 Z" fill="#9aa0a6"/></g>`).join('')}
  <rect x="80" y="300" width="240" height="40" rx="8" fill="${a}"/>
  <text x="200" y="327" font-family="Arial" font-size="20" font-weight="700" fill="#fff" text-anchor="middle">NEEDLES</text>`),

  foot: (c, a) => wrap(`
  <rect x="180" y="60" width="40" height="110" rx="6" fill="#9aa0a6"/>
  <circle cx="200" cy="90" r="9" fill="#5f6368"/>
  <path d="M120 170 H280 a20 20 0 0 1 20 20 V230 H100 V190 a20 20 0 0 1 20 -20 Z" fill="#b0b4b9"/>
  <path d="M100 230 H320 l-30 40 H100 Z" fill="${c}"/>
  <rect x="190" y="232" width="20" height="38" fill="#fff" opacity=".6"/>
  <rect x="120" y="180" width="160" height="10" rx="5" fill="#fff" opacity=".5"/>
  <circle cx="300" cy="120" r="30" fill="${a}" opacity=".15"/>`),

  motor: (c, a) => wrap(`
  <rect x="90" y="140" width="200" height="130" rx="24" fill="${c}"/>
  ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${110 + i * 28}" y="150" width="12" height="110" rx="6" fill="#000" opacity=".12"/>`).join('')}
  <rect x="290" y="185" width="50" height="40" rx="6" fill="#9aa0a6"/>
  <circle cx="345" cy="205" r="22" fill="#5f6368"/><circle cx="345" cy="205" r="8" fill="#e8eaed"/>
  <rect x="120" y="90" width="110" height="50" rx="8" fill="#202124"/>
  <rect x="132" y="102" width="52" height="24" rx="4" fill="${a}"/>
  <text x="158" y="120" font-family="Arial" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">4500</text>
  <circle cx="210" cy="114" r="9" fill="#5f6368"/>`),

  bobbin: (c, a) => wrap(`
  ${[[140, 170], [260, 170], [200, 260]].map(([x, y]) => `<g>
    <circle cx="${x}" cy="${y}" r="62" fill="#cfd2d6"/><circle cx="${x}" cy="${y}" r="50" fill="${c}"/>
    ${[0, 1, 2, 3].map(k => `<circle cx="${x}" cy="${y}" r="${44 - k * 7}" fill="none" stroke="#fff" stroke-opacity=".25" stroke-width="2"/>`).join('')}
    <circle cx="${x}" cy="${y}" r="14" fill="#e8eaed"/><circle cx="${x}" cy="${y}" r="5" fill="#9aa0a6"/></g>`).join('')}`),

  scissors: (c, a) => wrap(`
  <g transform="rotate(-35 200 200)">
    <path d="M200 60 L212 200 L200 210 Z" fill="#c4c7cb"/><path d="M200 60 L188 200 L200 210 Z" fill="#dadce0"/>
    <circle cx="200" cy="205" r="7" fill="#5f6368"/>
    <path d="M195 210 L150 270" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <path d="M205 210 L250 270" stroke="${c}" stroke-width="14" stroke-linecap="round"/>
    <circle cx="140" cy="295" r="34" fill="none" stroke="${c}" stroke-width="14"/>
    <circle cx="260" cy="295" r="34" fill="none" stroke="${c}" stroke-width="14"/></g>`),

  thread: (c, a) => wrap(`
  ${[[110, '#e53935'], [170, c], [230, '#1e88e5'], [290, a]].map(([x, col]) => `<g>
    <rect x="${x - 26}" y="90" width="52" height="12" rx="4" fill="#d7ccc8"/>
    <rect x="${x - 22}" y="100" width="44" height="190" rx="10" fill="${col}"/>
    ${[0, 1, 2, 3, 4, 5, 6, 7].map(k => `<line x1="${x - 22}" y1="${115 + k * 22}" x2="${x + 22}" y2="${110 + k * 22}" stroke="#fff" stroke-opacity=".2" stroke-width="2"/>`).join('')}
    <rect x="${x - 30}" y="288" width="60" height="14" rx="4" fill="#d7ccc8"/></g>`).join('')}`),

  belt: (c, a) => wrap(`
  <ellipse cx="200" cy="200" rx="140" ry="90" fill="none" stroke="${c}" stroke-width="22"/>
  <ellipse cx="200" cy="200" rx="140" ry="90" fill="none" stroke="#fff" stroke-opacity=".2" stroke-width="4" stroke-dasharray="6 10"/>
  <circle cx="200" cy="200" r="40" fill="#9aa0a6"/><circle cx="200" cy="200" r="12" fill="${a}"/>`)
};

function generateProductImages(dir) {
  fs.mkdirSync(dir, { recursive: true });
  const variants = [
    ['machine-white', 'machine', '#eceff1', '#d32f2f'],
    ['machine-red', 'machine', '#e53935', '#263238'],
    ['machine-blue', 'machine', '#1e88e5', '#ffffff'],
    ['machine-pink', 'machine', '#ec407a', '#ffffff'],
    ['machine-gray', 'machine', '#78909c', '#ffca28'],
    ['industrial-green', 'industrial', '#43a047', '#d32f2f'],
    ['industrial-white', 'industrial', '#cfd8dc', '#1e88e5'],
    ['industrial-black', 'industrial', '#37474f', '#ffca28'],
    ['overlock-white', 'overlock', '#eceff1', '#d32f2f'],
    ['overlock-gray', 'overlock', '#90a4ae', '#ffffff'],
    ['embroidery-white', 'embroidery', '#eceff1', '#d32f2f'],
    ['needle-red', 'needle', '#d32f2f', '#263238'],
    ['needle-blue', 'needle', '#1e88e5', '#d32f2f'],
    ['foot-red', 'foot', '#d32f2f', '#d32f2f'],
    ['foot-gray', 'foot', '#607d8b', '#1e88e5'],
    ['motor-black', 'motor', '#37474f', '#43a047'],
    ['bobbin-gold', 'bobbin', '#c9a227', '#ffffff'],
    ['bobbin-silver', 'bobbin', '#90a4ae', '#ffffff'],
    ['scissors-red', 'scissors', '#d32f2f', '#000'],
    ['thread-set', 'thread', '#43a047', '#fdd835'],
    ['belt-black', 'belt', '#263238', '#d32f2f']
  ];
  for (const [name, type, c, a] of variants) {
    fs.writeFileSync(path.join(dir, name + '.svg'), shapes[type](c, a));
  }
}

module.exports = { generateProductImages };

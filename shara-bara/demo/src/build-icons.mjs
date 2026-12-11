// Lucide (ISC litsenziya) ikonkalaridan faqat kerakli qismini icons.js fayliga yig'adi.
// Ishga tushirish: npm run build:icons
import { readFileSync, writeFileSync } from 'node:fs';

const names = ['search','shopping-cart','user','house','layout-grid','phone','map-pin','clock','send','menu','x',
  'chevron-left','chevron-right','chevron-down','plus','minus','trash-2','truck','store','credit-card','banknote',
  'check','circle-check','sliders-horizontal','package','log-out','chart-column','image','upload','tag','list',
  'pencil','eye','rotate-ccw','shield-check','info','arrow-left','arrow-right','percent','lock','settings','copy',
  'file-spreadsheet','folder-tree','layout-dashboard','clipboard-list','badge-percent','globe','circle-alert',
  'external-link','wallet','gift','arrow-up','arrow-down','eye-off','user-plus','log-in','map','message-circle','shopping-bag','grip-vertical','star'];

const out = {};
for (const n of names) {
  const svg = readFileSync(new URL(`../node_modules/lucide-static/icons/${n}.svg`, import.meta.url), 'utf8');
  out[n] = svg.replace(/^[\s\S]*?<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '').replace(/\s*\n\s*/g, '').trim();
}
writeFileSync(new URL('../icons.js', import.meta.url),
  '// Avtomatik yaratilgan: src/build-icons.mjs (Lucide ikonkalari, ISC litsenziya)\nwindow.ICONS=' + JSON.stringify(out) + ';\n');
console.log('icons:', Object.keys(out).length);

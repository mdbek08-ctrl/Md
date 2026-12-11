// Saytni boshqa joyga (hosting) qo'yish uchun tayyor papka va zip yaratadi.
// Ishga tushirish: npm run dist  →  ../shara-bara-sayt.zip
import { cpSync, rmSync, mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
const root = new URL('../', import.meta.url).pathname;
const out = root + 'dist/shara-bara-sayt/';
rmSync(root + 'dist', { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const f of ['index.html', 'styles.css', 'app.js', 'data.js', 'icons.js', 'img']) cpSync(root + f, out + f, { recursive: true });
const zip = root + '../shara-bara-sayt.zip';
rmSync(zip, { force: true });
execFileSync('zip', ['-qr', '-X', zip, '.'], { cwd: out }); // index.html arxivning ildizida — Netlify'ga zip'ni o'zini tashlash mumkin
console.log('tayyor:', zip);

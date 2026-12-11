// src/js/*.js fayllarini tartib bo'yicha bitta app.js ga yig'adi.
// Ishga tushirish: npm run build:js
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dir = new URL('./js/', import.meta.url);
const parts = readdirSync(dir).filter(f => f.endsWith('.js')).sort()
  .map(f => `// ===== ${f} =====\n` + readFileSync(new URL(f, dir), 'utf8'));
writeFileSync(new URL('../app.js', import.meta.url),
  '// Avtomatik yig\'ilgan fayl — tahrirlash uchun src/js/ papkasidagi fayllarni o\'zgartiring.\n' +
  '(() => {\n\'use strict\';\n' + parts.join('\n') + '\n})();\n');
console.log('app.js:', parts.length, 'parts');

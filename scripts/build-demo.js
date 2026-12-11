// Saytning statik ko'rish (demo) nusxasini yig'adi: `npm start` ishlab turganda `node scripts/build-demo.js`
// Natija: demo/ papkasi (index.html + fayllar), serversiz ochiladi.
const fs = require('fs');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:3000';
const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'demo');
const LANGS = ['uz', 'ru', 'en'];
const { translator } = require('../src/i18n');

const get = async (url, lang) => {
  const r = await fetch(BASE + url, { headers: { cookie: `lang=${lang}` } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};
const between = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(b, i + a.length); return s.slice(i + a.length, j); };

function route(href) {
  const [p, qs = ''] = href.split('?');
  const q = new URLSearchParams(qs);
  if (p === '/') return '#home';
  if (p.startsWith('/lang/')) return '#lang-' + p.slice(6);
  if (p === '/catalog' || p === '/search') {
    if (q.get('sale')) return '#sale';
    if (q.get('hit')) return '#hits';
    if (q.get('new')) return '#new';
    if (q.get('brand')) return '#brand-' + q.get('brand');
    return '#catalog';
  }
  if (p.startsWith('/catalog/')) return '#cat-' + p.slice(9);
  if (p.startsWith('/product/')) return '#p-' + p.slice(9);
  if (p.startsWith('/page/')) return '#page-' + p.slice(6);
  if (['/cart', '/favorites', '/checkout', '/login', '/register', '/contacts'].includes(p)) return '#' + p.slice(1);
  if (p === '/account') return '#login';
  if (p.startsWith('/admin')) return '#admin';
  return null;
}

function rewrite(html) {
  return html
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\n?/g, '') // qidiruv tizimlari uchun ma'lumot demoga kerak emas
    .replace(/href="(\/[^"]*)"/g, (m, h) => { const r = route(h.replace(/&amp;/g, '&')); return r ? `href="${r}"` : m; })
    .replace(/action="\/(search|login|register|logout|product\/[^"]*)"/g, 'action="#" data-demo-form="$1"')
    .replace(/(["'(])\/img\//g, '$1img/')
    .replace(/&#34;\/img\//g, '&#34;img/')
    .replace(/<iframe[^>]*><\/iframe>/g, '<div class="map-demo"><svg class="icon"><use href="#i-pin"/></svg></div>');
}

(async () => {
  fs.rmSync(OUT, { recursive: true, force: true });
  fs.mkdirSync(path.join(OUT, 'js'), { recursive: true });
  fs.mkdirSync(path.join(OUT, 'css'), { recursive: true });
  fs.cpSync(path.join(ROOT, 'public', 'img'), path.join(OUT, 'img'), { recursive: true });
  fs.copyFileSync(path.join(ROOT, 'public', 'css', 'style.css'), path.join(OUT, 'css', 'style.css'));
  fs.copyFileSync(path.join(ROOT, 'public', 'js', 'app.js'), path.join(OUT, 'js', 'app.js'));
  for (const f of ['preview-admin.png']) fs.copyFileSync(path.join(ROOT, 'docs', 'screenshots', f), path.join(OUT, 'img', f));

  const home = await get('/', 'uz');
  const allIds = Array.from({ length: 400 }, (_, i) => i + 1).join(',');
  const cats = [...new Set([...home.matchAll(/href="\/catalog\/([a-z0-9-]+)"/g)].map(m => m[1]))];
  const brands = [...new Set([...home.matchAll(/href="\/catalog\?brand=(\d+)"/g)].map(m => m[1]))];
  const pagesList = ['about', 'delivery', 'warranty', 'faq'];

  const data = { langs: {} };
  for (const lang of LANGS) {
    const products = JSON.parse(await get('/api/products?ids=' + allIds, lang));
    products.forEach(p => { p.image = String(p.image).replace(/^\//, ''); });
    const routes = {
      home: '/', catalog: '/catalog', sale: '/catalog?sale=1&sort=discount', hits: '/catalog?hit=1', new: '/catalog?new=1&sort=new',
      cart: '/cart', favorites: '/favorites', checkout: '/checkout', login: '/login', register: '/register', contacts: '/contacts'
    };
    cats.forEach(c => { routes['cat-' + c] = '/catalog/' + c; });
    brands.forEach(b => { routes['brand-' + b] = '/catalog?brand=' + b; });
    pagesList.forEach(p => { routes['page-' + p] = '/page/' + p; });
    products.forEach(p => { routes['p-' + p.slug] = '/product/' + p.slug; });

    const L = { routes: {}, titles: {}, cards: {}, products };
    let shellPage = null;
    for (const [key, url] of Object.entries(routes)) {
      const html = await get(url, lang);
      if (key === 'home') shellPage = html;
      L.routes[key] = rewrite(between(html, '<main>', '</main>'));
      L.titles[key] = between(html, '<title>', '</title>');
    }
    for (const p of products) {
      const g = await get('/api/cards?ids=' + p.id, lang);
      L.cards[p.id] = rewrite(g.trim().replace(/^<div class="grid">/, '').replace(/<\/div>$/, ''));
    }
    L.top = rewrite(shellPage.slice(shellPage.indexOf('<header'), shellPage.indexOf('<main>')));
    L.bottom = rewrite(shellPage.slice(shellPage.indexOf('</main>') + 7, shellPage.indexOf('<script>window.APP')));
    L.app = JSON.parse(between(shellPage, 'window.APP = ', ';</script>'));
    const t = translator(lang);
    L.tr = Object.fromEntries(['search_results', 'products_count', 'nothing_found', 'nothing_found_sub', 'order_success', 'order_success_sub',
      'order_number', 'go_catalog', 'home', 'admin_panel', 'catalog'].map(k => [k, t(k)]));
    data.langs[lang] = L;
    console.log(lang, Object.keys(L.routes).length, 'sahifa');
  }
  const icons = between(home, '<body class="">', '<header');
  fs.writeFileSync(path.join(OUT, 'js', 'demo-data.js'), 'window.DEMO = ' + JSON.stringify(data).replace(/</g, '\\u003c') + ';');
  const tpl = fs.readFileSync(path.join(__dirname, 'demo-template.html'), 'utf8');
  fs.writeFileSync(path.join(OUT, 'index.html'), tpl.replace('<!--ICONS-->', icons));
  console.log('Tayyor:', OUT, (fs.statSync(path.join(OUT, 'js', 'demo-data.js')).size / 1024 | 0) + ' KB');
})().catch(e => { console.error(e); process.exit(1); });

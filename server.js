process.removeAllListeners('warning'); // node:sqlite "experimental" ogohlantirishini yashirish
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const cookieSession = require('cookie-session');

const { all, get, getSettings, DATA_DIR } = require('./src/db');
const { LANGS, translator, localizer } = require('./src/i18n');
const { fmt, fmtUsd } = require('./src/catalog');
const { SITE, baseUrl } = require('./src/site');
const { localTime } = require('./src/time');

const app = express();
const PORT = process.env.PORT || 3000;
// Serverda nginx ortida ishlaganda HOST=127.0.0.1 qilinadi: sayt faqat nginx orqali ochiladi
const HOST = process.env.HOST || undefined;

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Xavfsizlik sarlavhalari (HTTPS bo'lsa brauzer saytni doim HTTPS orqali ochadi)
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'SAMEORIGIN',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });
  if (req.secure) res.set('Strict-Transport-Security', 'max-age=15552000');
  next();
});

// www.domen.uz -> domen.uz (SITE_URL berilgan bo'lsa)
if (SITE) {
  app.use((req, res, next) => {
    if (req.hostname === `www.${SITE.hostname}`) return res.redirect(301, SITE.origin + req.originalUrl);
    next();
  });
}

// Ilova fayllari (service worker, manifest) har safar yangidan tekshiriladi
for (const f of ['sw.js', 'manifest.webmanifest', 'offline.html']) {
  app.get('/' + f, (req, res) => res.sendFile(path.join(__dirname, 'public', f), { headers: { 'Cache-Control': 'no-cache' } }));
}
app.use(express.static(path.join(__dirname, 'public'), { maxAge: '7d' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(express.json({ limit: '1mb' }));

// Sessiya kaliti: SESSION_SECRET bo'lmasa, data papkada bir marta yaratiladi
function sessionSecret() {
  if (process.env.SESSION_SECRET) return process.env.SESSION_SECRET;
  const fs = require('fs');
  const file = path.join(DATA_DIR, '.session-secret');
  if (!fs.existsSync(file)) fs.writeFileSync(file, crypto.randomBytes(32).toString('hex'));
  return fs.readFileSync(file, 'utf8').trim();
}
app.use(cookieSession({
  name: 'sess',
  secret: sessionSecret(),
  maxAge: 30 * 24 * 3600 * 1000,
  sameSite: 'lax',
  httpOnly: true
}));
// HTTPS orqali kirilganda sessiya cookie'si faqat HTTPS'da yuboriladi (Secure)
app.use((req, res, next) => {
  if (req.sessionOptions) req.sessionOptions.secure = req.secure;
  next();
});

// Umumiy o'zgaruvchilar barcha sahifalar uchun
app.use((req, res, next) => {
  const cookieLang = (req.headers.cookie || '').match(/(?:^|;\s*)lang=(uz|ru|en)/);
  const lang = cookieLang ? cookieLang[1] : 'uz';
  req.lang = lang;
  req.t = translator(lang);

  let user = null;
  if (req.session && req.session.uid) {
    user = get('SELECT id, name, phone, role FROM users WHERE id = ?', req.session.uid) || null;
    if (!user) req.session = null;
  }
  req.user = user;

  // CSRF tokeni (forma POST'lari uchun)
  if (req.session && !req.session.csrf) req.session.csrf = crypto.randomBytes(16).toString('hex');

  const settings = getSettings();
  const L = localizer(lang);
  // Valyuta: so'm yoki dollar. To'lov va hisob-kitob doim so'mda, dollar faqat ko'rsatish uchun.
  const usdRate = Number(settings.usd_rate) || 0;
  const cookieCur = (req.headers.cookie || '').match(/(?:^|;\s*)cur=(uzs|usd)/);
  const cur = cookieCur && cookieCur[1] === 'usd' && usdRate > 0 ? 'usd' : 'uzs';
  const money = uzs => (cur === 'usd' ? fmtUsd(uzs, usdRate) : `${fmt(uzs)} ${req.t('sum')}`);
  Object.assign(res.locals, {
    lang, LANGS, t: req.t, L, fmt, user, settings, cur, usdRate, money, localTime,
    isAdmin: !!user && (user.role === 'admin' || user.role === 'owner'),
    path: req.path, query: req.query, baseUrl: baseUrl(req),
    csrf: req.session ? req.session.csrf : '',
    navCategories: all('SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.active = 1) cnt FROM categories c WHERE c.active = 1 ORDER BY c.sort, c.id'),
    navBrands: all('SELECT b.id, b.name, COUNT(p.id) cnt FROM brands b JOIN products p ON p.brand_id = b.id AND p.active = 1 GROUP BY b.id ORDER BY cnt DESC, b.name'),
    // Mahsulotning qisqa tavsifi: birinchi bir nechta xususiyat ("Turi: ... · Quvvat: ...")
    specLine: (p, n = 3) => String(L(p, 'specs') || '').split('\n').map(s => s.trim()).filter(Boolean).slice(0, n).join(' · '),
    title: null, description: null, bodyClass: '',
    icon: (name, cls = '') => `<svg class="icon ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`,
    langNames: { uz: "O'zbekcha", ru: 'Русский', en: 'English' }
  });
  next();
});

// CSRF tekshiruvi: forma orqali yuborilgan POST so'rovlar uchun
app.use((req, res, next) => {
  if (req.method !== 'POST') return next();
  const isJson = (req.headers['content-type'] || '').includes('application/json');
  const token = isJson ? req.headers['x-csrf-token'] : (req.body && req.body._csrf);
  if (req.is('multipart/form-data')) return next(); // multer'dan keyin tekshiriladi (admin.js)
  if (!token || !req.session || token !== req.session.csrf) {
    return res.status(403).send('CSRF token xato. Sahifani yangilab qayta urinib ko‘ring.');
  }
  next();
});

app.get('/lang/:code', (req, res) => {
  const code = LANGS.includes(req.params.code) ? req.params.code : 'uz';
  res.cookie('lang', code, { maxAge: 365 * 24 * 3600 * 1000, sameSite: 'lax', secure: req.secure });
  const back = req.get('referer');
  res.redirect(back && back.startsWith(`${req.protocol}://${req.get('host')}`) ? back : '/');
});

app.use('/', require('./src/routes/auth'));
app.use('/admin', require('./src/routes/admin'));
app.use('/', require('./src/routes/public'));

app.use((req, res) => res.status(404).render('404', { title: req.t('page_not_found') }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).send('Server xatosi');
});

app.listen(PORT, HOST, err => {
  if (err) {
    console.error(`Saytni ishga tushirib bo'lmadi: ${err.message}`);
    process.exit(1);
  }
  console.log(`Sayt ishga tushdi: http://${HOST || 'localhost'}:${PORT}`);
});

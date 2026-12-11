const express = require('express');
const { db, all, get, run } = require('../db');
const { listProducts, productsByIds, productBySlug, parseSpecs } = require('../catalog');
const pages = require('../pages');
const { baseUrl } = require('../site');

const router = express.Router();
const PER_PAGE = 24;

const garments = require('../garments');
const PARTS_SLUGS = ['zapchastlar', 'ignalar', 'lapkalar', 'aksessuarlar', 'motorlar'];

// "Kiyim turiga qarab uskuna tanlang" bo'limi: har bir nuqta uchun mahsulotni topish
function buildPicker(lang) {
  const i = { uz: 0, ru: 1, en: 2 }[lang] ?? 0;
  const catIds = Object.fromEntries(all('SELECT id, slug FROM categories WHERE active = 1').map(c => [c.slug, c.id]));
  return garments.map(g => ({
    id: g.id, name: g.name[i], svg: g.svg,
    spots: g.spots.map(s => {
      let product = s.product ? productBySlug(s.product) : null;
      if (!product && catIds[s.cat]) product = listProducts({ categoryId: catIds[s.cat], limit: 1 }).rows[0] || null;
      return { x: s.x, y: s.y, op: s.op[i], product, cat: s.cat };
    })
  }));
}

// Mashina tanlash yordamchisi: mavjud mashinalar va ularning xususiyatlari (baholash brauzerda bo'ladi)
const MACHINE_CATS = ['maishiy', 'sanoat', 'overlok', 'kashta'];
function buildAdvisor(res) {
  const { L, navCategories } = res.locals;
  const items = [];
  for (const c of navCategories.filter(c => MACHINE_CATS.includes(c.slug))) {
    for (const p of listProducts({ categoryId: c.id, limit: 60 }).rows) {
      if (p.stock <= 0) continue;
      const text = `${p.slug} ${p.name_en || ''} ${p.specs_en || ''}`;
      items.push({
        id: p.id, slug: p.slug, name: L(p, 'name'), price: p.price, image: p.images[0], cat: c.slug,
        pro: c.slug === 'sanoat' || /industrial/i.test(text),
        heavy: /heavy|denim|jeans|leather|walking/i.test(text),
        light: /\blight\b/i.test(text)
      });
    }
  }
  return items;
}

router.get('/', (req, res) => {
  const banners = all('SELECT * FROM banners WHERE active = 1 ORDER BY sort, id');
  const categories = res.locals.navCategories;
  const popular = listProducts({ sort: 'popular', limit: 8 }).rows;
  const sale = listProducts({ sale: true, sort: 'discount', limit: 8 }).rows;
  const fresh = listProducts({ isNew: true, sort: 'new', limit: 8 }).rows;
  // Ehtiyot qismlar bloki: har bir kategoriya — alohida tab (eng ko'p mahsuloti borlari oldinda)
  const partsTabs = categories.filter(c => PARTS_SLUGS.includes(c.slug) && c.cnt > 0)
    .sort((a, b) => b.cnt - a.cnt).slice(0, 5)
    .map(c => ({ cat: c, rows: listProducts({ categoryId: c.id, sort: 'popular', limit: 4 }).rows }));
  const brands = all('SELECT b.*, (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id AND p.active = 1) cnt FROM brands b ORDER BY cnt DESC, name');
  const kpi = {
    products: get('SELECT COUNT(*) c FROM products WHERE active = 1').c,
    brands: brands.filter(b => b.cnt > 0).length
  };
  // Faqat haqiqiy (admin tasdiqlagan) sharhlar ko'rsatiladi
  const reviews = all(`SELECT r.name, r.rating, r.text, p.slug, p.images, p.name_uz, p.name_ru, p.name_en FROM reviews r
    JOIN products p ON p.id = r.product_id WHERE r.approved = 1 AND p.active = 1 AND length(r.text) >= 20 ORDER BY r.id DESC LIMIT 6`)
    .map(r => { let im = []; try { im = JSON.parse(r.images || '[]'); } catch {} return { ...r, image: im[0] || '/img/no-image.svg' }; });
  const i = { uz: 0, ru: 1, en: 2 }[req.lang] ?? 0;
  const faq = pages.faq.items.map(([q, a]) => [q[i], a[i]]);
  res.render('home', { banners, categories, popular, sale, fresh, partsTabs, brands, kpi, reviews, picker: buildPicker(req.lang), faq, advisor: buildAdvisor(res) });
});

function catalogHandler(req, res, category) {
  const q = (req.query.q || '').trim().slice(0, 100);
  const page = Math.max(1, parseInt(req.query.page) || 1);
  const brandIds = [].concat(req.query.brand || []).map(Number).filter(Boolean);
  const filters = {
    categoryId: category ? category.id : null,
    brandIds,
    q,
    min: parseInt(String(req.query.min || '').replace(/\D/g, '')) || 0,
    max: parseInt(String(req.query.max || '').replace(/\D/g, '')) || 0,
    sale: req.query.sale === '1',
    stock: req.query.stock === '1',
    hit: req.query.hit === '1',
    isNew: req.query.new === '1',
    sort: req.query.sort || 'popular',
    limit: PER_PAGE,
    offset: (page - 1) * PER_PAGE
  };
  const { rows, total } = listProducts(filters);
  const brands = category
    ? all('SELECT DISTINCT b.* FROM brands b JOIN products p ON p.brand_id = b.id WHERE p.category_id = ? AND p.active = 1 ORDER BY b.name', category.id)
    : all('SELECT DISTINCT b.* FROM brands b JOIN products p ON p.brand_id = b.id WHERE p.active = 1 ORDER BY b.name');
  const L = res.locals.L, t = req.t;
  let heading = category ? L(category, 'name') : (q ? t('search_results') : t('all_products'));
  if (!category && !q) {
    if (filters.sale) heading = t('sales');
    else if (filters.hit) heading = t('hits');
    else if (filters.isNew) heading = t('new_items');
  }
  res.render('catalog', {
    title: heading, category, products: rows, total, page, pages: Math.ceil(total / PER_PAGE),
    brands, filters, heading, q
  });
}

router.get('/catalog', (req, res) => catalogHandler(req, res, null));
router.get('/search', (req, res) => catalogHandler(req, res, null));
router.get('/catalog/:slug', (req, res, next) => {
  const category = get('SELECT * FROM categories WHERE slug = ? AND active = 1', req.params.slug);
  if (!category) return next();
  catalogHandler(req, res, category);
});

router.get('/product/:slug', (req, res, next) => {
  const product = productBySlug(req.params.slug);
  if (!product) return next();
  run('UPDATE products SET views = views + 1 WHERE id = ?', product.id);
  const L = res.locals.L;
  const specs = parseSpecs(L(product, 'specs'));
  const reviews = all('SELECT * FROM reviews WHERE product_id = ? AND approved = 1 ORDER BY id DESC LIMIT 50', product.id);
  const similar = listProducts({ categoryId: product.category_id, limit: 13 }).rows.filter(p => p.id !== product.id).slice(0, 12);
  res.render('product', {
    title: L(product, 'name'), description: L(product, 'desc').slice(0, 160),
    // Telegram/Facebook SVG rasmni ko'rsatmaydi: namuna SVG bo'lsa umumiy rasm ishlatiladi
    ogImage: /\.svg$/i.test(product.images[0]) ? null : product.images[0],
    product, specs, reviews, similar, reviewSent: req.query.review === 'ok'
  });
});

router.post('/product/:slug/review', (req, res, next) => {
  const product = get('SELECT id, slug FROM products WHERE slug = ?', req.params.slug);
  if (!product) return next();
  const rating = Math.min(5, Math.max(1, parseInt(req.body.rating) || 5));
  const name = String(req.body.name || (req.user && req.user.name) || '').trim().slice(0, 60);
  const text = String(req.body.text || '').trim().slice(0, 2000);
  if (name) run('INSERT INTO reviews(product_id, user_id, name, rating, text) VALUES(?,?,?,?,?)', product.id, req.user ? req.user.id : null, name, rating, text);
  res.redirect(`/product/${product.slug}?review=ok#reviews`);
});

router.get('/cart', (req, res) => res.render('cart', { title: req.t('cart') }));
router.get('/favorites', (req, res) => res.render('favorites', { title: req.t('favorites') }));
router.get('/checkout', (req, res) => res.render('checkout', { title: req.t('checkout') }));
router.get('/order/:id/success', (req, res) => {
  const ids = (req.session && req.session.orders) || [];
  const id = Number(req.params.id);
  if (!ids.includes(id)) return res.redirect('/');
  res.render('order-success', { title: req.t('order_success'), orderId: id });
});

router.get('/page/:slug', (req, res, next) => {
  const p = pages[req.params.slug];
  if (!p) return next();
  const i = { uz: 0, ru: 1, en: 2 }[req.lang];
  const site = res.locals.settings.site_name || '';
  res.render('page', {
    title: p.title[i], slug: req.params.slug,
    body: p.body ? p.body[i].replaceAll('{site}', site) : '',
    faq: p.items ? p.items.map(([q, a]) => [q[i], a[i]]) : null
  });
});
router.get('/contacts', (req, res) => res.render('contacts', { title: req.t('contacts') }));

// ---------------- Qidiruv tizimlari uchun ----------------
router.get('/robots.txt', (req, res) => {
  const closed = ['/admin', '/account', '/login', '/register', '/cart', '/checkout', '/favorites', '/order/', '/search', '/api/', '/lang/'];
  res.type('text/plain').send(['User-agent: *', ...closed.map(p => `Disallow: ${p}`), '', `Sitemap: ${baseUrl(req)}/sitemap.xml`, ''].join('\n'));
});

router.get('/sitemap.xml', (req, res) => {
  const base = baseUrl(req);
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const urls = [
    ['/', '1.0'], ['/catalog', '0.9'],
    ...all('SELECT slug FROM categories WHERE active = 1 ORDER BY sort, id').map(c => [`/catalog/${encodeURIComponent(c.slug)}`, '0.8']),
    ...all('SELECT slug FROM products WHERE active = 1 ORDER BY id').map(p => [`/product/${encodeURIComponent(p.slug)}`, '0.7']),
    ...Object.keys(pages).map(slug => [`/page/${slug}`, '0.4']),
    ['/contacts', '0.5']
  ];
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(([u, pr]) => `  <url><loc>${esc(base + u)}</loc><priority>${pr}</priority></url>`).join('\n')}
</urlset>
`);
});

// ---------------- API ----------------
const publicFields = (p, L) => ({
  id: p.id, slug: p.slug, name: L(p, 'name'), price: p.price, old_price: p.old_price,
  discount: p.discount, image: p.images[0], stock: p.stock, brand: p.brand_name
});

router.get('/api/products', (req, res) => {
  const ids = String(req.query.ids || '').split(',');
  res.json(productsByIds(ids).map(p => publicFields(p, res.locals.L)));
});

router.get('/api/cards', (req, res) => {
  const ids = String(req.query.ids || '').split(',');
  const byId = new Map(productsByIds(ids).map(p => [p.id, p]));
  const products = ids.map(Number).filter(id => byId.has(id)).map(id => byId.get(id));
  res.render('partials/cards', { products });
});

router.get('/api/suggest', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) return res.json([]);
  res.json(listProducts({ q, limit: 8 }).rows.map(p => publicFields(p, res.locals.L)));
});

function normPhone(s) {
  const d = String(s || '').replace(/\D/g, '');
  if (d.length === 9) return '+998' + d;
  if (d.length === 12 && d.startsWith('998')) return '+' + d;
  return null;
}

router.post('/api/order', (req, res) => {
  const t = req.t, b = req.body || {};
  const phone = normPhone(b.phone);
  const name = String(b.name || '').trim().slice(0, 80);
  if (!name) return res.status(400).json({ error: t('err_required') });
  if (!phone) return res.status(400).json({ error: t('err_phone') });
  const oneClick = !!b.one_click;
  const qtyById = {};
  for (const it of Array.isArray(b.items) ? b.items.slice(0, 100) : []) {
    const id = Number(it.id), qty = Math.min(999, Math.max(1, parseInt(it.qty) || 1));
    if (id) qtyById[id] = qty;
  }
  const products = productsByIds(Object.keys(qtyById));
  if (!products.length) return res.status(400).json({ error: t('cart_empty') });

  const delivery = ['courier', 'pickup', 'region'].includes(b.delivery) ? b.delivery : 'courier';
  const payment = ['cash', 'card', 'click', 'payme', 'installment'].includes(b.payment) ? b.payment : 'cash';
  const total = products.reduce((s, p) => s + p.price * qtyById[p.id], 0);

  db.exec('BEGIN');
  try {
    const orderId = Number(run(`INSERT INTO orders(user_id, name, phone, region, address, delivery, payment, comment, total, one_click)
      VALUES(?,?,?,?,?,?,?,?,?,?)`, req.user ? req.user.id : null, name, phone,
      String(b.region || '').slice(0, 80), String(b.address || '').slice(0, 300), delivery, payment,
      String(b.comment || '').slice(0, 1000), total, oneClick ? 1 : 0).lastInsertRowid);
    for (const p of products) {
      run('INSERT INTO order_items(order_id, product_id, name, price, qty) VALUES(?,?,?,?,?)', orderId, p.id, p.name_uz, p.price, qtyById[p.id]);
    }
    db.exec('COMMIT');
    req.session.orders = [...((req.session.orders) || []).slice(-20), orderId];
    res.json({ ok: true, id: orderId });
  } catch (e) {
    db.exec('ROLLBACK');
    throw e;
  }
});

module.exports = router;

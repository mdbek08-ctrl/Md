const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const express = require('express');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const { db, all, get, run, getSettings, setSetting, uniqueSlug, slugify } = require('../db');
const { hydrate } = require('../catalog');
const { localDate } = require('../time');
const { normPhone } = require('./auth');

const router = express.Router();
const UPLOAD_DIR = path.join(__dirname, '..', '..', 'public', 'uploads');
fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const ext = ({ 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif' })[file.mimetype] || '.jpg';
      cb(null, Date.now().toString(36) + '-' + crypto.randomBytes(5).toString('hex') + ext);
    }
  }),
  limits: { fileSize: 8 * 1024 * 1024, files: 12 },
  fileFilter: (req, file, cb) => cb(null, /^image\/(jpeg|png|webp|gif)$/.test(file.mimetype))
});

// multipart formalar uchun CSRF tekshiruvi (multer body'ni o'qigandan keyin)
function csrfAfterUpload(req, res, next) {
  if (!req.body || req.body._csrf !== req.session.csrf) {
    for (const f of req.files || (req.file ? [req.file] : [])) fs.unlink(f.path, () => {});
    return res.status(403).send('CSRF token xato. Sahifani yangilang.');
  }
  next();
}
const withUpload = (fields) => [upload.fields(fields), csrfAfterUpload];
const filesOf = (req, name) => ((req.files && req.files[name]) || []).map(f => '/uploads/' + f.filename);

function removeUpload(url) {
  if (typeof url === 'string' && url.startsWith('/uploads/')) {
    fs.unlink(path.join(UPLOAD_DIR, path.basename(url)), () => {});
  }
}

// ---------- ruxsatlar ----------
router.use((req, res, next) => {
  if (!req.user) return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
  if (!['admin', 'owner'].includes(req.user.role)) return res.status(403).render('404', { title: 'Ruxsat yo‘q' });
  res.locals.isOwner = req.user.role === 'owner';
  res.locals.newOrders = get("SELECT COUNT(*) c FROM orders WHERE status = 'new'").c;
  res.locals.pendingReviews = get('SELECT COUNT(*) c FROM reviews WHERE approved = 0').c;
  res.locals.flash = req.session.flash || null;
  req.session.flash = null;
  next();
});
const ownerOnly = (req, res, next) => (req.user.role === 'owner' ? next() : res.status(403).send('Faqat bosh admin uchun'));
const flash = (req, msg, type = 'ok') => { req.session.flash = { msg, type }; };
const render = (res, view, data) => res.render('admin/' + view, data);

const STATUSES = ['new', 'confirmed', 'shipping', 'done', 'cancelled'];
const STATUS_UZ = { new: 'Yangi', confirmed: 'Tasdiqlangan', shipping: 'Yo‘lda', done: 'Yetkazildi', cancelled: 'Bekor qilingan' };
const DELIVERY_UZ = { courier: 'Kuryer (Toshkent)', pickup: 'Olib ketish', region: 'Viloyatga (BTS/pochta)' };
const PAYMENT_UZ = { cash: 'Naqd', card: 'Karta', click: 'Click', payme: 'Payme', installment: 'Muddatli to‘lov' };
router.use((req, res, next) => { Object.assign(res.locals, { STATUSES, STATUS_UZ, DELIVERY_UZ, PAYMENT_UZ }); next(); });

// ---------- Dashboard ----------
router.get('/', (req, res) => {
  const stats = {
    products: get('SELECT COUNT(*) c FROM products').c,
    orders: get('SELECT COUNT(*) c FROM orders').c,
    newOrders: res.locals.newOrders,
    users: get("SELECT COUNT(*) c FROM users WHERE role = 'user'").c,
    revenue: get("SELECT COALESCE(SUM(total),0) s FROM orders WHERE status = 'done'").s,
    // Oy boshi Toshkent vaqti bo'yicha (bazada vaqt UTC'da)
    revenueMonth: get("SELECT COALESCE(SUM(total),0) s FROM orders WHERE status != 'cancelled' AND created_at >= datetime(date('now','+5 hours','start of month'),'-5 hours')").s,
    lowStock: get('SELECT COUNT(*) c FROM products WHERE stock <= 3 AND active = 1').c
  };
  const days = all(`SELECT date(created_at,'+5 hours') d, COUNT(*) c, COALESCE(SUM(total),0) s FROM orders
    WHERE created_at >= datetime(date('now','+5 hours','-13 days'),'-5 hours') AND status != 'cancelled' GROUP BY d ORDER BY d`);
  const chart = [];
  for (let i = 13; i >= 0; i--) {
    const d = localDate(i);
    const row = days.find(x => x.d === d);
    chart.push({ d, c: row ? row.c : 0, s: row ? row.s : 0 });
  }
  const recent = all('SELECT * FROM orders ORDER BY id DESC LIMIT 8');
  const low = all('SELECT id, name_uz, stock FROM products WHERE stock <= 3 AND active = 1 ORDER BY stock LIMIT 8');
  const top = all(`SELECT oi.product_id, oi.name, SUM(oi.qty) q, SUM(oi.qty * oi.price) s FROM order_items oi
    JOIN orders o ON o.id = oi.order_id WHERE o.status != 'cancelled' GROUP BY oi.product_id ORDER BY q DESC LIMIT 6`);
  render(res, 'dashboard', { title: 'Boshqaruv paneli', stats, chart, recent, low, top });
});

// ---------- Mahsulotlar ----------
router.get('/products', (req, res) => {
  const q = String(req.query.q || '').trim(), cat = Number(req.query.cat) || 0;
  const page = Math.max(1, parseInt(req.query.page) || 1), per = 30;
  const w = [], p = [];
  if (q) { w.push('(ulower(p.name_uz) LIKE ? OR ulower(p.name_ru) LIKE ? OR ulower(p.sku) LIKE ?)'); const l = `%${q.toLowerCase()}%`; p.push(l, l, l); }
  if (cat) { w.push('p.category_id = ?'); p.push(cat); }
  const where = w.length ? 'WHERE ' + w.join(' AND ') : '';
  const total = get(`SELECT COUNT(*) c FROM products p ${where}`, ...p).c;
  const products = all(`SELECT p.*, c.name_uz cat_name, b.name brand_name FROM products p
    LEFT JOIN categories c ON c.id = p.category_id LEFT JOIN brands b ON b.id = p.brand_id
    ${where} ORDER BY p.id DESC LIMIT ? OFFSET ?`, ...p, per, (page - 1) * per).map(hydrate);
  render(res, 'products', { title: 'Mahsulotlar', products, q, cat, page, pages: Math.ceil(total / per), total, categories: all('SELECT * FROM categories ORDER BY sort') });
});

function productForm(res, product, error) {
  render(res, 'product-form', {
    title: product.id ? 'Mahsulotni tahrirlash' : 'Yangi mahsulot', product, error,
    categories: all('SELECT * FROM categories ORDER BY sort'), brands: all('SELECT * FROM brands ORDER BY name')
  });
}

router.get('/products/new', (req, res) => productForm(res, { images: [], stock: 1, active: 1 }, null));
router.get('/products/:id/edit', (req, res, next) => {
  const p = hydrate(get('SELECT * FROM products WHERE id = ?', req.params.id));
  if (!p) return next();
  if (p.images[0] === '/img/no-image.svg') p.images = [];
  productForm(res, p, null);
});

function readProduct(b) {
  const num = v => (v === '' || v == null ? null : Math.max(0, parseInt(String(v).replace(/\D/g, '')) || 0));
  return {
    name_uz: String(b.name_uz || '').trim(), name_ru: String(b.name_ru || '').trim(), name_en: String(b.name_en || '').trim(),
    desc_uz: b.desc_uz || '', desc_ru: b.desc_ru || '', desc_en: b.desc_en || '',
    specs_uz: b.specs_uz || '', specs_ru: b.specs_ru || '', specs_en: b.specs_en || '',
    sku: String(b.sku || '').trim(),
    category_id: Number(b.category_id) || null, brand_id: Number(b.brand_id) || null,
    price: num(b.price) || 0, old_price: num(b.old_price), stock: num(b.stock) || 0,
    is_new: b.is_new ? 1 : 0, is_hit: b.is_hit ? 1 : 0, active: b.active ? 1 : 0
  };
}

function saveProduct(req, res, id) {
  const d = readProduct(req.body);
  let existing = id ? hydrate(get('SELECT * FROM products WHERE id = ?', id)) : null;
  if (id && !existing) return res.status(404).send('Topilmadi');
  let images = existing ? existing.images.filter(x => x !== '/img/no-image.svg') : [];
  const remove = [].concat(req.body.remove_images || []);
  images = images.filter(x => !remove.includes(x));
  remove.forEach(removeUpload);
  const order = String(req.body.image_order || '').split(',').filter(x => images.includes(x));
  if (order.length === images.length) images = order;
  images.push(...filesOf(req, 'images'));

  if (!d.name_uz || !d.price) {
    return productForm(res, { ...existing, ...d, id, images }, 'Nomi (o‘zbekcha) va narxi majburiy');
  }
  d.name_ru = d.name_ru || d.name_uz; d.name_en = d.name_en || d.name_uz;
  if (d.old_price && d.old_price <= d.price) d.old_price = null;
  const slug = uniqueSlug('products', req.body.slug || d.name_en || d.name_uz, id);
  const cols = Object.keys(d);
  if (id) {
    run(`UPDATE products SET ${cols.map(c => c + ' = ?').join(', ')}, slug = ?, images = ? WHERE id = ?`, ...cols.map(c => d[c]), slug, JSON.stringify(images), id);
    flash(req, 'Mahsulot saqlandi');
  } else {
    id = run(`INSERT INTO products(${cols.join(',')}, slug, images) VALUES(${cols.map(() => '?').join(',')}, ?, ?)`, ...cols.map(c => d[c]), slug, JSON.stringify(images)).lastInsertRowid;
    flash(req, 'Mahsulot qo‘shildi');
  }
  res.redirect(req.body.after === 'new' ? '/admin/products/new' : `/admin/products/${id}/edit`);
}
router.post('/products', withUpload([{ name: 'images', maxCount: 12 }]), (req, res) => saveProduct(req, res, null));
router.post('/products/:id', withUpload([{ name: 'images', maxCount: 12 }]), (req, res) => saveProduct(req, res, Number(req.params.id)));

router.post('/products/:id/delete', (req, res) => {
  const p = hydrate(get('SELECT * FROM products WHERE id = ?', req.params.id));
  if (p) { p.images.forEach(removeUpload); run('DELETE FROM products WHERE id = ?', p.id); flash(req, 'Mahsulot o‘chirildi'); }
  res.redirect('/admin/products');
});
router.post('/products/:id/toggle', (req, res) => {
  run('UPDATE products SET active = 1 - active WHERE id = ?', req.params.id);
  res.redirect(req.get('referer') || '/admin/products');
});
router.post('/products/:id/stock', (req, res) => {
  run('UPDATE products SET stock = ?, price = ? WHERE id = ?', Math.max(0, parseInt(req.body.stock) || 0), Math.max(0, parseInt(String(req.body.price).replace(/\D/g, '')) || 0), req.params.id);
  flash(req, 'Yangilandi');
  res.redirect(req.get('referer') || '/admin/products');
});

// ---------- Kategoriyalar ----------
router.get('/categories', (req, res) => {
  const categories = all('SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) cnt FROM categories c ORDER BY sort, id');
  const edit = req.query.edit ? get('SELECT * FROM categories WHERE id = ?', req.query.edit) : null;
  render(res, 'categories', { title: 'Kategoriyalar', categories, edit });
});
function saveCategory(req, res, id) {
  const b = req.body;
  if (!b.name_uz) { flash(req, 'Nomi majburiy', 'err'); return res.redirect('/admin/categories'); }
  const d = { name_uz: b.name_uz.trim(), name_ru: (b.name_ru || b.name_uz).trim(), name_en: (b.name_en || b.name_uz).trim(), tint: b.tint || '#fdecea', sort: parseInt(b.sort) || 0, active: b.active ? 1 : 0 };
  const img = filesOf(req, 'image')[0];
  const slug = uniqueSlug('categories', b.slug || d.name_en, id);
  if (id) {
    const old = get('SELECT image FROM categories WHERE id = ?', id);
    if (img && old) removeUpload(old.image);
    run('UPDATE categories SET name_uz=?, name_ru=?, name_en=?, tint=?, sort=?, active=?, slug=?, image=COALESCE(?, image) WHERE id = ?', d.name_uz, d.name_ru, d.name_en, d.tint, d.sort, d.active, slug, img || null, id);
  } else {
    run('INSERT INTO categories(name_uz, name_ru, name_en, tint, sort, active, slug, image) VALUES(?,?,?,?,?,?,?,?)', d.name_uz, d.name_ru, d.name_en, d.tint, d.sort, d.active, slug, img || null);
  }
  flash(req, 'Kategoriya saqlandi');
  res.redirect('/admin/categories');
}
router.post('/categories', withUpload([{ name: 'image', maxCount: 1 }]), (req, res) => saveCategory(req, res, null));
router.post('/categories/:id', withUpload([{ name: 'image', maxCount: 1 }]), (req, res) => saveCategory(req, res, Number(req.params.id)));
router.post('/categories/:id/delete', (req, res) => {
  const c = get('SELECT * FROM categories WHERE id = ?', req.params.id);
  if (c) { removeUpload(c.image); run('DELETE FROM categories WHERE id = ?', c.id); flash(req, 'Kategoriya o‘chirildi (mahsulotlar kategoriyasiz qoldi)'); }
  res.redirect('/admin/categories');
});

// ---------- Brendlar ----------
router.get('/brands', (req, res) => {
  render(res, 'brands', { title: 'Brendlar', brands: all('SELECT b.*, (SELECT COUNT(*) FROM products p WHERE p.brand_id = b.id) cnt FROM brands b ORDER BY name') });
});
router.post('/brands', (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name && !get('SELECT id FROM brands WHERE name = ?', name)) { run('INSERT INTO brands(name, slug) VALUES(?, ?)', name, uniqueSlug('brands', name)); flash(req, 'Brend qo‘shildi'); }
  res.redirect('/admin/brands');
});
router.post('/brands/:id', (req, res) => {
  const name = String(req.body.name || '').trim();
  if (name) { try { run('UPDATE brands SET name = ?, slug = ? WHERE id = ?', name, uniqueSlug('brands', name, Number(req.params.id)), req.params.id); flash(req, 'Saqlandi'); } catch { flash(req, 'Bunday brend bor', 'err'); } }
  res.redirect('/admin/brands');
});
router.post('/brands/:id/delete', (req, res) => { run('DELETE FROM brands WHERE id = ?', req.params.id); flash(req, 'Brend o‘chirildi'); res.redirect('/admin/brands'); });

// ---------- Buyurtmalar ----------
router.get('/orders', (req, res) => {
  const status = STATUSES.includes(req.query.status) ? req.query.status : '';
  const q = String(req.query.q || '').trim();
  const page = Math.max(1, parseInt(req.query.page) || 1), per = 30;
  const w = [], p = [];
  if (status) { w.push('status = ?'); p.push(status); }
  if (q) { w.push('(phone LIKE ? OR ulower(name) LIKE ? OR id = ?)'); p.push(`%${q.replace(/\D/g, '') || q}%`, `%${q.toLowerCase()}%`, Number(q) || 0); }
  const where = w.length ? 'WHERE ' + w.join(' AND ') : '';
  const total = get(`SELECT COUNT(*) c FROM orders ${where}`, ...p).c;
  const orders = all(`SELECT o.*, (SELECT SUM(qty) FROM order_items WHERE order_id = o.id) items FROM orders o ${where} ORDER BY id DESC LIMIT ? OFFSET ?`, ...p, per, (page - 1) * per);
  const counts = {};
  for (const r of all('SELECT status, COUNT(*) c FROM orders GROUP BY status')) counts[r.status] = r.c;
  render(res, 'orders', { title: 'Buyurtmalar', orders, status, q, page, pages: Math.ceil(total / per), counts });
});
router.get('/orders/:id', (req, res, next) => {
  const order = get('SELECT * FROM orders WHERE id = ?', req.params.id);
  if (!order) return next();
  order.items = all('SELECT oi.*, p.slug, p.images FROM order_items oi LEFT JOIN products p ON p.id = oi.product_id WHERE order_id = ?', order.id);
  order.items.forEach(i => { try { i.image = JSON.parse(i.images || '[]')[0]; } catch { i.image = null; } });
  const customer = order.user_id ? get('SELECT id, name, phone FROM users WHERE id = ?', order.user_id) : null;
  render(res, 'order', { title: 'Buyurtma #' + order.id, order, customer });
});
router.post('/orders/:id/status', (req, res) => {
  const s = req.body.status;
  if (STATUSES.includes(s)) {
    const o = get('SELECT status FROM orders WHERE id = ?', req.params.id);
    // Tasdiqlanganda ombordan ayirish, bekor qilinganda qaytarish
    const counted = st => ['confirmed', 'shipping', 'done'].includes(st);
    if (o && counted(s) !== counted(o.status)) {
      const sign = counted(s) ? -1 : 1;
      for (const it of all('SELECT product_id, qty FROM order_items WHERE order_id = ?', req.params.id)) {
        run('UPDATE products SET stock = MAX(0, stock + ?) WHERE id = ?', sign * it.qty, it.product_id);
      }
    }
    run('UPDATE orders SET status = ? WHERE id = ?', s, req.params.id);
    flash(req, 'Holat o‘zgartirildi: ' + STATUS_UZ[s]);
  }
  res.redirect(req.get('referer') || '/admin/orders');
});
router.post('/orders/:id/delete', ownerOnly, (req, res) => { run('DELETE FROM orders WHERE id = ?', req.params.id); flash(req, 'Buyurtma o‘chirildi'); res.redirect('/admin/orders'); });

// ---------- Bannerlar ----------
router.get('/banners', (req, res) => {
  const edit = req.query.edit === 'new' ? { bg: '#fdecea', active: 1 } : req.query.edit ? get('SELECT * FROM banners WHERE id = ?', req.query.edit) : null;
  render(res, 'banners', { title: 'Bannerlar', banners: all('SELECT * FROM banners ORDER BY sort, id'), edit });
});
function saveBanner(req, res, id) {
  const b = req.body, f = ['title_uz', 'title_ru', 'title_en', 'text_uz', 'text_ru', 'text_en', 'button_uz', 'button_ru', 'button_en', 'link', 'bg'];
  const vals = f.map(k => String(b[k] || '').trim());
  const img = filesOf(req, 'image')[0] || null;
  if (id) {
    if (img) removeUpload((get('SELECT image FROM banners WHERE id = ?', id) || {}).image);
    run(`UPDATE banners SET ${f.map(k => k + ' = ?').join(', ')}, sort = ?, active = ?, image = COALESCE(?, image) WHERE id = ?`, ...vals, parseInt(b.sort) || 0, b.active ? 1 : 0, img, id);
  } else {
    run(`INSERT INTO banners(${f.join(',')}, sort, active, image) VALUES(${f.map(() => '?').join(',')}, ?, ?, ?)`, ...vals, parseInt(b.sort) || 0, b.active ? 1 : 0, img);
  }
  flash(req, 'Banner saqlandi');
  res.redirect('/admin/banners');
}
router.post('/banners', withUpload([{ name: 'image', maxCount: 1 }]), (req, res) => saveBanner(req, res, null));
router.post('/banners/:id', withUpload([{ name: 'image', maxCount: 1 }]), (req, res) => saveBanner(req, res, Number(req.params.id)));
router.post('/banners/:id/delete', (req, res) => {
  const b = get('SELECT image FROM banners WHERE id = ?', req.params.id);
  if (b) { removeUpload(b.image); run('DELETE FROM banners WHERE id = ?', req.params.id); flash(req, 'Banner o‘chirildi'); }
  res.redirect('/admin/banners');
});

// ---------- Sharhlar ----------
router.get('/reviews', (req, res) => {
  const reviews = all('SELECT r.*, p.name_uz product, p.slug FROM reviews r LEFT JOIN products p ON p.id = r.product_id ORDER BY r.approved, r.id DESC LIMIT 200');
  render(res, 'reviews', { title: 'Sharhlar', reviews });
});
function recalcRating(productId) {
  const r = get('SELECT AVG(rating) a, COUNT(*) c FROM reviews WHERE product_id = ? AND approved = 1', productId);
  run('UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?', r.c ? Math.round(r.a * 10) / 10 : 0, r.c, productId);
}
router.post('/reviews/:id/approve', (req, res) => {
  const r = get('SELECT product_id FROM reviews WHERE id = ?', req.params.id);
  if (r) { run('UPDATE reviews SET approved = 1 WHERE id = ?', req.params.id); recalcRating(r.product_id); flash(req, 'Sharh tasdiqlandi'); }
  res.redirect('/admin/reviews');
});
router.post('/reviews/:id/delete', (req, res) => {
  const r = get('SELECT product_id FROM reviews WHERE id = ?', req.params.id);
  if (r) { run('DELETE FROM reviews WHERE id = ?', req.params.id); recalcRating(r.product_id); flash(req, 'Sharh o‘chirildi'); }
  res.redirect('/admin/reviews');
});

// ---------- Foydalanuvchilar va adminlar ----------
router.get('/users', (req, res) => {
  const q = String(req.query.q || '').trim(), role = req.query.role || '';
  const w = [], p = [];
  if (q) { w.push('(phone LIKE ? OR ulower(name) LIKE ?)'); p.push(`%${q.replace(/\D/g, '') || q}%`, `%${q.toLowerCase()}%`); }
  if (['user', 'admin', 'owner'].includes(role)) { w.push('role = ?'); p.push(role); }
  const users = all(`SELECT u.id, u.name, u.phone, u.role, u.created_at, (SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) orders
    FROM users u ${w.length ? 'WHERE ' + w.join(' AND ') : ''} ORDER BY CASE role WHEN 'owner' THEN 0 WHEN 'admin' THEN 1 ELSE 2 END, id DESC LIMIT 300`, ...p);
  render(res, 'users', { title: 'Foydalanuvchilar', users, q, role });
});
router.post('/users/new', ownerOnly, (req, res) => {
  const phone = normPhone(req.body.phone), name = String(req.body.name || '').trim();
  const role = ['admin', 'user'].includes(req.body.role) ? req.body.role : 'admin';
  if (!phone || !name || String(req.body.password || '').length < 6) flash(req, 'Ism, to‘g‘ri telefon va kamida 6 belgili parol kiriting', 'err');
  else if (get('SELECT id FROM users WHERE phone = ?', phone)) flash(req, 'Bu raqam allaqachon mavjud', 'err');
  else { run('INSERT INTO users(name, phone, password_hash, role) VALUES(?,?,?,?)', name, phone, bcrypt.hashSync(req.body.password, 10), role); flash(req, 'Foydalanuvchi qo‘shildi'); }
  res.redirect('/admin/users');
});
router.post('/users/:id/role', ownerOnly, (req, res) => {
  const role = req.body.role;
  const u = get('SELECT * FROM users WHERE id = ?', req.params.id);
  if (u && u.id !== req.user.id && ['user', 'admin', 'owner'].includes(role)) { run('UPDATE users SET role = ? WHERE id = ?', role, u.id); flash(req, `${u.name}: rol o‘zgartirildi`); }
  res.redirect('/admin/users');
});
router.post('/users/:id/password', ownerOnly, (req, res) => {
  if (String(req.body.password || '').length < 6) flash(req, 'Parol kamida 6 belgi', 'err');
  else { run('UPDATE users SET password_hash = ? WHERE id = ?', bcrypt.hashSync(req.body.password, 10), req.params.id); flash(req, 'Parol yangilandi'); }
  res.redirect('/admin/users');
});
router.post('/users/:id/delete', ownerOnly, (req, res) => {
  if (Number(req.params.id) !== req.user.id) { run('DELETE FROM users WHERE id = ?', req.params.id); flash(req, 'Foydalanuvchi o‘chirildi'); }
  res.redirect('/admin/users');
});

// ---------- Sozlamalar ----------
const SETTING_KEYS = ['site_name', 'tagline_uz', 'tagline_ru', 'tagline_en', 'phone', 'phone2', 'telegram', 'instagram', 'youtube', 'facebook',
  'address_uz', 'address_ru', 'address_en', 'hours_uz', 'hours_ru', 'hours_en', 'installment_months', 'usd_rate', 'map_embed'];
router.get('/settings', ownerOnly, (req, res) => render(res, 'settings', { title: 'Sozlamalar', s: getSettings() }));
router.post('/settings', ownerOnly, (req, res) => {
  for (const k of SETTING_KEYS) if (k in req.body) setSetting(k, String(req.body[k]).trim());
  flash(req, 'Sozlamalar saqlandi');
  res.redirect('/admin/settings');
});

module.exports = router;

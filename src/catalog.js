const { db, all, get } = require('./db');

// Kirill harflari uchun ham ishlaydigan kichik harfga o'tkazish (SQLite LOWER faqat lotinni biladi)
db.function('ulower', { deterministic: true }, s => (s == null ? null : String(s).toLowerCase()));

function fmt(n) {
  return Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

// Dollardagi ko'rinish: kichik summalar sentlari bilan ($0.39), qolganlari butun dollar ($1 234).
// Brauzerdagi app.js ham xuddi shu qoidadan foydalanadi.
function fmtUsd(uzs, rate) {
  const v = (Number(uzs) || 0) / rate;
  return v < 10 ? `$${v.toFixed(2)}` : `$${fmt(v)}`;
}

function hydrate(p) {
  if (!p) return p;
  try { p.images = JSON.parse(p.images || '[]'); } catch { p.images = []; }
  if (!p.images.length) p.images = ['/img/no-image.svg'];
  p.discount = p.old_price && p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
  return p;
}

const BASE = `SELECT p.*, b.name AS brand_name, c.slug AS cat_slug, c.name_uz AS cat_name_uz, c.name_ru AS cat_name_ru, c.name_en AS cat_name_en
  FROM products p LEFT JOIN brands b ON b.id = p.brand_id LEFT JOIN categories c ON c.id = p.category_id`;

const SORTS = {
  popular: 'p.is_hit DESC, p.views DESC, p.id DESC',
  cheap: 'p.price ASC',
  expensive: 'p.price DESC',
  new: 'p.created_at DESC, p.id DESC',
  discount: '(CASE WHEN p.old_price > p.price THEN 1.0 - CAST(p.price AS REAL) / p.old_price ELSE 0 END) DESC'
};

function buildWhere(f) {
  const w = ['p.active = 1'], params = [];
  if (f.categoryId) { w.push('p.category_id = ?'); params.push(f.categoryId); }
  if (f.brandIds && f.brandIds.length) { w.push(`p.brand_id IN (${f.brandIds.map(() => '?').join(',')})`); params.push(...f.brandIds); }
  if (f.min) { w.push('p.price >= ?'); params.push(f.min); }
  if (f.max) { w.push('p.price <= ?'); params.push(f.max); }
  if (f.sale) w.push('p.old_price > p.price');
  if (f.stock) w.push('p.stock > 0');
  if (f.hit) w.push('p.is_hit = 1');
  if (f.isNew) w.push('p.is_new = 1');
  if (f.q) {
    const words = String(f.q).toLowerCase().split(/\s+/).filter(Boolean).slice(0, 6);
    for (const word of words) {
      w.push(`(ulower(p.name_uz) LIKE ? OR ulower(p.name_ru) LIKE ? OR ulower(p.name_en) LIKE ? OR ulower(p.sku) LIKE ? OR ulower(b.name) LIKE ?)`);
      const like = `%${word}%`;
      params.push(like, like, like, like, like);
    }
  }
  return { where: 'WHERE ' + w.join(' AND '), params };
}

function listProducts(f = {}) {
  const { where, params } = buildWhere(f);
  const order = SORTS[f.sort] || SORTS.popular;
  const limit = Math.min(Number(f.limit) || 24, 200), offset = Number(f.offset) || 0;
  const rows = all(`${BASE} ${where} ORDER BY ${order} LIMIT ? OFFSET ?`, ...params, limit, offset).map(hydrate);
  const total = get(`SELECT COUNT(*) c FROM products p LEFT JOIN brands b ON b.id = p.brand_id ${where}`, ...params).c;
  return { rows, total };
}

function productsByIds(ids) {
  ids = ids.map(Number).filter(Boolean).slice(0, 200);
  if (!ids.length) return [];
  return all(`${BASE} WHERE p.active = 1 AND p.id IN (${ids.map(() => '?').join(',')})`, ...ids).map(hydrate);
}

function productBySlug(slug) {
  return hydrate(get(`${BASE} WHERE p.slug = ? AND p.active = 1`, slug));
}

function parseSpecs(text) {
  return String(text || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
    const i = l.indexOf(':');
    return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : ['', l];
  });
}

module.exports = { fmt, hydrate, listProducts, productsByIds, productBySlug, parseSpecs, BASE, fmtUsd };

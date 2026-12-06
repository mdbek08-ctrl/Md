const express = require('express');
const bcrypt = require('bcryptjs');
const { all, get, run } = require('../db');

const router = express.Router();

function normPhone(s) {
  const d = String(s || '').replace(/\D/g, '');
  if (d.length === 9) return '+998' + d;
  if (d.length === 12 && d.startsWith('998')) return '+' + d;
  return null;
}
const safeNext = n => (typeof n === 'string' && /^\/(?!\/)/.test(n) ? n : null);

// Oddiy brute-force himoyasi: IP bo'yicha 10 daqiqada 10 ta xato urinish
const attempts = new Map();
function tooMany(ip) {
  const now = Date.now(), a = (attempts.get(ip) || []).filter(x => now - x < 10 * 60 * 1000);
  attempts.set(ip, a);
  return a.length >= 10;
}

router.get('/login', (req, res) => {
  if (req.user) return res.redirect('/account');
  res.render('auth/login', { title: req.t('login'), error: null, form: {}, next: safeNext(req.query.next) });
});

router.post('/login', (req, res) => {
  const t = req.t, phone = normPhone(req.body.phone), next = safeNext(req.body.next);
  const fail = msg => res.status(400).render('auth/login', { title: t('login'), error: msg, form: req.body, next });
  if (tooMany(req.ip)) return fail('Juda ko‘p urinish. 10 daqiqadan so‘ng qayta urinib ko‘ring.');
  const user = phone && get('SELECT * FROM users WHERE phone = ?', phone);
  if (!user || !bcrypt.compareSync(String(req.body.password || ''), user.password_hash)) {
    attempts.get(req.ip).push(Date.now());
    return fail(t('err_login'));
  }
  req.session.uid = user.id;
  res.redirect(next || (user.role === 'user' ? '/account' : '/admin'));
});

router.get('/register', (req, res) => {
  if (req.user) return res.redirect('/account');
  res.render('auth/register', { title: req.t('register'), error: null, form: {} });
});

router.post('/register', (req, res) => {
  const t = req.t, b = req.body;
  const fail = msg => res.status(400).render('auth/register', { title: t('register'), error: msg, form: b });
  const name = String(b.name || '').trim().slice(0, 80);
  const phone = normPhone(b.phone);
  if (!name) return fail(t('err_required'));
  if (!phone) return fail(t('err_phone'));
  if (String(b.password || '').length < 6) return fail(t('err_password_short'));
  if (b.password !== b.password2) return fail(t('err_password_match'));
  if (get('SELECT id FROM users WHERE phone = ?', phone)) return fail(t('err_phone_taken'));
  const id = run('INSERT INTO users(name, phone, password_hash) VALUES(?,?,?)', name, phone, bcrypt.hashSync(b.password, 10)).lastInsertRowid;
  req.session.uid = Number(id);
  res.redirect('/account');
});

router.post('/logout', (req, res) => {
  req.session = null;
  res.redirect('/');
});

function requireUser(req, res, next) {
  if (!req.user) return res.redirect('/login?next=' + encodeURIComponent(req.originalUrl));
  next();
}

router.get('/account', requireUser, (req, res) => {
  const orders = all('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC LIMIT 100', req.user.id);
  for (const o of orders) o.items = all('SELECT * FROM order_items WHERE order_id = ?', o.id);
  res.render('account', { title: req.t('profile'), orders, msg: req.query.msg || null, error: null });
});

router.post('/account', requireUser, (req, res) => {
  const t = req.t, b = req.body;
  const name = String(b.name || '').trim().slice(0, 80);
  if (name) run('UPDATE users SET name = ? WHERE id = ?', name, req.user.id);
  if (b.new_password) {
    const u = get('SELECT password_hash FROM users WHERE id = ?', req.user.id);
    const err = !bcrypt.compareSync(String(b.current_password || ''), u.password_hash) ? t('err_login')
      : String(b.new_password).length < 6 ? t('err_password_short') : null;
    if (err) return res.redirect('/account?msg=' + encodeURIComponent(err));
    run('UPDATE users SET password_hash = ? WHERE id = ?', bcrypt.hashSync(b.new_password, 10), req.user.id);
  }
  res.redirect('/account?msg=' + encodeURIComponent(t('saved')));
});

module.exports = router;
module.exports.requireUser = requireUser;
module.exports.normPhone = normPhone;

/* =========================================================================
   4-boot.js — sahifalar xaritasi (#manzil), tugma va forma hodisalari, ishga tushirish
   ========================================================================= */

const ROUTES = [
  [/^(?:bosh)?$/, () => homeView()],
  [/^katalog$/, () => catalogView(null)],
  [/^katalog-([a-z0-9-]+)$/, m => catalogView(m[1])],
  [/^aksiyalar$/, () => catalogView(null, 'sale')],
  [/^yangilar$/, () => catalogView(null, 'new')],
  [/^mahsulot-([a-z0-9-]+)$/, m => productView(m[1])],
  [/^qidiruv$/, () => searchView()],
  [/^savat$/, () => cartView()],
  [/^buyurtma$/, () => checkoutView()],
  [/^qabul-([A-Za-z0-9-]+)$/, m => successView(m[1])],
  [/^biz-haqimizda$/, () => aboutView()],
  [/^aloqa$/, () => contactsView()],
  [/^yetkazib-berish$/, () => deliveryView()],
  [/^kirish$/, () => loginView()],
  [/^royxatdan-otish$/, () => registerView()],
  [/^kabinet$/, () => accountView()],
  [/^admin(?:-(.+))?$/, m => adminView(m[1] || '')]
];

let curRoute = null, mode = '';
function setMode(m) {
  if (mode === m) return;
  mode = m;
  ['#strip', '#hdr', '#ftr', '#bnav'].forEach(s => { $(s).hidden = m === 'admin'; });
  document.body.classList.toggle('pb-16', m === 'shop');
  document.body.classList.toggle('md:pb-0', m === 'shop');
}
function toggleMega(on) {
  const m = $('#mega'), b = $('[data-act="mega"]');
  if (!m) return;
  on = on ?? m.classList.contains('hidden');
  m.classList.toggle('hidden', !on);
  if (b) b.setAttribute('aria-expanded', String(on));
}
function closeOverlays() { hideSugg(); toggleMega(false); openFilters(false); closeModal(); }
function markNav(h) {
  const sec = /^(katalog|mahsulot|aksiyalar|yangilar|qidiruv)/.test(h) ? 'katalog' : /^(savat|buyurtma)$/.test(h) ? 'savat' : h === 'aloqa' ? 'aloqa' : /^(bosh)?$/.test(h) ? '' : null;
  $$('[data-nav]').forEach(a => {
    const on = a.dataset.nav === sec;
    a.classList.toggle('text-brand-700', on);
    a.classList.toggle('text-muted', !on);
    if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
  });
}
function render() {
  const h = decodeURIComponent(location.hash.replace(/^#/, ''));
  closeOverlays();
  refreshNew();
  let out = null;
  for (const [re, fn] of ROUTES) { const m = h.match(re); if (m) { out = fn(m); break; } }
  if (!out) out = notFoundView();
  setMode(/^admin/.test(h) ? 'admin' : 'shop');
  $('#main').innerHTML = out.html;
  document.title = (out.title ? out.title + ' — ' : '') + db.settings.name;
  if (h !== curRoute) { scrollTo(0, 0); curRoute = h; }
  if (out.after) out.after();
  markNav(h);
}
/* Qidiruv maydoniga yozayotganda fokus yo'qolmasligi uchun */
function renderKeepFocus() {
  const a = document.activeElement, id = a && a.id, pos = a && a.selectionStart;
  render();
  const el = id && document.getElementById(id);
  if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch { /* raqam maydonlari */ } }
}
const renderKeepFocusD = debounce(renderKeepFocus, 250);
const drawResultsD = debounce(drawResults, 350);
const saveDbD = debounce(saveDb, 400);
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); toast('Nusxa olindi'); }
  catch {
    const ta = $('#imp-text');
    if (ta) { ta.value = s; IMP.text = s; ta.focus(); ta.select(); }
    toast('Avtomatik nusxa olib bo‘lmadi: matn maydonga joylandi, uni o‘zingiz nusxalang', 'warn');
  }
}

/* ---------- Tugmalar (data-act) ---------- */
const ACT = {
  noop() {},
  'modal-close': closeModal,
  lang(el) { L = el.dataset.l; store.lang = L; save(); renderShell(); render(); },
  mega() { toggleMega(); },
  add(el) {
    const p = P(+el.dataset.id);
    if (p && cartAdd(p.id, 1, '', defColor(p))) { toast(t('added'), 'ok', ['#savat', t('goCart')]); refreshCards(p.id); }
  },
  cq(el) {
    const it = cart.find(i => i.k === el.dataset.k);
    if (!it) return;
    cartSet(it.k, it.qty + +el.dataset.d);
    refreshCards(it.id);
    if (/^#(savat|buyurtma)$/.test(location.hash)) render();
  },
  'cart-rm'(el) { cartSet(el.dataset.k, 0); toast(t('removed')); render(); },
  'cart-clear'() { confirmBox(t('clearCartQ'), t('clearCart'), () => { cart = []; persistCart(); render(); }); },
  rowscroll(el) { const r = document.getElementById(el.dataset.row); if (r) r.scrollBy({ left: +el.dataset.d * r.clientWidth * 0.8, behavior: 'smooth' }); },
  hero(el) { heroGo(+el.dataset.d); },
  dot(el) { heroGo(0, +el.dataset.i); },
  'filters-open'() { openFilters(true); },
  'filters-close'() { openFilters(false); },
  freset() {
    Object.assign(F, { min: '', max: '', brands: [], stock: false, sale: false, page: 1 });
    $('#filters').innerHTML = filtersHtml(BASE);
    drawResults();
  },
  page(el) { F.page = +el.dataset.p; drawResults(); $('#cat-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  gal(el) { galGo(+el.dataset.d); },
  gthumb(el) { galGo(0, +el.dataset.i); },
  'pp-size'(el) { SEL.size = el.dataset.v; SEL.err = ''; $('#pp-opts').innerHTML = optsHtml(P(SEL.id)); },
  'pp-color'(el) { SEL.color = el.dataset.v; SEL.err = ''; $('#pp-opts').innerHTML = optsHtml(P(SEL.id)); },
  'pp-qty'(el) {
    const p = P(SEL.id);
    SEL.qty = Math.max(1, Math.min(Math.max(1, p.stock - inCartQty(p.id)), SEL.qty + +el.dataset.d));
    $('#pp-buy').innerHTML = buyHtml(p);
  },
  'pp-add': ppAdd,
  logout() { me = null; delete store.session; save(); CO = null; renderShell(); toast(t('loggedOut')); location.hash = ''; },

  /* admin */
  alogout() { adminOk = false; try { sessionStorage.removeItem('sbm-admin'); } catch { /* yo'q */ } location.hash = ''; },
  'ao-st'(el) { AO.st = el.dataset.v; render(); },
  'ao-open'(el) { AO.open = AO.open === el.dataset.no ? '' : el.dataset.no; render(); },
  'ao-next'(el) {
    const o = allOrders().find(x => x.no === el.dataset.no);
    if (!o || !NEXT[o.status]) return;
    setStatus(o.no, NEXT[o.status][0]);
    toast(`${o.no}: ${STATUS[NEXT[o.status][0]].uz}`);
    render();
  },
  'ao-cancel'(el) { confirmBox(`${el.dataset.no} buyurtmasi bekor qilinsinmi?`, 'Bekor qilish', () => { setStatus(el.dataset.no, 'CANCELLED'); render(); }); },
  'ap-del'(el) { delProduct(+el.dataset.id); },
  'pf-color-add'() { PF.colors.push({ uz: '', ru: '', hex: '#039855' }); render(); },
  'pf-color-rm'(el) { PF.colors.splice(+el.dataset.i, 1); render(); },
  'pf-spec-add'() { PF.specs.push(['', '', '', '']); render(); },
  'pf-spec-rm'(el) { PF.specs.splice(+el.dataset.i, 1); render(); },
  'pf-img-rm'(el) { PF.images.splice(+el.dataset.i, 1); render(); },
  'pf-img-left'(el) { const i = +el.dataset.i; [PF.images[i - 1], PF.images[i]] = [PF.images[i], PF.images[i - 1]]; render(); },
  'cat-add'(el) { ACx = { edit: null, add: +el.dataset.id, err: '' }; render(); },
  'cat-edit'(el) { ACx = { edit: +el.dataset.id, add: null, err: '' }; render(); },
  'cat-cancel'() { ACx = { edit: null, add: null, err: '' }; render(); },
  'cat-up'(el) { moveCat(+el.dataset.id, -1); },
  'cat-down'(el) { moveCat(+el.dataset.id, 1); },
  'cat-del'(el) { delCat(+el.dataset.id); },
  'bf-new'() { BF = bannerDraft(null); render(); },
  'bn-edit'(el) { BF = bannerDraft(db.banners.find(b => b.id === +el.dataset.id)); render(); },
  'bf-cancel'() { BF = null; render(); },
  'bf-color'(el) { BF.bg = el.dataset.v; render(); },
  'bf-img-rm'() { BF.image = ''; render(); },
  'bn-move'(el) {
    const i = db.banners.findIndex(b => b.id === +el.dataset.id), j = i + +el.dataset.d;
    if (i < 0 || j < 0 || j >= db.banners.length) return;
    [db.banners[i], db.banners[j]] = [db.banners[j], db.banners[i]];
    saveDb(); render();
  },
  'bn-del'(el) {
    const b = db.banners.find(x => x.id === +el.dataset.id);
    confirmBox(`«${b.uz.title}» banneri o‘chirilsinmi?`, 'O‘chirish', () => { db.banners = db.banners.filter(x => x !== b); saveDb(); render(); toast('Banner o‘chirildi'); });
  },
  'imp-sample'() { IMP.text = TEMPLATE; buildRows(parseCSV(TEMPLATE)); render(); },
  'imp-parse'() { buildRows(parseCSV(IMP.text)); render(); },
  'imp-copy'() { copyText(TEMPLATE); },
  'imp-run': runImport,
  'imp-clear'() { IMP = { text: '', rows: null, update: IMP.update, note: '' }; render(); },
  'demo-reset': demoReset
};

/* ---------- Maydonlar (data-inp) ---------- */
const INP = {
  q(el) { S.q = el.value; drawSugg(el.value); },
  fprice(el) { const v = el.value.replace(/\D/g, ''); if (el.value !== v) el.value = v; F[el.id === 'f-min' ? 'min' : 'max'] = v; F.page = 1; drawResultsD(); },
  fbrand() { F.brands = $$('[data-inp="fbrand"]:checked').map(x => x.value); F.page = 1; drawResults(); },
  fflag(el) { F[el.id === 'f-stock' ? 'stock' : 'sale'] = el.checked; F.page = 1; drawResults(); },
  sort(el) { F.sort = el.value; F.page = 1; drawResults(); },
  co(el) { CO[el.name] = el.value; },
  phone(el) {
    const v = fmtPhone(el.value);
    if (el.value !== v) el.value = v;
    if (el.id === 'co-phone' && CO) CO.phone = v;
  },
  'co-radio'(el) { CO[el.name] = el.value; render(); },
  'ao-q'(el) { AO.q = el.value; renderKeepFocusD(); },
  'ao-status'(el) { setStatus(el.dataset.no, el.value); toast(`${el.dataset.no}: ${STATUS[el.value].uz}`); render(); },
  'ap-q'(el) { AP.q = el.value; renderKeepFocusD(); },
  'ap-cat'(el) { AP.cat = el.value; render(); },
  'ap-stock'(el) { const p = P(+el.dataset.id); if (p) { p.stock = Math.max(0, parseInt(el.value, 10) || 0); saveDbD(); } },
  'ap-active'(el) { const p = P(+el.dataset.id); if (p) { p.active = el.checked; saveDb(); toast(el.checked ? 'Saytda ko‘rsatiladi' : 'Saytdan yashirildi'); } },
  pf(el) { PF[el.name] = el.value; if (PF.err[el.name]) { delete PF.err[el.name]; el.removeAttribute('aria-invalid'); } pfPrevUpd(); },
  'pf-active'(el) { PF.active = el.checked; },
  'pf-color'(el) { PF.colors[+el.dataset.i][el.dataset.k] = el.value; pfPrevUpd(); },
  'pf-spec'(el) { PF.specs[+el.dataset.i][+el.dataset.j] = el.value; },
  bf(el) { BF[el.name] = el.value; bfPrevUpd(); },
  'bf-active'(el) { BF.active = el.checked; },
  'bf-img'(el) { BF.imgs[+el.dataset.i] = el.value; for (let i = 0; i < 3; i++) BF.imgs[i] = BF.imgs[i] || ''; bfPrevUpd(); },
  'bn-active'(el) { const b = db.banners.find(x => x.id === +el.dataset.id); if (b) { b.active = el.checked; saveDb(); render(); } },
  'imp-text'(el) { IMP.text = el.value; },
  'imp-update'(el) { IMP.update = el.checked; }
};

/* ---------- Fayl tanlash (data-chg) ---------- */
const CHG = {
  async 'pf-files'(el) {
    for (const f of [...el.files].slice(0, 10)) {
      try { PF.images.push(await readImage(f)); } catch { toast('Rasmni o‘qib bo‘lmadi', 'warn'); }
    }
    render();
  },
  async 'bf-file'(el) {
    const f = el.files[0];
    if (!f) return;
    try { BF.image = await readImage(f, 1400); render(); } catch { toast('Rasmni o‘qib bo‘lmadi', 'warn'); }
  },
  'imp-file'(el) {
    const f = el.files[0];
    if (!f) return;
    if (/\.xlsx?$/i.test(f.name)) { loadXlsx(f); return; }
    const read = enc => { const fr = new FileReader(); fr.onload = () => {
      const txt = String(fr.result);
      if (!enc && txt.includes('�')) { read('windows-1251'); return; } // Excel'ning eski CSV kodirovkasi
      IMP.text = txt; buildRows(parseCSV(txt)); render();
    }; fr.readAsText(f, enc || 'utf-8'); };
    read('');
  }
};

/* ---------- Formalar (data-form) ---------- */
const FORMS = {
  search(f) {
    const v = f.q.value.trim();
    S.q = v; store.q = v; save();
    hideSugg(); f.q.blur();
    if (location.hash === '#qidiruv') render(); else location.hash = 'qidiruv';
  },
  checkout: submitCheckout,
  login: submitLogin,
  register: submitRegister,
  profile(f) { me.name = f.name.value.trim() || me.name; me.address = f.address.value.trim(); saveUsers(); renderShell(); render(); toast(t('saved')); },
  alogin(f) {
    if (f.pass.value === ADMIN_PASS) { adminOk = true; AERR = {}; try { sessionStorage.setItem('sbm-admin', '1'); } catch { /* yo'q */ } render(); }
    else { AERR = { login: 'Parol noto‘g‘ri' }; render(); }
  },
  pf: submitPF,
  cat: submitCat,
  banner: submitBanner,
  settings: submitSettings
};

/* ---------- Hodisalarni ulash ---------- */
document.addEventListener('click', e => {
  if (!e.target.closest('form[data-form="search"]') || e.target.closest('#sugg a')) hideSugg();
  if (!e.target.closest('#mega') && !e.target.closest('[data-act="mega"]')) toggleMega(false);
  else if (e.target.closest('#mega a')) toggleMega(false);
  const el = e.target.closest('[data-act]');
  if (el && ACT[el.dataset.act] && !el.disabled) ACT[el.dataset.act](el, e);
});
document.addEventListener('input', e => { const fn = INP[e.target.dataset.inp]; if (fn) fn(e.target, e); });
document.addEventListener('change', e => { const fn = CHG[e.target.dataset.chg]; if (fn) fn(e.target, e); });
document.addEventListener('submit', e => {
  const f = e.target.closest('form[data-form]');
  if (!f) return;
  e.preventDefault();
  const fn = FORMS[f.dataset.form];
  if (fn) fn(f);
});
document.addEventListener('focusin', e => { if (e.target.id === 'q' && e.target.value.trim().length >= 2) drawSugg(e.target.value); });
document.addEventListener('focusout', e => {
  if (e.target.id === 'q') setTimeout(() => { if (!document.activeElement?.closest?.('form[data-form="search"]')) hideSugg(); }, 150);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeOverlays(); return; }
  if (e.target.id !== 'q' || !['ArrowDown', 'ArrowUp', 'Enter'].includes(e.key)) return;
  const box = $('#sugg'), items = $$('#sugg [data-sug]');
  if (!items.length || box.classList.contains('hidden')) return;
  if (e.key === 'Enter') { if (sugIdx >= 0) { e.preventDefault(); items[sugIdx].click(); } return; }
  e.preventDefault();
  sugIdx = (sugIdx + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
  items.forEach((a, i) => a.classList.toggle('bg-mist', i === sugIdx));
  items[sugIdx].scrollIntoView({ block: 'nearest' });
});
window.addEventListener('hashchange', render);

/* ---------- Ishga tushirish ---------- */
renderShell();
render();

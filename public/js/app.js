(() => {
  'use strict';
  const APP = window.APP || { t: {}, sum: 'so‘m', csrf: '' };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const icon = (n, c) => `<svg class="icon${c ? ' ' + c : ''}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  // Sahifaga o'tish (statik demo versiyada APP.go almashtiradi)
  const go = u => (APP.go ? APP.go(u) : (location.href = u));
  // Element uchun hodisalarni bir martagina bog'lash
  const once = el => (el.dataset.bound ? false : (el.dataset.bound = '1'));

  // ---------------- Saqlash (localStorage) ----------------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
  // ---------------- Valyuta: so'm yoki dollar ----------------
  // To'lov va hisob-kitob doim so'mda. Dollar faqat ko'rsatish uchun, admin kiritgan kurs bo'yicha.
  // Narx ko'rsatiladigan elementda data-uzs (so'mdagi qiymat) turadi, matn shundan qayta yoziladi.
  const RATE = Number(APP.usd) || 0;
  let cur = RATE > 0 && store.get('cur', APP.cur) === 'usd' ? 'usd' : 'uzs';
  const usd = uzs => { const v = (Number(uzs) || 0) / RATE; return v < 10 ? `$${v.toFixed(2)}` : `$${fmt(v)}`; };
  const money = uzs => (cur === 'usd' ? usd(uzs) : `${fmt(uzs)} ${APP.sum}`);
  function applyCurrency(root = document) {
    $$('[data-uzs]', root).forEach(el => { el.textContent = money(el.dataset.uzs); });
    $$('[data-set-cur]').forEach(b => { const on = b.dataset.setCur === cur; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on); });
    $$('[data-cur-note]').forEach(n => { n.hidden = cur !== 'usd'; });
  }
  // Tanlov brauzerda saqlanadi; cookie esa server sahifani darhol shu valyutada chizishi uchun
  const saveCur = () => { try { document.cookie = `cur=${cur}; path=/; max-age=31536000; samesite=lax`; } catch {} };
  function setCurrency(c) {
    const next = c === 'usd' && RATE > 0 ? 'usd' : 'uzs';
    if (next === cur) return;
    cur = next;
    store.set('cur', cur);
    saveCur();
    applyCurrency();
    toast(cur === 'usd' ? APP.t.cur_toast : APP.t.cur_toast_uzs);
  }
  if (RATE > 0 && cur !== APP.cur) saveCur();

  const cart = {
    all: () => store.get('cart', {}),
    save(c) { store.set('cart', c); updateCounters(); },
    add(p, qty = 1) { const c = cart.all(); c[p.id] = { ...p, qty: Math.min(999, (c[p.id]?.qty || 0) + qty) }; cart.save(c); },
    setQty(id, qty) { const c = cart.all(); if (c[id]) { c[id].qty = Math.max(1, Math.min(999, qty)); cart.save(c); } },
    remove(id) { const c = cart.all(); delete c[id]; cart.save(c); },
    clear() { cart.save({}); },
    count: () => Object.values(cart.all()).reduce((s, i) => s + i.qty, 0)
  };
  const favs = {
    all: () => store.get('favs', []),
    has: id => favs.all().includes(Number(id)),
    toggle(id) { id = Number(id); let f = favs.all(); const on = !f.includes(id); f = on ? [id, ...f] : f.filter(x => x !== id); store.set('favs', f.slice(0, 300)); updateCounters(); return on; }
  };

  function updateCounters() {
    const c = cart.count(), f = favs.all().length;
    $$('[data-cart-count]').forEach(el => { el.textContent = c > 99 ? '99+' : c || ''; el.dataset.n = c; });
    $$('[data-fav-count]').forEach(el => { el.textContent = f || ''; el.dataset.n = f; });
    const inCart = cart.all();
    $$('[data-product]').forEach(card => {
      const p = readProduct(card); if (!p) return;
      $$('[data-fav]', card).forEach(b => b.classList.toggle('active', favs.has(p.id)));
      const add = $('[data-add]', card); if (add) add.classList.toggle('in', !!inCart[p.id]);
    });
  }
  const readProduct = el => { try { return JSON.parse(el.dataset.product); } catch { return null; } };

  // ---------------- Toast ----------------
  function toast(msg, link) {
    const wrap = $('#toasts'); if (!wrap) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.innerHTML = `${icon('check')}<span>${esc(msg)}</span>${link ? `<a href="${link[1]}">${esc(link[0])}</a>` : ''}`;
    wrap.appendChild(el);
    setTimeout(() => { el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 300); }, 2600);
  }

  // ---------------- Savatga "uchib boruvchi" g'altak ----------------
  // Mahsulot qo'shilganda tugmadan ko'rinib turgan savat belgisigacha g'altak uchib boradi.
  function flyToCart(from) {
    if (!from || reduceMotion() || !document.body.animate) return;
    const target = $$('[data-cart-link]').find(el => {
      const r = el.getBoundingClientRect();
      return r.width > 0 && r.bottom > 0 && r.top < innerHeight;
    });
    if (!target) return;
    const a = from.getBoundingClientRect(), b = target.getBoundingClientRect();
    const x = a.left + a.width / 2, y = a.top + a.height / 2;
    const dx = b.left + b.width / 2 - x, dy = b.top + b.height / 2 - y;
    const s = document.createElement('span');
    s.className = 'fly-spool';
    s.innerHTML = icon('spool');
    s.style.left = `${x - 19}px`; s.style.top = `${y - 19}px`;
    document.body.appendChild(s);
    const anim = s.animate([
      { transform: 'translate(0, 0) rotate(0deg) scale(1)' },
      { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 120}px) rotate(180deg) scale(.9)`, offset: 0.5 },
      { transform: `translate(${dx}px, ${dy}px) rotate(360deg) scale(.35)`, opacity: 0.4 }
    ], { duration: 750, easing: 'cubic-bezier(.45, 0, .35, 1)' });
    anim.onfinish = () => {
      s.remove();
      target.classList.remove('bump'); void target.offsetWidth; target.classList.add('bump');
    };
    anim.oncancel = () => s.remove();
  }

  // ---------------- Tarmoq so'rovlari ----------------
  async function postJSON(url, data) {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': APP.csrf }, body: JSON.stringify(data) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.error || 'Error');
    return j;
  }

  // ---------------- Telefon maskasi ----------------
  function maskPhone(v) {
    let d = v.replace(/\D/g, '');
    if (d.startsWith('998') && d.length > 9) d = d.slice(3);
    d = d.slice(0, 9);
    return [d.slice(0, 2), d.slice(2, 5), d.slice(5, 7), d.slice(7, 9)].filter(Boolean).join(' ');
  }
  document.addEventListener('input', e => { if (e.target.matches('[data-phone]')) e.target.value = maskPhone(e.target.value); });
  $$('[data-phone]').forEach(i => { i.value = maskPhone(i.value); });

  // ---------------- Modal ----------------
  function openModal(m) { m.classList.add('show'); document.body.style.overflow = 'hidden'; }
  function closeModal(m) { m.classList.remove('show'); document.body.style.overflow = ''; }
  document.addEventListener('click', e => {
    const m = e.target.closest('.modal, .lightbox');
    if (m && (e.target === m || e.target.closest('[data-close]'))) closeModal(m);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { $$('.modal.show, .lightbox.show').forEach(closeModal); setPanel(null); closeFilters(); return; }
    // Tablar ichida chap/o'ng strelkalar bilan yurish
    const tab = (e.key === 'ArrowRight' || e.key === 'ArrowLeft') && e.target.closest?.('[role=tab]');
    if (tab) {
      const list = $$('[role=tab]', tab.parentElement), i = list.indexOf(tab);
      const next = list[(i + (e.key === 'ArrowRight' ? 1 : -1) + list.length) % list.length];
      next.focus(); next.click();
    }
  });

  function openOneClick(p, qty = 1) {
    const m = $('#oneClick'); if (!m) return;
    $('.modal-prod img', m).src = p.image;
    $('.modal-prod b', m).textContent = p.name;
    const sum = $('.modal-prod span', m);
    sum.dataset.uzs = p.price * qty; sum.textContent = money(p.price * qty);
    const f = $('[data-one-click]', m);
    f.dataset.id = p.id; f.dataset.qty = qty;
    $('[data-err]', m).classList.add('hidden');
    openModal(m);
    setTimeout(() => { const i = $('input[name=name]', f); (i.value ? $('input[name=phone]', f) : i).focus(); }, 50);
  }
  document.addEventListener('submit', async e => {
    if (!e.target.matches('[data-one-click]')) return;
    e.preventDefault();
    const f = e.target, btn = $('button[type=submit]', f), err = $('[data-err]', f);
    btn.disabled = true;
    try {
      const r = await postJSON('/api/order', { name: f.name.value, phone: f.phone.value, one_click: true, items: [{ id: f.dataset.id, qty: f.dataset.qty }] });
      go(`/order/${r.id}/success`);
    } catch (ex) { err.textContent = ex.message; err.classList.remove('hidden'); btn.disabled = false; }
  });

  // ---------------- Umumiy bosishlar ----------------
  document.addEventListener('click', e => {
    const t = e.target;
    const card = t.closest('[data-product]');
    const p = card && readProduct(card);

    if (t.closest('[data-fav]') && p) {
      e.preventDefault();
      const on = favs.toggle(p.id);
      toast(on ? APP.t.added_to_fav : APP.t.removed_from_fav, on ? [APP.t.favorites, '/favorites'] : null);
      if (!on && card.closest('[data-fav-page]')) { card.remove(); if (!favs.all().length) initPage.renderFavs?.(); }
      return;
    }
    if (t.closest('[data-add]') && p) {
      e.preventDefault();
      flyToCart(t.closest('[data-add]'));
      cart.add(p, 1);
      toast(APP.t.added_to_cart, [APP.t.cart, '/cart']);
      return;
    }
    if (t.closest('[data-add-qty]') && p) {
      e.preventDefault();
      flyToCart(t.closest('[data-add-qty]'));
      cart.add(p, qtyValue());
      toast(APP.t.added_to_cart, [APP.t.cart, '/cart']);
      return;
    }
    if (t.closest('[data-buy]') && p) {
      e.preventDefault();
      openOneClick(p, card.classList.contains('product-wrap') ? qtyValue() : 1);
      return;
    }
    const q = t.closest('[data-qty]');
    if (q) {
      const input = $('[data-qty-input]');
      if (input) input.value = Math.max(1, Math.min(Number(input.max) || 999, (Number(input.value) || 1) + Number(q.dataset.qty)));
      return;
    }
    if (t.closest('[data-share]')) {
      e.preventDefault();
      const copy = () => navigator.clipboard?.writeText(location.href).then(() => toast(APP.t.link_copied)).catch(() => {});
      if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(err => { if (err?.name !== 'AbortError') copy(); });
      else copy();
      return;
    }
    const sc = t.closest('[data-set-cur]');
    if (sc) { setCurrency(sc.dataset.setCur); return; }
    const tg = t.closest('[data-mega-toggle], [data-search-toggle], [data-menu-toggle]');
    if (tg) {
      e.preventDefault();
      const id = Object.keys(PANELS).find(k => tg.matches(PANELS[k]));
      setPanel(openPanel === id ? null : id);
      return;
    }
    if (t.closest('#overlay')) { setPanel(null); closeFilters(); return; }
    if (t.closest('[data-to-top]')) { scrollTo({ top: 0, behavior: 'smooth' }); return; }
    const st = t.closest('[data-scroll-to]');
    if (st) {
      e.preventDefault();
      const el = $(st.dataset.scrollTo);
      if (el) { if (el.tagName === 'DETAILS') el.open = true; el.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
      return;
    }
    // Bo'limlardagi tablar: tugma bosilganda shu bo'limdagi mos panel ko'rinadi
    const tab = t.closest('[data-tabs] [data-tab]');
    if (tab) {
      const tabs = tab.closest('[data-tabs]');
      $$('[data-tab]', tabs).forEach(b => { const on = b === tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
      $$(':scope > [data-panel]', tabs.parentElement).forEach(pn => pn.classList.toggle('hidden', pn.dataset.panel !== tab.dataset.tab));
      return;
    }
    // Kiyim bo'yicha uskuna tanlash: kiyim turi va undagi nuqtalar
    const pk = t.closest('[data-picker]');
    if (pk) {
      const showCard = key => {
        $$('[data-spot]', pk).forEach(d => d.classList.toggle('active', d.dataset.spot === key));
        $$('[data-card]', pk).forEach(c => c.classList.toggle('active', c.dataset.card === key));
      };
      const g = t.closest('[data-g]');
      if (g) {
        $$('[data-g]', pk).forEach(b => { const on = b === g; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
        $$('[data-fig]', pk).forEach(f => f.classList.toggle('active', f.dataset.fig === g.dataset.g));
        showCard(g.dataset.g + '-0');
        return;
      }
      const spot = t.closest('[data-spot]');
      if (spot) {
        showCard(spot.dataset.spot);
        if (matchMedia('(max-width: 900px)').matches) $('[data-card="' + spot.dataset.spot + '"]', pk)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    }
  });
  const qtyValue = () => Math.max(1, Number($('[data-qty-input]')?.value) || 1);

  // ---------------- Ochiladigan panellar: katalog, qidiruv, mobil menyu ----------------
  // Bir vaqtda bittasi ochiq turadi; fon (overlay) yoki Esc bosilsa yopiladi.
  const PANELS = { mega: '[data-mega-toggle]', searchPanel: '[data-search-toggle]', mmenu: '[data-menu-toggle]' };
  let openPanel = null;
  function setPanel(id) {
    openPanel = id || null;
    for (const [pid, sel] of Object.entries(PANELS)) {
      const on = pid === openPanel;
      document.getElementById(pid)?.classList.toggle('open', on);
      $$(sel).forEach(b => { b.classList.toggle('open', on); b.setAttribute('aria-expanded', on); });
    }
    const overlay = $('#overlay');
    if (openPanel) overlay?.classList.add('show');
    else if (!$('.filters.open')) overlay?.classList.remove('show');
    if (openPanel === 'searchPanel') setTimeout(() => $('#searchPanel input')?.focus(), 40);
  }
  function closeFilters() {
    $('#filters')?.classList.remove('open');
    if (!openPanel) $('#overlay')?.classList.remove('show');
  }
  // Ekran kengligi mobil/kompyuter ko'rinishiga o'tganda ochiq panelni yopamiz
  matchMedia('(max-width: 1100px)').addEventListener?.('change', () => setPanel(null));
  // Sahifa aylantirilganda: yuqori menyuga soya va pastida "tikuv chizig'i".
  // Chiziq sahifaning qancha qismi o'qilganini ko'rsatadi, igna esa aylantirish paytida tikadi.
  let sewRaf = 0, sewTimer;
  function onScroll() {
    const h = $('#header'); if (!h) return;
    h.classList.toggle('scrolled', scrollY > 8);
    cancelAnimationFrame(sewRaf);
    sewRaf = requestAnimationFrame(() => {
      const max = document.documentElement.scrollHeight - innerHeight;
      h.style.setProperty('--sp', max > 0 ? Math.min(1, Math.max(0, scrollY / max)).toFixed(4) : '0');
    });
  }
  addEventListener('scroll', () => {
    onScroll();
    const h = $('#header'); if (!h) return;
    h.classList.add('sewing');
    clearTimeout(sewTimer);
    sewTimer = setTimeout(() => h.classList.remove('sewing'), 180);
  }, { passive: true });
  addEventListener('resize', onScroll, { passive: true });

  function initPage() {
  setPanel(null);
  onScroll();
  applyCurrency();
  // ---------------- Qidiruv takliflari ----------------
  $$('[data-search]').forEach(box => {
    if (!once(box)) return;
    const input = $('input', box), list = $('.suggest', box);
    let timer, ctrl, idx = -1;
    const hide = () => { list.classList.add('hidden'); idx = -1; };
    input.addEventListener('input', () => {
      clearTimeout(timer);
      const q = input.value.trim();
      if (q.length < 2) return hide();
      timer = setTimeout(async () => {
        ctrl?.abort(); ctrl = new AbortController();
        try {
          const items = await (await fetch('/api/suggest?q=' + encodeURIComponent(q), { signal: ctrl.signal })).json();
          if (!items.length) return hide();
          list.innerHTML = items.map(p => `<a href="/product/${esc(p.slug)}"><img src="${esc(p.image)}" alt=""><span class="s-name">${esc(p.name)}</span><span class="s-price">${esc(money(p.price))}</span></a>`).join('')
            + `<a class="s-all" href="/search?q=${encodeURIComponent(q)}">${esc(APP.t.view_all)} →</a>`;
          list.classList.remove('hidden'); idx = -1;
        } catch {}
      }, 180);
    });
    input.addEventListener('keydown', e => {
      const links = $$('a', list); if (list.classList.contains('hidden') || !links.length) return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        idx = (idx + (e.key === 'ArrowDown' ? 1 : -1) + links.length) % links.length;
        links.forEach((a, i) => a.classList.toggle('active', i === idx));
      } else if (e.key === 'Enter' && idx >= 0) { e.preventDefault(); go(links[idx].getAttribute('href')); }
    });
    document.addEventListener('click', e => { if (!box.contains(e.target)) hide(); });
  });

  // ---------------- Hozir ochiqmi? (Toshkent vaqti bo'yicha) ----------------
  // Ish vaqti "har kuni 9:00 – 19:00" ko'rinishida yozilgan bo'lsa, holat avtomatik chiqadi.
  $$('[data-open-now]').forEach(el => {
    const src = el.dataset.openNow || '';
    const tm = [...src.matchAll(/(\d{1,2})[:.](\d{2})/g)].map(m => Number(m[1]) * 60 + Number(m[2]));
    if (tm.length < 2 || !/har kuni|ежедневно|каждый день|без выходных|every ?day|daily|7\s*\/\s*7/i.test(src)) return;
    const [open, close] = tm;
    let now;
    try {
      const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tashkent', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(new Date()).map(x => [x.type, x.value]));
      now = Number(parts.hour) * 60 + Number(parts.minute);
    } catch { return; }
    const isOpen = close > open ? now >= open && now < close : now >= open || now < close;
    const hm = m => `${String(Math.floor(m / 60) % 24).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    el.textContent = isOpen
      ? `${APP.t.open_now} · ${APP.t.open_until.replace('{t}', hm(close))}`
      : `${APP.t.closed_now} · ${APP.t.opens_at.replace('{t}', hm(open))}`;
    el.classList.toggle('closed', !isOpen);
    el.hidden = false;
  });

  // ---------------- Mashina tanlash maslahatchisi (3 ta savol) ----------------
  $$('[data-advisor]').forEach(box => {
    if (!once(box)) return;
    let data;
    try { data = JSON.parse($('[data-adv-data]', box).textContent); } catch { return; }
    const qs = $$('[data-q]', box), res = $('[data-adv-res]', box), steps = $$('[data-step]', box), main = $('.adv-main', box);
    const ans = {};
    let step = 0;
    const show = (k, kb) => {
      step = k;
      qs.forEach((q, i) => q.classList.toggle('active', i === k));
      res.hidden = k !== qs.length;
      const hint = $('[data-adv-hint]', box); if (hint) hint.hidden = k === qs.length;
      steps.forEach((s, i) => { s.classList.toggle('on', i <= k); s.classList.toggle('done', i < k); });
      // Telefonda savol yoki natija ekrandan chiqib ketgan bo'lsa, uni ko'rinadigan joyga suramiz
      const top = main.getBoundingClientRect().top, hh = ($('#header')?.getBoundingClientRect().bottom || 0) + 12;
      if (top < hh) scrollTo({ top: scrollY + top - hh, behavior: reduceMotion() ? 'auto' : 'smooth' });
      // Klaviatura bilan ishlaganda fokus keyingi savolga (yoki natijaga) o'tadi
      if (kb) (k < qs.length ? $('.adv-opt.picked', qs[k]) || $('.adv-opt', qs[k]) : $('.adv-name', res) || $('[data-adv-restart]', res))?.focus({ preventScroll: true });
    };
    // Javoblarga qarab har bir mashinaga ball qo'yamiz.
    // USE — kim uchun, FAB — qaysi matoga qancha mos, FIT — mashina bu ishni umuman qila oladimi.
    const BUD = { b1: [0, 3e6], b2: [3e6, 8e6], b3: [8e6, Infinity] };
    const USE = {
      home: { maishiy: 40, overlok: 22, kashta: 22, sanoat: -5 },
      shop: { maishiy: 12, overlok: 28, kashta: 18, sanoat: 38 },
      factory: { maishiy: -25, overlok: 30, kashta: 8, sanoat: 45 }
    };
    const FAB = {
      light: p => ({ maishiy: 20, sanoat: 20, overlok: 5, kashta: -25 })[p.cat] + (p.light ? 10 : 0) - (p.heavy ? 10 : 0),
      heavy: p => (p.heavy ? 50 : ({ sanoat: 12, maishiy: -5, overlok: 0, kashta: -25 })[p.cat]),
      knit: p => (p.cat === 'overlok' ? 50 : ({ maishiy: 6, sanoat: 0, kashta: -25 })[p.cat]),
      embr: p => (p.cat === 'kashta' ? 70 : -60)
    };
    const FIT = { light: p => p.cat !== 'kashta', heavy: p => p.heavy, knit: p => p.cat === 'overlok', embr: p => p.cat === 'kashta' };
    const score = p => {
      const why = [];
      let s = USE[ans.who]?.[p.cat] ?? 0;
      if (p.pro) s += ans.who === 'factory' ? 15 : ans.who === 'home' ? -8 : 5;
      if (p.pro && ans.who !== 'home') why.push('pro');
      if (ans.who === 'home' && !p.pro && p.cat !== 'kashta') why.push('home');
      s += FAB[ans.fab]?.(p) ?? 0;
      const fabFit = !!FIT[ans.fab]?.(p);
      if (fabFit && ans.fab !== 'light') why.push(ans.fab);
      if (ans.fab === 'light' && p.light) why.push('light');
      const [lo, hi] = BUD[ans.bud] || [0, Infinity];
      if (p.price <= hi) why.push('budget');
      if (p.price >= lo && p.price <= hi) s += 30;
      else if (p.price < lo) s += 20;
      else s += p.price <= hi * 1.3 ? 4 : -35;
      return { s, why: why.slice(0, 3), fit: fabFit && p.price <= hi };
    };
    const render = () => {
      const all = data.items.map(p => ({ p, ...score(p) })).sort((a, b) => b.s - a.s || b.p.price - a.p.price);
      // Muqobil variantlar faqat eng mos variantga yaqin bo'lsa ko'rsatiladi
      const ranked = all.filter((r, i) => i === 0 || r.s >= Math.max(10, all[0].s * 0.6)).slice(0, 3);
      const exact = !!ranked[0]?.fit;
      $('[data-adv-none]', box).hidden = exact;
      $('[data-adv-cards]', box).innerHTML = ranked.map(({ p, why }, i) => {
        const url = `/product/${encodeURIComponent(p.slug)}`;
        const tag = i ? data.t.alt : exact ? data.t.best : data.t.close;
        return `<div class="adv-card" data-product="${esc(JSON.stringify({ id: p.id, name: p.name, price: p.price, image: p.image, slug: p.slug }))}">
          <span class="adv-tag${i ? '' : ' best'}">${i ? '' : icon('award')}${esc(tag)}</span>
          <a class="adv-img" href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(p.image)}" alt="" loading="lazy"></a>
          <a class="adv-name" href="${url}">${esc(p.name)}</a>
          <div class="adv-price" data-uzs="${p.price}">${esc(money(p.price))}</div>
          ${why.length ? `<ul class="adv-why">${why.map(w => `<li>${icon('check')}${esc(data.t.r[w])}</li>`).join('')}</ul>` : ''}
          <div class="adv-actions">
            <a class="btn btn-red" href="${url}">${esc(data.t.more)}${icon('arrow-right')}</a>
            <button class="add-btn" type="button" data-add aria-label="${esc(data.t.add)}" title="${esc(data.t.add)}">${icon('plus', 'i-plus')}${icon('check', 'i-ok')}</button>
          </div>
        </div>`;
      }).join('');
      box.classList.toggle('single', ranked.length === 1);
      updateCounters();
    };
    box.addEventListener('click', e => {
      const kb = e.detail === 0;
      const opt = e.target.closest('[data-a]');
      if (opt) {
        const q = opt.closest('[data-q]'), i = qs.indexOf(q);
        ans[q.dataset.key] = opt.dataset.a;
        $$('[data-a]', q).forEach(o => { const on = o === opt; o.classList.toggle('picked', on); o.setAttribute('aria-pressed', on); });
        const lbl = $(`[data-pick="${i}"]`, box); if (lbl) lbl.textContent = $('b', opt)?.textContent || '';
        if (i < qs.length - 1) show(i + 1, kb);
        else { render(); show(qs.length, kb); }
        return;
      }
      if (e.target.closest('[data-adv-back]')) { show(Math.max(0, step - 1), kb); return; }
      if (e.target.closest('[data-adv-restart]')) {
        for (const k of Object.keys(ans)) delete ans[k];
        $$('[data-a]', box).forEach(o => { o.classList.remove('picked'); o.setAttribute('aria-pressed', 'false'); });
        $$('[data-pick]', box).forEach(l => { l.textContent = ''; });
        show(0, kb);
      }
    });
  });

  // ---------------- Slayder ----------------
  $$('[data-slider]').forEach(sl => {
    if (!once(sl)) return;
    const track = $('.slides', sl), n = track.children.length;
    if (n < 2) return;
    let i = 0, timer, paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const slides = Array.from(track.children), delay = Number(sl.dataset.slider) || 6000;
    const go = k => {
      i = (k + n) % n;
      track.style.transform = `translateX(-${i * 100}%)`;
      slides.forEach((s, j) => { s.inert = j !== i; });
      $$('[data-dot]', sl).forEach((d, j) => d.classList.toggle('active', j === i));
      const c = $('[data-current]', sl); if (c) c.textContent = i + 1;
      if (sl.classList.contains('hero-slider')) sl.classList.toggle('on-light', slides[i].classList.contains('light'));
    };
    const auto = () => { clearInterval(timer); if (!paused) timer = setInterval(() => go(i + 1), delay); };
    const pauseBtn = $('[data-pause]', sl);
    const setPaused = v => { paused = v; sl.classList.toggle('paused', v); pauseBtn?.setAttribute('aria-pressed', v); auto(); };
    pauseBtn?.addEventListener('click', () => setPaused(!paused));
    go(0);
    $('[data-prev]', sl)?.addEventListener('click', () => { go(i - 1); auto(); });
    $('[data-next]', sl)?.addEventListener('click', () => { go(i + 1); auto(); });
    $$('[data-dot]', sl).forEach(d => d.addEventListener('click', () => { go(Number(d.dataset.dot)); auto(); }));
    let x0 = null;
    sl.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    sl.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); auto(); }
      x0 = null;
    });
    sl.addEventListener('mouseenter', () => clearInterval(timer));
    sl.addEventListener('mouseleave', auto);
    setPaused(paused);
  });

  // ---------------- Mahsulot sahifasi ----------------
  const mainImg = $('[data-main-img]');
  $$('[data-thumb]').forEach(b => b.addEventListener('click', () => {
    mainImg.src = b.dataset.thumb;
    $$('[data-thumb]').forEach(x => x.classList.toggle('active', x === b));
  }));
  $('[data-zoom]')?.addEventListener('click', () => {
    const lb = $('#lightbox'); $('img', lb).src = mainImg.src; openModal(lb);
  });

  // ---------------- Katalog ----------------
  $('[data-sort]')?.addEventListener('change', e => { go(e.target.value); });
  const filters = $('#filters');
  $('[data-filter-open]')?.addEventListener('click', () => { setPanel(null); filters.classList.add('open'); $('#overlay')?.classList.add('show'); });
  $('[data-filter-close]')?.addEventListener('click', closeFilters);

  // ---------------- Savat sahifasi ----------------
  async function refreshCart() {
    const c = cart.all(), ids = Object.keys(c);
    if (!ids.length) return c;
    try {
      const fresh = await (await fetch('/api/products?ids=' + ids.join(','))).json();
      const map = Object.fromEntries(fresh.map(p => [p.id, p]));
      for (const id of ids) {
        const p = map[id];
        if (!p) { delete c[id]; continue; }
        c[id] = { ...c[id], name: p.name, price: p.price, old_price: p.old_price, image: p.image, slug: p.slug, stock: p.stock };
      }
      cart.save(c);
    } catch {}
    return c;
  }

  const cartRoot = $('[data-cart-page]');
  async function renderCart() {
    const c = await refreshCart(), items = Object.values(c);
    if (!items.length) { cartRoot.innerHTML = $('#cartEmpty').innerHTML; return; }
    cartRoot.innerHTML = $('#cartFull').innerHTML;
    $('[data-items]', cartRoot).innerHTML = items.map(i => `
      <div class="cart-item" data-id="${i.id}">
        <a href="/product/${esc(i.slug)}"><img src="${esc(i.image)}" alt=""></a>
        <div>
          <a class="ci-name" href="/product/${esc(i.slug)}">${esc(i.name)}</a>
          <div class="ci-price" data-uzs="${i.price}">${esc(money(i.price))}</div>
          ${i.old_price > i.price ? `<div class="ci-old" data-uzs="${i.old_price}">${esc(money(i.old_price))}</div>` : ''}
        </div>
        <div class="ci-side">
          <div class="qty"><button type="button" data-cq="-1">${icon('minus')}</button><input type="number" value="${i.qty}" min="1" data-cq-input><button type="button" data-cq="1">${icon('plus')}</button></div>
          <button class="ci-remove" data-cremove>${icon('trash')}${esc(APP.t.remove)}</button>
        </div>
      </div>`).join('');
    updateTotals();
  }
  function updateTotals() {
    const items = Object.values(cart.all());
    const total = items.reduce((s, i) => s + i.price * i.qty, 0);
    const save = items.reduce((s, i) => s + (i.old_price > i.price ? (i.old_price - i.price) * i.qty : 0), 0);
    const set = (sel, v) => $$(sel).forEach(el => { el.textContent = v; });
    const setMoney = (sel, uzs, pre = '') => $$(sel).forEach(el => { el.innerHTML = `${pre}<span data-uzs="${uzs}">${esc(money(uzs))}</span>`; });
    set('[data-count]', cart.count());
    setMoney('[data-subtotal]', total + save);
    setMoney('[data-save]', save, '−');
    $$('[data-save-row]').forEach(r => r.classList.toggle('hidden', !save));
    setMoney('[data-total]', total);
    set('[data-total-uzs]', `${fmt(total)} ${APP.sum}`);
    $$('[data-cur-note]').forEach(n => { n.hidden = cur !== 'usd'; });
  }
  if (cartRoot) {
    renderCart();
    cartRoot.addEventListener('click', e => {
      const row = e.target.closest('.cart-item');
      if (e.target.closest('[data-clear]')) { cart.clear(); renderCart(); return; }
      if (!row) return;
      const id = row.dataset.id;
      if (e.target.closest('[data-cremove]')) { cart.remove(id); row.remove(); if (!cart.count()) renderCart(); else updateTotals(); return; }
      const b = e.target.closest('[data-cq]');
      if (b) { const inp = $('[data-cq-input]', row); inp.value = Math.max(1, Number(inp.value) + Number(b.dataset.cq)); cart.setQty(id, Number(inp.value)); updateTotals(); }
    });
    cartRoot.addEventListener('change', e => {
      const row = e.target.closest('.cart-item');
      if (row && e.target.matches('[data-cq-input]')) { cart.setQty(row.dataset.id, Number(e.target.value) || 1); e.target.value = cart.all()[row.dataset.id].qty; updateTotals(); }
    });
  }

  // ---------------- Sevimlilar sahifasi ----------------
  const favRoot = $('[data-fav-page]');
  async function renderFavs() {
    const ids = favs.all();
    if (!ids.length) { favRoot.innerHTML = $('#favEmpty').innerHTML; return; }
    favRoot.innerHTML = await (await fetch('/api/cards?ids=' + ids.join(','))).text();
    applyCurrency(favRoot);
    updateCounters();
  }
  initPage.renderFavs = favRoot ? renderFavs : null;
  if (favRoot) renderFavs();

  // ---------------- Buyurtma berish ----------------
  const co = $('[data-checkout]');
  if (co) {
    (async () => {
      const items = Object.values(await refreshCart());
      if (!items.length) { go('/cart'); return; }
      $('[data-checkout-items]', co).innerHTML = items.map(i => `<div style="display:flex;justify-content:space-between;gap:10px"><span>${esc(i.name)} × ${i.qty}</span><b style="white-space:nowrap" data-uzs="${i.price * i.qty}">${esc(money(i.price * i.qty))}</b></div>`).join('');
      updateTotals();
    })();
    const addr = $('[data-address]', co);
    co.addEventListener('change', e => { if (e.target.name === 'delivery') addr.classList.toggle('hidden', e.target.value === 'pickup'); });
    co.addEventListener('submit', async e => {
      e.preventDefault();
      const btn = $('button[type=submit]', co), err = $('[data-err]', co);
      btn.disabled = true; err.classList.add('hidden');
      const fd = Object.fromEntries(new FormData(co));
      fd.items = Object.values(cart.all()).map(i => ({ id: i.id, qty: i.qty }));
      try {
        const r = await postJSON('/api/order', fd);
        cart.clear();
        go(`/order/${r.id}/success`);
      } catch (ex) { err.textContent = ex.message; err.classList.remove('hidden'); btn.disabled = false; }
    });
  }

  // ---------------- Birinchi tashrif maslahati ----------------
  if (!store.get('tipSeen', false) && $('.pcard') && !$('.tip')) {
    setTimeout(() => {
      const tip = document.createElement('div');
      tip.className = 'tip';
      tip.innerHTML = `<div class="tip-head"><span class="tip-ico">${icon('heart')}</span>${esc(APP.t.favorites)}</div><p>${esc(APP.t.fav_tip)}</p><button type="button">${esc(APP.t.understood)}</button><div style="clear:both"></div>`;
      document.body.appendChild(tip);
      $('button', tip).addEventListener('click', () => { tip.remove(); store.set('tipSeen', true); });
    }, 2500);
  }

  updateCounters();
  }
  window.initPage = initPage;
  initPage();

  // ---------------- SEWON ilovasi (telefonga o'rnatish) ----------------
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  let installEvt = null;
  const setInstall = on => $$('[data-app-install]').forEach(el => { el.hidden = !on; });
  if (!window.DEMO && !standalone) {
    addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; setInstall(true); });
    if (isIOS) setInstall(true);
  }
  addEventListener('appinstalled', () => { installEvt = null; setInstall(false); toast(APP.t.app_installed); });
  document.addEventListener('click', e => {
    if (!e.target.closest('[data-app-install-btn]')) return;
    if (installEvt) {
      installEvt.prompt();
      installEvt.userChoice.finally(() => { installEvt = null; });
    } else toast(isIOS ? APP.t.app_ios : APP.t.app_other);
  });
  if ('serviceWorker' in navigator && !window.DEMO && (location.protocol === 'https:' || ['localhost', '127.0.0.1'].includes(location.hostname))) {
    addEventListener('load', () => { navigator.serviceWorker.register('/sw.js').catch(() => {}); });
  }
})();

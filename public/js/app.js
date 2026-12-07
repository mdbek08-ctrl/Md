(() => {
  'use strict';
  const APP = window.APP || { t: {}, sum: 'so‘m', csrf: '' };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const fmt = n => Math.round(Number(n) || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const icon = n => `<svg class="icon"><use href="#i-${n}"/></svg>`;
  // Sahifaga o'tish (statik demo versiyada APP.go almashtiradi)
  const go = u => (APP.go ? APP.go(u) : (location.href = u));
  // Element uchun hodisalarni bir martagina bog'lash
  const once = el => (el.dataset.bound ? false : (el.dataset.bound = '1'));

  // ---------------- Saqlash (localStorage) ----------------
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} }
  };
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
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('.modal.show, .lightbox.show').forEach(closeModal); closeMega(); } });

  function openOneClick(p, qty = 1) {
    const m = $('#oneClick'); if (!m) return;
    $('.modal-prod img', m).src = p.image;
    $('.modal-prod b', m).textContent = p.name;
    $('.modal-prod span', m).textContent = `${fmt(p.price * qty)} ${APP.sum}`;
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
      cart.add(p, 1);
      toast(APP.t.added_to_cart, [APP.t.cart, '/cart']);
      return;
    }
    if (t.closest('[data-add-qty]') && p) {
      e.preventDefault();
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
      if (navigator.share) navigator.share({ title: document.title, url: location.href }).catch(() => {});
      else navigator.clipboard?.writeText(location.href).then(() => toast(APP.t.link_copied));
      return;
    }
    if (t.closest('[data-mega-toggle]')) { e.preventDefault(); toggleMega(); return; }
    if (t.closest('#overlay')) { closeMega(); $('#filters')?.classList.remove('open'); return; }
    const langBtn = t.closest('.lang-btn');
    $$('[data-lang]').forEach(l => { if (!langBtn || !l.contains(langBtn)) l.classList.remove('open'); });
    if (langBtn) langBtn.parentElement.classList.toggle('open');
  });
  const qtyValue = () => Math.max(1, Number($('[data-qty-input]')?.value) || 1);

  // ---------------- Mega menyu ----------------
  let mega = $('#mega'), overlay = $('#overlay');
  function toggleMega() { mega.classList.contains('open') ? closeMega() : openMega(); }
  function openMega() { mega.classList.add('open'); overlay.classList.add('show'); $$('.catalog-btn').forEach(b => { b.classList.add('open'); b.setAttribute('aria-expanded', 'true'); }); }
  function closeMega() { mega?.classList.remove('open'); if (!$('.filters.open')) overlay?.classList.remove('show'); $$('.catalog-btn').forEach(b => { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }); }

  function initPage() {
  mega = $('#mega'); overlay = $('#overlay');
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
          list.innerHTML = items.map(p => `<a href="/product/${esc(p.slug)}"><img src="${esc(p.image)}" alt=""><span class="s-name">${esc(p.name)}</span><span class="s-price">${fmt(p.price)} ${esc(APP.sum)}</span></a>`).join('')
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

  // ---------------- Slayder ----------------
  $$('[data-slider]').forEach(sl => {
    if (!once(sl)) return;
    const track = $('.slides', sl), n = track.children.length;
    if (n < 2) return;
    let i = 0, timer;
    const go = k => {
      i = (k + n) % n;
      track.style.transform = `translateX(-${i * 100}%)`;
      $$('[data-dot]', sl).forEach((d, j) => d.classList.toggle('active', j === i));
      const c = $('[data-current]', sl); if (c) c.textContent = i + 1;
    };
    const auto = () => { clearInterval(timer); timer = setInterval(() => go(i + 1), 6000); };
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
    auto();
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
  const inst = $('[data-installment]');
  if (inst) $$('[data-months]', inst).forEach(b => b.addEventListener('click', () => {
    $$('[data-months]', inst).forEach(x => x.classList.toggle('active', x === b));
    $('[data-monthly]', inst).textContent = fmt(Math.ceil(Number(inst.dataset.installment) / Number(b.dataset.months)));
  }));
  const cur = $('[data-currency]');
  if (cur) $$('[data-cur]', cur).forEach(b => b.addEventListener('click', () => {
    $$('[data-cur]', cur).forEach(x => x.classList.toggle('active', x === b));
    $$('[data-price-uzs]').forEach(el => {
      const v = Number(el.dataset.priceUzs);
      el.textContent = b.dataset.cur === 'usd' ? `$${fmt(Math.round(v / APP.usd))}` : `${fmt(v)} ${APP.sum}`;
    });
  }));

  // ---------------- Katalog ----------------
  $('[data-sort]')?.addEventListener('change', e => { go(e.target.value); });
  const filters = $('#filters');
  function closeFilters() { filters?.classList.remove('open'); if (!mega?.classList.contains('open')) overlay?.classList.remove('show'); }
  $('[data-filter-open]')?.addEventListener('click', () => { filters.classList.add('open'); overlay.classList.add('show'); });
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
          <div class="ci-price">${fmt(i.price)} ${esc(APP.sum)}</div>
          ${i.old_price > i.price ? `<div class="ci-old">${fmt(i.old_price)} ${esc(APP.sum)}</div>` : ''}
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
    set('[data-count]', cart.count());
    set('[data-subtotal]', `${fmt(total + save)} ${APP.sum}`);
    set('[data-save]', `−${fmt(save)} ${APP.sum}`);
    $$('[data-save-row]').forEach(r => r.classList.toggle('hidden', !save));
    set('[data-total]', `${fmt(total)} ${APP.sum}`);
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
      $('[data-checkout-items]', co).innerHTML = items.map(i => `<div style="display:flex;justify-content:space-between;gap:10px"><span>${esc(i.name)} × ${i.qty}</span><b style="white-space:nowrap">${fmt(i.price * i.qty)}</b></div>`).join('');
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
})();

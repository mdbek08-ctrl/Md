/* =========================================================================
   2-shop.js — mijoz sahifalari: bosh sahifa, katalog, qidiruv, mahsulot,
   savat, buyurtma, ma'lumot sahifalari, kabinet
   ========================================================================= */

/* ---------- Bosh sahifa ---------- */
const isDark = hex => {
  const m = /^#?([\da-f]{2})([\da-f]{2})([\da-f]{2})$/i.exec(hex || '');
  if (!m) return true;
  const [r, g, b] = m.slice(1).map(x => parseInt(x, 16));
  return (r * 299 + g * 587 + b * 114) / 1000 < 150;
};
function bannerArt(b, dark) {
  if (b.image) return `<img src="${esc(b.image)}" alt="" class="absolute inset-y-0 right-0 h-full w-[46%] object-cover">`;
  const im = b.imgs || [];
  return `<div class="pointer-events-none absolute inset-y-0 right-0 w-[46%] md:w-[50%]" aria-hidden="true">
    <div class="absolute -right-[12%] top-1/2 aspect-square w-[105%] -translate-y-1/2 rounded-full ${dark ? 'bg-white/10' : 'bg-brand-600/10'}"></div>
    <div class="absolute -right-[2%] top-1/2 aspect-square w-[70%] -translate-y-1/2 rounded-full ${dark ? 'bg-white/10' : 'bg-white/70'}"></div>
    ${im[2] ? `<img src="${esc(im[2])}" alt="" class="absolute right-[4%] top-[6%] w-[46%] rotate-6 drop-shadow-xl md:w-[36%]">` : ''}
    ${im[0] ? `<img src="${esc(im[0])}" alt="" class="absolute bottom-[10%] right-[30%] w-[72%] drop-shadow-2xl md:bottom-[6%] md:right-[34%] md:w-[50%]">` : ''}
    ${im[1] ? `<img src="${esc(im[1])}" alt="" class="absolute bottom-[4%] right-[0%] w-[54%] drop-shadow-2xl md:bottom-[2%] md:right-[2%] md:w-[42%]">` : ''}</div>`;
}
function slide(b) {
  const dark = isDark(b.bg), c = tx(b);
  return `<a href="#${esc(b.link)}" class="relative block w-full overflow-hidden" style="background:${esc(b.bg)}">
    <div class="relative z-10 flex min-h-[230px] flex-col justify-center gap-3 p-6 pr-[44%] sm:min-h-[300px] md:min-h-[380px] md:py-12 md:pl-20 md:pr-[50%] ${dark ? 'text-white' : 'text-brand-950'}">
      <h2 class="text-[26px] font-extrabold leading-[1.05] tracking-tight sm:text-4xl md:text-5xl">${esc(c.title)}</h2>
      <p class="max-w-md text-sm leading-snug ${dark ? 'text-white/85' : 'text-brand-900/80'} sm:text-base md:text-lg">${esc(c.text)}</p>
      ${c.cta ? `<span class="mt-2 inline-flex h-11 w-fit items-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold md:h-12 md:px-5 md:text-base ${dark ? 'bg-white text-brand-800' : 'bg-brand-600 text-white'}">${esc(c.cta)}${ic('arrow-right', 'size-4')}</span>` : ''}
    </div>${bannerArt(b, dark)}</a>`;
}
function hero() {
  const bs = db.banners.filter(b => b.active);
  if (!bs.length) return '';
  return `<div class="relative overflow-hidden rounded-3xl">
    <div id="hero" class="snapx noscroll" tabindex="0" aria-roledescription="carousel" aria-label="${t('promos')}">${bs.map(slide).join('')}</div>
    ${bs.length > 1 ? `
    <button data-act="hero" data-d="-1" class="absolute left-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white md:grid" aria-label="${t('prev')}">${ic('chevron-left')}</button>
    <button data-act="hero" data-d="1" class="absolute right-3 top-1/2 z-20 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white md:grid" aria-label="${t('next')}">${ic('chevron-right')}</button>
    <div id="dots" class="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-1">${bs.map((_, i) => `<button data-act="dot" data-i="${i}" class="grid h-6 w-6 place-items-center" aria-label="${i + 1}"><span class="block h-2 w-2 rounded-full bg-white/60 ring-1 ring-black/10 transition-all"></span></button>`).join('')}</div>` : ''}
  </div>`;
}
let heroTm;
function heroGo(d, idx) {
  const h = $('#hero');
  if (!h || !h.children.length) return;
  const n = h.children.length, cur = Math.round(h.scrollLeft / h.clientWidth);
  const i = idx ?? (cur + d + n) % n;
  h.scrollTo({ left: i * h.clientWidth, behavior: 'smooth' });
}
function heroInit() {
  const h = $('#hero');
  clearInterval(heroTm);
  if (!h) return;
  const upd = () => {
    const i = Math.round(h.scrollLeft / Math.max(1, h.clientWidth));
    $$('#dots span').forEach((d, j) => { d.classList.toggle('w-6', j === i); d.classList.toggle('bg-white', j === i); d.classList.toggle('w-2', j !== i); d.classList.toggle('bg-white/60', j !== i); });
  };
  h.addEventListener('scroll', () => requestAnimationFrame(upd), { passive: true });
  upd();
  if (h.children.length > 1 && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let paused = false;
    h.addEventListener('pointerenter', () => { paused = true; });
    h.addEventListener('pointerleave', () => { paused = false; });
    h.addEventListener('touchstart', () => { paused = true; }, { passive: true });
    h.addEventListener('focusin', () => { paused = true; });
    heroTm = setInterval(() => { if (!paused && document.body.contains(h) && !document.hidden) heroGo(1); }, 6000);
  }
}
function perks() {
  const items = [['truck', t('perk1'), t('perk1s')], ['wallet', t('perk2'), t('perk2s')], ['shield-check', t('perk3'), t('perk3s')], ['clock', t('perk4'), tx(db.settings.hours)]];
  return `<div class="snapx noscroll -mx-4 scroll-px-4 gap-3 px-4 md:mx-0 md:grid md:grid-cols-4 md:px-0">${items.map(([i, a, b]) => `
    <div class="flex w-[78%] items-center gap-3 rounded-2xl bg-mist p-4 sm:w-[46%] md:w-auto"><span class="grid size-11 shrink-0 place-items-center rounded-xl bg-white text-brand-600">${ic(i)}</span>
    <span><b class="block text-sm font-semibold leading-tight text-ink">${esc(a)}</b><span class="text-[13px] text-muted">${esc(b)}</span></span></div>`).join('')}</div>`;
}
const catTiles = () => `<div class="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">${tops().map(c => `
  <a href="#katalog-${c.slug}" class="group flex flex-col overflow-hidden rounded-2xl bg-mist transition hover:bg-brand-50">
    <span class="relative block aspect-[4/3]"><img src="${esc(catImg(c))}" alt="" loading="lazy" class="absolute inset-0 size-full object-contain p-3 transition duration-300 group-hover:scale-105"></span>
    <span class="min-h-12 px-2.5 pb-3 text-[13px] font-semibold leading-tight text-ink sm:text-sm">${esc(cName(c))}</span></a>`).join('')}</div>`;

/* Do'kon peshtoqi rasmi (oddiy SVG chizma) */
const storefront = () => `<svg viewBox="0 0 420 300" preserveAspectRatio="xMidYMax slice" class="absolute inset-0 size-full" aria-hidden="true">
  <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#039855"/><stop offset="1" stop-color="#027a48"/></linearGradient>
  <linearGradient id="glass" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d1fadf"/><stop offset="1" stop-color="#a6f4c5"/></linearGradient></defs>
  <rect width="420" height="300" fill="url(#sky)"/>
  <circle cx="345" cy="70" r="34" fill="#32d583" opacity=".35"/>
  <rect x="40" y="255" width="340" height="45" fill="#05603a"/>
  <ellipse cx="210" cy="262" rx="190" ry="10" fill="#054f31" opacity=".6"/>
  <rect x="62" y="70" width="296" height="190" rx="6" fill="#f8faf9"/>
  <rect x="62" y="70" width="296" height="44" rx="6" fill="#054f31"/>
  <rect x="62" y="104" width="296" height="10" fill="#054f31"/>
  <text x="210" y="99" text-anchor="middle" font-family="Onest, Arial, sans-serif" font-size="19" font-weight="800" fill="#fff" letter-spacing="1">SHARA-BARA MALL</text>
  <g>${Array.from({ length: 8 }, (_, i) => `<path d="M${70 + i * 35} 114h35v18a17.5 13 0 0 1-35 0z" fill="${i % 2 ? '#fff' : '#12b76a'}"/>`).join('')}</g>
  <rect x="84" y="152" width="96" height="88" rx="4" fill="url(#glass)"/><rect x="240" y="152" width="96" height="88" rx="4" fill="url(#glass)"/>
  <rect x="84" y="196" width="96" height="4" fill="#6ce9a6"/><rect x="240" y="196" width="96" height="4" fill="#6ce9a6"/>
  <rect x="94" y="170" width="16" height="26" rx="3" fill="#f04438"/><rect x="116" y="176" width="20" height="20" rx="3" fill="#fdb022"/><rect x="142" y="166" width="14" height="30" rx="3" fill="#039855"/><rect x="160" y="178" width="14" height="18" rx="7" fill="#2e90fa"/>
  <rect x="250" y="174" width="30" height="22" rx="3" fill="#344054"/><rect x="286" y="168" width="14" height="28" rx="3" fill="#f04438"/><rect x="306" y="180" width="22" height="16" rx="3" fill="#039855"/>
  <rect x="96" y="214" width="22" height="22" rx="4" fill="#fdb022"/><rect x="124" y="208" width="18" height="28" rx="3" fill="#12b76a"/><rect x="252" y="212" width="26" height="24" rx="12" fill="#f97066"/><rect x="290" y="206" width="16" height="30" rx="3" fill="#2e90fa"/>
  <rect x="192" y="150" width="36" height="110" rx="3" fill="#05603a"/><rect x="197" y="156" width="26" height="98" rx="2" fill="#a6f4c5" opacity=".55"/>
  <circle cx="219" cy="207" r="2.5" fill="#054f31"/>
  <path d="M392 262c0-30 8-54 8-54s8 24 8 54z" fill="#12b76a"/><rect x="398" y="255" width="4" height="12" fill="#054f31"/>
  <path d="M18 262c0-24 7-44 7-44s7 20 7 44z" fill="#32d583"/><rect x="23" y="255" width="4" height="12" fill="#054f31"/>
</svg>`;

function storeInfo() {
  const s = db.settings;
  const item = (i, l, v) => `<div class="flex gap-3"><span class="grid size-10 shrink-0 place-items-center rounded-xl bg-white/15">${ic(i)}</span><span><span class="block text-[13px] text-brand-100">${l}</span><b class="font-semibold">${esc(v)}</b></span></div>`;
  return `<div class="grid overflow-hidden rounded-3xl bg-brand-600 text-white md:grid-cols-[1.15fr_1fr]">
    <div class="p-6 md:p-10"><h2 class="text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${t('visitTitle')}</h2>
      <p class="mt-3 max-w-lg text-brand-50">${t('visitText')}</p>
      <div class="mt-6 grid gap-4 sm:grid-cols-2">${item('map-pin', t('address'), tx(s.address))}${item('clock', t('hours'), tx(s.hours))}${item('phone', t('phone'), s.phone)}${item('send', t('telegram'), s.telegram || t('soonTg'))}</div>
      <a href="#aloqa" class="mt-7 inline-flex h-12 items-center gap-2 rounded-xl bg-white px-5 font-semibold text-brand-800 hover:bg-brand-50">${t('howToGet')}${ic('arrow-right', 'size-4')}</a></div>
    <div class="relative min-h-[240px]">${storefront()}</div></div>`;
}
function homeView() {
  const ps = active();
  const fresh = ps.slice().sort((a, b) => b.added.localeCompare(a.added)).slice(0, 10);
  const best = ps.slice().sort((a, b) => b.sold - a.sold).slice(0, 10);
  const sale = ps.filter(p => discOf(p) && p.stock > 0).sort((a, b) => discOf(b) - discOf(a)).slice(0, 10);
  return {
    html: `<section class="wrap pt-4 md:pt-6">${hero()}</section>
      <section class="wrap mt-4">${perks()}</section>
      <section class="wrap mt-10">${sectionHead(t('categories'), '#katalog', t('allCatalog'))}${catTiles()}</section>
      ${fresh.length ? `<section class="wrap mt-12">${sectionHead(t('newArrivals'), '#yangilar')}${row(fresh, 'new')}</section>` : ''}
      ${best.length ? `<section class="wrap mt-12">${sectionHead(t('bestsellers'), '#katalog')}${row(best, 'best')}</section>` : ''}
      ${sale.length ? `<section class="mt-12 bg-sale-50 py-10"><div class="wrap">${sectionHead(t('onSale'), '#aksiyalar', null, true)}${row(sale, 'sale')}</div></section>` : ''}
      <section class="wrap mt-12">${storeInfo()}</section>`,
    after: heroInit
  };
}

/* ---------- Katalog: kategoriya, filtr, saralash, sahifalash ---------- */
let F = {}, BASE = [];
const PER = 12;
function filtersHtml(base) {
  const brands = [...new Set(base.map(p => p.brand).filter(Boolean))].sort();
  const prices = base.map(priceOf), lo = prices.length ? Math.min(...prices) : 0, hi = prices.length ? Math.max(...prices) : 0;
  return `<div class="mb-4 flex items-center justify-between lg:hidden"><h2 class="text-xl font-bold">${t('filters')}</h2>
      <button data-act="filters-close" class="grid size-11 place-items-center rounded-xl hover:bg-paper" aria-label="${t('close')}">${ic('x')}</button></div>
    <div class="space-y-6">
      <fieldset><legend class="mb-3 font-semibold">${t('price')}, ${t('sum')}</legend>
        <div class="grid grid-cols-2 gap-2"><label class="block"><span class="mb-1 block text-[13px] text-muted">${t('from')}</span><input id="f-min" data-inp="fprice" inputmode="numeric" placeholder="${num(lo)}" value="${esc(F.min)}" class="${FIELD} h-11 px-3 num"></label>
        <label class="block"><span class="mb-1 block text-[13px] text-muted">${t('to')}</span><input id="f-max" data-inp="fprice" inputmode="numeric" placeholder="${num(hi)}" value="${esc(F.max)}" class="${FIELD} h-11 px-3 num"></label></div></fieldset>
      ${brands.length ? `<fieldset><legend class="mb-2 font-semibold">${t('brand')}</legend><div>${brands.map((b, i) => `
        <label class="flex min-h-11 items-center gap-3 rounded-lg px-1 hover:bg-paper"><input type="checkbox" id="f-brand-${i}" class="chk" data-inp="fbrand" value="${esc(b)}" ${F.brands.includes(b) ? 'checked' : ''}>
        <span class="text-sm">${esc(b)}</span><span class="ml-auto text-[13px] text-muted">${base.filter(p => p.brand === b).length}</span></label>`).join('')}</div></fieldset>` : ''}
      <fieldset><legend class="mb-2 font-semibold">${t('availability')}</legend>
        <label class="flex min-h-11 items-center gap-3 px-1"><input type="checkbox" id="f-stock" class="chk" data-inp="fflag" ${F.stock ? 'checked' : ''}><span class="text-sm">${t('onlyInStock')}</span></label>
        <label class="flex min-h-11 items-center gap-3 px-1"><input type="checkbox" id="f-sale" class="chk" data-inp="fflag" ${F.sale ? 'checked' : ''}><span class="text-sm">${t('onlySale')}</span></label></fieldset>
      <div class="flex gap-2"><button data-act="freset" class="${BTN2} h-11 flex-1 px-3 text-sm">${t('reset')}</button>
        <button data-act="filters-close" id="fshow" class="${BTN1} h-11 flex-1 px-3 text-sm lg:hidden">${t('showN', 0)}</button></div>
    </div>`;
}
function filtered() {
  const min = +String(F.min).replace(/\D/g, '') || 0, max = +String(F.max).replace(/\D/g, '') || Infinity;
  let list = BASE.filter(p => { const pr = priceOf(p); return pr >= min && pr <= max; });
  if (F.brands.length) list = list.filter(p => F.brands.includes(p.brand));
  if (F.stock) list = list.filter(p => p.stock > 0);
  if (F.sale) list = list.filter(p => discOf(p) > 0);
  const by = { pop: (a, b) => b.sold - a.sold, cheap: (a, b) => priceOf(a) - priceOf(b), exp: (a, b) => priceOf(b) - priceOf(a), new: (a, b) => b.added.localeCompare(a.added) };
  return list.sort(by[F.sort] || by.pop).sort((a, b) => (a.stock <= 0) - (b.stock <= 0));
}
function pager(cur, pages) {
  if (pages <= 1) return '';
  const b = (p, label, dis, on) => `<button data-act="page" data-p="${p}" ${dis ? 'disabled' : ''} ${on ? 'aria-current="page"' : ''} class="grid h-11 min-w-11 place-items-center rounded-xl px-3 text-sm font-semibold num ${on ? 'bg-brand-600 text-white' : 'border border-line text-ink2 hover:border-brand-600'} disabled:opacity-40">${label}</button>`;
  let h = b(cur - 1, ic('chevron-left', 'size-4'), cur === 1);
  for (let i = 1; i <= pages; i++) h += b(i, i, false, i === cur);
  return `<nav class="mt-8 flex flex-wrap justify-center gap-2" aria-label="${t('pages')}">${h}${b(cur + 1, ic('chevron-right', 'size-4'), cur === pages)}</nav>`;
}
function drawResults() {
  const el = $('#cat-results');
  if (!el) return;
  const list = filtered(), pages = Math.max(1, Math.ceil(list.length / PER));
  F.page = Math.min(Math.max(1, F.page), pages);
  const n = (F.min ? 1 : 0) + (F.max ? 1 : 0) + F.brands.length + (F.stock ? 1 : 0) + (F.sale ? 1 : 0);
  $('#cat-count').textContent = t('nProducts', list.length);
  if ($('#fshow')) $('#fshow').textContent = t('showN', list.length);
  const fc = $('#fcount');
  if (fc) { fc.textContent = n; fc.classList.toggle('hidden', !n); }
  el.innerHTML = list.length
    ? `<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 xl:grid-cols-4">${list.slice((F.page - 1) * PER, F.page * PER).map(card).join('')}</div>${pager(F.page, pages)}`
    : emptyState('search', t('noResults'), t('noResultsText'), n ? `<button data-act="freset" class="${BTN1}">${t('reset')}</button>` : '');
}
const subChips = (top, cur) => {
  const list = subs(top.id);
  if (!list.length) return '';
  return `<div class="snapx noscroll -mx-4 mt-4 scroll-px-4 gap-2 px-4 md:mx-0 md:flex-wrap md:px-0">${[top, ...list].map(c => {
    const on = c.id === cur.id, cnt = active().filter(p => catIds(c.id).includes(p.cat)).length;
    return `<a href="#katalog-${c.slug}" class="flex h-11 items-center rounded-full border px-4 text-sm font-medium ${on ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white text-ink2 hover:border-brand-600 hover:text-brand-700'}">${c === top ? t('all') : esc(cName(c))}<span class="ml-1.5 text-[13px] ${on ? 'text-brand-100' : 'text-muted'}">${cnt}</span></a>`;
  }).join('')}</div>`;
};
function catalogView(slug, mode) {
  const cat = slug ? db.categories.find(c => c.slug === slug) : null;
  if (slug && !cat) return notFoundView();
  const key = (slug || '') + '|' + (mode || '');
  if (F.key !== key) F = { key, min: '', max: '', brands: [], stock: false, sale: mode === 'sale', sort: mode === 'new' ? 'new' : 'pop', page: 1 };
  const top = cat ? (cat.parent ? C(cat.parent) : cat) : null;
  const base = cat ? active().filter(p => catIds(cat.id).includes(p.cat)) : active();
  const title = mode === 'sale' ? t('onSale') : mode === 'new' ? t('newArrivals') : cat ? cName(cat) : t('catalog');
  const crumbs = [[t('home'), '#']];
  if (cat || mode) crumbs.push([t('catalog'), '#katalog']);
  if (cat && cat.parent) crumbs.push([cName(top), '#katalog-' + top.slug]);
  const sorts = [['pop', t('sortPop')], ['cheap', t('sortCheap')], ['exp', t('sortExp')], ['new', t('sortNew')]];
  return {
    title,
    html: `<div class="wrap pt-4">${breadcrumbs(crumbs, title)}
      <div class="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1"><h1 class="text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${esc(title)}</h1><span id="cat-count" class="text-sm text-muted"></span></div>
      ${top ? subChips(top, cat) : !mode ? `<div class="mt-5">${catTiles()}</div>` : ''}
      <div class="mt-6 lg:grid lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start lg:gap-8">
        <div id="fback" data-act="filters-close" class="fixed inset-0 z-50 hidden bg-ink/40 lg:hidden"></div>
        <aside id="filters" class="filters" aria-label="${t('filters')}">${filtersHtml(base)}</aside>
        <div>
          <div class="mb-4 flex items-center gap-2">
            <button data-act="filters-open" class="inline-flex h-11 items-center gap-2 rounded-xl border border-line px-4 text-sm font-semibold hover:border-brand-600 lg:hidden">${ic('sliders-horizontal', 'size-4')}${t('filters')}<span id="fcount" class="hidden min-w-5 rounded-full bg-brand-600 px-1.5 text-center text-xs leading-5 text-white"></span></button>
            <label for="sort" class="ml-auto hidden text-sm text-muted sm:block">${t('sortBy')}</label>
            <select id="sort" data-inp="sort" class="h-11 max-w-[60%] rounded-xl border border-line bg-white pl-3 pr-8 text-base font-medium text-ink focus:border-brand-600 focus:outline-none sm:max-w-none max-sm:ml-auto">${sorts.map(([v, l]) => `<option value="${v}" ${F.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select>
          </div>
          <div id="cat-results"></div>
        </div>
      </div></div>`,
    after: () => { BASE = base; drawResults(); }
  };
}
function openFilters(on) {
  $('#filters')?.classList.toggle('open', on);
  $('#fback')?.classList.toggle('hidden', !on);
  document.documentElement.style.overflow = on && innerWidth < 1024 ? 'hidden' : '';
}

/* ---------- Qidiruv (lotin va kirill yozuvida) ---------- */
const CYR = { а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'j', з: 'z', и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'x', ц: 's', ч: 'ch', ш: 'sh', щ: 'sh', ъ: "'", ы: 'i', ь: '', э: 'e', ю: 'yu', я: 'ya', ў: "o'", қ: 'q', ғ: "g'", ҳ: 'h' };
const norm = s => String(s || '').toLowerCase().replace(/[а-яёўқғҳ]/g, ch => CYR[ch] ?? ch).replace(/[‘’ʻʼ`´]/g, "'").replace(/\s+/g, ' ').trim();
function searchAll(q) {
  const words = norm(q).split(' ').filter(Boolean);
  if (!words.length) return { prods: [], cats: [] };
  const hay = p => norm([p.uz.name, p.ru && p.ru.name, p.brand, C(p.cat) && C(p.cat).uz, C(p.cat) && C(p.cat).ru, p.sku].join(' '));
  const prods = active().filter(p => { const h = hay(p); return words.every(w => h.includes(w)); })
    .map(p => ({ p, s: norm(pName(p)).startsWith(words[0]) ? 2 : norm(pName(p)).includes(words[0]) ? 1 : 0 }))
    .sort((a, b) => b.s - a.s || b.p.sold - a.p.sold).map(x => x.p);
  const cats = db.categories.filter(c => { const h = norm(c.uz + ' ' + c.ru); return words.every(w => h.includes(w)); });
  return { prods, cats };
}
function hl(text, q) {
  const i = text.toLowerCase().indexOf(q.trim().toLowerCase());
  if (!q.trim() || i < 0) return esc(text);
  const j = i + q.trim().length;
  return esc(text.slice(0, i)) + `<mark class="rounded bg-brand-100 text-ink">${esc(text.slice(i, j))}</mark>` + esc(text.slice(j));
}
let sugIdx = -1;
function drawSugg(v) {
  const box = $('#sugg');
  if (!box) return;
  const q = v.trim();
  sugIdx = -1;
  if (q.length < 2) { box.classList.add('hidden'); box.innerHTML = ''; return; }
  const { prods, cats } = searchAll(q);
  box.innerHTML = (cats.length ? `<div class="border-b border-line p-2">${cats.slice(0, 3).map(c => `<a href="#katalog-${c.slug}" data-sug class="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm hover:bg-mist">${ic('layout-grid', 'size-4 text-brand-600')}<span class="text-muted">${t('inCategory')}:</span><b class="font-semibold">${hl(cName(c), q)}</b></a>`).join('')}</div>` : '')
    + (prods.length ? `<div class="p-2">${prods.slice(0, 6).map(p => `<a href="#mahsulot-${p.slug}" data-sug class="flex items-center gap-3 rounded-xl p-2 hover:bg-mist">
        <span class="size-12 shrink-0 rounded-lg bg-mist p-1"><img src="${esc(img0(p))}" alt="" class="size-full object-contain"></span>
        <span class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">${hl(pName(p), q)}</span><span class="block truncate text-[13px] text-muted">${esc(cName(C(p.cat)))}</span></span>
        <span class="shrink-0 text-sm font-bold num ${discOf(p) ? 'text-sale-600' : ''}">${money(priceOf(p))}</span></a>`).join('')}</div>
      <button type="submit" class="flex h-12 w-full items-center justify-center gap-1 border-t border-line text-sm font-semibold text-brand-700 hover:bg-mist">${t('allResults', prods.length)}${ic('arrow-right', 'size-4')}</button>`
      : (cats.length ? '' : `<div class="p-5 text-sm text-muted">${t('noResults')}</div>`));
  box.classList.remove('hidden');
}
const hideSugg = () => { const b = $('#sugg'); if (b) { b.classList.add('hidden'); } sugIdx = -1; };
function searchView() {
  const q = S.q.trim();
  if (!q) return { title: t('searchTitle'), html: `<div class="wrap pt-6">${emptyState('search', t('searchEmpty'), t('noResultsText'))}</div>` };
  const { prods, cats } = searchAll(q);
  return {
    title: t('searchTitle'),
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], t('searchTitle'))}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${esc(t('searchFor', q))}</h1>
      <p class="mt-2 text-sm text-muted">${t('nProducts', prods.length)}</p>
      ${cats.length ? `<div class="mt-4 flex flex-wrap gap-2">${cats.map(c => `<a href="#katalog-${c.slug}" class="flex h-11 items-center gap-2 rounded-full border border-line px-4 text-sm font-medium hover:border-brand-600 hover:text-brand-700">${ic('layout-grid', 'size-4 text-brand-600')}${esc(cName(c))}</a>`).join('')}</div>` : ''}
      <div class="mt-6">${prods.length ? `<div class="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4 xl:grid-cols-5">${prods.map(card).join('')}</div>`
        : emptyState('search', t('noResults'), t('noResultsText'), `<a href="#katalog" class="${BTN1}">${t('allCatalog')}</a>`)}</div></div>`
  };
}

/* ---------- Mahsulot sahifasi ---------- */
let SEL = {};
function gallery(p) {
  const ims = p.images.length ? p.images : [PH];
  return `<div class="relative overflow-hidden rounded-3xl bg-mist">
      <div id="gal" class="snapx noscroll aspect-square" tabindex="0" aria-label="${t('photos')}">${ims.map((s, i) => `
        <div class="relative w-full"><img src="${esc(s)}" alt="${esc(pName(p))} — ${i + 1}" ${i ? 'loading="lazy"' : 'fetchpriority="high"'} width="600" height="600" class="absolute inset-0 size-full object-contain p-[8%]"></div>`).join('')}</div>
      ${discOf(p) ? `<span class="absolute left-4 top-4 rounded-xl bg-sale-500 px-3 py-1 text-sm font-bold text-white num">−${discOf(p)}%</span>` : ''}
      ${ims.length > 1 ? `<button data-act="gal" data-d="-1" class="absolute left-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white" aria-label="${t('prev')}">${ic('chevron-left')}</button>
      <button data-act="gal" data-d="1" class="absolute right-3 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow hover:bg-white" aria-label="${t('next')}">${ic('chevron-right')}</button>
      <span id="gal-n" class="absolute bottom-3 right-3 rounded-lg bg-white/90 px-2 py-0.5 text-[13px] font-semibold num">1 / ${ims.length}</span>` : ''}
    </div>
    ${ims.length > 1 ? `<div class="noscroll mt-3 flex gap-2 overflow-x-auto">${ims.map((s, i) => `<button data-act="gthumb" data-i="${i}" class="gthumb size-16 shrink-0 overflow-hidden rounded-xl border-2 bg-mist p-1 md:size-20 ${i ? 'border-transparent' : 'border-brand-600'}" aria-label="${t('photo')} ${i + 1}"><img src="${esc(s)}" alt="" class="size-full object-contain" loading="lazy"></button>`).join('')}</div>` : ''}`;
}
function galleryInit() {
  const g = $('#gal');
  if (!g) return;
  const n = g.children.length;
  g.addEventListener('scroll', () => requestAnimationFrame(() => {
    const i = Math.round(g.scrollLeft / Math.max(1, g.clientWidth));
    if ($('#gal-n')) $('#gal-n').textContent = `${i + 1} / ${n}`;
    $$('.gthumb').forEach((b, j) => { b.classList.toggle('border-brand-600', j === i); b.classList.toggle('border-transparent', j !== i); });
  }), { passive: true });
}
const galGo = (d, idx) => { const g = $('#gal'); if (!g) return; const n = g.children.length, cur = Math.round(g.scrollLeft / g.clientWidth); const i = idx ?? Math.min(n - 1, Math.max(0, cur + d)); g.scrollTo({ left: i * g.clientWidth, behavior: 'smooth' }); };
function optsHtml(p) {
  let h = '';
  if (p.sizes.length) h += `<div class="mt-5"><div class="mb-2 font-semibold">${t('size')}${SEL.size ? `: <span class="text-brand-700">${esc(SEL.size)}</span>` : ''}</div>
    <div class="flex flex-wrap gap-2">${p.sizes.map(s => `<button data-act="pp-size" data-v="${esc(s)}" aria-pressed="${SEL.size === s}" class="h-11 min-w-12 rounded-xl border px-3 text-sm font-semibold ${SEL.size === s ? 'border-brand-600 bg-brand-50 text-brand-800 ring-2 ring-brand-600/20' : 'border-line hover:border-brand-600'}">${esc(s)}</button>`).join('')}</div></div>`;
  if (p.colors.length) h += `<div class="mt-5"><div class="mb-2 font-semibold">${t('color')}${SEL.color ? `: <span class="text-brand-700">${esc(colorName(p, SEL.color))}</span>` : ''}</div>
    <div class="flex flex-wrap gap-2">${p.colors.map(c => `<button data-act="pp-color" data-v="${esc(c.uz)}" aria-pressed="${SEL.color === c.uz}" class="flex h-11 items-center gap-2 rounded-xl border pl-2 pr-3 text-sm font-medium ${SEL.color === c.uz ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-600/20' : 'border-line hover:border-brand-600'}"><span class="size-6 rounded-full border border-black/15" style="background:${esc(c.hex)}"></span>${esc(tx(c))}</button>`).join('')}</div></div>`;
  if (SEL.err) h += `<p class="mt-3 flex items-center gap-1.5 text-sm font-semibold text-sale-600" role="alert">${ic('circle-alert', 'size-4')}${esc(SEL.err)}</p>`;
  return h;
}
const qtyBox = (act, q, big) => `<div class="flex ${big ? 'h-14' : 'h-12'} items-center rounded-xl border border-line bg-white">
  <button data-act="${act}" data-d="-1" class="grid h-full w-12 place-items-center text-ink2 hover:text-brand-700" aria-label="−">${ic('minus', 'size-4')}</button>
  <span class="w-8 text-center font-bold num">${q}</span>
  <button data-act="${act}" data-d="1" class="grid h-full w-12 place-items-center text-ink2 hover:text-brand-700" aria-label="+">${ic('plus', 'size-4')}</button></div>`;
const buyHtml = p => p.stock <= 0 ? `<button disabled class="${BTN1} h-14 flex-1">${t('soldOut')}</button>`
  : `${qtyBox('pp-qty', SEL.qty, true)}<button data-act="pp-add" class="${BTN1} h-14 flex-1 text-base">${ic('shopping-cart')}${t('addToCart')}</button>`;
const stickyBuy = p => `<div class="flex items-center gap-3"><div class="min-w-0 flex-1">${discOf(p) ? `<s class="block text-[13px] text-muted num">${money(p.price)}</s>` : ''}<b class="text-lg font-bold num ${discOf(p) ? 'text-sale-600' : ''}">${money(priceOf(p))}</b></div>
  ${p.stock > 0 ? `<button data-act="pp-add" class="${BTN1} h-12 flex-1 px-3 text-sm">${ic('shopping-cart', 'size-4')}${t('addToCart')}</button>` : `<button disabled class="${BTN1} h-12 flex-1">${t('soldOut')}</button>`}</div>`;
function productView(slug) {
  const p = db.products.find(x => x.slug === slug && x.active !== false);
  if (!p) return notFoundView();
  if (SEL.id !== p.id) SEL = { id: p.id, size: '', color: defColor(p), qty: 1, err: '' };
  const c = C(p.cat), top = c && c.parent ? C(c.parent) : c;
  const crumbs = [[t('home'), '#'], [t('catalog'), '#katalog']];
  if (top) crumbs.push([cName(top), '#katalog-' + top.slug]);
  if (c && c !== top) crumbs.push([cName(c), '#katalog-' + c.slug]);
  const similar = active().filter(x => x.id !== p.id && top && catIds(top.id).includes(x.cat))
    .sort((a, b) => (b.cat === p.cat) - (a.cat === p.cat) || b.sold - a.sold).slice(0, 10);
  const info = [['truck', t('infoDelivery')], ['store', t('infoPickup')], ['wallet', t('infoPay')], ['rotate-ccw', t('infoReturn')]];
  return {
    title: pName(p),
    html: `<div class="wrap pt-4">${breadcrumbs(crumbs, pName(p))}
      <div class="mt-4 grid gap-6 md:grid-cols-2 md:gap-10">
        <div>${gallery(p)}</div>
        <div class="flex flex-col">
          ${p.brand ? `<span class="text-sm font-semibold text-brand-700">${esc(p.brand)}</span>` : ''}
          <h1 class="mt-1 text-2xl font-bold leading-[1.1] tracking-tight md:text-[34px]">${esc(pName(p))}</h1>
          <div class="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">${stockHtml(p)}<span class="text-muted">${t('sku')}: ${esc(p.sku)}</span></div>
          <div class="mt-5 rounded-2xl bg-paper p-4 md:p-5">${priceHtml(p, true)}
            ${discOf(p) ? `<div class="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-sale-100 px-2.5 py-1 text-sm font-semibold text-sale-700">${ic('badge-percent', 'size-4')}${esc(t('youSave', money(p.price - p.sale)))}</div>` : ''}</div>
          <div id="pp-opts">${optsHtml(p)}</div>
          <div id="pp-buy" class="mt-5 flex gap-3">${buyHtml(p)}</div>
          <ul class="mt-6 grid gap-3 rounded-2xl border border-line p-4 text-sm sm:grid-cols-2">${info.map(([i, l]) => `<li class="flex items-center gap-2.5">${ic(i, 'size-5 shrink-0 text-brand-600')}<span>${esc(l)}</span></li>`).join('')}</ul>
        </div>
      </div>
      <div class="mt-10 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <section><h2 class="text-xl font-bold">${t('description')}</h2><p class="mt-3 max-w-[68ch] leading-relaxed text-ink2">${esc(pDesc(p))}</p></section>
        ${p.specs && p.specs.length ? `<section><h2 class="text-xl font-bold">${t('specs')}</h2><dl class="mt-3 overflow-hidden rounded-2xl border border-line">${p.specs.map(s => `
          <div class="grid grid-cols-2 gap-4 border-b border-line px-4 py-3 text-sm last:border-0 even:bg-paper"><dt class="text-muted">${esc(L === 'ru' ? s[1] || s[0] : s[0])}</dt><dd class="font-medium">${esc(L === 'ru' ? s[3] || s[2] : s[2])}</dd></div>`).join('')}</dl></section>` : ''}
      </div>
      ${similar.length ? `<section class="mt-12">${sectionHead(t('similar'))}${row(similar, 'sim')}</section>` : ''}
      <div class="h-20 md:hidden"></div></div>
      <div id="pp-sticky" class="fixed inset-x-0 bottom-16 z-30 border-t border-line bg-white/95 px-4 py-2.5 backdrop-blur md:hidden">${stickyBuy(p)}</div>`,
    after: galleryInit
  };
}
function ppAdd() {
  const p = P(SEL.id);
  if (!p) return;
  if (p.sizes.length && !SEL.size) SEL.err = t('chooseSize');
  else if (p.colors.length > 1 && !SEL.color) SEL.err = t('chooseColor');
  else SEL.err = '';
  if (SEL.err) {
    $('#pp-opts').innerHTML = optsHtml(p);
    $('#pp-opts').scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }
  if (cartAdd(p.id, SEL.qty, SEL.size, SEL.color)) { toast(t('added'), 'ok', ['#savat', t('goCart')]); refreshCards(p.id); }
}

/* ---------- Savat ---------- */
function summary(tot, action, extra = '') {
  return `<aside class="rounded-3xl bg-paper p-5 md:p-6 lg:sticky lg:top-36">
    <h2 class="text-lg font-bold">${t('yourOrder')}</h2>${extra}
    <dl class="mt-4 space-y-2 text-sm">
      <div class="flex justify-between gap-4"><dt class="text-muted">${t('itemsN', tot.count)}</dt><dd class="num">${money(tot.full)}</dd></div>
      ${tot.save ? `<div class="flex justify-between gap-4 text-sale-600"><dt>${t('discount')}</dt><dd class="num">−${money(tot.save)}</dd></div>` : ''}
      <div class="flex justify-between gap-4"><dt class="text-muted">${t('delivery')}</dt><dd class="text-right">${t('deliveryByOperator')}</dd></div></dl>
    <div class="mt-4 flex items-baseline justify-between gap-4 border-t border-line pt-4"><span class="font-semibold">${t('total')}</span><span class="text-2xl font-extrabold num">${money(tot.sum)}</span></div>
    <div class="mt-5">${action}</div></aside>`;
}
function lineHtml(l) {
  const p = l.p, pr = priceOf(p);
  const variant = [l.size && `${t('size')}: ${l.size}`, l.color && `${t('color')}: ${colorName(p, l.color)}`].filter(Boolean).join(' · ');
  return `<li class="flex gap-3 p-3 sm:gap-4 sm:p-4">
    <a href="#mahsulot-${p.slug}" class="size-20 shrink-0 rounded-2xl bg-mist p-1.5 sm:size-24"><img src="${esc(img0(p))}" alt="" class="size-full object-contain"></a>
    <div class="flex min-w-0 flex-1 flex-col">
      <div class="flex gap-2"><a href="#mahsulot-${p.slug}" class="clamp2 flex-1 text-sm font-medium leading-snug hover:text-brand-700 sm:text-base">${esc(pName(p))}</a>
        <button data-act="cart-rm" data-k="${esc(l.k)}" class="-mr-1 -mt-1 grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-sale-50 hover:text-sale-600" aria-label="${t('remove')}">${ic('trash-2')}</button></div>
      ${variant ? `<span class="text-[13px] text-muted">${esc(variant)}</span>` : ''}
      <div class="mt-auto flex flex-wrap items-end justify-between gap-2 pt-2">
        <div class="flex h-11 items-center rounded-xl border border-line">
          <button data-act="cq" data-k="${esc(l.k)}" data-d="-1" class="grid h-full w-11 place-items-center hover:text-brand-700" aria-label="−">${ic('minus', 'size-4')}</button>
          <span class="w-8 text-center font-bold num">${l.qty}</span>
          <button data-act="cq" data-k="${esc(l.k)}" data-d="1" ${inCartQty(p.id) >= p.stock ? 'disabled' : ''} class="grid h-full w-11 place-items-center hover:text-brand-700 disabled:opacity-30" aria-label="+">${ic('plus', 'size-4')}</button></div>
        <div class="text-right"><div class="font-bold num">${money(pr * l.qty)}</div>${l.qty > 1 || discOf(p) ? `<div class="text-[13px] text-muted num">${l.qty} × ${money(pr)}${discOf(p) ? ` <s>${money(p.price)}</s>` : ''}</div>` : ''}</div>
      </div></div></li>`;
}
function cartView() {
  const lines = cartLines();
  if (!lines.length) return { title: t('cart'), html: `<div class="wrap pt-6">${emptyState('shopping-cart', t('cartEmpty'), t('cartEmptyText'), `<a href="#katalog" class="${BTN1}">${t('startShopping')}</a>`)}</div>` };
  const tot = cartTotals();
  return {
    title: t('cart'),
    html: `<div class="wrap pt-6"><h1 class="text-3xl font-bold tracking-tight md:text-[40px]">${t('cart')} <span class="text-2xl font-semibold text-muted num">${tot.count}</span></h1>
      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div><ul class="divide-y divide-line rounded-3xl border border-line">${lines.map(lineHtml).join('')}</ul>
        <button data-act="cart-clear" class="mt-3 inline-flex h-11 items-center gap-2 px-1 text-sm font-medium text-muted hover:text-sale-600">${ic('trash-2', 'size-4')}${t('clearCart')}</button></div>
        ${summary(tot, `<a href="#buyurtma" class="${BTN1} h-14 w-full text-base">${t('checkout')}${ic('arrow-right')}</a>`)}
      </div></div>`
  };
}

/* ---------- Buyurtma berish ---------- */
let CO = null;
const radioCard = (name, v, cur, i, title, sub, dis) => `<label class="relative flex min-h-16 items-start gap-3 rounded-2xl border p-4 ${dis ? 'cursor-not-allowed border-line bg-paper opacity-60' : cur === v ? 'border-brand-600 bg-brand-50/60 ring-2 ring-brand-600/15' : 'border-line hover:border-brand-300'}">
  <input type="radio" class="rad mt-0.5" name="${name}" value="${v}" id="co-${name}-${v}" ${cur === v ? 'checked' : ''} ${dis ? 'disabled' : ''} data-inp="co-radio">
  <span class="flex-1"><span class="flex items-center gap-2 font-semibold">${ic(i, 'size-5 text-brand-700')}${esc(title)}</span><span class="mt-0.5 block text-[13px] text-muted">${esc(sub)}</span></span></label>`;
const coStep = (n, title, body) => `<section class="rounded-3xl border border-line p-5 md:p-6"><h2 class="mb-4 flex items-center gap-3 text-lg font-bold"><span class="grid size-8 place-items-center rounded-full bg-brand-600 text-sm text-white">${n}</span>${title}</h2>${body}</section>`;
const inv = e => (e ? 'aria-invalid="true"' : '');
function checkoutView() {
  const lines = cartLines();
  if (!lines.length) return cartView();
  if (!CO) CO = { name: me ? me.name : '', phone: me ? me.phone : '+998 ', delivery: 'delivery', address: me ? me.address || '' : '', landmark: '', payment: 'cash', comment: '', err: {} };
  const e = CO.err, tot = cartTotals();
  const items = `<ul class="mt-4 max-h-72 space-y-3 overflow-auto pr-1">${lines.map(l => `<li class="flex items-center gap-3"><span class="relative size-14 shrink-0 rounded-xl bg-white p-1"><img src="${esc(img0(l.p))}" alt="" class="size-full object-contain">
    <span class="absolute -right-1.5 -top-1.5 grid min-w-5 place-items-center rounded-full bg-ink px-1 text-xs font-bold leading-5 text-white">${l.qty}</span></span>
    <span class="clamp2 flex-1 text-sm">${esc(pName(l.p))}${l.size ? ` · ${esc(l.size)}` : ''}</span><span class="shrink-0 text-sm font-semibold num">${money(priceOf(l.p) * l.qty)}</span></li>`).join('')}</ul>`;
  return {
    title: t('checkoutTitle'),
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#'], [t('cart'), '#savat']], t('checkoutTitle'))}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-[40px]">${t('checkoutTitle')}</h1>
      ${!me ? `<div class="mt-4 flex gap-3 rounded-2xl bg-brand-50 p-4 text-sm text-brand-900">${ic('user', 'size-5 shrink-0 text-brand-700')}<div class="flex flex-1 flex-wrap items-center gap-x-4 gap-y-2"><span class="min-w-[16rem] flex-1">${t('coLoginHint')}</span>
        <span class="flex gap-4"><a href="#kirish" class="font-semibold text-brand-700 underline underline-offset-2">${t('login')}</a><a href="#royxatdan-otish" class="font-semibold text-brand-700 underline underline-offset-2">${t('register')}</a></span></div></div>` : ''}
      <form data-form="checkout" novalidate class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
        <div class="space-y-5">
          ${coStep(1, t('coContacts'), `<div class="grid gap-4 sm:grid-cols-2">
            ${field('co-name', t('fName'), `<input id="co-name" name="name" data-inp="co" autocomplete="name" value="${esc(CO.name)}" ${inv(e.name)} class="${INPUT}" placeholder="${t('fNamePh')}">`, e.name)}
            ${field('co-phone', t('fPhone'), `<input id="co-phone" name="phone" data-inp="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(CO.phone)}" ${inv(e.phone)} class="${INPUT} num" placeholder="+998 90 123 45 67">`, e.phone)}</div>`)}
          ${coStep(2, t('coDelivery'), `<div class="grid gap-3 sm:grid-cols-2">${radioCard('delivery', 'delivery', CO.delivery, 'truck', t('dDelivery'), t('dDeliveryS'))}${radioCard('delivery', 'pickup', CO.delivery, 'store', t('dPickup'), tx(db.settings.address))}</div>
            ${CO.delivery === 'delivery' ? `<div class="mt-4 grid gap-4">
              ${field('co-address', t('fAddress'), `<textarea id="co-address" name="address" data-inp="co" rows="2" autocomplete="street-address" ${inv(e.address)} class="${AREA}" placeholder="${t('fAddressPh')}">${esc(CO.address)}</textarea>`, e.address)}
              ${field('co-landmark', t('fLandmark'), `<input id="co-landmark" name="landmark" data-inp="co" value="${esc(CO.landmark)}" class="${INPUT}" placeholder="${t('fLandmarkPh')}">`)}</div>` : ''}`)}
          ${coStep(3, t('coPayment'), `<div class="grid gap-3 sm:grid-cols-2">${radioCard('payment', 'cash', CO.payment, 'banknote', t('pCash'), t('pCashS'))}${radioCard('payment', 'card', CO.payment, 'credit-card', t('pCard'), t('pCardS'))}
            ${radioCard('payment', 'click', CO.payment, 'wallet', 'Click', t('soon'), true)}${radioCard('payment', 'payme', CO.payment, 'wallet', 'Payme', t('soon'), true)}</div>`)}
          ${coStep(4, t('coComment'), `<label for="co-comment" class="sr-only">${t('coComment')}</label><textarea id="co-comment" name="comment" data-inp="co" rows="3" class="${AREA}" placeholder="${t('fCommentPh')}">${esc(CO.comment)}</textarea>`)}
        </div>
        ${summary(tot, `<button type="submit" class="${BTN1} h-14 w-full text-base">${t('placeOrder')}</button><p class="mt-3 text-center text-[13px] leading-snug text-muted">${t('agree')} <a href="#yetkazib-berish" class="underline">${t('agreeLink')}</a></p>`, items)}
      </form></div>`
  };
}
function submitCheckout() {
  const e = {};
  if (CO.name.trim().length < 2) e.name = t('eName');
  if (!phoneOk(CO.phone)) e.phone = t('ePhone');
  if (CO.delivery === 'delivery' && CO.address.trim().length < 5) e.address = t('eAddress');
  CO.err = e;
  if (Object.keys(e).length) { render(); $('[aria-invalid="true"]')?.focus(); return; }
  const lines = cartLines();
  const o = {
    no: nextNo(), ts: Date.now(), status: 'NEW', name: CO.name.trim(), phone: fmtPhone(CO.phone), delivery: CO.delivery,
    address: CO.delivery === 'delivery' ? CO.address.trim() : '', landmark: CO.delivery === 'delivery' ? CO.landmark.trim() : '',
    payment: CO.payment, comment: CO.comment.trim(), user: me ? me.phone : null,
    items: lines.map(l => ({ id: l.p.id, name: { uz: l.p.uz.name, ru: (l.p.ru && l.p.ru.name) || l.p.uz.name }, price: priceOf(l.p), qty: l.qty, size: l.size || '', color: l.color ? (l.p.colors.find(c => c.uz === l.color) || { uz: l.color, ru: l.color }) : null }))
  };
  o.total = o.items.reduce((s, i) => s + i.price * i.qty, 0);
  orders.unshift(o);
  store.orders = orders;
  lines.forEach(l => { l.p.stock = Math.max(0, l.p.stock - l.qty); l.p.sold += l.qty; });
  store.db = db;
  if (me && !me.address && o.address) { me.address = o.address; store.users = users; }
  cart = []; store.cart = cart; CO = null;
  save(); updateBadges();
  location.hash = 'qabul-' + o.no;
}

/* ---------- Buyurtma qabul qilindi ---------- */
function orderInfo(o) {
  const row2 = (l, v) => `<div class="flex justify-between gap-4 py-1.5"><dt class="text-muted">${l}</dt><dd class="text-right font-medium">${v}</dd></div>`;
  return `<ul class="divide-y divide-line">${o.items.map(it => `<li class="flex justify-between gap-4 py-2.5 text-sm"><span>${esc(tx(it.name))}${it.size ? ` · ${esc(it.size)}` : ''}${it.color ? ` · ${esc(tx(it.color))}` : ''} <span class="text-muted">× ${it.qty}</span></span><span class="shrink-0 font-semibold num">${money(it.price * it.qty)}</span></li>`).join('')}</ul>
    <dl class="mt-3 border-t border-line pt-3 text-sm">
      ${row2(t('customer'), `${esc(o.name)}<br><span class="text-muted num">${esc(o.phone)}</span>`)}
      ${row2(t('receive'), o.delivery === 'delivery' ? `${t('dDelivery')}<br><span class="text-muted">${esc(o.address)}</span>` : `${t('dPickup')}<br><span class="text-muted">${esc(tx(db.settings.address))}</span>`)}
      ${row2(t('payment'), esc(tx(PAY[o.payment])))}${o.comment ? row2(t('comment'), esc(o.comment)) : ''}
      <div class="mt-2 flex items-baseline justify-between border-t border-line pt-3"><dt class="font-semibold">${t('total')}</dt><dd class="text-xl font-extrabold num">${money(o.total)}</dd></div></dl>`;
}
function successView(no) {
  const o = allOrders().find(x => x.no === no);
  if (!o) return notFoundView();
  return {
    title: t('orderAccepted'),
    html: `<div class="wrap max-w-4xl pt-6">
      <div class="relative overflow-hidden rounded-3xl bg-brand-600 p-6 text-white md:p-10">
        <div class="absolute -right-16 -top-16 size-64 rounded-full bg-white/10"></div>
        <span class="relative grid size-14 place-items-center rounded-2xl bg-white/15">${ic('circle-check', 'size-8')}</span>
        <h1 class="relative mt-5 text-3xl font-bold leading-[1.05] tracking-tight md:text-[44px]">${t('thanks')}</h1>
        <p class="relative mt-3 max-w-xl text-brand-50">${t('orderAcceptedText')}</p>
        <div class="relative mt-6 inline-flex flex-col rounded-2xl bg-white/10 px-5 py-3"><span class="text-sm text-brand-100">${t('orderNo')}</span><span class="text-3xl font-extrabold tracking-wide num">${esc(o.no)}</span></div>
      </div>
      <div class="mt-6 grid gap-6 md:grid-cols-2 md:items-start">
        <section class="rounded-3xl border border-line p-5"><div class="flex items-center justify-between gap-3"><h2 class="text-lg font-bold">${t('orderDetails')}</h2>${statusChip(o.status)}</div><div class="mt-2">${orderInfo(o)}</div></section>
        <section><p class="mb-3 flex items-center gap-2 text-sm font-medium text-muted">${ic('info', 'size-4 shrink-0')}${t('tgDemo')}</p>${tgPreview(o)}</section>
      </div>
      <div class="mt-6 flex flex-wrap gap-3"><a href="#katalog" class="${BTN1}">${t('continueShopping')}</a>${me ? `<a href="#kabinet" class="${BTN2}">${t('myOrders')}</a>` : ''}</div></div>`
  };
}

/* ---------- Ma'lumot sahifalari ---------- */
const PAGES = {
  uz: {
    about: { title: 'Biz haqimizda', lead: 'Shara-Bara Mall — Toshkentdagi universal do‘kon. Oziq-ovqatdan maishiy texnikagacha — kundalik hayot uchun kerakli hamma narsa bir joyda.',
      body: ['Saytda mahsulotni tanlang va buyurtma bering: operatorimiz qo‘ng‘iroq qilib buyurtmani tasdiqlaydi, so‘ng uni manzilingizga yetkazamiz yoki do‘konda tayyorlab qo‘yamiz.', 'Assortiment doimiy yangilanib boradi, aksiya va chegirmalar bosh sahifada e’lon qilinadi.'],
      values: [['layout-grid', 'Keng tanlov', 'Olti yo‘nalish: oziq-ovqatdan elektronikagacha'], ['tag', 'Ochiq narxlar', 'Narx va chegirmalar saytda aniq ko‘rsatiladi'], ['shield-check', 'Ishonchli xizmat', 'Almashtirish, qaytarish va kafolat']],
      stats: ['ta yo‘nalish', 'ta mahsulot (demo)', 'har kuni'] },
    delivery: [
      ['truck', 'Yetkazib berish', ['Toshkent shahri bo‘ylab yetkazib beramiz.', 'Buyurtma tasdiqlangach, kuryer siz bilan kelishilgan vaqtda keladi.', 'Yetkazib berish narxi manzilga qarab belgilanadi — operator buyurtmani tasdiqlashda aytadi.']],
      ['store', 'Do‘kondan olib ketish', ['Buyurtmani do‘kondan bepul olib ketishingiz mumkin.', 'Buyurtma tayyor bo‘lgach, sizga qo‘ng‘iroq qilamiz.']],
      ['wallet', 'To‘lov', ['Naqd pul — mahsulotni qabul qilganda.', 'Bank kartasi — kuryer yoki kassadagi terminal orqali.', 'Click va Payme orqali onlayn to‘lov tez orada qo‘shiladi.']],
      ['rotate-ccw', 'Almashtirish va qaytarish', ['Mahsulotni almashtirish va qaytarish O‘zbekiston Respublikasining «Iste’molchilarning huquqlarini himoya qilish to‘g‘risida»gi qonuniga muvofiq amalga oshiriladi.', 'Mahsulotning tovar ko‘rinishi, qadog‘i va xarid cheki saqlangan bo‘lishi kerak.', 'Qaytarib bo‘lmaydigan mahsulotlar ro‘yxati qonunchilik bilan belgilanadi.']]
    ]
  },
  ru: {
    about: { title: 'О нас', lead: 'Shara-Bara Mall — универсальный магазин в Ташкенте. От продуктов до бытовой техники — всё нужное для повседневной жизни в одном месте.',
      body: ['Выберите товар на сайте и оформите заказ: оператор позвонит и подтвердит его, а затем мы доставим заказ по адресу или подготовим его в магазине.', 'Ассортимент постоянно обновляется, акции и скидки публикуются на главной странице.'],
      values: [['layout-grid', 'Большой выбор', 'Шесть направлений: от продуктов до электроники'], ['tag', 'Честные цены', 'Цены и скидки указаны на сайте'], ['shield-check', 'Надёжный сервис', 'Обмен, возврат и гарантия']],
      stats: ['направлений', 'товаров (демо)', 'ежедневно'] },
    delivery: [
      ['truck', 'Доставка', ['Доставляем по Ташкенту.', 'После подтверждения заказа курьер приедет в согласованное с вами время.', 'Стоимость доставки зависит от адреса — оператор сообщит её при подтверждении заказа.']],
      ['store', 'Самовывоз', ['Заказ можно бесплатно забрать в магазине.', 'Когда заказ будет готов, мы вам позвоним.']],
      ['wallet', 'Оплата', ['Наличными — при получении.', 'Банковской картой — через терминал у курьера или на кассе.', 'Онлайн-оплата через Click и Payme скоро появится.']],
      ['rotate-ccw', 'Обмен и возврат', ['Обмен и возврат товара осуществляются в соответствии с Законом Республики Узбекистан «О защите прав потребителей».', 'Должны быть сохранены товарный вид, упаковка и чек.', 'Перечень товаров, не подлежащих возврату, установлен законодательством.']]
    ]
  }
};
function aboutView() {
  const a = PAGES[L].about, s = db.settings;
  const stats = [[tops().length, a.stats[0]], [active().length, a.stats[1]], [(tx(s.hours).match(/\d{1,2}:\d{2}.\d{1,2}:\d{2}/) || [''])[0], a.stats[2]]];
  return {
    title: a.title,
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], a.title)}
      <div class="mt-4 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
        <div><h1 class="text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">${esc(a.title)}</h1><p class="mt-4 text-lg leading-relaxed text-ink2">${esc(a.lead)}</p>
          ${a.body.map(x => `<p class="mt-3 max-w-[68ch] leading-relaxed text-muted">${esc(x)}</p>`).join('')}</div>
        <div class="relative min-h-[260px] overflow-hidden rounded-3xl">${storefront()}</div></div>
      <div class="mt-10 grid grid-cols-3 gap-3">${stats.map(([n, l]) => `<div class="rounded-3xl bg-mist p-4 md:p-6"><div class="text-2xl font-extrabold text-brand-700 md:text-4xl num">${esc(n)}</div><div class="mt-1 text-[13px] text-muted md:text-sm">${esc(l)}</div></div>`).join('')}</div>
      <div class="mt-4 grid gap-3 md:grid-cols-3">${a.values.map(([i, h, x]) => `<div class="rounded-3xl border border-line p-6"><span class="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic(i, 'size-6')}</span><h2 class="mt-4 text-lg font-bold">${esc(h)}</h2><p class="mt-1 text-muted">${esc(x)}</p></div>`).join('')}</div>
      <p class="mt-6 text-[13px] text-muted">${t('sampleText')}</p></div>`
  };
}
function contactsView() {
  const s = db.settings;
  const mapUrl = 'https://yandex.uz/maps/?text=' + encodeURIComponent(s.address.uz);
  const cardC = (i, l, v, extra = '') => `<div class="flex gap-4 rounded-3xl border border-line p-5"><span class="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic(i, 'size-6')}</span><div class="min-w-0"><div class="text-sm text-muted">${l}</div><div class="mt-0.5 text-lg font-semibold">${v}</div>${extra}</div></div>`;
  return {
    title: t('contacts'),
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], t('contacts'))}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">${t('contacts')}</h1>
      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <div class="grid content-start gap-3">
          ${cardC('phone', t('phone'), `<span class="num">${esc(s.phone)}</span>`, `<a href="tel:${esc(s.phone.replace(/[^\d+]/g, ''))}" class="mt-1 inline-block text-sm font-semibold text-brand-700 underline underline-offset-2">${L === 'ru' ? 'Позвонить' : 'Qo‘ng‘iroq qilish'}</a>`)}
          ${cardC('send', t('telegram'), s.telegram ? esc(s.telegram) : `<span class="text-muted">${t('soonTg')}</span>`)}
          ${cardC('map-pin', t('address'), esc(tx(s.address)))}
          ${cardC('clock', t('hours'), esc(tx(s.hours)))}
        </div>
        <div class="relative flex min-h-[320px] flex-col justify-end overflow-hidden rounded-3xl bg-brand-50 p-6">
          <div class="absolute inset-0 opacity-60" style="background-image:radial-gradient(circle at 1px 1px,#a6f4c5 1.5px,transparent 0);background-size:22px 22px"></div>
          <div class="absolute left-1/2 top-[38%] flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"><span class="grid size-16 place-items-center rounded-full bg-brand-600 text-white shadow-xl ring-8 ring-brand-600/15">${ic('map-pin', 'size-8')}</span><span class="mt-3 rounded-xl bg-white px-3 py-1.5 text-sm font-semibold shadow">${esc(tx(s.address))}</span></div>
          <div class="relative flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white/90 p-4 backdrop-blur"><span class="text-sm text-muted">${t('mapNote')}</span>
            <a href="${esc(mapUrl)}" target="_blank" rel="noopener" class="${BTN1} h-11 text-sm">${ic('external-link', 'size-4')}${t('openMap')}</a></div>
        </div>
      </div></div>`
  };
}
function deliveryView() {
  const secs = PAGES[L].delivery, title = t('navDelivery');
  return {
    title,
    html: `<div class="wrap pt-4">${breadcrumbs([[t('home'), '#']], title)}
      <h1 class="mt-3 text-3xl font-bold leading-[1.05] tracking-tight md:text-5xl">${title}</h1>
      <div class="mt-6 grid gap-4 md:grid-cols-2">${secs.map(([i, h, list]) => `<section class="rounded-3xl border border-line p-6"><div class="flex items-center gap-3"><span class="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic(i, 'size-6')}</span><h2 class="text-xl font-bold">${esc(h)}</h2></div>
        <ul class="mt-4 space-y-2.5">${list.map(x => `<li class="flex gap-2.5 leading-relaxed text-ink2">${ic('check', 'size-5 mt-0.5 shrink-0 text-brand-600')}<span>${esc(x)}</span></li>`).join('')}</ul>
        ${i === 'store' ? `<p class="mt-4 rounded-2xl bg-mist p-3 text-sm"><b>${esc(tx(db.settings.address))}</b><br><span class="text-muted">${esc(tx(db.settings.hours))}</span></p>` : ''}</section>`).join('')}</div>
      <p class="mt-6 text-[13px] text-muted">${t('sampleText')}</p></div>`
  };
}

/* ---------- Kabinet: kirish, ro'yxatdan o'tish, buyurtmalarim ---------- */
let AUTH = { err: {}, v: {} };
const authShell = (title, text, body) => `<div class="wrap max-w-lg pt-8"><div class="rounded-3xl border border-line p-6 md:p-8">
  <span class="grid size-12 place-items-center rounded-2xl bg-brand-50 text-brand-700">${ic('user', 'size-6')}</span>
  <h1 class="mt-4 text-3xl font-bold tracking-tight">${title}</h1><p class="mt-2 text-muted">${text}</p>${body}</div>
  <p class="mt-4 flex items-center gap-2 text-[13px] text-muted">${ic('info', 'size-4 shrink-0')}${t('demoAuth')}</p></div>`;
function loginView() {
  if (me) { location.replace('#kabinet'); return { html: '' }; }
  const e = AUTH.err, v = AUTH.v;
  return {
    title: t('loginTitle'),
    html: authShell(t('loginTitle'), t('loginText'), `<form data-form="login" novalidate class="mt-6 space-y-4">
      ${e.form ? `<p class="rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700" role="alert">${esc(e.form)}</p>` : ''}
      ${field('lg-phone', t('fPhone'), `<input id="lg-phone" name="phone" data-inp="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(v.phone || '+998 ')}" class="${INPUT} num">`)}
      ${field('lg-pass', t('password'), `<input id="lg-pass" name="pass" type="password" autocomplete="current-password" class="${INPUT}">`)}
      <button class="${BTN1} w-full">${ic('log-in')}${t('login')}</button>
      <p class="text-center text-sm text-muted">${t('noAccount')} <a href="#royxatdan-otish" class="font-semibold text-brand-700 underline underline-offset-2">${t('register')}</a></p></form>`)
  };
}
function registerView() {
  if (me) { location.replace('#kabinet'); return { html: '' }; }
  const e = AUTH.err, v = AUTH.v;
  return {
    title: t('registerTitle'),
    html: authShell(t('registerTitle'), t('registerText'), `<form data-form="register" novalidate class="mt-6 space-y-4">
      ${field('rg-name', t('fName'), `<input id="rg-name" name="name" autocomplete="name" value="${esc(v.name || '')}" ${inv(e.name)} class="${INPUT}" placeholder="${t('fNamePh')}">`, e.name)}
      ${field('rg-phone', t('fPhone'), `<input id="rg-phone" name="phone" data-inp="phone" type="tel" inputmode="tel" autocomplete="tel" value="${esc(v.phone || '+998 ')}" ${inv(e.phone)} class="${INPUT} num">`, e.phone)}
      ${field('rg-pass', t('password'), `<input id="rg-pass" name="pass" type="password" autocomplete="new-password" ${inv(e.pass)} class="${INPUT}">`, e.pass)}
      ${field('rg-pass2', t('password2'), `<input id="rg-pass2" name="pass2" type="password" autocomplete="new-password" ${inv(e.pass2)} class="${INPUT}">`, e.pass2)}
      <button class="${BTN1} w-full">${ic('user-plus')}${t('register')}</button>
      <p class="text-center text-sm text-muted">${t('haveAccount')} <a href="#kirish" class="font-semibold text-brand-700 underline underline-offset-2">${t('login')}</a></p></form>`)
  };
}
async function submitLogin(f) {
  const phone = fmtPhone(f.phone.value), u = users.find(x => x.phone === phone);
  AUTH.v = { phone };
  if (!u || u.pass !== await hashPass(f.pass.value)) { AUTH.err = { form: t('eLogin') }; render(); return; }
  loginAs(u);
}
async function submitRegister(f) {
  const v = { name: f.name.value.trim(), phone: fmtPhone(f.phone.value) }, e = {};
  if (v.name.length < 2) e.name = t('eName');
  if (!phoneOk(v.phone)) e.phone = t('ePhone');
  else if (users.some(u => u.phone === v.phone)) e.phone = t('eExists');
  if (f.pass.value.length < 6) e.pass = t('ePass');
  else if (f.pass.value !== f.pass2.value) e.pass2 = t('ePass2');
  AUTH = { err: e, v };
  if (Object.keys(e).length) { render(); $('[aria-invalid="true"]')?.focus(); return; }
  const u = { name: v.name, phone: v.phone, pass: await hashPass(f.pass.value), address: '', created: Date.now() };
  users.push(u); saveUsers();
  loginAs(u);
}
function loginAs(u) {
  me = u; store.session = u.phone; save();
  AUTH = { err: {}, v: {} };
  CO = null;
  renderShell();
  toast(t('welcome', u.name.split(' ')[0]));
  location.hash = cartLines().length ? 'buyurtma' : 'kabinet';
}
function accountView() {
  if (!me) { location.replace('#kirish'); return { html: '' }; }
  const mine = allOrders().filter(o => o.user === me.phone);
  return {
    title: t('account'),
    html: `<div class="wrap pt-6">
      <div class="flex flex-wrap items-center gap-4 rounded-3xl bg-brand-600 p-6 text-white md:p-8">
        <span class="grid size-16 place-items-center rounded-2xl bg-white/15 text-2xl font-bold">${esc(me.name.trim().charAt(0).toUpperCase())}</span>
        <div class="min-w-0 flex-1"><h1 class="text-2xl font-bold md:text-3xl">${esc(t('hello', me.name.split(' ')[0]))}</h1><p class="text-brand-100 num">${esc(me.phone)} · ${t('ordersN', mine.length)}</p></div>
        <button data-act="logout" class="inline-flex h-11 items-center gap-2 rounded-xl bg-white/15 px-4 text-sm font-semibold hover:bg-white/25">${ic('log-out', 'size-4')}${t('logout')}</button>
      </div>
      <div class="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start">
        <section><h2 class="text-xl font-bold">${t('myOrders')}</h2>
          ${mine.length ? `<div class="mt-4 space-y-3">${mine.map(o => `<details class="group rounded-3xl border border-line p-4 open:bg-paper md:p-5">
            <summary class="flex cursor-pointer list-none flex-wrap items-center gap-x-4 gap-y-2"><b class="num">${esc(o.no)}</b><span class="text-sm text-muted num">${fmtDate(o.ts)}</span>${statusChip(o.status)}
              <span class="ml-auto font-bold num">${money(o.total)}</span>${ic('chevron-down', 'size-5 text-muted transition group-open:rotate-180')}</summary>
            <div class="mt-3">${orderInfo(o)}</div></details>`).join('')}</div>`
          : emptyState('package', t('noOrders'), t('noOrdersText'), `<a href="#katalog" class="${BTN1}">${t('startShopping')}</a>`)}</section>
        <section class="rounded-3xl border border-line p-5"><h2 class="text-lg font-bold">${t('profile')}</h2>
          <form data-form="profile" class="mt-4 space-y-4">
            ${field('pf-name', t('fName'), `<input id="pf-name" name="name" value="${esc(me.name)}" class="${INPUT}">`)}
            ${field('pf-address', t('fAddress'), `<textarea id="pf-address" name="address" rows="3" class="${AREA}" placeholder="${t('fAddressPh')}">${esc(me.address || '')}</textarea>`)}
            <button class="${BTN1} w-full">${t('saveBtn')}</button></form></section>
      </div></div>`
  };
}

function notFoundView() {
  return { title: t('notFound'), html: `<div class="wrap pt-6">${emptyState('circle-alert', t('notFound'), t('notFoundText'), `<a href="#" class="${BTN1}">${t('toHome')}</a>`)}</div>` };
}

/* =========================================================================
   3-admin.js — admin panel (demo): statistika, buyurtmalar, mahsulotlar,
   kategoriyalar, bannerlar, Excel/CSV import, sozlamalar
   To'liq saytda parol .env faylida (ADMIN_PASSWORD) saqlanadi.
   ========================================================================= */

const ADMIN_PASS = 'admin';
let adminOk = (() => { try { return sessionStorage.getItem('sbm-admin') === '1'; } catch { return false; } })();
const ANAV = [['', 'layout-dashboard', 'Statistika'], ['buyurtmalar', 'clipboard-list', 'Buyurtmalar'], ['mahsulotlar', 'package', 'Mahsulotlar'],
  ['kategoriyalar', 'folder-tree', 'Kategoriyalar'], ['bannerlar', 'image', 'Bannerlar'], ['import', 'file-spreadsheet', 'Excel / CSV import'], ['sozlamalar', 'settings', 'Sozlamalar']];
const uz = o => (o && o.uz) || '';
const catLabel = c => (c ? (c.parent ? uz(C(c.parent)) + ' › ' : '') + c.uz : '—');
const sumOf = a => a.reduce((s, o) => s + o.total, 0);
const somU = n => num(n) + ' so‘m';
const ACARD = 'rounded-3xl border border-line bg-white';
const ALBL = 'mb-1.5 block text-sm font-semibold text-ink2';

/* Rasmni brauzerda kichraytirib, data URL ko'rinishida saqlash (demo uchun) */
function readImage(file, max = 900) {
  return new Promise((res, rej) => {
    const fr = new FileReader();
    fr.onerror = rej;
    fr.onload = () => {
      const im = new Image();
      im.onerror = rej;
      im.onload = () => {
        const k = Math.min(1, max / Math.max(im.width, im.height));
        const cv = document.createElement('canvas');
        cv.width = Math.round(im.width * k); cv.height = Math.round(im.height * k);
        cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height);
        let url = cv.toDataURL('image/webp', 0.82);
        if (!url.startsWith('data:image/webp')) {
          const c2 = document.createElement('canvas'); c2.width = cv.width; c2.height = cv.height;
          const x = c2.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c2.width, c2.height); x.drawImage(cv, 0, 0);
          url = c2.toDataURL('image/jpeg', 0.85);
        }
        res(url);
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  });
}
const slugify = s => norm(s).replace(/['‘’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'mahsulot';
function uniqueSlug(base, list, selfId) {
  let s = base, i = 2;
  while (list.some(x => x.slug === s && x.id !== selfId)) s = `${base}-${i++}`;
  return s;
}

/* ---------- Kirish va umumiy ko'rinish ---------- */
function adminLogin() {
  return {
    title: 'Admin panel',
    html: `<div class="grid min-h-screen place-items-center bg-brand-950 p-4">
      <form data-form="alogin" novalidate class="w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl md:p-8">
        ${logo()}<h1 class="mt-6 text-2xl font-bold">Admin panel</h1><p class="mt-1 text-muted">Davom etish uchun parolni kiriting.</p>
        ${AERR.login ? `<p class="mt-4 rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700" role="alert">${esc(AERR.login)}</p>` : ''}
        <div class="mt-5">${field('a-pass', 'Parol', `<input id="a-pass" name="pass" type="password" autocomplete="current-password" class="${INPUT}" autofocus>`)}</div>
        <button class="${BTN1} mt-4 w-full">${ic('lock', 'size-4')}Kirish</button>
        <p class="mt-4 rounded-xl bg-mist p-3 text-sm text-ink2">Demo parol: <b class="font-mono">admin</b>. To‘liq saytda parol serverdagi <code>.env</code> faylida saqlanadi.</p>
        <a href="#" class="mt-4 flex h-11 items-center justify-center gap-1 text-sm font-semibold text-brand-700">${ic('arrow-left', 'size-4')}Saytga qaytish</a>
      </form></div>`
  };
}
let AERR = {};
function adminShell(sub, title, body, actions = '') {
  const sec = sub.startsWith('mahsulot-') ? 'mahsulotlar' : sub;
  const newCnt = allOrders().filter(o => o.status === 'NEW').length;
  return `<div class="min-h-screen bg-paper lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
    <aside class="bg-brand-950 text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col">
      <div class="flex items-center justify-between gap-3 p-4 lg:p-5">${logo(true)}<span class="rounded-lg bg-white/10 px-2 py-1 text-[13px] font-semibold">Admin</span></div>
      <nav class="noscroll flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:overflow-visible">${ANAV.map(([k, i, l]) => `
        <a href="#admin${k ? '-' + k : ''}" class="flex h-11 shrink-0 items-center gap-3 rounded-xl px-3 text-sm font-medium ${sec === k ? 'bg-white text-brand-900' : 'text-brand-100 hover:bg-white/10 hover:text-white'}">${ic(i, 'size-5 shrink-0')}<span>${l}</span>
        ${k === 'buyurtmalar' && newCnt ? `<span class="ml-auto rounded-full bg-sale-500 px-2 text-xs font-bold leading-5 text-white">${newCnt}</span>` : ''}</a>`).join('')}</nav>
      <div class="mt-auto hidden border-t border-white/10 p-3 lg:block">
        <a href="#" class="flex h-11 items-center gap-3 rounded-xl px-3 text-sm text-brand-100 hover:bg-white/10 hover:text-white">${ic('store', 'size-5')}Saytga qaytish</a>
        <button data-act="alogout" class="flex h-11 w-full items-center gap-3 rounded-xl px-3 text-sm text-brand-100 hover:bg-white/10 hover:text-white">${ic('log-out', 'size-5')}Chiqish</button></div>
    </aside>
    <div class="min-w-0">
      <div class="flex flex-wrap items-center gap-3 border-b border-line bg-white px-4 py-3 md:px-8 md:py-4">
        <h1 class="text-xl font-bold tracking-tight md:text-2xl">${esc(title)}</h1>
        <div class="ml-auto flex items-center gap-2">${actions}
          <a href="#" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600 lg:hidden" aria-label="Saytga qaytish">${ic('store')}</a>
          <button data-act="alogout" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600 lg:hidden" aria-label="Chiqish">${ic('log-out')}</button></div>
      </div>
      <div class="p-4 md:p-8">${body}</div>
    </div></div>`;
}
function adminView(sub = '') {
  if (!adminOk) return adminLogin();
  let v;
  if (!sub) v = aDash();
  else if (sub === 'buyurtmalar') v = aOrders();
  else if (sub === 'mahsulotlar') v = aProducts();
  else if (sub.startsWith('mahsulot-')) v = aProductForm(sub.slice(9));
  else if (sub === 'kategoriyalar') v = aCats();
  else if (sub === 'bannerlar') v = aBanners();
  else if (sub === 'import') v = aImport();
  else if (sub === 'sozlamalar') v = aSettings();
  else return notFoundView();
  const after = () => {
    if (v.after) v.after();
    const cur = $('aside nav a.bg-white');
    if (cur && innerWidth < 1024) cur.scrollIntoView({ inline: 'center', block: 'nearest' });
  };
  return { title: 'Admin · ' + v.title, html: adminShell(sub, v.title, v.html, v.actions), after };
}

/* ---------- Statistika ---------- */
function aDash() {
  const os = allOrders(), now = new Date(), today = dayKey(now), month = today.slice(0, 7);
  const valid = os.filter(o => o.status !== 'CANCELLED');
  const tOrd = valid.filter(o => dayKey(new Date(o.ts)) === today), mOrd = valid.filter(o => dayKey(new Date(o.ts)).startsWith(month));
  const newCnt = os.filter(o => o.status === 'NEW').length;
  const low = db.products.filter(p => p.stock <= 5).sort((a, b) => a.stock - b.stock);
  const days = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(now); d.setDate(d.getDate() - 13 + i);
    const k = dayKey(d), list = valid.filter(o => dayKey(new Date(o.ts)) === k);
    return { k, d, n: list.length, s: sumOf(list) };
  });
  const maxS = Math.max(1, ...days.map(d => d.s)), sum14 = days.reduce((s, d) => s + d.s, 0);
  const months = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
  const kpi = (label, big, sub, accent) => `<div class="${ACARD} p-5"><div class="text-sm text-muted">${label}</div><div class="mt-1 text-3xl font-extrabold tracking-tight num ${accent ? 'text-brand-700' : ''}">${big}</div><div class="mt-1 text-sm text-ink2 num">${sub}</div></div>`;
  return {
    title: 'Statistika',
    html: `<div class="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        ${kpi('Bugungi buyurtmalar', tOrd.length + ' ta', somU(sumOf(tOrd)), true)}
        ${kpi(`Shu oy (${months[now.getMonth()]})`, mOrd.length + ' ta', somU(sumOf(mOrd)))}
        ${kpi('Yangi, tasdiq kutmoqda', newCnt + ' ta', `<a href="#admin-buyurtmalar" class="font-semibold text-brand-700 underline underline-offset-2">Buyurtmalarga o‘tish</a>`)}
        ${kpi('Mahsulotlar', db.products.length + ' ta', `${db.products.filter(p => p.stock <= 0).length} tasi tugagan, ${low.filter(p => p.stock > 0).length} tasi kam qoldi`)}
      </div>
      <div class="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <section class="${ACARD} p-5 md:p-6"><div class="flex flex-wrap items-baseline justify-between gap-2"><h2 class="text-lg font-bold">So‘nggi 14 kun tushumi</h2><span class="text-sm text-muted num">jami ${somU(sum14)}</span></div>
          <div class="mt-6 flex h-48 items-end gap-1.5 sm:gap-2">${days.map(d => `<div class="group relative flex h-full flex-1 flex-col justify-end" title="${d.k}: ${d.n} ta · ${somU(d.s)}">
            <span class="mb-1 hidden text-center text-[13px] font-semibold text-ink2 group-hover:block num">${d.n}</span>
            <span class="block rounded-t-lg ${d.k === today ? 'bg-brand-600' : 'bg-brand-200 group-hover:bg-brand-400'}" style="height:${Math.max(2, Math.round(d.s / maxS * 100))}%"></span></div>`).join('')}</div>
          <div class="mt-2 flex gap-1.5 sm:gap-2">${days.map(d => `<span class="flex-1 text-center text-[13px] num ${d.k === today ? 'font-bold text-brand-700' : 'text-muted'}">${d.d.getDate()}</span>`).join('')}</div>
          <p class="mt-3 text-[13px] text-muted">Ustun ustiga olib boring — kunlik buyurtmalar soni va summasi ko‘rinadi. Bekor qilingan buyurtmalar hisobga olinmaydi.</p></section>
        <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Omborda kam qolganlar</h2>
          ${low.length ? `<ul class="mt-3 divide-y divide-line">${low.slice(0, 7).map(p => `<li class="flex items-center gap-3 py-2.5"><span class="size-10 shrink-0 rounded-lg bg-mist p-1"><img src="${esc(img0(p))}" alt="" class="size-full object-contain"></span>
            <a href="#admin-mahsulot-${p.id}" class="clamp2 flex-1 text-sm hover:text-brand-700">${esc(p.uz.name)}</a><span class="shrink-0 rounded-full px-2.5 py-0.5 text-[13px] font-bold ${p.stock <= 0 ? 'bg-sale-50 text-sale-700' : 'bg-warn-50 text-warn-600'}">${p.stock <= 0 ? 'tugagan' : p.stock + ' dona'}</span></li>`).join('')}</ul>`
          : '<p class="mt-3 text-sm text-muted">Hammasi yetarli.</p>'}</section>
      </div>
      <section class="${ACARD} mt-4 p-5 md:p-6"><div class="flex items-center justify-between gap-3"><h2 class="text-lg font-bold">So‘nggi buyurtmalar</h2><a href="#admin-buyurtmalar" class="flex h-11 items-center gap-1 text-sm font-semibold text-brand-700">Barchasi${ic('chevron-right', 'size-4')}</a></div>
        <div class="mt-2 divide-y divide-line">${os.slice(0, 6).map(o => `<div class="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 py-3 sm:grid-cols-[110px_1fr_150px_140px]">
          <b class="num">${esc(o.no)}</b><span class="text-sm sm:order-none">${esc(o.name)} <span class="block text-[13px] text-muted num sm:inline">${fmtDate(o.ts)}</span></span>
          <span class="font-semibold num">${somU(o.total)}</span><span class="justify-self-end sm:justify-self-start">${statusChip(o.status)}</span></div>`).join('')}</div>
        <p class="mt-3 text-[13px] text-muted">SB-10001…SB-10016 — namunaviy buyurtmalar. Saytda bergan buyurtmalaringiz ham shu yerda chiqadi.</p></section>`
  };
}

/* ---------- Buyurtmalar ---------- */
let AO = { st: 'ALL', q: '', open: '' };
const NEXT = { NEW: ['CONFIRMED', 'Tasdiqlash'], CONFIRMED: ['SHIPPING', 'Yetkazishga berish'], SHIPPING: ['DONE', 'Bajarildi'] };
function aOrders() {
  const os = allOrders();
  const list = os.filter(o => AO.st === 'ALL' || o.status === AO.st).filter(o => !AO.q || norm(`${o.no} ${o.name} ${o.phone}`).includes(norm(AO.q)));
  const chip = (k, l, n) => `<button data-act="ao-st" data-v="${k}" class="flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-medium ${AO.st === k ? 'border-brand-600 bg-brand-600 text-white' : 'border-line bg-white hover:border-brand-600'}">${l}<span class="text-[13px] ${AO.st === k ? 'text-brand-100' : 'text-muted'}">${n}</span></button>`;
  return {
    title: 'Buyurtmalar',
    html: `<div class="flex flex-col gap-3 lg:flex-row lg:items-center">
        <div class="noscroll -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:px-0">${chip('ALL', 'Hammasi', os.length)}${Object.entries(STATUS).map(([k, s]) => chip(k, s.uz, os.filter(o => o.status === k).length)).join('')}</div>
        <div class="relative lg:ml-auto lg:w-72"><label for="ao-q" class="sr-only">Qidirish</label><input id="ao-q" data-inp="ao-q" value="${esc(AO.q)}" placeholder="Raqam, ism yoki telefon" class="${INPUT} pl-11"><span class="pointer-events-none absolute left-3.5 top-3.5 text-muted">${ic('search')}</span></div></div>
      <div class="mt-4 space-y-3">${list.length ? list.map(o => `<div class="${ACARD} overflow-hidden">
        <div class="grid grid-cols-[1fr_auto] items-center gap-3 p-4 md:grid-cols-[120px_minmax(0,1fr)_150px_200px_auto] md:p-5">
          <div><b class="num">${esc(o.no)}</b><div class="text-[13px] text-muted num">${fmtDate(o.ts)}</div></div>
          <div class="order-3 col-span-2 md:order-none md:col-span-1"><div class="font-medium">${esc(o.name)}</div><div class="text-[13px] text-muted"><span class="num">${esc(o.phone)}</span> · ${o.delivery === 'delivery' ? 'Yetkazib berish' : 'Olib ketadi'} · ${esc(PAY[o.payment]?.uz || '')}</div></div>
          <div class="text-right font-bold num md:text-left">${somU(o.total)}</div>
          <div class="order-4 col-span-2 flex gap-2 md:order-none md:col-span-1">
            <label class="sr-only" for="st-${o.no}">Holat</label>
            <select id="st-${o.no}" data-inp="ao-status" data-no="${esc(o.no)}" class="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3 text-base font-medium focus:border-brand-600 focus:outline-none">${Object.entries(STATUS).map(([k, s]) => `<option value="${k}" ${o.status === k ? 'selected' : ''}>${s.uz}</option>`).join('')}</select></div>
          <button data-act="ao-open" data-no="${esc(o.no)}" class="order-5 col-span-2 flex h-11 items-center justify-center gap-1 rounded-xl border border-line px-3 text-sm font-semibold hover:border-brand-600 md:order-none md:col-span-1" aria-expanded="${AO.open === o.no}">Batafsil${ic('chevron-down', `size-4 transition ${AO.open === o.no ? 'rotate-180' : ''}`)}</button>
        </div>
        ${NEXT[o.status] ? `<div class="flex flex-wrap items-center gap-2 border-t border-line bg-paper px-4 py-3 md:px-5"><span class="text-sm text-muted">Holat: ${statusChip(o.status)}</span>
          <button data-act="ao-next" data-no="${esc(o.no)}" class="ml-auto inline-flex h-10 items-center gap-1.5 rounded-xl bg-brand-600 px-4 text-sm font-semibold text-white hover:bg-brand-700">${ic('check', 'size-4')}${NEXT[o.status][1]}</button>
          ${o.status === 'NEW' ? `<button data-act="ao-cancel" data-no="${esc(o.no)}" class="inline-flex h-10 items-center rounded-xl px-3 text-sm font-semibold text-sale-600 hover:bg-sale-50">Bekor qilish</button>` : ''}</div>` : ''}
        ${AO.open === o.no ? `<div class="grid gap-4 border-t border-line p-4 md:grid-cols-2 md:p-5"><div>${orderInfoUz(o)}</div><div><p class="mb-2 text-sm font-medium text-muted">Telegram botga yuborilgan xabar:</p>${tgPreview(o)}</div></div>` : ''}
      </div>`).join('') : emptyState('clipboard-list', 'Buyurtma topilmadi', 'Boshqa holat yoki qidiruv so‘zini tanlang.')}</div>`
  };
}
function orderInfoUz(o) {
  const keep = L; L = 'uz';
  const h = orderInfo(o);
  L = keep;
  return h;
}

/* ---------- Mahsulotlar ro'yxati ---------- */
let AP = { q: '', cat: '' };
const catOptions = (sel, withTops = true, empty = '') => `${empty ? `<option value="">${empty}</option>` : ''}${tops().map(c => `<optgroup label="${esc(c.uz)}">
  ${withTops ? `<option value="${c.id}" ${+sel === c.id ? 'selected' : ''}>${esc(c.uz)} (umumiy)</option>` : ''}${subs(c.id).map(s => `<option value="${s.id}" ${+sel === s.id ? 'selected' : ''}>${esc(s.uz)}</option>`).join('')}</optgroup>`).join('')}`;
function aProducts() {
  const q = norm(AP.q);
  const list = db.products.filter(p => (!AP.cat || catIds(+AP.cat).includes(p.cat)) && (!q || norm(`${p.uz.name} ${p.ru ? p.ru.name : ''} ${p.sku} ${p.brand || ''}`).includes(q)));
  return {
    title: 'Mahsulotlar',
    actions: `<a href="#admin-mahsulot-yangi" class="${BTN1} h-11 px-4 text-sm">${ic('plus', 'size-4')}<span class="hidden sm:inline">Yangi mahsulot</span></a>`,
    html: `<div class="grid gap-3 sm:grid-cols-[minmax(0,1fr)_260px]">
        <div class="relative"><label for="ap-q" class="sr-only">Qidirish</label><input id="ap-q" data-inp="ap-q" value="${esc(AP.q)}" placeholder="Nomi, artikul yoki brend" class="${INPUT} pl-11"><span class="pointer-events-none absolute left-3.5 top-3.5 text-muted">${ic('search')}</span></div>
        <label for="ap-cat" class="sr-only">Kategoriya</label><select id="ap-cat" data-inp="ap-cat" class="${INPUT} px-3">${catOptions(AP.cat, true, 'Barcha kategoriyalar')}</select></div>
      <p class="mt-3 text-sm text-muted">${list.length} ta mahsulot · qoldiqni shu yerning o‘zida o‘zgartirish mumkin</p>
      <div class="mt-3 ${ACARD} divide-y divide-line">
        <div class="hidden grid-cols-[56px_minmax(0,1fr)_170px_120px_92px_120px] gap-4 px-5 py-3 text-[13px] font-semibold text-muted lg:grid"><span></span><span>Nomi</span><span>Narx</span><span>Qoldiq</span><span>Saytda</span><span class="text-right">Amallar</span></div>
        ${list.map(p => `<div class="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-4 gap-y-3 p-4 lg:grid-cols-[56px_minmax(0,1fr)_170px_120px_92px_120px] lg:px-5">
          <span class="size-14 rounded-xl bg-mist p-1"><img src="${esc(img0(p))}" alt="" class="size-full object-contain" loading="lazy"></span>
          <div class="min-w-0"><a href="#admin-mahsulot-${p.id}" class="clamp2 font-medium hover:text-brand-700">${esc(p.uz.name)}</a><div class="truncate text-[13px] text-muted">${esc(catLabel(C(p.cat)))} · ${esc(p.sku)}</div></div>
          <div class="col-span-2 flex flex-wrap items-center gap-x-6 gap-y-3 lg:contents">
            <div class="num"><b>${somU(priceOf(p))}</b>${discOf(p) ? `<div class="text-[13px] text-muted"><s>${somU(p.price)}</s> <span class="font-semibold text-sale-600">−${discOf(p)}%</span></div>` : ''}</div>
            <label class="flex items-center gap-2"><span class="text-[13px] text-muted lg:sr-only">Qoldiq</span><input type="number" min="0" inputmode="numeric" data-inp="ap-stock" data-id="${p.id}" value="${p.stock}" aria-label="Qoldiq: ${esc(p.uz.name)}" class="h-11 w-24 rounded-xl border px-3 text-base num focus:border-brand-600 focus:outline-none ${p.stock <= 0 ? 'border-sale-500 text-sale-700' : p.stock <= 5 ? 'border-amber-300' : 'border-line'}"></label>
            <label class="flex items-center gap-2"><span class="text-[13px] text-muted lg:sr-only">Saytda</span><input type="checkbox" class="chk" data-inp="ap-active" data-id="${p.id}" ${p.active !== false ? 'checked' : ''} aria-label="Saytda ko‘rsatish"></label>
            <div class="ml-auto flex gap-1 lg:justify-end"><a href="#admin-mahsulot-${p.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600 hover:text-brand-700" aria-label="Tahrirlash">${ic('pencil', 'size-4')}</a>
              <button data-act="ap-del" data-id="${p.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-sale-500 hover:text-sale-600" aria-label="O‘chirish">${ic('trash-2', 'size-4')}</button></div>
          </div></div>`).join('') || `<div class="p-6">${emptyState('package', 'Mahsulot topilmadi', 'Qidiruv so‘zini yoki kategoriyani o‘zgartiring.')}</div>`}
      </div>`
  };
}

/* ---------- Mahsulot qo'shish / tahrirlash ---------- */
let PF = null;
function draftFrom(p) {
  return p ? {
    uzName: p.uz.name, ruName: p.ru ? p.ru.name : '', uzDesc: p.uz.desc || '', ruDesc: p.ru ? p.ru.desc || '' : '', price: String(p.price), sale: p.sale ? String(p.sale) : '',
    cat: String(p.cat), brand: p.brand || '', stock: String(p.stock), sizes: p.sizes.join(', '), colors: p.colors.map(c => ({ ...c })), images: p.images.slice(),
    specs: (p.specs || []).map(s => s.slice()), active: p.active !== false, err: {}
  } : { uzName: '', ruName: '', uzDesc: '', ruDesc: '', price: '', sale: '', cat: '', brand: '', stock: '10', sizes: '', colors: [], images: [], specs: [], active: true, err: {} };
}
function pfPreview() {
  const d = PF, price = +d.price || 0, sale = +d.sale || null;
  return card({ id: -1, slug: 'preview', uz: { name: d.uzName || 'Mahsulot nomi' }, ru: { name: d.ruName || d.uzName || 'Mahsulot nomi' }, price, sale: sale && sale < price ? sale : null,
    stock: +d.stock || 0, images: d.images, sizes: d.sizes.trim() ? ['x'] : [], colors: d.colors, brand: d.brand });
}
function aProductForm(arg) {
  const isNew = arg === 'yangi', p = isNew ? null : P(+arg);
  if (!isNew && !p) return { title: 'Mahsulot topilmadi', html: emptyState('package', 'Mahsulot topilmadi', 'U o‘chirilgan bo‘lishi mumkin.', `<a href="#admin-mahsulotlar" class="${BTN1}">Ro‘yxatga qaytish</a>`) };
  if (!PF || PF.key !== arg) PF = { key: arg, ...draftFrom(p) };
  const d = PF, e = d.err;
  const inp = (name, label, extra = '', cls = INPUT) => field('pf-' + name, label, `<input id="pf-${name}" name="${name}" data-inp="pf" value="${esc(d[name])}" ${inv(e[name])} class="${cls}" ${extra}>`, e[name]);
  const area = (name, label) => field('pf-' + name, label, `<textarea id="pf-${name}" name="${name}" data-inp="pf" rows="3" class="${AREA}">${esc(d[name])}</textarea>`);
  const box = (title, body, hint = '') => `<section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">${title}</h2>${hint ? `<p class="mt-1 text-sm text-muted">${hint}</p>` : ''}<div class="mt-4">${body}</div></section>`;
  return {
    title: isNew ? 'Yangi mahsulot' : 'Mahsulotni tahrirlash',
    actions: `<a href="#admin-mahsulotlar" class="${BTN2} h-11 px-4 text-sm">${ic('arrow-left', 'size-4')}<span class="hidden sm:inline">Ro‘yxat</span></a>`,
    html: `<form data-form="pf" novalidate class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px] xl:items-start">
      <div class="space-y-4">
        ${box('Nomi va tavsifi', `<div class="grid gap-4 md:grid-cols-2">${inp('uzName', 'Nomi (o‘zbekcha) *', 'placeholder="Masalan, Guruch «Lazer», 1 kg"')}${inp('ruName', 'Nomi (ruscha)', 'placeholder="Например, Рис «Лазер», 1 кг"')}${area('uzDesc', 'Tavsif (o‘zbekcha)')}${area('ruDesc', 'Tavsif (ruscha)')}</div>`)}
        ${box('Narx va ombor', `<div class="grid gap-4 sm:grid-cols-3">${inp('price', 'Narx, so‘m *', 'inputmode="numeric" placeholder="125000"', INPUT + ' num')}${inp('sale', 'Chegirma narxi, so‘m', 'inputmode="numeric" placeholder="bo‘sh — chegirmasiz"', INPUT + ' num')}${inp('stock', 'Qoldiq, dona', 'inputmode="numeric"', INPUT + ' num')}</div>`, 'Chegirma narxi kiritilsa, saytda eski narx ustidan chizilib ko‘rsatiladi.')}
        ${box('Kategoriya va brend', `<div class="grid gap-4 sm:grid-cols-2">${field('pf-cat', 'Kategoriya *', `<select id="pf-cat" name="cat" data-inp="pf" ${inv(e.cat)} class="${INPUT} px-3">${catOptions(d.cat, true, 'Tanlang…')}</select>`, e.cat)}${inp('brand', 'Brend', 'placeholder="ixtiyoriy"')}</div>`)}
        ${box('O‘lcham va ranglar', `${inp('sizes', 'O‘lchamlar (vergul bilan)', 'placeholder="S, M, L, XL yoki 39, 40, 41"')}
          <div class="mt-4"><span class="${ALBL}">Ranglar</span><div class="space-y-2">${d.colors.map((c, i) => `<div class="grid grid-cols-[48px_minmax(0,1fr)_minmax(0,1fr)_44px] items-center gap-2">
            <input type="color" data-inp="pf-color" data-i="${i}" data-k="hex" value="${esc(c.hex)}" class="h-11 w-12 cursor-pointer rounded-xl border border-line bg-white p-1" aria-label="Rang">
            <input data-inp="pf-color" data-i="${i}" data-k="uz" value="${esc(c.uz)}" placeholder="Nomi (uz)" class="${INPUT} h-11 px-3" aria-label="Rang nomi (uz)">
            <input data-inp="pf-color" data-i="${i}" data-k="ru" value="${esc(c.ru)}" placeholder="Название (ru)" class="${INPUT} h-11 px-3" aria-label="Rang nomi (ru)">
            <button type="button" data-act="pf-color-rm" data-i="${i}" class="grid size-11 place-items-center rounded-xl text-muted hover:bg-sale-50 hover:text-sale-600" aria-label="O‘chirish">${ic('x', 'size-4')}</button></div>`).join('')}</div>
          <button type="button" data-act="pf-color-add" class="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">${ic('plus', 'size-4')}Rang qo‘shish</button></div>`, 'Kiyim va poyabzal uchun: mijoz savatga qo‘shishdan oldin tanlaydi.')}
        ${box('Rasmlar', `<div class="grid grid-cols-3 gap-3 sm:grid-cols-5">${d.images.map((s, i) => `<div class="group relative aspect-square overflow-hidden rounded-2xl border border-line bg-mist">
            <img src="${esc(s)}" alt="" class="size-full object-contain p-1.5">${i === 0 ? '<span class="absolute left-1.5 top-1.5 rounded-md bg-brand-600 px-1.5 text-[13px] font-semibold text-white">Asosiy</span>' : ''}
            <div class="absolute inset-x-1 bottom-1 flex justify-between">${i ? `<button type="button" data-act="pf-img-left" data-i="${i}" class="grid size-9 place-items-center rounded-lg bg-white/95 shadow" aria-label="Oldinga">${ic('arrow-left', 'size-4')}</button>` : '<span></span>'}
            <button type="button" data-act="pf-img-rm" data-i="${i}" class="grid size-9 place-items-center rounded-lg bg-white/95 text-sale-600 shadow" aria-label="O‘chirish">${ic('trash-2', 'size-4')}</button></div></div>`).join('')}
          <label for="pf-files" class="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border-2 border-dashed border-brand-300 bg-brand-50/50 p-2 text-center text-[13px] font-semibold text-brand-700 hover:bg-brand-50">${ic('upload', 'size-6')}Rasm yuklash</label></div>
          <input id="pf-files" type="file" accept="image/*" multiple data-chg="pf-files" class="sr-only">`, 'Bir nechta rasm tanlash mumkin. Birinchisi kartochkada ko‘rinadi. Demo-versiyada rasmlar faqat shu brauzerda saqlanadi.')}
        ${box('Xususiyatlar jadvali', `<div class="space-y-2">${d.specs.map((s, i) => `<div class="grid grid-cols-2 gap-2 rounded-2xl bg-paper p-2 md:grid-cols-[1fr_1fr_1fr_1fr_44px]">
            ${['Nomi (uz)', 'Название (ru)', 'Qiymati (uz)', 'Значение (ru)'].map((ph, j) => `<input data-inp="pf-spec" data-i="${i}" data-j="${j}" value="${esc(s[j] || '')}" placeholder="${ph}" aria-label="${ph}" class="${INPUT} h-11 px-3">`).join('')}
            <button type="button" data-act="pf-spec-rm" data-i="${i}" class="col-span-2 grid h-11 place-items-center rounded-xl text-muted hover:bg-sale-50 hover:text-sale-600 md:col-span-1" aria-label="O‘chirish">${ic('x', 'size-4')}</button></div>`).join('')}</div>
          <button type="button" data-act="pf-spec-add" class="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">${ic('plus', 'size-4')}Qator qo‘shish</button>`)}
      </div>
      <aside class="space-y-4 xl:sticky xl:top-6">
        <section class="${ACARD} p-5"><h2 class="font-bold">Kartochka ko‘rinishi</h2><div id="pf-prev" class="pointer-events-none mx-auto mt-3 max-w-[220px]" aria-hidden="true">${pfPreview()}</div></section>
        <section class="${ACARD} p-5"><label class="flex min-h-11 items-center gap-3"><input type="checkbox" name="active" data-inp="pf-active" class="chk" ${d.active ? 'checked' : ''}><span class="font-medium">Saytda ko‘rsatish</span></label>
          ${Object.keys(e).length ? `<p class="mt-3 rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700" role="alert">Belgilangan maydonlarni to‘g‘rilang.</p>` : ''}
          <button class="${BTN1} mt-4 w-full">${ic('check', 'size-4')}Saqlash</button>
          ${!isNew ? `<button type="button" data-act="ap-del" data-id="${p.id}" class="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl text-sm font-semibold text-sale-600 hover:bg-sale-50">${ic('trash-2', 'size-4')}Mahsulotni o‘chirish</button>` : ''}
          ${!isNew ? `<a href="#mahsulot-${p.slug}" class="mt-1 flex h-11 items-center justify-center gap-2 text-sm font-semibold text-brand-700">${ic('eye', 'size-4')}Saytda ko‘rish</a>` : ''}</section>
      </aside></form>`
  };
}
const pfPrevUpd = debounce(() => { const el = $('#pf-prev'); if (el && PF) el.innerHTML = pfPreview(); }, 250);
function submitPF() {
  const d = PF, e = {};
  const price = +String(d.price).replace(/\D/g, ''), sale = +String(d.sale).replace(/\D/g, '') || null, stock = +String(d.stock).replace(/\D/g, '') || 0;
  if (d.uzName.trim().length < 2) e.uzName = 'Nomini kiriting';
  if (!price) e.price = 'Narxni kiriting';
  if (sale && sale >= price) e.sale = 'Chegirma narxi asosiy narxdan kichik bo‘lsin';
  if (!d.cat) e.cat = 'Kategoriyani tanlang';
  d.err = e;
  if (Object.keys(e).length) { render(); $('[aria-invalid="true"]')?.focus(); return; }
  const isNew = d.key === 'yangi';
  const p = isNew ? { id: Math.max(0, ...db.products.map(x => x.id)) + 1, sold: 0, added: dayKey(new Date()) } : P(+d.key);
  Object.assign(p, {
    uz: { name: d.uzName.trim(), desc: d.uzDesc.trim() }, ru: { name: d.ruName.trim() || d.uzName.trim(), desc: d.ruDesc.trim() || d.uzDesc.trim() },
    price, sale, stock, cat: +d.cat, brand: d.brand.trim() || null, active: d.active,
    sizes: d.sizes.split(',').map(s => s.trim()).filter(Boolean),
    colors: d.colors.filter(c => c.uz.trim()).map(c => ({ uz: c.uz.trim(), ru: c.ru.trim() || c.uz.trim(), hex: c.hex })),
    images: d.images.slice(), specs: d.specs.filter(s => s[0] && s[2]).map(s => [s[0], s[1] || s[0], s[2], s[3] || s[2]])
  });
  p.slug = uniqueSlug(slugify(p.uz.name), db.products, p.id);
  if (isNew) { p.sku = 'SB-' + String(p.id).padStart(5, '0'); db.products.unshift(p); }
  saveDb();
  PF = null;
  toast(isNew ? 'Mahsulot qo‘shildi' : 'O‘zgarishlar saqlandi');
  location.hash = 'admin-mahsulotlar';
}
function delProduct(id) {
  const p = P(id);
  if (!p) return;
  confirmBox(`«${p.uz.name}» o‘chirilsinmi?`, 'O‘chirish', () => {
    db.products = db.products.filter(x => x.id !== id);
    cart = cart.filter(i => i.id !== id); persistCart();
    saveDb(); PF = null;
    toast('Mahsulot o‘chirildi');
    if (location.hash === '#admin-mahsulotlar') render(); else location.hash = 'admin-mahsulotlar';
  });
}

/* ---------- Kategoriyalar ---------- */
let ACx = { edit: null, add: null, err: '' };
function catForm(c, parent) {
  return `<form data-form="cat" novalidate class="grid gap-3 rounded-2xl bg-brand-50/60 p-4 md:grid-cols-[1fr_1fr_auto] md:items-end">
    <input type="hidden" name="id" value="${c ? c.id : ''}"><input type="hidden" name="parent" value="${c ? c.parent || '' : parent || ''}">
    ${field('cf-uz', 'Nomi (o‘zbekcha)', `<input id="cf-uz" name="uz" value="${esc(c ? c.uz : '')}" class="${INPUT}" autofocus>`)}
    ${field('cf-ru', 'Nomi (ruscha)', `<input id="cf-ru" name="ru" value="${esc(c ? c.ru : '')}" class="${INPUT}">`)}
    <div class="flex gap-2"><button type="button" data-act="cat-cancel" class="${BTN2} px-4">Bekor</button><button class="${BTN1} px-4">${ic('check', 'size-4')}Saqlash</button></div>
    ${ACx.err ? `<p class="text-sm font-medium text-sale-600 md:col-span-3">${esc(ACx.err)}</p>` : ''}</form>`;
}
function aCats() {
  const cnt = id => db.products.filter(p => catIds(id).includes(p.cat)).length;
  const btn = (act, id, i, label, danger) => `<button data-act="${act}" data-id="${id}" class="grid size-10 place-items-center rounded-xl text-muted ${danger ? 'hover:bg-sale-50 hover:text-sale-600' : 'hover:bg-brand-50 hover:text-brand-700'}" aria-label="${label}" title="${label}">${ic(i, 'size-4')}</button>`;
  const ts = tops();
  return {
    title: 'Kategoriyalar',
    actions: `<button data-act="cat-add" data-id="0" class="${BTN1} h-11 px-4 text-sm">${ic('plus', 'size-4')}<span class="hidden sm:inline">Yangi kategoriya</span></button>`,
    html: `<p class="text-sm text-muted">Kategoriya va subkategoriyalarni qo‘shing, nomini o‘zgartiring yoki tartibini almashtiring. Bo‘sh kategoriyani o‘chirish mumkin.</p>
      ${ACx.add === 0 ? `<div class="mt-4">${catForm(null, null)}</div>` : ''}
      <div class="mt-4 grid gap-4 xl:grid-cols-2">${ts.map((c, i) => `<section class="${ACARD} p-4 md:p-5">
        ${ACx.edit === c.id ? catForm(c) : `<div class="flex items-center gap-3"><span class="size-12 shrink-0 rounded-xl bg-mist p-1"><img src="${esc(catImg(c) || PH)}" alt="" class="size-full object-contain"></span>
          <div class="min-w-0 flex-1"><b class="block truncate">${esc(c.uz)}</b><span class="block truncate text-[13px] text-muted">${esc(c.ru)} · /katalog/${esc(c.slug)} · ${cnt(c.id)} ta</span></div>
          <div class="flex shrink-0">${i > 0 ? btn('cat-up', c.id, 'arrow-up', 'Yuqoriga') : ''}${i < ts.length - 1 ? btn('cat-down', c.id, 'arrow-down', 'Pastga') : ''}${btn('cat-edit', c.id, 'pencil', 'Tahrirlash')}${btn('cat-del', c.id, 'trash-2', 'O‘chirish', true)}</div></div>`}
        <ul class="mt-3 divide-y divide-line border-t border-line">${subs(c.id).map(s => `<li class="py-2">${ACx.edit === s.id ? catForm(s) : `<div class="flex items-center gap-3 pl-2">${ic('chevron-right', 'size-4 text-muted')}
          <div class="min-w-0 flex-1"><span class="block truncate text-sm font-medium">${esc(s.uz)}</span><span class="block truncate text-[13px] text-muted">${esc(s.ru)} · ${cnt(s.id)} ta</span></div>
          <div class="flex shrink-0">${btn('cat-edit', s.id, 'pencil', 'Tahrirlash')}${btn('cat-del', s.id, 'trash-2', 'O‘chirish', true)}</div></div>`}</li>`).join('')}</ul>
        ${ACx.add === c.id ? `<div class="mt-3">${catForm(null, c.id)}</div>` : `<button data-act="cat-add" data-id="${c.id}" class="mt-2 inline-flex h-11 items-center gap-1.5 rounded-xl px-2 text-sm font-semibold text-brand-700 hover:bg-brand-50">${ic('plus', 'size-4')}Subkategoriya qo‘shish</button>`}
      </section>`).join('')}</div>`
  };
}
function submitCat(f) {
  const uzN = f.uz.value.trim(), ruN = f.ru.value.trim() || uzN, id = +f.id.value, parent = +f.parent.value || null;
  if (uzN.length < 2) { ACx.err = 'Nomini kiriting'; render(); return; }
  if (id) { const c = C(id); c.uz = uzN; c.ru = ruN; }
  else {
    const nid = Math.max(0, ...db.categories.map(c => c.id)) + 1;
    const c = { id: nid, slug: uniqueSlug(slugify(uzN), db.categories, nid), parent, uz: uzN, ru: ruN };
    if (parent) { const lastIdx = db.categories.map(x => x.id === parent || x.parent === parent).lastIndexOf(true); db.categories.splice(lastIdx + 1, 0, c); }
    else db.categories.push(c);
  }
  ACx = { edit: null, add: null, err: '' };
  saveDb(); renderShell(); render();
  toast('Kategoriya saqlandi');
}
function moveCat(id, d) {
  const ts = tops(), i = ts.findIndex(c => c.id === id), j = i + d;
  if (j < 0 || j >= ts.length) return;
  const order = ts.map(c => c.id);
  [order[i], order[j]] = [order[j], order[i]];
  db.categories = order.flatMap(tid => [C(tid), ...subs(tid)]);
  saveDb(); renderShell(); render();
}
function delCat(id) {
  const c = C(id), n = db.products.filter(p => catIds(id).includes(p.cat)).length;
  if (n) { toast(`Bu kategoriyada ${n} ta mahsulot bor. Avval ularni boshqa kategoriyaga o‘tkazing.`, 'warn'); return; }
  confirmBox(`«${c.uz}» o‘chirilsinmi?`, 'O‘chirish', () => {
    db.categories = db.categories.filter(x => x.id !== id && x.parent !== id);
    saveDb(); renderShell(); render(); toast('Kategoriya o‘chirildi');
  });
}

/* ---------- Bannerlar ---------- */
let BF = null;
const linkOptions = sel => [['aksiyalar', 'Chegirmadagi mahsulotlar'], ['yangilar', 'Yangi mahsulotlar'], ['katalog', 'Butun katalog'],
  ...db.categories.map(c => ['katalog-' + c.slug, 'Kategoriya: ' + catLabel(c)])].map(([v, l]) => `<option value="${esc(v)}" ${sel === v ? 'selected' : ''}>${esc(l)}</option>`).join('');
function bannerDraft(b) {
  return b ? { id: b.id, bg: b.bg, link: b.link, image: b.image || '', imgs: (b.imgs || []).slice(), active: b.active, uzT: b.uz.title, uzX: b.uz.text, uzC: b.uz.cta, ruT: b.ru.title, ruX: b.ru.text, ruC: b.ru.cta }
    : { id: 0, bg: '#039855', link: 'aksiyalar', image: '', imgs: [], active: true, uzT: '', uzX: '', uzC: 'Batafsil', ruT: '', ruX: '', ruC: 'Подробнее' };
}
const bfToBanner = d => ({ id: d.id, bg: d.bg, link: d.link, image: d.image, imgs: d.imgs, active: d.active, uz: { title: d.uzT || 'Sarlavha', text: d.uzX, cta: d.uzC }, ru: { title: d.ruT || d.uzT || 'Заголовок', text: d.ruX || d.uzX, cta: d.ruC || d.uzC } });
function slidePreview(b) {
  const keep = L; L = 'uz';
  const h = `<div class="pointer-events-none overflow-hidden rounded-2xl">${slide(b)}</div>`;
  L = keep;
  return h;
}
function aBanners() {
  const prodOpts = sel => `<option value="">— yo‘q —</option>` + active().map(p => `<option value="${esc(p.images[0] || '')}" ${sel && sel === p.images[0] ? 'selected' : ''}>${esc(p.uz.name)}</option>`).join('');
  if (BF) {
    const d = BF, inp = (k, l, ph = '') => field('bf-' + k, l, `<input id="bf-${k}" name="${k}" data-inp="bf" value="${esc(d[k])}" placeholder="${ph}" class="${INPUT}">`);
    return {
      title: d.id ? 'Bannerni tahrirlash' : 'Yangi banner',
      actions: `<button data-act="bf-cancel" class="${BTN2} h-11 px-4 text-sm">${ic('arrow-left', 'size-4')}Ro‘yxat</button>`,
      html: `<div class="${ACARD} p-3 md:p-4"><p class="mb-2 px-1 text-sm font-semibold text-muted">Oldindan ko‘rish</p><div id="bf-prev">${slidePreview(bfToBanner(d))}</div></div>
        <form data-form="banner" novalidate class="mt-4 grid gap-4 lg:grid-cols-2">
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">O‘zbekcha matn</h2>${inp('uzT', 'Sarlavha *', 'Masalan, Yangi yil savdosi')}${inp('uzX', 'Qisqa matn')}${inp('uzC', 'Tugma matni')}</section>
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">Ruscha matn</h2>${inp('ruT', 'Заголовок')}${inp('ruX', 'Короткий текст')}${inp('ruC', 'Текст кнопки')}</section>
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">Ko‘rinishi</h2>
            <div class="grid grid-cols-[72px_minmax(0,1fr)] items-end gap-3">${field('bf-bg', 'Fon rangi', `<input id="bf-bg" type="color" name="bg" data-inp="bf" value="${esc(d.bg)}" class="h-12 w-[72px] cursor-pointer rounded-xl border border-line bg-white p-1">`)}
              ${field('bf-link', 'Bosilganda ochiladi', `<select id="bf-link" name="link" data-inp="bf" class="${INPUT} px-3">${linkOptions(d.link)}</select>`)}</div>
            <div class="flex flex-wrap gap-2">${['#05603a', '#039855', '#12b76a', '#e3f4e9', '#054f31', '#d92d20', '#101828'].map(c => `<button type="button" data-act="bf-color" data-v="${c}" class="size-11 rounded-xl border-2 ${d.bg === c ? 'border-ink' : 'border-white'} shadow ring-1 ring-line" style="background:${c}" aria-label="${c}"></button>`).join('')}</div>
            <label class="flex min-h-11 items-center gap-3"><input type="checkbox" class="chk" data-inp="bf-active" ${d.active ? 'checked' : ''}><span class="font-medium">Bosh sahifada ko‘rsatish</span></label></section>
          <section class="${ACARD} space-y-4 p-5"><h2 class="font-bold">Rasm</h2>
            <div class="flex flex-wrap items-center gap-3"><label for="bf-file" class="${BTN2} cursor-pointer text-sm">${ic('upload', 'size-4')}Rasm yuklash</label>
              ${d.image ? `<button type="button" data-act="bf-img-rm" class="inline-flex h-11 items-center gap-1.5 rounded-xl px-3 text-sm font-semibold text-sale-600 hover:bg-sale-50">${ic('trash-2', 'size-4')}Yuklangan rasmni olib tashlash</button>` : ''}
              <input id="bf-file" type="file" accept="image/*" data-chg="bf-file" class="sr-only"></div>
            <p class="text-sm text-muted">Yoki rasm yuklamasdan, mahsulot rasmlaridan kompozitsiya tanlang:</p>
            ${[0, 1, 2].map(i => field('bf-img' + i, `${i + 1}-rasm`, `<select id="bf-img${i}" data-inp="bf-img" data-i="${i}" class="${INPUT} px-3" ${d.image ? 'disabled' : ''}>${prodOpts(d.imgs[i])}</select>`)).join('')}</section>
          <div class="flex gap-3 lg:col-span-2"><button type="button" data-act="bf-cancel" class="${BTN2}">Bekor qilish</button><button class="${BTN1} flex-1 sm:flex-none">${ic('check', 'size-4')}Saqlash</button></div>
        </form>`
    };
  }
  return {
    title: 'Bannerlar',
    actions: `<button data-act="bf-new" class="${BTN1} h-11 px-4 text-sm">${ic('plus', 'size-4')}<span class="hidden sm:inline">Yangi banner</span></button>`,
    html: `<p class="text-sm text-muted">Bosh sahifadagi slayder. Tartibni o‘zgartirish, yashirish yoki yangi aksiya qo‘shish mumkin.</p>
      <div class="mt-4 grid gap-4 xl:grid-cols-2">${db.banners.map((b, i) => `<section class="${ACARD} p-3 ${b.active ? '' : 'opacity-60'}">${slidePreview(b)}
        <div class="flex flex-wrap items-center gap-2 px-1 pt-3"><b class="mr-auto truncate">${esc(b.uz.title)}</b>
          <label class="flex h-11 items-center gap-2 px-1 text-sm"><input type="checkbox" class="chk" data-inp="bn-active" data-id="${b.id}" ${b.active ? 'checked' : ''}>Faol</label>
          ${i > 0 ? `<button data-act="bn-move" data-id="${b.id}" data-d="-1" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600" aria-label="Oldinga">${ic('arrow-up', 'size-4')}</button>` : ''}
          ${i < db.banners.length - 1 ? `<button data-act="bn-move" data-id="${b.id}" data-d="1" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600" aria-label="Orqaga">${ic('arrow-down', 'size-4')}</button>` : ''}
          <button data-act="bn-edit" data-id="${b.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-brand-600" aria-label="Tahrirlash">${ic('pencil', 'size-4')}</button>
          <button data-act="bn-del" data-id="${b.id}" class="grid size-11 place-items-center rounded-xl border border-line hover:border-sale-500 hover:text-sale-600" aria-label="O‘chirish">${ic('trash-2', 'size-4')}</button></div></section>`).join('')}</div>`
  };
}
const bfPrevUpd = debounce(() => { const el = $('#bf-prev'); if (el && BF) el.innerHTML = slidePreview(bfToBanner(BF)); }, 200);
function submitBanner() {
  if (!BF.uzT.trim()) { toast('Sarlavhani kiriting', 'warn'); $('#bf-uzT')?.focus(); return; }
  const b = bfToBanner(BF);
  if (b.id) db.banners = db.banners.map(x => (x.id === b.id ? b : x));
  else { b.id = Math.max(0, ...db.banners.map(x => x.id)) + 1; db.banners.push(b); }
  BF = null; saveDb(); render(); toast('Banner saqlandi');
}

/* ---------- Excel / CSV import ---------- */
let IMP = { text: '', rows: null, update: true, note: '' };
const TEMPLATE = 'nomi_uz;nomi_ru;kategoriya;narx;chegirma_narx;qoldiq;brend;olchamlar;ranglar;tavsif_uz;tavsif_ru\n'
  + 'Guruch «Lazer», 5 kg;Рис «Лазер», 5 кг;bakaleya;115000;99000;40;;;;Saralangan oq guruch;Отборный белый рис\n'
  + 'Bolalar kurtkasi;Детская куртка;Kiyim-kechak;329000;;12;Bahor;104|110|116|122;Ko‘k|Qizil;Issiq qishki kurtka;Тёплая зимняя куртка\n'
  + 'Elektr choynak 1,7 l;Электрочайник 1,7 л;oshxona-texnikasi;289000;;15;HomeLine;;;Tez qaynatadi, 2200 W;Быстро кипятит, 2200 Вт\n'
  + 'Tish pastasi, 100 ml;Зубная паста, 100 мл;gigiyena;0;;30;;;;;';
function parseCSV(text) {
  const first = text.split(/\r?\n/)[0] || '';
  const delim = [';', '\t', ','].map(c => [c, first.split(c).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"') q = true;
    else if (ch === delim) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => String(c).trim()));
}
function findCat(v) {
  const n = norm(v);
  if (!n) return null;
  return db.categories.find(c => c.slug === n || norm(c.uz) === n || norm(c.ru) === n) || null;
}
function buildRows(table) {
  if (!table || table.length < 2) { IMP.rows = []; IMP.note = 'Faylda sarlavha va kamida bitta qator bo‘lishi kerak.'; return; }
  const head = table[0].map(h => norm(h).replace(/\s+/g, '_'));
  const col = (r, ...names) => { for (const nm of names) { const i = head.indexOf(nm); if (i >= 0) return String(r[i] ?? '').trim(); } return ''; };
  IMP.note = '';
  IMP.rows = table.slice(1).map((r, idx) => {
    const x = {
      line: idx + 2, uzName: col(r, 'nomi_uz', 'nomi', 'name_uz', 'name'), ruName: col(r, 'nomi_ru', 'name_ru', 'nazvanie'), catRaw: col(r, 'kategoriya', 'category'),
      price: +col(r, 'narx', 'price').replace(/[^\d]/g, ''), sale: +col(r, 'chegirma_narx', 'chegirma', 'sale_price').replace(/[^\d]/g, '') || null,
      stock: +col(r, 'qoldiq', 'stock').replace(/[^\d]/g, '') || 0, brand: col(r, 'brend', 'brand'), sizes: col(r, 'olchamlar', "o'lchamlar", 'sizes'),
      colors: col(r, 'ranglar', 'colors'), uzDesc: col(r, 'tavsif_uz', 'tavsif', 'description'), ruDesc: col(r, 'tavsif_ru')
    };
    x.cat = findCat(x.catRaw);
    x.exists = db.products.find(p => norm(p.uz.name) === norm(x.uzName)) || null;
    x.err = !x.uzName ? 'Nomi yo‘q' : !x.price ? 'Narx noto‘g‘ri' : !x.cat ? `Kategoriya topilmadi: «${x.catRaw}»` : x.sale && x.sale >= x.price ? 'Chegirma narxi katta' : '';
    return x;
  });
}
function loadXlsx(file) {
  const go = () => {
    const fr = new FileReader();
    fr.onload = () => {
      try {
        const wb = window.XLSX.read(new Uint8Array(fr.result), { type: 'array' });
        buildRows(window.XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]], { header: 1, raw: false, defval: '' }));
      } catch { IMP.rows = []; IMP.note = 'Excel faylni o‘qib bo‘lmadi. CSV ko‘rinishida saqlab ko‘ring.'; }
      render();
    };
    fr.readAsArrayBuffer(file);
  };
  if (window.XLSX) return go();
  toast('Excel o‘quvchi yuklanmoqda…');
  const s = document.createElement('script');
  s.src = 'https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js';
  s.onload = go;
  s.onerror = () => { IMP.note = 'Excel o‘quvchini yuklab bo‘lmadi (internet). Faylni CSV ko‘rinishida saqlab yuklang.'; render(); };
  document.head.append(s);
}
function aImport() {
  const rows = IMP.rows, ok = rows ? rows.filter(r => !r.err) : [];
  return {
    title: 'Excel / CSV import',
    html: `<div class="grid gap-4 xl:grid-cols-[minmax(0,1fr)_380px] xl:items-start">
      <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">1. Faylni tanlang yoki matnni joylang</h2>
        <p class="mt-1 text-sm text-muted">Excel (.xlsx) yoki CSV (.csv) fayl. Birinchi qator — ustun nomlari, keyingi har qator — bitta mahsulot.</p>
        <div class="mt-4 flex flex-wrap gap-3"><label for="imp-file" class="${BTN1} cursor-pointer">${ic('upload', 'size-4')}Fayl tanlash</label>
          <button data-act="imp-sample" class="${BTN2}">${ic('file-spreadsheet', 'size-4')}Namunani sinab ko‘rish</button>
          <input id="imp-file" type="file" accept=".csv,.txt,.xlsx,.xls,text/csv" data-chg="imp-file" class="sr-only"></div>
        <label for="imp-text" class="${ALBL} mt-5">Yoki jadvalni shu yerga joylang (Excel’dan nusxa olib)</label>
        <textarea id="imp-text" data-inp="imp-text" rows="6" class="${AREA} font-mono text-sm" placeholder="nomi_uz;nomi_ru;kategoriya;narx;…">${esc(IMP.text)}</textarea>
        <button data-act="imp-parse" class="${BTN2} mt-3">${ic('eye', 'size-4')}Tekshirish</button>
        ${IMP.note ? `<p class="mt-3 rounded-xl bg-sale-50 p-3 text-sm font-medium text-sale-700">${esc(IMP.note)}</p>` : ''}
      </section>
      <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Ustunlar</h2>
        <ul class="mt-3 space-y-1.5 text-sm">${[['nomi_uz', 'nomi o‘zbekcha (majburiy)'], ['nomi_ru', 'nomi ruscha'], ['kategoriya', 'nomi yoki manzili, masalan: bakaleya'], ['narx', 'so‘mda (majburiy)'], ['chegirma_narx', 'bo‘sh bo‘lishi mumkin'], ['qoldiq', 'dona'], ['brend', ''], ['olchamlar', 'S|M|L'], ['ranglar', 'Qora|Oq'], ['tavsif_uz, tavsif_ru', '']].map(([a, b]) => `<li><code class="rounded bg-mist px-1.5 py-0.5 text-[13px] font-semibold text-brand-800">${a}</code> <span class="text-muted">${b}</span></li>`).join('')}</ul>
        <p class="mt-4 text-sm font-semibold">Namuna fayl matni</p>
        <pre class="mt-2 max-h-40 overflow-auto rounded-xl bg-ink p-3 text-[13px] leading-relaxed text-brand-100">${esc(TEMPLATE)}</pre>
        <button data-act="imp-copy" class="${BTN2} mt-3 h-11 text-sm">${ic('copy', 'size-4')}Nusxa olish</button>
        <p class="mt-2 text-[13px] text-muted">Nusxani Excel’ga joylab, o‘z mahsulotlaringiz bilan to‘ldiring va .xlsx yoki .csv qilib saqlang.</p></section>
      </div>
      ${rows ? `<section class="${ACARD} mt-4 p-5 md:p-6"><div class="flex flex-wrap items-center gap-3"><h2 class="text-lg font-bold">2. Tekshiruv natijasi</h2>
          <span class="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">${ok.length} ta tayyor</span>${rows.length - ok.length ? `<span class="rounded-full bg-sale-50 px-3 py-1 text-sm font-semibold text-sale-700">${rows.length - ok.length} ta xato</span>` : ''}</div>
        <div class="mt-4 overflow-x-auto"><table class="w-full min-w-[720px] text-left text-sm"><thead class="text-[13px] text-muted"><tr class="border-b border-line"><th class="py-2 pr-3 font-semibold">Qator</th><th class="py-2 pr-3 font-semibold">Nomi</th><th class="py-2 pr-3 font-semibold">Kategoriya</th><th class="py-2 pr-3 font-semibold">Narx</th><th class="py-2 pr-3 font-semibold">Qoldiq</th><th class="py-2 font-semibold">Holat</th></tr></thead>
          <tbody>${rows.slice(0, 200).map(r => `<tr class="border-b border-line last:border-0 ${r.err ? 'bg-sale-50/60' : ''}"><td class="py-2.5 pr-3 text-muted num">${r.line}</td><td class="py-2.5 pr-3 font-medium">${esc(r.uzName || '—')}</td>
            <td class="py-2.5 pr-3">${r.cat ? esc(catLabel(r.cat)) : `<span class="text-sale-600">${esc(r.catRaw || '—')}</span>`}</td><td class="py-2.5 pr-3 num">${r.price ? somU(r.price) : '—'}${r.sale ? `<div class="text-[13px] text-sale-600">${somU(r.sale)}</div>` : ''}</td>
            <td class="py-2.5 pr-3 num">${r.stock}</td><td class="py-2.5">${r.err ? `<span class="font-semibold text-sale-600">${esc(r.err)}</span>` : r.exists ? '<span class="font-semibold text-warn-600">Mavjud — yangilanadi</span>' : '<span class="font-semibold text-brand-700">Yangi</span>'}</td></tr>`).join('')}</tbody></table></div>
        <label class="mt-4 flex min-h-11 items-center gap-3"><input type="checkbox" class="chk" data-inp="imp-update" ${IMP.update ? 'checked' : ''}><span class="text-sm">Nomi bir xil mahsulot bo‘lsa, narx va qoldig‘ini yangilash (yangi mahsulot qo‘shmaslik)</span></label>
        <div class="mt-4 flex flex-wrap gap-3"><button data-act="imp-run" ${ok.length ? '' : 'disabled'} class="${BTN1}">${ic('check', 'size-4')}${ok.length} ta qatorni import qilish</button><button data-act="imp-clear" class="${BTN2}">Tozalash</button></div></section>` : ''}`
  };
}
function runImport() {
  const ok = (IMP.rows || []).filter(r => !r.err);
  let added = 0, updated = 0;
  let nextId = Math.max(0, ...db.products.map(x => x.id)) + 1;
  for (const r of ok) {
    if (r.exists && IMP.update) { Object.assign(r.exists, { price: r.price, sale: r.sale, stock: r.stock }); updated++; continue; }
    const p = {
      id: nextId++, uz: { name: r.uzName, desc: r.uzDesc }, ru: { name: r.ruName || r.uzName, desc: r.ruDesc || r.uzDesc }, price: r.price, sale: r.sale, stock: r.stock,
      cat: r.cat.id, brand: r.brand || null, sold: 0, added: dayKey(new Date()), active: true, images: [], specs: [],
      sizes: r.sizes.split('|').map(s => s.trim()).filter(Boolean), colors: r.colors.split('|').map(s => s.trim()).filter(Boolean).map(c => ({ uz: c, ru: c, hex: '#98a2b3' }))
    };
    p.slug = uniqueSlug(slugify(p.uz.name), db.products, p.id);
    p.sku = 'SB-' + String(p.id).padStart(5, '0');
    db.products.unshift(p); added++;
  }
  saveDb();
  IMP = { text: '', rows: null, update: IMP.update, note: '' };
  toast(`Import tugadi: ${added} ta qo‘shildi, ${updated} ta yangilandi`);
  location.hash = 'admin-mahsulotlar';
}

/* ---------- Sozlamalar ---------- */
function aSettings() {
  const s = db.settings;
  const inp = (id, label, v, ph = '') => field(id, label, `<input id="${id}" name="${id}" value="${esc(v)}" placeholder="${esc(ph)}" class="${INPUT}">`);
  return {
    title: 'Sozlamalar',
    html: `<div class="grid gap-4 xl:grid-cols-2 xl:items-start">
      <form data-form="settings" class="${ACARD} space-y-4 p-5 md:p-6"><h2 class="text-lg font-bold">Do‘kon ma’lumotlari</h2>
        ${inp('st-name', 'Do‘kon nomi', s.name)}${inp('st-phone', 'Telefon', s.phone, '+998 77 133-02-22')}${inp('st-tg', 'Telegram', s.telegram, '@username')}
        <div class="grid gap-4 sm:grid-cols-2">${inp('st-addr-uz', 'Manzil (o‘zbekcha)', s.address.uz)}${inp('st-addr-ru', 'Адрес (ruscha)', s.address.ru)}${inp('st-hours-uz', 'Ish vaqti (o‘zbekcha)', s.hours.uz)}${inp('st-hours-ru', 'Время работы (ruscha)', s.hours.ru)}</div>
        <button class="${BTN1}">${ic('check', 'size-4')}Saqlash</button></form>
      <div class="space-y-4">
        <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Telegram bot</h2>
          <p class="mt-2 text-sm leading-relaxed text-ink2">To‘liq saytda har bir yangi buyurtma darhol Telegram’ingizga keladi. Bot tokeni va chat ID xavfsizlik uchun saytda emas, serverdagi <code class="rounded bg-mist px-1">.env</code> faylida saqlanadi. Botni yaratish yo‘riqnomasi README faylida bo‘ladi.</p>
          <div class="mt-4">${tgPreview(allOrders()[0] || SAMPLE[0])}</div></section>
        <section class="${ACARD} p-5 md:p-6"><h2 class="text-lg font-bold">Demo ma’lumotlari</h2>
          <p class="mt-2 text-sm text-ink2">Barcha o‘zgarishlar (mahsulotlar, buyurtmalar, savat, hisoblar) faqat shu brauzerda saqlanadi. Boshlang‘ich holatga qaytarish mumkin.</p>
          <button data-act="demo-reset" class="${BTN2} mt-4 text-sale-600 hover:border-sale-500 hover:text-sale-700">${ic('rotate-ccw', 'size-4')}Demo ma’lumotlarni tiklash</button></section>
      </div></div>`
  };
}
function submitSettings(f) {
  const v = id => f.elements[id].value.trim();
  Object.assign(db.settings, { name: v('st-name') || 'Shara-Bara Mall', phone: v('st-phone'), telegram: v('st-tg'),
    address: { uz: v('st-addr-uz'), ru: v('st-addr-ru') || v('st-addr-uz') }, hours: { uz: v('st-hours-uz'), ru: v('st-hours-ru') || v('st-hours-uz') } });
  saveDb(); renderShell(); render(); toast('Sozlamalar saqlandi');
}
function demoReset() {
  confirmBox('Barcha demo o‘zgarishlar o‘chirilib, boshlang‘ich holat tiklansinmi?', 'Tiklash', () => {
    Object.keys(store).forEach(k => { if (k !== 'lang') delete store[k]; });
    Object.keys(statusOv).forEach(k => delete statusOv[k]);
    db = seedDb(); cart = []; orders = []; users = []; me = null; CO = null; PF = null; BF = null;
    save(); renderShell(); render(); toast('Demo ma’lumotlari tiklandi');
  });
}

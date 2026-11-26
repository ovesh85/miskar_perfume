/* MISKAR — luxury attar landing page */
(() => {
gsap.registerPlugin(ScrollTrigger);
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const mm = gsap.matchMedia();
const isMobile = () => window.innerWidth <= 900;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- smooth scroll ---------- */
const lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.95, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);
lenis.stop();
$$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (id.length < 2) { e.preventDefault(); return; }
  const t = $(id); if (!t) return; e.preventDefault();
  if (document.body.classList.contains('menu')) toggleMenu(false);
  if (a.dataset.filter) setFilter(a.dataset.filter);
  lenis.scrollTo(t, { offset: id === '#top' ? 0 : -10, duration: 1.6 });
}));

/* ---------- products ---------- */
const P = [
  { id: 'royal-oud', name: 'Royal Oud', fam: 'oud', notes: 'Cambodian oud · Saffron · Rose', img: 'p-royal-oud', p: [290, 560, 1250], tag: 'Signature' },
  { id: 'amber-sultan', name: 'Amber Sultan', fam: 'amber', notes: 'Amber resin · Vanilla · Labdanum', img: 'p-amber', p: [180, 340, 640], tag: 'Bestseller' },
  { id: 'oud-cambodi', name: 'Oud Cambodi Noir', fam: 'oud', notes: 'Wild oud · Leather · Smoke', img: 'p-cambodi', p: [320, 610, 1380], tag: 'Rare' },
  { id: 'layl-bakhoor', name: 'Layl Al Bakhoor', fam: 'oud new', notes: 'Bakhoor · Incense · Oud', img: 'p-layl', p: [240, 450, 890], tag: 'New' },
  { id: 'musk-abyad', name: 'Musk Al Abyad', fam: 'musk', notes: 'White musk · Iris · Cotton', img: 'p-musk', p: [140, 260, 480] },
  { id: 'ward-taifi', name: 'Ward Taifi', fam: 'floral', notes: 'Taif rose · Pink pepper · Musk', img: 'p-rose', p: [210, 390, 760], tag: 'New' , new: 1},
  { id: 'saffron-noir', name: 'Saffron Noir', fam: 'amber new', notes: 'Saffron · Oud · Dark plum', img: 'p-saffron', p: [260, 490, 940], tag: 'New' },
  { id: 'sandal-mysore', name: 'Sandal Mysore', fam: 'amber', notes: 'Mysore sandal · Cardamom · Milk', img: 'p-sandal', p: [190, 350, 680] },
];
const extra = { 'gift-trio': { name: 'Miskar Gift Trio', img: 'giftset', price: 890, size: '3 × 3 ml' } };
const SZ = ['3 ml', '6 ml', '12 ml'];
const fmt = n => 'AED ' + n.toLocaleString('en-US');
const grid = $('#grid');
grid.innerHTML = P.map(p => `
<article class="card" data-fam="${p.fam}${p.new ? ' new' : ''}" data-id="${p.id}">
  <div class="card__img">
    ${p.tag ? `<span class="tag">${p.tag}</span>` : ''}
    <button class="fav" aria-label="Add ${p.name} to wishlist"><svg viewBox="0 0 24 24"><path d="M12 20s-7.5-4.6-7.5-10A4.2 4.2 0 0 1 12 7.6 4.2 4.2 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10Z"/></svg></button>
    <img src="assets/img/${p.img}.webp" alt="${p.name} attar" loading="lazy">
    <div class="quick"><div class="sz">${SZ.map((s, i) => `<button data-s="${i}" class="${i === 2 ? 'on' : ''}">${s}</button>`).join('')}</div><button class="add">Add</button></div>
  </div>
  <div class="card__b"><div><h4>${p.name}</h4><p>${p.notes}</p></div><span class="pr">${fmt(p.p[2])}</span></div>
</article>`).join('');
$$('.card').forEach(c => {
  const p = P.find(x => x.id === c.dataset.id); let s = 2;
  $$('.sz button', c).forEach(b => b.addEventListener('click', () => {
    s = +b.dataset.s; $$('.sz button', c).forEach(x => x.classList.toggle('on', x === b));
    const pr = $('.pr', c); gsap.fromTo(pr, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: .4 }); pr.textContent = fmt(p.p[s]);
  }));
  $('.add', c).addEventListener('click', () => addToBag(p.id, s));
  $('.fav', c).addEventListener('click', e => { e.currentTarget.classList.toggle('on'); gsap.fromTo(e.currentTarget, { scale: .7 }, { scale: 1, duration: .5, ease: 'back.out(3)' }); });
});
function setFilter(f) {
  $$('#filters button').forEach(b => b.classList.toggle('on', b.dataset.f === f));
  const cards = $$('.card');
  gsap.to(cards, { opacity: 0, y: 20, duration: .25, stagger: .02, onComplete: () => {
    cards.forEach(c => c.classList.toggle('out', f !== 'all' && !c.dataset.fam.split(' ').includes(f)));
    gsap.fromTo(cards.filter(c => !c.classList.contains('out')), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: .7, stagger: .06, ease: 'power3.out' });
    ScrollTrigger.refresh();
  }});
}
$$('#filters button').forEach(b => b.addEventListener('click', () => setFilter(b.dataset.f)));
$$('.col[data-filter]').forEach(a => a.addEventListener('click', () => setFilter(a.dataset.filter)));

/* ---------- bag ---------- */
const bag = [];
function addToBag(id, s = 2, q = 1) {
  const p = P.find(x => x.id === id);
  const item = p ? { key: id + s, name: p.name, img: p.img, size: SZ[s], price: p.p[s] } : { key: id, ...extra[id] };
  const ex = bag.find(b => b.key === item.key); ex ? ex.q += q : bag.push({ ...item, q });
  renderBag(); toast(`${item.name} · ${item.size} added to bag`);
  gsap.fromTo('#bagBtn', { rotate: -12 }, { rotate: 0, duration: .8, ease: 'elastic.out(1,.35)' });
}
function renderBag() {
  const n = bag.reduce((a, b) => a + b.q, 0), cnt = $('#cnt');
  cnt.textContent = n; cnt.classList.toggle('on', n > 0);
  $('#bagItems').innerHTML = bag.length ? bag.map((b, i) => `<div class="li"><img src="assets/img/${b.img}.webp" alt=""><div><h6>${b.name}</h6><p>${b.size} · Qty ${b.q}</p><button class="rm" data-i="${i}">Remove</button></div><span>${fmt(b.price * b.q)}</span></div>`).join('') : '<p class="empty">Your bag is empty.<br>Discover our signature attars.</p>';
  $('#bagTot').textContent = fmt(bag.reduce((a, b) => a + b.price * b.q, 0));
  $$('.rm').forEach(r => r.addEventListener('click', () => { bag.splice(+r.dataset.i, 1); renderBag(); }));
}
renderBag();
const openBag = o => { document.body.classList.toggle('bag', o); o ? lenis.stop() : lenis.start(); };
$('#bagBtn').addEventListener('click', () => openBag(true));
$('#bagClose').addEventListener('click', () => openBag(false));
$('#scrim').addEventListener('click', () => openBag(false));
$$('[data-add]').forEach(b => b.addEventListener('click', () => addToBag(b.dataset.add, 2)));
let qty = 1;
$$('[data-q]').forEach(b => b.addEventListener('click', () => { qty = Math.max(1, Math.min(9, qty + +b.dataset.q)); $('#q').textContent = qty; $('#spotAdd').textContent = 'Add to bag — ' + fmt(1250 * qty); }));
$('#spotAdd').addEventListener('click', () => addToBag('royal-oud', 2, qty));
let tt; function toast(t) { $('#toastT').textContent = t; $('#toast').classList.add('on'); clearTimeout(tt); tt = setTimeout(() => $('#toast').classList.remove('on'), 2600); }
$('#newsF').addEventListener('submit', e => { e.preventDefault(); e.target.reset(); toast('Welcome to the Miskar Circle'); });

/* ---------- menu ---------- */
function toggleMenu(o) { document.body.classList.toggle('menu', o); o ? lenis.stop() : lenis.start(); }
$('#burger').addEventListener('click', () => toggleMenu(!document.body.classList.contains('menu')));

/* ---------- film modal ---------- */
const modal = $('#modal'), mv = $('#mVid');
$$('[data-film]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault(); e.stopPropagation();
  const s = $('source', mv); if (!s.src) { s.src = s.dataset.src; mv.load(); }
  modal.classList.add('on'); lenis.stop(); mv.currentTime = 0; mv.play().catch(() => {});
}, true));
const closeModal = () => { modal.classList.remove('on'); mv.pause(); lenis.start(); };
$('#mClose').addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); openBag(false); toggleMenu(false); } });

/* ---------- cursor ---------- */
const cur = $('.cursor');
if (matchMedia('(hover:hover)').matches) {
  const xs = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' }), ys = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
  addEventListener('mousemove', e => { xs(e.clientX); ys(e.clientY); });
  document.addEventListener('mouseover', e => cur.classList.toggle('big', !!e.target.closest('a,button,.card__img')));
}

/* ---------- header ---------- */
const hdr = $('#hdr'); let lastY = 0;
lenis.on('scroll', ({ scroll }) => {
  hdr.classList.toggle('scrolled', scroll > 40);
  const pinnedFilm = filmST && scroll > filmST.start + 10 && scroll < filmST.end - 10;
  hdr.classList.toggle('hide', (scroll > lastY && scroll > 300 && !document.body.classList.contains('menu')) || pinnedFilm);
  lastY = scroll;
});

/* ---------- intro ---------- */
function intro() {
  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  tl.to('#loader .lbar i', { scaleX: 1, duration: 1.1, ease: 'power2.inOut' })
    .to('#loader .lw span', { clipPath: 'inset(0% 0 0 0)', duration: 1.1, ease: 'power3.inOut' }, 0)
    .to('#loader', { clipPath: 'inset(0 0 100% 0)', duration: 1.1, ease: 'expo.inOut' }, '+=.15')
    .set('#loader', { display: 'none' })
    .from('.hero__media', { scale: 1.18, duration: 2.6, ease: 'power3.out' }, '-=.9')
    .from('.gl--v', { scaleY: 0, duration: 1.6 }, '-=2.2')
    .from('.gl--h', { scaleX: 0, duration: 1.6 }, '<.15')
    .from('.hdr > *', { y: -30, opacity: 0, duration: 1.2, stagger: .08 }, '<.2')
    .from('.hero__title .ln span', { yPercent: 110, duration: 1.4, stagger: .12 }, '<.1')
    .from('.hero__p', { opacity: 0, y: 20, duration: 1.2 }, '<.4')
    .from('.hero__btns .btn', { opacity: 0, y: 20, duration: 1, stagger: .1 }, '<.1')
    .from('.thumb', { clipPath: 'inset(100% 0 0 0)', duration: 1.4, stagger: .12, ease: 'expo.inOut' }, '<-.4')
    .from('.thumb img', { scale: 1.4, duration: 1.8, stagger: .12 }, '<')
    .from('.hero__scroll', { opacity: 0, duration: 1 }, '<.6')
    .add(() => lenis.start(), 1.6);
  return tl;
}
const startAll = () => { intro(); setupScroll(); startHeroVideo(); loadFilm(); };
if (document.readyState === 'complete') startAll(); else addEventListener('load', startAll);

function startHeroVideo() {
  if (isMobile() || reduce) return;
  const v = $('#heroVid'), s = $('source', v); s.src = s.dataset.src; v.load();
  v.addEventListener('canplaythrough', () => { v.play().then(() => gsap.to(v, { opacity: 1, duration: 1.2, onComplete: () => { $('.hero__media img.d').style.visibility = 'hidden'; } })).catch(() => {}); }, { once: true });
  gsap.set(v, { opacity: 0 });
}

/* ---------- film (scroll-scrubbed making process) ---------- */
const N = 308, KF = [0, 61, 123, 184, 246, 307];
const META = [['Origin', 'Assam · Cambodia'], ['Soaking', '21 days'], ['Slow fire', '10 days · 90°C'], ['Yield', '1 tola / 70 kg'], ['Aged', '7 years in glass']];
const canvas = $('#film'), ctx = canvas.getContext('2d');
const frames = new Array(N); let dir = 'd', filmST = null;
let target = 0, cur2 = 0, drawn = -1, lastBm = null;
function sizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, isMobile() ? 2 : 1.5);
  canvas.width = Math.round(canvas.clientWidth * dpr); canvas.height = Math.round(canvas.clientHeight * dpr); drawn = -1;
}
function nearest(i) { for (let d = 0; d < N; d++) { if (frames[i - d]?.ok) return frames[i - d]; if (frames[i + d]?.ok) return frames[i + d]; } return null; }
function draw(i) {
  const f = nearest(i); if (!f) return;
  const iw = f.img.naturalWidth, ih = f.img.naturalHeight, cw = canvas.width, ch = canvas.height;
  const rh = dir === 'm' ? ch * .68 : ch;
  const s = Math.max(cw / iw, rh / ih), w = iw * s, h = ih * s;
  if (dir === 'm') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, cw, ch); }
  ctx.drawImage(f.img, (cw - w) / 2, dir === 'm' ? Math.min(0, rh - h) * .5 : (ch - h) / 2, w, h); drawn = i;
}
function loadFilm() {
  dir = isMobile() ? 'm' : 'd';
  const order = [], seen = new Set(), push = i => { if (i < N && !seen.has(i)) { seen.add(i); order.push(i); } };
  push(0); KF.forEach(push); [24, 12, 6, 3, 2, 1].forEach(st => { for (let i = 0; i < N; i += st) push(i); });
  let loaded = 0, idx = 0; const lab = $('#fload');
  const next = () => {
    if (idx >= order.length) return;
    const i = order[idx++], img = new Image(); img.decoding = 'async';
    img.src = `assets/frames/${dir}/f${String(i + 1).padStart(3, '0')}.webp`;
    frames[i] = { img, ok: false };
    const done = () => { frames[i].ok = true; loaded++; if (i === 0 || Math.abs(i - Math.round(cur2)) < 4) drawn = -1;
      lab.textContent = `Loading film ${Math.round(loaded / N * 100)}%`; if (loaded >= N * .98) gsap.to(lab, { opacity: 0 }); next(); };
    img.decode ? img.decode().then(done, () => { next(); }) : (img.onload = done);
  };
  for (let k = 0; k < 6; k++) next();
}
gsap.ticker.add(() => {
  if (!filmST || !filmST.isActive && drawn >= 0 && Math.abs(target - cur2) < .01) return;
  cur2 += (target - cur2) * .22;
  if (Math.abs(target - cur2) < .02) cur2 = target;
  const i = Math.round(cur2);
  if (i !== drawn) draw(i);
});
const H = .34, T = 1, TOT = KF.length * H + (KF.length - 1) * T;
const P0 = .07, P1 = .88; // intro / end
function frameAt(u) {
  let x = u * TOT;
  for (let k = 0; k < KF.length; k++) {
    if (x <= H) return KF[k]; x -= H;
    if (k < KF.length - 1) { if (x <= T) { const e = x / T; return KF[k] + (KF[k + 1] - KF[k]) * e; } x -= T; }
  }
  return KF[KF.length - 1];
}
function pForChapter(k) { return P0 + ((k * (H + T) + H * .5) / TOT) * (P1 - P0); }
let chNow = -1;
const caps = $$('.cap'), rail = $$('#rail button');
function setChapter(k) {
  if (k === chNow) return; const prev = chNow; chNow = k;
  if (prev >= 0) gsap.to(caps[prev], { opacity: 0, y: -20, duration: .45, ease: 'power2.in', overwrite: true });
  gsap.fromTo(caps[k], { opacity: 0, y: 26 }, { opacity: 1, y: 0, duration: .8, delay: prev >= 0 ? .25 : 0, ease: 'power3.out', overwrite: true });
  $('#chNum').textContent = String(k + 1).padStart(2, '0');
  gsap.fromTo('#chNum', { yPercent: 40, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .6, ease: 'power3.out' });
  $('#metaK').textContent = META[k][0]; $('#metaV').textContent = META[k][1];
  gsap.fromTo('#hudMeta', { opacity: 0 }, { opacity: 1, duration: .6 });
  rail.forEach((b, i) => b.classList.toggle('on', i === k));
}
rail.forEach(b => b.addEventListener('click', () => {
  if (!filmST) return; const p = pForChapter(+b.dataset.ch);
  lenis.scrollTo(filmST.start + p * (filmST.end - filmST.start), { duration: 1.6 });
}));

function setupScroll() {
  sizeCanvas(); addEventListener('resize', () => { sizeCanvas(); });

  /* hero parallax */
  gsap.to('.hero__media', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to(['.hero__copy', '.hero__thumbs'], { yPercent: -30, opacity: 0, ease: 'none', scrollTrigger: { trigger: '.hero', start: '30% top', end: 'bottom top', scrub: true } });

  /* statement words */
  const st = $('#stmt'); st.innerHTML = st.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  gsap.to('#stmt .w', { opacity: 1, stagger: .08, ease: 'none', scrollTrigger: { trigger: '#stmt', start: 'top 80%', end: 'bottom 45%', scrub: true } });
  $$('[data-count]').forEach(el => {
    const o = { v: 0 }; gsap.to(o, { v: +el.dataset.count, duration: 2.2, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' }, onUpdate: () => el.textContent = Math.round(o.v) });
  });

  /* reveals */
  ScrollTrigger.batch('.reveal', { start: 'top 88%', onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.2, stagger: .1, ease: 'expo.out' }) });
  $$('.sec__head, .spot__copy, .gift__copy, .bout__copy, .news > div').forEach(el => gsap.from(el.children, { y: 50, opacity: 0, duration: 1.3, stagger: .1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 82%' } }));
  $$('.col img').forEach(im => gsap.fromTo(im, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: im.parentNode, scrub: true } }));
  ScrollTrigger.batch('.card', { start: 'top 90%', onEnter: els => gsap.fromTo(els, { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 1.2, stagger: .08, ease: 'expo.out' }) });

  /* film pin */
  mm.add({ d: '(min-width:901px)', m: '(max-width:900px)' }, c => {
    const len = c.conditions.d ? 760 : 620;
    filmST = ScrollTrigger.create({
      trigger: '#making', start: 'top top', end: `+=${len}%`, pin: '.making__pin', scrub: true, anticipatePin: 1,
      onUpdate: s => updateFilm(s.progress, c.conditions.d)
    });
    updateFilm(0, c.conditions.d);
    return () => { filmST = null; };
  });
  function updateFilm(p, desk) {
    const u = gsap.utils.clamp(0, 1, (p - P0) / (P1 - P0));
    target = frameAt(u);
    $('#prog').style.transform = `scaleX(${p})`;
    const io = gsap.utils.clamp(0, 1, 1 - p / P0);
    gsap.set('#mIntro', { opacity: io, scale: 1 + (1 - io) * .06, pointerEvents: io > .5 ? 'auto' : 'none' });
    const showHud = p > P0 * .6 && p < P1 + .015;
    gsap.to(['#hud', '#rail'], { opacity: showHud ? 1 : 0, duration: .4, overwrite: 'auto' });
    if (showHud) { const k = Math.min(4, Math.round(target / 61.4)); setChapter(k); }
    const e = gsap.utils.clamp(0, 1, (p - P1) / (1 - P1) * 1.6);
    gsap.set('#mEnd', { opacity: e });
    gsap.set('#mEnd .box', { y: (1 - e) * 40 });
    gsap.set(canvas, desk ? { xPercent: e * 18, scale: 1 + e * .04, filter: `brightness(${1 - e * .2})` } : { scale: 1 + e * .03, filter: `brightness(${1 - e * .35})` });
  }

  /* spotlight */
  gsap.to('#spotImg', { y: -16, duration: 3.2, ease: 'sine.inOut', yoyo: true, repeat: -1 });
  $$('.note-chip').forEach((c, i) => gsap.to(c, { y: i % 2 ? 12 : -12, duration: 2.6 + i * .4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  gsap.from('.spot__vis', { scale: .8, opacity: 0, rotate: -8, duration: 1.8, ease: 'expo.out', scrollTrigger: { trigger: '.spot', start: 'top 70%' } });
  gsap.from('.note-chip', { opacity: 0, scale: .8, duration: 1, stagger: .15, ease: 'back.out(2)', scrollTrigger: { trigger: '.spot', start: 'top 55%' } });
  const vis = $('.spot__vis');
  if (matchMedia('(hover:hover)').matches) vis.addEventListener('mousemove', e => { const r = vis.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to('#spotImg', { rotateY: x * 18, rotateX: -y * 10, x: x * 20, duration: .8, transformPerspective: 900 }); });

  /* origins horizontal */
  const track = $('#otrack');
  gsap.to(track, { x: () => -(track.scrollWidth - innerWidth), ease: 'none', scrollTrigger: { trigger: '#origins', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth), pin: '.origins__pin', scrub: 1, invalidateOnRefresh: true, anticipatePin: 1 } });
  $$('.o-card .im img').forEach(im => gsap.fromTo(im, { xPercent: 6 }, { xPercent: -6, ease: 'none', scrollTrigger: { trigger: '#origins', start: 'top top', end: () => '+=' + (track.scrollWidth - innerWidth), scrub: true } }));

  /* gift + boutique */
  gsap.fromTo('.gift__img img', { yPercent: -10 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.gift', scrub: true } });
  gsap.from('.gift__img', { clipPath: 'inset(0 100% 0 0)', duration: 1.6, ease: 'expo.inOut', scrollTrigger: { trigger: '.gift', start: 'top 70%' } });
  gsap.fromTo('.bout__img', { scale: 1.3 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.bout', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  /* footer wordmark fill */
  gsap.fromTo('#fbig', { backgroundPosition: '0% 0%' }, { backgroundPosition: '0% 100%', ease: 'none', scrollTrigger: { trigger: '#fbig', start: 'top bottom', end: 'bottom bottom', scrub: true } });
  ScrollTrigger.refresh();
}
})();

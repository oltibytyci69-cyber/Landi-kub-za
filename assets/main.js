/* LANDI Group. Sections: language, photos, scroll engine, opening, process, contact. */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const MAIL = 'landikubeza@gmail.com';

/* Projects: [Albanian name, English name] */
const JOBS = [['Shesh, shkallë dhe rampa', 'Square, stairs and ramps'], ['Oborr me kubëza të errëta', 'Yard in dark brick'], ['Shteg mes banesave', 'Path between apartment blocks'], ['Oborr me lulishte', 'Yard with flower beds'], ['Shkallë publike', 'Public stairs'], ['Përgatitja e terrenit', 'Ground preparation']];
/* Photos in the full-screen viewer, in order: [file, project] */
const PHOTOS = [['sheshi', 0], ['sheshi-gjere', 0], ['shkallet', 0], ['rampa', 0], ['kopshti', 0], ['oborri-garazh', 1], ['shtegu', 2], ['shtegu-shkalle', 2], ['lulishtja', 3], ['shkalle-betoni', 4], ['terreni', 5]];
/* Opening slides: [photo number, part of the photo to keep in view, Albanian line, English line] */
const SLIDES = [[0, .6, 'Hapësirë publike, Prishtinë', 'Public space, Prishtina'], [5, .55, 'Shtëpi private', 'Private house'], [6, .8, 'Pllaka të bardha dhe vijë taktile', 'White slabs and a tactile strip'], [9, .7, 'Blloqe betoni', 'Concrete blocks']];
const SAY = {
  sq: { prev: 'Fotoja e mëparshme', next: 'Fotoja tjetër', shut: 'Mbyll', stop: 'Ndalo', play: 'Vazhdo', hi: 'Përshëndetje LANDI Group,', work: 'Lloji i punës', size: 'Sipërfaqja', place: 'Vendi', phone: 'Telefoni', subj: 'Kërkesë për punim', copied: 'Teksti u kopjua.', opened: 'Emaili u përgatit. Nëse nuk u hap, kopjoni tekstin dhe dërgojeni te ' + MAIL + '.', empty: 'Zgjidhni llojin e punës ose shkruani një mesazh.' },
  en: { prev: 'Previous photo', next: 'Next photo', shut: 'Close', stop: 'Pause', play: 'Play', hi: 'Hello LANDI Group,', work: 'Type of work', size: 'Size', place: 'Place', phone: 'Phone', subj: 'Paving inquiry', copied: 'Text copied.', opened: 'Your email is ready. If it did not open, copy the text and send it to ' + MAIL + '.', empty: 'Pick a type of work or write a message.' }
};
const src = (n, size = '') => `assets/photos/${PHOTOS[n][0]}${size}.webp`; // sizes: '' (1200 px wide), '-xl' (opening photos), '-720'

/* ---------- Language. Albanian is written in index.html, English sits beside it in data-en. ---------- */
let lang = 'sq';
const L = () => lang === 'en' ? 1 : 0;
const texts = $$('[data-en]').map(el => ({ el, sq: el.textContent, en: el.dataset.en }));
function setLang(l, save) {
  lang = l; document.documentElement.lang = l;
  texts.forEach(t => t.el.textContent = t[l]);
  $$('[data-l]').forEach(b => b.setAttribute('aria-pressed', b.dataset.l === l));
  $$('.pin').forEach(p => p.firstElementChild.setAttribute('aria-label', p.lastElementChild.textContent));
  ['prev', 'next', 'shut'].forEach(k => $('#' + k).setAttribute('aria-label', SAY[l][k]));
  const say = $('#say'); if (!calm) say.innerHTML = say.textContent.split(' ').map(w => `<i>${w}</i>`).join(' ');
  caption(); playLabel(); paint();
  if (save) try { localStorage.lang = l } catch (e) {}
}

/* ---------- Full-screen photos: swipe, arrows, Esc ---------- */
const box = $('#box'), track = $('#track');
let at = 0, settle;
function openPhoto(i) {
  if (!track.children.length) track.innerHTML = PHOTOS.map((p, n) => `<figure><img src="${src(n)}" alt="" loading="lazy"></figure>`).join('');
  box.showModal(); document.documentElement.style.overflow = 'hidden'; show(i, true);
}
function mark(i) { at = i; $('#cap').textContent = JOBS[PHOTOS[i][1]][L()]; $('#num').textContent = `${i + 1} / ${PHOTOS.length}` }
function show(i, jump) {
  i = (i + PHOTOS.length) % PHOTOS.length;
  track.scrollTo({ left: i * track.clientWidth, behavior: jump || calm || Math.abs(i - at) > 1 ? 'instant' : 'smooth' }); mark(i);
}
track.addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(() => { if (box.open) mark(Math.round(track.scrollLeft / track.clientWidth)) }, 90) });
$('#prev').onclick = () => show(at - 1); $('#next').onclick = () => show(at + 1); $('#shut').onclick = () => box.close();
box.addEventListener('close', () => { document.documentElement.style.overflow = '' });
box.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); show(at + d) } });
$('#all').onclick = () => openPhoto(0);

/* Details marked on the photos: one open at a time */
$$('.fig').forEach(f => { const pins = [...f.querySelectorAll('.pin')]; const pick = p => pins.forEach(q => { q.classList.toggle('on', q === p); q.firstElementChild.setAttribute('aria-expanded', q === p) }); pins.forEach(p => { p.firstElementChild.onclick = () => pick(p); p.firstElementChild.onpointerenter = () => pick(p) }) });

/* ---------- Scroll engine: one paint per frame, only while something moves ---------- */
const nav = $('#nav'), prog = $('#prog'), grow = $('#grow'), proc = $('#procesi'), stepBox = $('#steps'), steps = [...stepBox.children], pars = $$('[data-par]');
let asked = 0, vh = innerHeight, goal = 0, now3 = 0, scene = null, sceneOn = false;
const ask = () => { if (!asked) asked = requestAnimationFrame(() => { asked = 0; paint() }) };
function paint() {
  const y = scrollY, max = document.documentElement.scrollHeight - vh;
  nav.classList.toggle('solid', y > $('.hero').offsetHeight - 76);
  prog.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  if (!calm) {
    pars.forEach(p => { const r = p.getBoundingClientRect(); if (r.bottom > -80 && r.top < vh + 80) p.firstElementChild.style.setProperty('--y', ((r.top + r.height / 2 - vh / 2) / vh * -p.dataset.par * 100).toFixed(2) + '%') });
    const g = grow.getBoundingClientRect(), t = clamp(-g.top / (g.height - vh)), e = clamp(t / .6);
    grow.style.setProperty('--e', (e * e * (3 - 2 * e)).toFixed(4)); grow.style.setProperty('--t', clamp((t - .5) / .25).toFixed(3));
    const words = $$('#say i'), s = $('#say').getBoundingClientRect(), n = clamp((vh * .86 - s.top) / (vh * .3 + s.height * .5)) * words.length;
    words.forEach((w, i) => w.classList.toggle('on', i < n));
  } else { grow.style.setProperty('--e', 1); grow.style.setProperty('--t', 1) }
  if (scene) {
    const r = proc.getBoundingClientRect(); goal = clamp(-r.top / (r.height - vh)); sceneOn = r.top < vh && r.bottom > 0;
    now3 += (goal - now3) * .14; if (Math.abs(goal - now3) < .0004) now3 = goal;
    if (sceneOn) { scene.draw(now3); stepBox.style.setProperty('--p', now3.toFixed(4)); const k = now3 < .235 ? 0 : now3 < .485 ? 1 : now3 < .68 ? 2 : 3; steps.forEach((s, i) => s.classList.toggle('on', i === k)); if (now3 !== goal) ask() }
  }
}
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', () => { vh = innerHeight; hero.size(); bond.size(); if (scene) scene.resize(); if (box.open) show(at, true); ask() });

/* Reveal photos and headings the first time they come into view */
if (!calm) {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('seen'); e.target.classList.remove('wait'); io.unobserve(e.target) } }), { threshold: .14 });
  $$('.shot,.a2,.rise,.vals li').forEach(el => { if (el.getBoundingClientRect().top > vh * .9) { el.classList.add('wait'); io.observe(el) } });
}
/* Current section in the menu */
const links = $$('.nav nav a');
const spy = new IntersectionObserver(es => es.forEach(e => { const a = links.find(a => a.hash === '#' + e.target.id); if (a) a.classList.toggle('now', e.isIntersecting) }), { rootMargin: '-45% 0px -54% 0px' });
links.forEach(a => spy.observe($(a.hash)));

/* Phone menu */
const menu = $('#menu'), burger = $('#burger');
const setMenu = o => { menu.classList.toggle('open', o); nav.classList.toggle('open', o); menu.inert = !o; burger.setAttribute('aria-expanded', o); document.documentElement.style.overflow = o ? 'hidden' : '' };
burger.onclick = () => setMenu(!menu.classList.contains('open'));
menu.onclick = e => { if (e.target.closest('a')) setMenu(false) };
addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false) });

/* ---------- Opening: every photo is laid slab by slab, in running bond ---------- */
const hero = (() => {
  const cv = $('#tiles'), g = cv.getContext('2d'), host = $('#hphoto'), still = host.querySelector('img'), COLS = 6, ROWS = 8, HOLD = 6000, imgs = [];
  let W = 1, H = 1, cur = -1, old = -1, t0 = 0, held = 0, last = 0, play = !calm, seen = true, rest = -1, raf = 0, hot = [];
  const tiles = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c <= COLS; c++) { const x = c - (r % 2 ? 0 : .5); if (x < COLS) tiles.push({ x, r, d: (ROWS - 1 - r) * 80 + c * 55 + Math.random() * 70, h: 0 }) }
  const load = i => imgs[i] = imgs[i] || new Promise(ok => { const m = new Image(); m.onload = () => ok(m); m.onerror = () => ok(null); m.src = src(SLIDES[i][0], Math.max(W, H * .75) * Math.min(devicePixelRatio || 1, 2) > 1250 ? '-xl' : '') }).then(m => imgs[i].img = m);
  function fit(m, i) { const s = Math.max(W / m.width, H / m.height); return { s, x: (W - m.width * s) / 2, y: (H - m.height * s) * SLIDES[i][1] } }
  function full(i) { const m = imgs[i] && imgs[i].img; if (!m) return; const f = fit(m, i); g.drawImage(m, f.x, f.y, m.width * f.s, m.height * f.s) }
  function settleOn(i) {
    if (still.dataset.i == i) return; still.dataset.i = i; still.removeAttribute('srcset'); still.src = imgs[i].img.src; still.style.objectPosition = `50% ${SLIDES[i][1] * 100}%`;
    still.decode().catch(() => {}).then(() => { if (cur === i) { rest = i; still.classList.add('on'); wake() } });
  }
  function draw(now) {
    g.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); g.clearRect(0, 0, W, H);
    const m = imgs[cur] && imgs[cur].img, w = W / COLS, h = H / ROWS; if (!m) return false;
    const f = fit(m, cur), all = now - t0 > 1500; let busy = !all;
    if (all) { if (rest !== cur) { full(cur); settleOn(cur); busy = true } } else {
      if (old >= 0 && rest !== old) full(old);
      tiles.forEach(t => {
        const k = clamp((now - t0 - t.d) / 520); if (!k) return; const e = 1 - Math.pow(1 - k, 3), z = .8 + .2 * e, X = t.x * w, Y = t.r * h;
        const sx = Math.max(0, (X - f.x) / f.s), sy = Math.max(0, (Y - f.y) / f.s), sw = Math.min(m.width - sx, w / f.s), sh = Math.min(m.height - sy, h / f.s), dx = X + w * (1 - z) / 2, dy = Y + h * (1 - z) / 2 - (1 - e) * 34;
        g.globalAlpha = Math.min(1, k * 2.2); if (k < 1 && W > 700) { g.shadowColor = '#0009'; g.shadowBlur = 24 * (1 - e); g.shadowOffsetY = 20 * (1 - e) }
        g.drawImage(m, sx, sy, sw, sh, dx, dy, w * z + .6, h * z + .6); g.shadowColor = 'transparent';
        if (k < 1) { g.globalAlpha = (1 - e) * .5; g.strokeStyle = '#00e676'; g.lineWidth = 2; g.strokeRect(dx, dy, w * z, h * z) }
      });
      g.globalAlpha = 1;
    }
    tiles.forEach(t => { if (t.h > .01) { g.fillStyle = `rgba(0,230,118,${t.h * .2})`; g.fillRect(t.x * w, t.r * h, w, h); g.strokeStyle = `rgba(255,255,255,${t.h * .75})`; g.lineWidth = 1; g.strokeRect(t.x * w + .5, t.r * h + .5, w - 1, h - 1); if (t !== hot[0]) t.h *= .93; busy = busy || t !== hot[0] } });
    return busy;
  }
  function loop(now) {
    raf = 0; const dt = Math.min(80, now - last); last = now;
    if (play && seen && !document.hidden) { held += dt; if (held > HOLD) go(cur + 1) }
    bars.forEach((b, i) => b.style.setProperty('--v', i < cur ? 1 : i > cur ? 0 : play ? clamp(held / HOLD) : 1));
    const busy = draw(now); if (busy || (play && seen)) raf = requestAnimationFrame(loop);
  }
  const wake = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop) } };
  async function go(i) {
    i = (i + SLIDES.length) % SLIDES.length; held = -1e9; await load(i);
    old = cur; cur = i; held = 0; t0 = calm ? -1e6 : performance.now(); $('#hcap').classList.add('sw'); setTimeout(() => { caption(); $('#hcap').classList.remove('sw') }, calm || old < 0 ? 0 : 320); load((i + 1) % SLIDES.length); wake();
  }
  function size() { const r = host.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); g.imageSmoothingQuality = 'high'; wake() }
  $('#hbar').innerHTML = SLIDES.map(() => '<i></i>').join(''); const bars = [...$('#hbar').children];
  $('#hnext').onclick = () => go(cur + 1);
  $('#hstop').onclick = () => { play = !play; held = 0; playLabel(); wake() };
  if (!calm) host.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const r = host.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * COLS, y = Math.floor((e.clientY - r.top) / r.height * ROWS), t = tiles.find(t => t.r === y && x >= t.x && x < t.x + 1); if (t && t !== hot[0]) { hot[0] = t; t.h = 1; wake() } });
  host.addEventListener('pointerleave', () => { hot = []; wake() });
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake() }).observe(host);
  return { size, go, get cur() { return cur }, get playing() { return play } };
})();
function caption() { const s = SLIDES[Math.max(0, hero.cur)]; $('#hcap b').textContent = JOBS[PHOTOS[s[0]][1]][L()]; $('#hcap span').textContent = s[2 + L()]; $('#hphoto img').alt = $('#hcap b').textContent }
function playLabel() { $('#hstop').setAttribute('aria-label', SAY[lang][hero.playing ? 'stop' : 'play']); $('#hstop use').setAttribute('href', hero.playing ? '#i-pause' : '#i-play'); $('#hnext').setAttribute('aria-label', SAY[lang].next) }

/* ---------- Process: the 3D scene loads only when the visitor gets near it ---------- */
const flat = () => { proc.classList.add('flat'); ask() };
const script = u => new Promise((ok, no) => { const s = document.createElement('script'); s.src = u; s.onload = ok; s.onerror = no; document.head.append(s) });
if (calm) flat(); else new IntersectionObserver(async ([e], io) => {
  if (!e.isIntersecting) return; io.disconnect();
  try { await script('assets/vendor/three.min.js'); await script('assets/scene.js'); scene = LandiScene($('#scene'), $$('.tags i')); paint() } catch (err) { flat() }
}, { rootMargin: '150% 0px' }).observe(proc);
steps.forEach((s, i) => s.firstElementChild.onclick = () => scrollTo({ top: proc.offsetTop + (proc.offsetHeight - vh) * [.2, .46, .64, 1][i], behavior: calm ? 'instant' : 'smooth' }));

/* ---------- Contact: herringbone that lights up under the pointer ---------- */
const bond = (() => {
  const cv = $('#bond'), g = cv.getContext('2d'), host = $('#kontakt'), bricks = []; let W, H, raf = 0, C = 46;
  function size() {
    W = host.clientWidth; H = host.clientHeight; const d = Math.min(devicePixelRatio || 1, 1.5); cv.width = W * d; cv.height = H * d; g.setTransform(d, 0, 0, d, 0, 0); C = W < 900 ? 36 : 50; bricks.length = 0;
    for (let b = -1; b * C < H; b++) for (let a = -1; a * C < W; a++) { const m = ((a - b) % 4 + 4) % 4; if (m === 0 || m === 3) bricks.push({ x: a * C, y: b * C, w: m ? C : 2 * C, h: m ? 2 * C : C, v: Math.random(), k: 0 }) }
    draw();
  }
  function draw() {
    raf = 0; g.clearRect(0, 0, W, H); let busy = false;
    bricks.forEach(q => { g.fillStyle = q.k > .01 ? `rgba(0,230,118,${.04 + q.k * .5})` : `rgba(255,255,255,${.012 + q.v * .026})`; g.beginPath(); g.roundRect ? g.roundRect(q.x + 1.5, q.y + 1.5, q.w - 3, q.h - 3, 3) : g.rect(q.x + 1.5, q.y + 1.5, q.w - 3, q.h - 3); g.fill(); if (q.k > .01) { q.k *= .955; busy = true } });
    if (busy) raf = requestAnimationFrame(draw);
  }
  const light = (x, y, r, s) => { bricks.forEach(q => { const d = Math.hypot(q.x + q.w / 2 - x, q.y + q.h / 2 - y); if (d < r) q.k = Math.max(q.k, s * (1 - d / r)) }); if (!raf) raf = requestAnimationFrame(draw) };
  if (!calm) {
    host.addEventListener('pointermove', e => { const r = host.getBoundingClientRect(); light(e.clientX - r.left, e.clientY - r.top, C * 1.9, .9) }, { passive: true });
    new IntersectionObserver(([e], io) => { if (!e.isIntersecting) return; io.disconnect(); let i = 0; const wave = () => { bricks.forEach(q => { if (Math.abs((q.x + q.y * .5) - i) < 40) q.k = Math.max(q.k, .34) }); if (!raf) raf = requestAnimationFrame(draw); if ((i += 34) < W + H * .5) requestAnimationFrame(wave) }; wave() }, { threshold: .25 }).observe(host);
  }
  return { size };
})();

/* Email: the site has no server, so the form prepares the message in the visitor's own email app */
const form = $('#form'), st = $('#st'), val = id => $('#f-' + id).value.trim();
function letter() {
  const S = SAY[lang], work = $$('.chips input:checked').map(i => i.nextElementSibling.textContent).join(', ');
  if (!work && !val('msg')) return null;
  const facts = [[S.work, work], [S.size, val('size') && val('size') + ' m²'], [S.place, val('place')], [S.phone, val('phone')]].filter(f => f[1]).map(f => f.join(': ')).join('\n');
  return [S.hi, facts, val('msg'), val('name')].filter(Boolean).join('\n\n');
}
form.oninput = () => st.textContent = '';
form.onsubmit = e => { e.preventDefault(); const t = letter(); if (!t) return st.textContent = SAY[lang].empty; const a = document.createElement('a'); a.href = `mailto:${MAIL}?subject=${encodeURIComponent(SAY[lang].subj)}&body=${encodeURIComponent(t)}`; document.body.append(a); a.click(); a.remove(); st.textContent = SAY[lang].opened };
$('#copy').onclick = async () => { const t = letter(); if (!t) return st.textContent = SAY[lang].empty; try { await navigator.clipboard.writeText(t); st.textContent = SAY[lang].copied } catch (e) { $('#f-msg').value = t; $('#f-msg').select() } };

/* ---------- Start ---------- */
let first = new URLSearchParams(location.search).get('lang'); try { first = first || localStorage.lang } catch (e) {}
$('#yr').textContent = new Date().getFullYear();
hero.size(); bond.size(); hero.go(0); setLang(first === 'en' ? 'en' : 'sq');
new ResizeObserver(() => bond.size()).observe($('#kontakt'));

{
const $ = i => document.getElementById(i), all = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const p2 = n => String(n).padStart(2, '0'), D = new Date(), today = `${D.getFullYear()}-${p2(D.getMonth() + 1)}-${p2(D.getDate())}`;

/* ---------- data ---------- */
const L = [];
const eras = ERAS.map(([n, l], e) => ({ n, l: l.map(([t, y, k, d, w]) => { const o = { i: L.length, id: `${t} (${y})`, t, y, k, d, w, e }; L.push(o); return o }) }));
const story = STORY.map(([n, l], e) => ({ n, l: l.map(i => L[i]) }));
const out = o => !o.d || o.d <= today, ready = L.filter(out);
let seen = new Set(load('mwl-seen', [])), ui = { view: 'r', kind: '', show: '', snd: true, ...load('mwl-ui', {}) }, hist = [];
const tally = l => { const r = l.filter(out); return [r.filter(o => seen.has(o.id)).length, r.length] };
const groups = () => ui.view === 's' ? story : eras;
const nextUp = () => groups().flatMap(g => g.l).find(o => out(o) && !seen.has(o.id));

/* ---------- sound, made on the fly ---------- */
let ac;
const tone = (f, t, type = 'square', v = .06, to, at = 0) => {
  to ||= f;
  if (!ui.snd) return;
  try {
    ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const s = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t);
  } catch {}
};
const snd = {
  hit: n => { tone(150, .2, 'triangle', .3, 48); tone(392 * 1.0595 ** [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(n, 10)], .34, 'triangle', .13, 0, .03) },
  off: () => tone(260, .14, 'triangle', .16, 110), tick: () => tone(900, .025, 'square', .03), tap: () => tone(330, .05, 'triangle', .12, 240),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'square', .06, f, i * .09))
};
const buzz = n => navigator.vibrate?.(n);

/* ---------- light: rays, sparks and confetti on one canvas ---------- */
const cv = $('fx'), cx = cv.getContext('2d'); let bits = [], run = false;
const size = () => { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0) };
addEventListener('resize', size); size();
const loop = () => {
  cx.clearRect(0, 0, innerWidth, innerHeight); bits = bits.filter(b => b.life-- > 0);
  for (const b of bits) {
    const u = 1 - b.life / b.max;
    if (b.to) { // a spark on its way to a tower
      const e = u * u, X = b.x + (b.to.x - b.x) * e, Y = b.y + (b.to.y - b.y) * e - Math.sin(u * Math.PI) * 60; (b.tr ??= []).push([X, Y]); if (b.tr.length > 8) b.tr.shift();
      b.tr.forEach(([x, y], i) => { cx.fillStyle = i > 5 ? '#fff' : '#ffd61f'; const s = 2 + i * 1.3; cx.fillRect(x - s / 2, y - s / 2, s, s) }); if (!b.life) b.end?.(); continue;
    }
    if (b.ray) { const e = 1 - (1 - u) ** 3, r0 = 26 + b.r * e * .75, r1 = 26 + b.r * Math.min(1, e * 1.5); cx.strokeStyle = b.c; cx.lineWidth = 6 * (1 - u); cx.beginPath(); cx.moveTo(b.x + Math.cos(b.a) * r0, b.y + Math.sin(b.a) * r0); cx.lineTo(b.x + Math.cos(b.a) * r1, b.y + Math.sin(b.a) * r1); cx.stroke(); continue }
    b.x += b.vx *= .985; b.y += b.vy; b.vy += .32; b.a += b.va; cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.scale(1, Math.cos(b.a * 2.3)); cx.fillStyle = b.c; cx.fillRect(-b.s / 2, -b.s * .7, b.s, b.s * 1.4); cx.restore();
  }
  if (bits.length) requestAnimationFrame(loop); else { run = false; cx.clearRect(0, 0, innerWidth, innerHeight) }
};
const go = () => { if (!run) { run = true; requestAnimationFrame(loop) } };
const burst = (x, y, r = 60) => { if (calm) return; for (let i = 0; i < 12; i++) bits.push({ ray: 1, x, y, a: i * Math.PI / 6 + .2, r: r * (i % 2 ? .7 : 1), c: i % 2 ? '#fff' : '#ffd61f', life: 24, max: 24 }); go() };
const rain = (n = 90, c = ['#e0121e', '#fff', '#0b0709']) => { if (calm) return; for (let i = 0; i < n; i++) { const s = i % 2 ? 1 : -1; bits.push({ x: innerWidth / 2 - s * innerWidth / 2, y: innerHeight * .75, vx: s * (3 + Math.random() * innerWidth / 70), vy: -8 - Math.random() * innerHeight / 60, a: Math.random() * 6, va: (Math.random() - .5) * .3, s: 8 + Math.random() * 10, c: c[i % c.length], life: 130, max: 130 }) } go() };
const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
const again = (e, c, ms) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms) };
const fly = (from, o) => {
  const w = city?.where(o.i), up = w && w.ok && w.y > 0 && w.y < innerHeight && $('stage').getBoundingClientRect().bottom > w.y;
  const g = groups().findIndex(g => g.l.includes(o)), bar = $('sky').children[g]; if (up) city.light(o.i);
  if (calm) return; const to = up ? w : mid(bar?.firstElementChild || $('mini'));
  bits.push({ ...from, to, life: 26, max: 26, end() { if (!up && bar) again(bar, 'hit', 400) } }); go();
};
let combo = 0, ct;
const hit = (x, y, r) => { combo++; clearTimeout(ct); ct = setTimeout(() => combo = 0, 2600); snd.hit(combo - 1); buzz(combo > 2 ? [10, 24, 16] : 12); burst(x, y, (r || 60) + Math.min(combo, 8) * 9) };
const banner = t => { $('bt').textContent = t; $('ban').hidden = true; void $('ban').offsetWidth; $('ban').hidden = false; snd.win(); buzz([30, 50, 30, 50, 60]); setTimeout(rain, 260); clearTimeout(banner.t); banner.t = setTimeout(() => $('ban').hidden = true, 2300) };
let tt; const toast = (t, u = true) => { $('toast').firstElementChild.textContent = t; $('undo').hidden = !u; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 5000) };

/* ---------- drawing ---------- */
const RANKS = [[100, 'Legend of the city'], [80, 'Cosmic heavyweight'], [60, 'Team leader'], [40, 'Full-time hero'], [20, 'Masked vigilante'], [1, 'Rookie with powers'], [0, 'Ordinary civilian']];
const pctOf = () => { const [a, b] = tally(L); return Math.floor(a / b * 100) }, rank = p => RANKS.find(r => p >= r[0])[1];
const city = City($('city'), eras, calm); let spot = 0, shownPct = -1;
if (!city) { $('stage').innerHTML = '<div id="flat"></div>'; $('flat').innerHTML = eras.map(g => `<i style="height:${30 + g.l.length * 2.4}%"></i>`).join('') }
const say = p => { $('pct').innerHTML = `${p}<small>%</small>`; $('mini').textContent = p + '%' };
function eraTag() { const g = eras[spot], [a, b] = tally(g.l); $('era').textContent = b ? `${g.n}, ${a} of ${b} watched` : `${g.n}, still to come` }
function stats() {
  const [a, b] = tally(L), p = pctOf(), n = nextUp();
  if (p !== shownPct) { const from = shownPct < 0 ? p : shownPct, t0 = performance.now(); shownPct = p; if (from !== p) again($('pct'), 'bump', 500); const step = t => { const u = calm ? 1 : Math.max(0, Math.min(1, (t - t0) / 450)); if (shownPct !== p) return; say(Math.round(from + (p - from) * u)); if (u < 1) requestAnimationFrame(step) }; say(from); requestAnimationFrame(step) }
  $('go').textContent = n ? `Watch ${n.t} next` : 'You have watched everything that is out'; $('go').dataset.i = n ? n.i : '';
  $('cnt').textContent = (n ? `${n.k}, ${n.y}. ` : '') + `${a} of ${b} watched, ${rank(p).toLowerCase()}`; $('did').hidden = !n; $('spin').disabled = $('deck').disabled = a === b;
  city?.paint(o => seen.has(o.id), out); city?.beam(n ? n.e : -1); eraTag();
  all('#sky button').forEach((e, i) => { const g = groups()[i], [c, d] = tally(g.l); e.firstElementChild.style.setProperty('--p', (d ? c / d * 100 : 0) + '%'); e.setAttribute('aria-label', `${g.n}, ${c} of ${d} watched`) });
  all('.era').forEach(e => { const [c, d] = tally(groups()[e.dataset.g].l), m = e.querySelector('.gh button'); e.classList.toggle('full', d > 0 && c === d); e.querySelector('.gh p').textContent = d ? `${c} of ${d} watched` : 'Still to come'; m.hidden = !d; m.textContent = c === d ? 'Hold to clear all' : 'Hold to mark all' });
}
const match = o => { const q = $('q').value.trim().toLowerCase(); return !(q && !(o.t + ' ' + o.y).toLowerCase().includes(q) || ui.kind && (ui.kind === 'Movie') !== (o.k === 'Movie') || ui.show && seen.has(o.id) !== (ui.show === 'seen')) };
let spy; const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting && spy !== e.target.dataset.g) { spy = e.target.dataset.g; all('#sky button').forEach((b, k) => b.classList.toggle('at', k == spy)) } }, { rootMargin: '-25% 0px -70% 0px' });
/* the viewer's own pictures: kept in this browser's storage, never uploaded */
const own = {}, face = o => own[o.id] ? `<img class="own" src="${own[o.id]}" alt="" draggable="false">` : Poster(o);
const thumb = b => { const o = L[b.dataset.p]; b.innerHTML = own[o.id] ? face(o) : Poster(o).split('<div')[0].replace('0 0 400 600', '40 10 318 415') };
const store = (mode, f) => new Promise((ok, no) => { const q = indexedDB.open('mwl-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => no(q.error); q.onsuccess = () => { const t = q.result.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => { q.result.close(); ok(r) }; t.onerror = t.onabort = () => { q.result.close(); no(t.error) } } });
const hold = (id, buf) => { if (own[id]) URL.revokeObjectURL(own[id]); if (buf) own[id] = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })); else delete own[id] };
const redo = o => all(`.th[data-p="${o.i}"]`).forEach(thumb);
(async () => { try { const ks = [], q = await store('readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const k = c.result; if (k) { ks.push([k.key, k.value]); k.continue() } } }); ks.forEach(([k, v]) => hold(k, v)); L.forEach(o => own[o.id] && redo(o)) } catch {} })();
async function shrink(file) {
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try { await im.decode(); const k = Math.min(1, 700 / im.naturalWidth, 1050 / im.naturalHeight), c = document.createElement('canvas'); c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .84)); return await b.arrayBuffer() } finally { URL.revokeObjectURL(u) }
}

/* posters in the list are drawn only when they come near the screen */
const lazy = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) { lazy.unobserve(e.target); thumb(e.target) } }, { rootMargin: '700px 0px' });
function draw() {
  const G = groups(), most = Math.max(...G.map(g => g.l.length)); let n = 0, found = 0;
  $('sky').innerHTML = G.map((g, i) => `<button data-g="${i}" style="--h:${22 + g.l.length / most * 62}%"><i></i></button>`).join('');
  io.disconnect(); spy = undefined;
  $('list').innerHTML = G.map((g, gi) => {
    const h = g.l.map(o => { n++; if (!match(o)) return ''; found++;
      return `<label class="it" for="c${o.i}" data-i="${o.i}"><button class="th" data-p="${o.i}" aria-label="Open the poster for ${esc(o.t)}"></button><span><b>${esc(o.t)}</b><small>${n}. ${o.k}, ${out(o) ? o.y : 'opens ' + o.w}</small></span><input type="checkbox" id="c${o.i}" ${seen.has(o.id) ? 'checked' : ''} ${out(o) ? '' : 'disabled'} aria-label="Watched ${esc(o.t)}"></label>` }).join('');
    return h && `<section class="era" data-g="${gi}" id="g${gi}"><div class="gh"><h2>${g.n}</h2><div><p></p><button></button></div></div><div class="grid">${h}</div></section>` }).join('');
  $('empty').hidden = !!found;
  for (const k of ['view', 'kind', 'show']) all('button', $(k)).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === ui[k]));
  const q = $('q').value.trim(), f = [q && `“${q}”`, ui.kind && (ui.kind === 'Movie' ? 'movies' : 'series and specials'), ui.show && (ui.show === 'seen' ? 'watched' : 'not watched')].filter(Boolean);
  $('on').hidden = !f.length; $('on').firstElementChild.textContent = `${found} title${found === 1 ? '' : 's'}: ${f.join(', ')}`; $('res').textContent = `Show ${found} title${found === 1 ? '' : 's'}`;
  $('snd').innerHTML = `<svg class="i" viewBox="0 0 24 24"><path d="M3 9v6h4l6 5V4L7 9z"/>${ui.snd ? '<path d="M16.5 8.5a5 5 0 010 7M19 5.5a9 9 0 010 13"/>' : '<path d="M17 9l5 6M22 9l-5 6"/>'}</svg>`; $('snd').setAttribute('aria-label', ui.snd ? 'Turn sound off' : 'Turn sound on');
  stats(); all('.era').forEach(e => io.observe(e)); lazy.disconnect(); all('.th').forEach(e => lazy.observe(e));
}
const set = o => { Object.assign(ui, o); save('mwl-ui', ui); draw() };
const wide = () => { $('q').value = ''; set({ kind: '', show: '' }) };

/* ---------- marking ---------- */
function mark(list, on, { quiet, log = true } = {}) {
  list = list.filter(o => out(o) && seen.has(o.id) !== on); if (!list.length) return [];
  const r0 = rank(pctOf()), full = eras.map(g => { const [a, b] = tally(g.l); return b && a === b });
  list.forEach(o => on ? seen.add(o.id) : seen.delete(o.id)); if (log) hist.push({ list, on });
  save('mwl-seen', [...seen]); list.forEach(o => { const c = $('c' + o.i); if (c) c.checked = on }); stats();
  if (on && !quiet) {
    const g = eras.find((g, i) => { const [a, b] = tally(g.l); return b && a === b && !full[i] }), r1 = rank(pctOf());
    if (g) setTimeout(banner, 420, g.n + ' complete'); else if (r1 !== r0) setTimeout(banner, 420, r1);
  }
  return list;
}
function undo() { const h = hist.pop(); $('toast').hidden = true; if (!h) return; mark(h.list, !h.on, { log: false, quiet: true }); if (ui.show) draw(); snd.off(); return h }
function one(o, on, at) {
  mark([o], on);
  if (on) { hit(at.x, at.y); fly(at, o); const r = $('c' + o.i)?.closest('.it'); if (r) again(r, 'lit', 620) } else snd.off();
  if (ui.show) { setTimeout(draw, 480); toast(on ? 'Moved to watched' : 'Moved to not watched') }
}
$('list').addEventListener('change', e => { const c = e.target; if (c.type === 'checkbox') one(L[c.id.slice(1)], c.checked, mid(c)) });
$('did').onclick = e => { const o = L[$('go').dataset.i], at = mid(e.currentTarget), wait = o.e !== spot ? 420 : 0; city?.to(o.e); setTimeout(() => { one(o, true, at); toast(`${o.t} watched`); const n = nextUp(); if (n) setTimeout(() => city?.to(n.e), 900) }, calm ? 0 : wait) };

/* swipe a row on a phone */
let sw, stopClick = 0;
$('list').addEventListener('pointerdown', e => { const r = e.target.closest('.it'); if (e.pointerType !== 'mouse' && r && out(L[r.dataset.i])) sw = { r, x: e.clientX, y: e.clientY, dx: 0 } });
addEventListener('pointermove', e => { if (!sw) return; const dx = e.clientX - sw.x; if (!sw.on && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - sw.y)) { sw.on = true; sw.r.classList.add('drag') } if (sw.on) { sw.dx = dx; sw.r.style.setProperty('--sx', Math.max(-130, Math.min(130, dx)) + 'px') } });
const swEnd = e => { if (!sw) return; const { r, dx, on } = sw; sw = null; r.classList.remove('drag'); r.style.removeProperty('--sx'); if (on) { stopClick = Date.now(); if (e.type === 'pointerup' && Math.abs(dx) > 80) { const o = L[r.dataset.i]; one(o, !seen.has(o.id), mid($('c' + o.i))) } } };
addEventListener('pointerup', swEnd); addEventListener('pointercancel', swEnd);
$('list').addEventListener('click', e => { if (Date.now() - stopClick < 350) { e.preventDefault(); e.stopPropagation() } }, true);

/* hold to confirm */
let hd;
const holdable = e => e.target.closest?.('.gh button, .hold');
const fire = b => {
  if (b.id === 'reset') { const l = L.filter(o => seen.has(o.id)); if (l.length) { mark(l, false); draw(); toast(`${l.length} cleared`); snd.off() } return }
  const from = mid(b), g = groups()[b.closest('.era').dataset.g], [a, d] = tally(g.l), on = a < d, l = mark(g.l, on);
  if (ui.show) draw(); toast(on ? `${l.length} marked as watched` : `${l.length} cleared`); on ? l.slice(0, 16).forEach((o, i) => setTimeout(() => fly(from, o), i * 40)) : snd.off();
};
addEventListener('pointerdown', e => { const b = holdable(e); if (!b || e.button) return; const t0 = performance.now(); let last = 0; hd = { b };
  const st = t => { if (hd?.b !== b) return; const u = Math.min(1, (t - t0) / 650); b.style.setProperty('--h', u); if (u - last > .12) { last = u; tone(200 + u * 500, .05, 'square', .03) } if (u < 1) return requestAnimationFrame(st); hd = null; b.style.removeProperty('--h'); fire(b) }; requestAnimationFrame(st) });
const letGo = () => { if (hd) { hd.b.style.removeProperty('--h'); toast('Keep holding until it fills', false); hd = null } };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
addEventListener('contextmenu', e => { if (holdable(e)) e.preventDefault() });
addEventListener('click', e => { const b = holdable(e); if (b && e.detail === 0) fire(b) }); // keyboard

/* ---------- the city as a timeline ---------- */
const smooth = calm ? 'auto' : 'smooth';
function jump(i) { if (!$('c' + i)) { $('q').value = ''; set({ kind: '', show: '', view: 'r' }) } const r = $('c' + i).closest('.it'); r.scrollIntoView({ block: 'center', behavior: smooth }); r.classList.add('pick'); setTimeout(() => r.classList.remove('pick'), 3200) }
const toEra = e => { if (ui.view !== 'r' || !$('g' + e)) { $('q').value = ''; set({ view: 'r', kind: '', show: '' }) } $('g' + e).scrollIntoView({ behavior: smooth }) };
const enter = async (e, o) => { snd.tap(); if (city) { city.to(e); await city.dive(e) } o ? jump(o.i) : toEra(e); setTimeout(() => city?.rise(), 700) };
if (city) {
  city.onera = e => { spot = e; eraTag(); if (st) snd.tick() };
  let st = null; const S = $('stage');
  S.addEventListener('pointerdown', e => { if (e.button) return; st = { x: e.clientX, y: e.clientY, l: e.clientX, t: performance.now(), v: 0 } });
  addEventListener('pointermove', e => { if (!st) return; if (!st.on && Math.abs(e.clientX - st.x) > 6) { st.on = city.held = true; S.classList.add('held'); $('tip').hidden = true } if (st.on) { const n = performance.now(), d = e.clientX - st.l; st.v = st.v * .6 + d / Math.max(1, n - st.t) * .4; st.l = e.clientX; st.t = n; city.nudge(d) } });
  const end = e => { if (!st) return; const s = st; st = null; city.held = false; S.classList.remove('held'); if (s.on) { if (performance.now() - s.t < 80) city.fling(s.v) } else if (e.type === 'pointerup' && Math.abs(e.clientY - s.y) < 8) { const p = city.pick(e.clientX, e.clientY); if (p) enter(p.e, fine ? p.o : null) } };
  addEventListener('pointerup', end); addEventListener('pointercancel', end);
  S.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { e.preventDefault(); city.nudge(-e.deltaX) } }, { passive: false });
  if (fine) { $('top').addEventListener('pointermove', e => { city.look(e.clientX / innerWidth - .5, .5 - e.clientY / innerHeight); if (st?.on) return; const o = e.target.id === 'city' && city.pick(e.clientX, e.clientY)?.o, t = $('tip'); t.hidden = !o; if (o) { t.textContent = `${o.t}, ${out(o) ? o.y : o.w}`; t.style.left = Math.max(160, Math.min(innerWidth - 160, e.clientX)) + 'px'; t.style.top = e.clientY + 'px' } }); $('top').addEventListener('pointerleave', () => $('tip').hidden = true) }
  new IntersectionObserver(e => city.run(e[0].isIntersecting)).observe(S);
}
$('era').onclick = () => enter(spot);
$('go').onclick = e => { const i = e.currentTarget.dataset.i; if (i !== '') { const o = L[i]; enter(o.e, o) } };
const home = () => { snd.tap(); const n = nextUp(); if (n) city?.to(n.e); scrollTo({ top: 0, behavior: smooth }) };
$('mini').onclick = $('home').onclick = home;

/* drag a finger along the small skyline to run through the eras */
let sc = null; const SK = $('sky');
const scrub = e => { const b = SK.children, r = SK.getBoundingClientRect(), i = Math.max(0, Math.min(b.length - 1, Math.floor((e.clientX - r.left) / r.width * b.length))); const g = groups()[i], [c, d] = tally(g.l), t = $('tag'); t.hidden = false; t.textContent = `${g.n}, ${c} of ${d}`; const w = t.offsetWidth / 2 + 12; t.style.left = Math.max(w, Math.min(innerWidth - w, mid(b[i]).x)) + 'px'; if (sc === null || sc === i) { sc = i; return } sc = i; snd.tick(); if (!$('g' + i)) wide(); $('g' + i).scrollIntoView() };
SK.addEventListener('pointerdown', e => { if (e.button) return; SK.setPointerCapture(e.pointerId); sc = -1; scrub(e) });
SK.addEventListener('pointermove', e => { if (sc !== null) scrub(e); else if (fine) { scrub(e); sc = null } });
for (const t of ['pointerup', 'pointercancel', 'pointerleave']) SK.addEventListener(t, () => { sc = null; $('tag').hidden = true });
SK.addEventListener('click', e => { const b = e.target.closest('button'); if (e.detail === 0 && b) { if (!$('g' + b.dataset.g)) wide(); $('g' + b.dataset.g).scrollIntoView() } });

/* deal the posters again */
Poster.mix = ui.mix || 0;
$('mix').onclick = () => { snd.hit(2); ui.mix = Poster.mix = (Poster.mix + 1 + (Math.random() * 40 | 0)) % 997; save('mwl-ui', ui); openPoster(big); draw() };

/* find and filter */
$('find').onclick = () => { snd.tap(); overlay($('findD')); if (fine) $('q').focus(); else document.activeElement.blur() };
for (const k of ['view', 'kind', 'show']) $(k).onclick = e => { const v = e.target.dataset.v; if (v !== undefined) { snd.tap(); set({ [k]: v }) } };
$('q').oninput = draw; $('q').onkeydown = e => { if (e.key === 'Enter') $('res').click() }; $('undo').onclick = undo; $('clear').onclick = wide;
$('res').onclick = () => { snd.tap(); $('findD').close(); document.querySelector('main').scrollIntoView({ behavior: smooth }) };
$('snd').onclick = () => { set({ snd: !ui.snd }); snd.hit(3) };

/* no pinch zoom: Safari on iPhone ignores the viewport setting */
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault() }, { passive: false });

/* status bar: red over the city, black over the list */
const tint = () => { const s = $('top').getBoundingClientRect().bottom <= 60; if (tint.s === s) return; tint.s = s; document.documentElement.classList.toggle('stuck', s); document.querySelector('meta[name=theme-color]').content = s ? '#0b0709' : '#c40d18' };
addEventListener('scroll', tint, { passive: true }); tint();

/* ---------- pick for me: a row of posters that lands on one ---------- */
let won, spinT = [];
const pool = () => { const l = ready.filter(o => !seen.has(o.id)), k = l.filter(o => !ui.kind || (ui.kind === 'Movie') === (o.k === 'Movie')); return k.length ? k : l };
const overlay = d => { d.append($('toast'), $('ban'), cv); d.showModal() }; // a modal dialog covers what is outside it
function spin() {
  const l = pool(); spinT.forEach(clearTimeout); spinT = []; if (!l.length) return $('spinD').close();
  if (!$('spinD').open) overlay($('spinD'));
  won = l[Math.random() * l.length | 0]; const N = 26, row = Array.from({ length: N }, () => l[Math.random() * l.length | 0]); row[N - 3] = won;
  const s = $('strip'); s.className = ''; s.innerHTML = row.map((o, k) => `<div class="poster" style="--k:${k}">${face(o)}</div>`).join(''); $('spinM').textContent = `Choosing from ${l.length} you have not watched`;
  ['sAgain', 'sMark'].forEach(i => $(i).disabled = true);
  const pw = s.firstElementChild.offsetWidth + 14, end = -(N - 3) * pw, dur = calm ? 1 : 3400; s.getAnimations().forEach(a => a.cancel());
  s.animate([{ transform: 'translateX(0)' }, { transform: `translateX(${end - 22}px)`, offset: .94 }, { transform: `translateX(${end}px)` }], { duration: dur, easing: 'cubic-bezier(.1,.7,.12,1)', fill: 'forwards' });
  if (!calm) for (let i = 0; i < 22; i++) spinT.push(setTimeout(snd.tick, dur * (i / 22) ** 2.2));
  spinT.push(setTimeout(() => { s.classList.add('done'); s.children[N - 3].classList.add('win'); $('spinM').textContent = `Tonight: ${won.t}`; snd.win(); buzz([20, 40, 40]); rain(50, ['#ffd61f', '#e0121e', '#fff']); ['sAgain', 'sMark'].forEach(i => $(i).disabled = false) }, dur));
}
$('spin').onclick = $('sAgain').onclick = spin;
$('sMark').onclick = e => { mark([won], true); const m = mid(e.currentTarget); hit(m.x, m.y - 90, 120); $('sMark').disabled = true; $('spinM').textContent = `${won.t} is marked as watched` };

/* ---------- one title, large ---------- */
let big; const official = o => 'https://www.imdb.com/find/?s=tt&q=' + encodeURIComponent(o.t.replace(/ S\d$/, '') + (/ S[2-9]$/.test(o.t) ? '' : ' ' + o.y));
function showState() { const s = seen.has(big.id); $('pMark').textContent = s ? 'Mark as not watched' : 'Watched it'; $('pMark').classList.toggle('k', s); $('pMark').disabled = !out(big); if (!out(big)) $('pMark').textContent = 'Opens ' + big.w }
function openPoster(o) { big = o; snd.tap(); $('pBig').innerHTML = `<div class="poster">${face(o)}</div>`; $('pOff').href = official(o); $('pDel').hidden = !own[o.id]; $('pAdd').textContent = own[o.id] ? 'Change picture' : 'Use my own picture'; showState(); if (!$('posterD').open) overlay($('posterD')) }
$('list').addEventListener('click', e => { const b = e.target.closest('.th'); if (b) { e.preventDefault(); openPoster(L[b.dataset.p]) } });
$('pAdd').onclick = () => $('pFile').click();
$('pFile').onchange = async e => { const f = e.target.files[0], o = big; e.target.value = ''; if (!f) return; try { const b = await shrink(f); await store('readwrite', s => s.put(b, o.id)); hold(o.id, b); navigator.storage?.persist?.().catch(() => {}); redo(o); snd.hit(4); if (big === o) openPoster(o) } catch { toast('That picture could not be saved', false) } };
$('pDel').onclick = async () => { const o = big; try { await store('readwrite', s => s.delete(o.id)); hold(o.id); redo(o); openPoster(o) } catch { toast('That picture could not be removed', false) } };
$('pMark').onclick = () => { const on = !seen.has(big.id), m = mid($('pBig')); mark([big], on); if (on) hit(m.x, m.y, 170); else snd.off(); showState() };

/* ---------- swipe ---------- */
let dq = [], dh = [], busy = false;
const card = () => $('pile').lastElementChild;
function pile() {
  $('dN').textContent = dq.length ? `${dq.length} left to check` : 'That was the last one';
  $('pile').innerHTML = dq.slice(0, 3).map((o, k) => `<div class="poster" style="transform:translateY(${k * -13}px) scale(${1 - k * .055}) rotate(${[0, 2.5, -2.5][k]}deg)">${face(o)}<em>Watched</em><em class="no">Not yet</em></div>`).reverse().join('') || '<div class="fin d">Every title is checked</div>';
  ['dYes', 'dNo'].forEach(i => $(i).disabled = !dq.length); $('dUn').disabled = !dh.length;
}
function openDeck() { const p = new Set(pool()); dq = groups().flatMap(g => g.l).filter(o => p.has(o)); dh = []; pile(); overlay($('deckD')) }
function throwCard(yes) {
  if (busy || !dq.length) return; busy = true; const c = card(), o = dq[0], m = mid($('pile'));
  c.classList.remove('drag'); c.classList.add('out'); c.querySelector(yes ? 'em' : '.no').style.opacity = 1; void c.offsetWidth; c.style.transform = `translate(${yes ? 130 : -130}vw,-60px) rotate(${yes ? 28 : -28}deg)`;
  if (yes) { mark([o], true); hit(m.x, m.y, 170) } else { tone(240, .13, 'triangle', .15, 120); buzz(8) }
  dh.push({ o, yes }); setTimeout(() => { dq.shift(); busy = false; pile() }, calm ? 0 : 280);
}
$('deck').onclick = () => { snd.tap(); openDeck() };
$('dYes').onclick = () => throwCard(true); $('dNo').onclick = () => throwCard(false);
$('dUn').onclick = () => { if (busy) return; const h = dh.pop(); if (!h) return; if (h.yes) mark([h.o], false, { quiet: true }); dq.unshift(h.o); snd.off(); pile() };
let dg; const PL = $('pile');
PL.addEventListener('pointerdown', e => { const c = e.target.closest('.poster'); if (!c || c !== card() || busy || !dq.length) return; c.setPointerCapture(e.pointerId); c.classList.add('drag'); dg = { c, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0 } });
PL.addEventListener('pointermove', e => { if (!dg) return; const dx = dg.dx = e.clientX - dg.x, dy = e.clientY - dg.y, [a, b] = all('em', dg.c); dg.c.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 16}deg)`; a.style.opacity = Math.max(0, Math.min(1, dx / 80)); b.style.opacity = Math.max(0, Math.min(1, -dx / 80)) });
const dEnd = e => { if (!dg) return; const { c, dx, t } = dg; dg = null; c.classList.remove('drag'); const fast = Math.abs(dx) > 35 && Math.abs(dx) / (performance.now() - t) > .6; if (e.type === 'pointerup' && (Math.abs(dx) > 95 || fast)) throwCard(dx > 0); else { c.style.transform = ''; all('em', c).forEach(m => m.style.opacity = 0) } };
PL.addEventListener('pointerup', dEnd); PL.addEventListener('pointercancel', dEnd);
all('dialog').forEach(d => d.addEventListener('close', () => { document.body.append($('toast'), $('ban'), cv); spinT.forEach(clearTimeout); spinT = []; $('strip').innerHTML = ''; if (ui.show) draw(); const n = nextUp(); if (n) city?.to(n.e) }));
all('[data-close]').forEach(b => b.onclick = () => { snd.tap(); b.closest('dialog').close() });

addEventListener('keydown', e => {
  if ($('deckD').open) { if (e.key === 'ArrowRight') throwCard(true); if (e.key === 'ArrowLeft') throwCard(false); return }
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  const k = e.key.toLowerCase();
  if (k === '/') { e.preventDefault(); $('find').click() } else if (k === 'r' && pool().length) spin(); else if (k === 's' && pool().length) openDeck(); else if (k === 'u') undo();
});

/* ---------- progress link: one bit for each title ---------- */
const pack = () => { const b = new Uint8Array(Math.ceil(L.length / 8)); L.forEach(o => { if (seen.has(o.id)) b[o.i >> 3] |= 1 << (o.i & 7) }); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') };
const unpack = s => { try { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return ready.filter(o => b.charCodeAt(o.i >> 3) >> (o.i & 7) & 1) } catch { return [] } };
$('copy').onclick = async () => { const u = location.href.split('#')[0] + '#p=' + pack(); snd.tap(); try { await navigator.clipboard.writeText(u); toast('Progress link copied', false) } catch { prompt('Copy this link', u) } };
function incoming() {
  if (!location.hash.startsWith('#p=')) return; const l = unpack(location.hash.slice(3)), n = l.filter(o => !seen.has(o.id)).length;
  history.replaceState(null, '', location.pathname + location.search); if (!n) return toast('This progress is already here', false);
  $('imp').querySelector('p').textContent = `This link adds ${n} watched title${n > 1 ? 's' : ''}.`; $('imp').hidden = false; $('imp').scrollIntoView({ block: 'center' });
  $('impN').onclick = () => $('imp').hidden = true; $('impY').onclick = () => { $('imp').hidden = true; mark(l, true); draw(); toast(`${n} added`) };
}
addEventListener('hashchange', incoming);
addEventListener('storage', e => { if (e.key === 'mwl-seen') { seen = new Set(load('mwl-seen', [])); draw() } });

if (self !== top) { $('copy').hidden = true; document.querySelector('.move h2').textContent = 'Start over'; document.querySelector('.move p').textContent = 'Progress stays in this browser.' } // a framed page has no link of its own
draw(); { const n = nextUp(); if (n) { spot = n.e; city?.to(n.e, true); eraTag() } } incoming();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

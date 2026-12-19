{
const $ = i => document.getElementById(i), all = (s, r = document) => [...r.querySelectorAll(s)];
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
const esc = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const p2 = n => String(n).padStart(2, '0'), D = new Date(), today = `${D.getFullYear()}-${p2(D.getMonth() + 1)}-${p2(D.getDate())}`;

/* ---------- data ---------- */
const COL = [['#e0121e', '#fff'], ['#1b46c8', '#fff'], ['#ffd61f', '#0c0c0e'], ['#f4f4f6', '#0c0c0e']];
const L = [];
const eras = ERAS.map(([n, l], e) => ({ n, c: COL[e % 4], l: l.map(([t, y, k, d, w]) => { const o = { i: L.length, id: `${t} (${y})`, t, y, k, d, w, e }; L.push(o); return o }) }));
const story = STORY.map(([n, l], e) => ({ n, c: COL[e % 4], l: l.map(i => L[i]) }));
const out = o => !o.d || o.d <= today, ready = L.filter(out);
let seen = new Set(load('mwl-seen', [])), ui = { view: 'r', kind: '', show: '', snd: true, ...load('mwl-ui', {}) }, hist = [];
const tally = l => { const r = l.filter(out); return [r.filter(o => seen.has(o.id)).length, r.length] };
const groups = () => ui.view === 's' ? story : eras;
const nextUp = () => groups().flatMap(g => g.l).find(o => out(o) && !seen.has(o.id));

/* ---------- sound, made on the fly ---------- */
let ac;
const tone = (f, t, type = 'square', v = .06, to = f, at = 0) => {
  if (!ui.snd) return;
  try {
    ac ??= new (window.AudioContext || webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
    const s = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f, s); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), s + t);
    g.gain.setValueAtTime(v, s); g.gain.exponentialRampToValueAtTime(.0001, s + t); o.connect(g).connect(ac.destination); o.start(s); o.stop(s + t);
  } catch {}
};
const snd = {
  hit: n => { tone(190, .16, 'triangle', .35, 45); tone(420 * 1.06 ** Math.min(n, 14), .12, 'square', .05, 0, .03) },
  off: () => tone(260, .14, 'triangle', .16, 110), tick: () => tone(900, .025, 'square', .03), tap: () => tone(330, .05, 'triangle', .12, 240),
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .2, 'square', .06, f, i * .09))
};
const buzz = n => navigator.vibrate?.(n);

/* ---------- particles ---------- */
const cv = $('fx'), cx = cv.getContext('2d'); let bits = [], run = false;
const size = () => { const r = Math.min(devicePixelRatio || 1, 2); cv.width = innerWidth * r; cv.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0) };
addEventListener('resize', size); size();
const loop = () => {
  cx.clearRect(0, 0, innerWidth, innerHeight);
  bits = bits.filter(b => b.life-- > 0);
  for (const b of bits) {
    if (b.to) { // a spark on its way to a window
      const u = 1 - b.life / b.max, e = u * u, x = b.x + (b.to.x - b.x) * e, y = b.y + (b.to.y - b.y) * e - Math.sin(u * Math.PI) * 70;
      cx.strokeStyle = '#0c0c0e'; cx.lineWidth = 9; cx.beginPath(); cx.moveTo(b.lx ?? x, b.ly ?? y); cx.lineTo(x, y); cx.stroke();
      cx.strokeStyle = '#ffd61f'; cx.lineWidth = 5; cx.stroke(); cx.fillStyle = '#ffd61f'; cx.fillRect(x - 6, y - 6, 12, 12); b.lx = x; b.ly = y;
      if (b.life === 0) b.end?.(); continue;
    }
    b.x += b.vx; b.y += b.vy; b.vy += .55; b.a += b.va;
    cx.save(); cx.translate(b.x, b.y); cx.rotate(b.a); cx.fillStyle = b.c; cx.beginPath(); cx.moveTo(0, -b.s); cx.lineTo(b.s * .8, b.s * .7); cx.lineTo(-b.s * .6, b.s * .5); cx.fill(); cx.restore();
  }
  if (bits.length) requestAnimationFrame(loop); else { run = false; cx.clearRect(0, 0, innerWidth, innerHeight) }
};
const go = () => { if (!run) { run = true; requestAnimationFrame(loop) } };
const shards = (x, y, n = 18, f = 9) => { if (calm) return; for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = f * (.4 + Math.random()); bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, a, va: Math.random() - .5, s: 5 + Math.random() * 9, c: ['#ffd61f', '#fff', '#e0121e', '#1b46c8'][i % 4], life: 45 }) } go() };
const mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
const fly = (from, o) => {
  if (calm) return;
  const w = $('w' + o.i), m = mid(w), t = m.y > 0 && m.y < innerHeight ? w : $('mini');
  bits.push({ ...from, to: mid(t), life: 28, max: 28, end() { if (t === w) { w.classList.add('lit'); setTimeout(() => w.classList.remove('lit'), 600) } bump(); tone(1180, .09, 'square', .04, 1500) } }); go();
};
const bump = () => { const s = $('score'); s.classList.remove('bump'); void s.offsetWidth; s.classList.add('bump') };

const star = (a, b) => Array.from({ length: 32 }, (_, i) => { const r = i % 2 ? b : a - (i % 4 ? 9 : 0), t = i * Math.PI / 16; return (100 + r * Math.cos(t)).toFixed(1) + ',' + (100 + r * Math.sin(t)).toFixed(1) }).join(' ');
const WORDS = ['BAM!', 'KRAK!', 'WHAM!', 'BOOM!', 'THOOM!', 'ZAP!', 'KAPOW!']; let wi = 0, combo = 0, ct;
const hit = (x, y, host = document.body) => {
  combo++; clearTimeout(ct); ct = setTimeout(() => combo = 0, 2500);
  snd.hit(combo); buzz(combo > 2 ? [12, 30, 18] : 14); shards(x, y, 14 + Math.min(combo, 10) * 2, 8 + Math.min(combo, 8));
  const d = document.createElement('div'); d.className = 'hit';
  d.style.cssText = `left:${Math.max(100, Math.min(innerWidth - 100, x))}px;top:${Math.max(90, y)}px;--r:${wi % 2 ? 9 : -11}deg`;
  d.innerHTML = `<svg viewBox="0 0 200 200"><polygon fill="#0c0c0e" points="${star(99, 68)}"/><polygon fill="#fff" points="${star(91, 61)}"/></svg><b>${combo > 2 ? combo + 'x COMBO' : WORDS[wi % WORDS.length]}</b>`; wi++;
  if (combo > 2) d.querySelector('b').style.fontSize = '27px';
  host.append(d); setTimeout(() => d.remove(), 650);
};
const banner = t => { $('bt').textContent = t; $('ban').hidden = false; snd.win(); buzz([30, 50, 30, 50, 60]); if (!calm) { document.querySelector('main').classList.add('quake'); setTimeout(() => document.querySelector('main').classList.remove('quake'), 320) } shards(innerWidth * .2, innerHeight * .45, 40, 16); shards(innerWidth * .8, innerHeight * .4, 40, 16); clearTimeout(banner.t); banner.t = setTimeout(() => $('ban').hidden = true, 1700) };
let tt; const toast = (t, u = true) => { $('toast').firstElementChild.textContent = t; $('undo').hidden = !u; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 6000) };

/* ---------- drawing ---------- */
const RANKS = [[100, 'Legend of the city'], [80, 'Cosmic heavyweight'], [60, 'Team leader'], [40, 'Full-time hero'], [20, 'Masked vigilante'], [1, 'Rookie with powers'], [0, 'Ordinary civilian']];
const pctOf = () => { const [a, b] = tally(L); return Math.floor(a / b * 100) }, rank = p => RANKS.find(r => p >= r[0])[1];
let shownPct = 0;
$('city').innerHTML = eras.map((g, i) => `<button class="tw" data-e="${i}"><span class="wins">${g.l.map(o => `<i id="w${o.i}" data-i="${o.i}"></i>`).join('')}</span></button>`).join('');
function rail() { $('rail').innerHTML = groups().map((g, i) => `<button data-g="${i}">${g.n}<small></small></button>`).join('') }
function stats() {
  const [a, b] = tally(L), p = pctOf(), n = nextUp();
  const from = shownPct; shownPct = p; const t0 = performance.now();
  const step = t => { const u = calm ? 1 : Math.min(1, (t - t0) / 400), v = Math.round(from + (p - from) * u); $('pct').textContent = $('mini').textContent = v + '%'; if (u < 1 && shownPct === p) requestAnimationFrame(step) }; step(t0 + (from === p ? 400 : 0));
  $('rank').textContent = rank(p); $('cnt').textContent = `${a} of ${b} watched`;
  $('nl').textContent = n ? 'Up next' : 'Mission complete'; $('go').textContent = n ? n.t : 'You cleared everything that is out'; $('go').dataset.i = n ? n.i : '';
  $('spin').hidden = $('deck').hidden = a === b;
  L.forEach(o => { const c = $('w' + o.i).classList; c.toggle('on', seen.has(o.id)); c.toggle('soon', !out(o)) });
  all('.tw').forEach((e, i) => { const [c, d] = tally(eras[i].l); e.classList.toggle('full', d > 0 && c === d); e.setAttribute('aria-label', `${eras[i].n}, ${c} of ${d} watched`) });
  all('#rail button').forEach((e, i) => { const [c, d] = tally(groups()[i].l); e.style.setProperty('--p', (d ? c / d * 100 : 0) + '%'); e.classList.toggle('done', d > 0 && c === d); e.lastElementChild.textContent = `${c}/${d}` });
  all('.gh').forEach(e => { const [c, d] = tally(groups()[e.dataset.g].l), m = e.querySelector('button'); e.querySelector('p').textContent = d ? `${c} of ${d} watched` : 'Still to come'; m.hidden = !d; m.firstElementChild.textContent = c === d ? 'Hold to clear all' : 'Hold to mark all' });
}
let spy; const io = new IntersectionObserver(es => { for (const e of es) if (e.isIntersecting) {
  const i = e.target.dataset.g; if (spy === i) continue; spy = i;
  all('#rail button').forEach((b, k) => { const at = k == i; b.classList.toggle('at', at); if (at) $('rail').scrollTo({ left: b.offsetLeft - $('rail').offsetLeft - 20, behavior: calm ? 'auto' : 'smooth' }) });
  all('.tw').forEach((t, k) => t.classList.toggle('at', ui.view === 'r' && k == i));
} }, { rootMargin: '-30% 0px -65% 0px' });
function draw() {
  if ($('rail').children.length !== groups().length) rail();
  const q = $('q').value.trim().toLowerCase(); let any = false, n = 0;
  io.disconnect(); spy = undefined;
  $('list').innerHTML = groups().map((g, gi) => {
    const h = g.l.map(o => { n++;
      if (q && !(o.t + ' ' + o.y).toLowerCase().includes(q) || ui.kind && (ui.kind === 'Movie') !== (o.k === 'Movie') || ui.show && seen.has(o.id) !== (ui.show === 'seen')) return '';
      any = true; return `<label class="it" data-i="${o.i}"><span class="n">${n}</span><span><b>${esc(o.t)}</b><small>${o.k}, ${out(o) ? o.y : 'unlocks ' + o.w}</small></span><input type="checkbox" id="c${o.i}" ${seen.has(o.id) ? 'checked' : ''} ${out(o) ? '' : 'disabled'} aria-label="Watched ${esc(o.t)}"></label>` }).join('');
    return h && `<section class="era" data-g="${gi}" id="g${gi}"><div class="gh" data-g="${gi}" style="--c:${g.c[0]};--t:${g.c[1]}"><div><h2>${g.n}</h2><p></p></div><button><span></span></button></div><div class="grid">${h}</div></section>` }).join('');
  $('empty').hidden = any;
  for (const k of ['view', 'kind', 'show']) all('button', $(k)).forEach(b => b.setAttribute('aria-pressed', b.dataset.v === ui[k]));
  $('snd').textContent = ui.snd ? 'Sound on' : 'Sound off'; $('snd').setAttribute('aria-pressed', ui.snd);
  stats(); all('.era').forEach(e => io.observe(e));
}
const set = o => { Object.assign(ui, o); save('mwl-ui', ui); draw() };

/* ---------- marking ---------- */
function mark(list, on, { quiet, log = true } = {}) {
  list = list.filter(o => out(o) && seen.has(o.id) !== on); if (!list.length) return [];
  const r0 = rank(pctOf()), full = eras.map(g => { const [a, b] = tally(g.l); return b && a === b });
  list.forEach(o => on ? seen.add(o.id) : seen.delete(o.id)); if (log) hist.push({ list, on });
  save('mwl-seen', [...seen]); list.forEach(o => { const c = $('c' + o.i); if (c) c.checked = on }); stats();
  if (on && !quiet) {
    const g = eras.find((g, i) => { const [a, b] = tally(g.l); return b && a === b && !full[i] }), r1 = rank(pctOf());
    if (g) banner(g.n + ' complete'); else if (r1 !== r0) banner('New rank: ' + r1);
  }
  return list;
}
function undo() { const h = hist.pop(); $('toast').hidden = true; if (!h) return; mark(h.list, !h.on, { log: false, quiet: true }); if (ui.show) draw(); snd.off(); return h }
function one(o, on, at) {
  mark([o], on);
  if (on) { hit(at.x, at.y); fly(at, o) } else snd.off();
  if (ui.show) { setTimeout(draw, 380); toast(on ? 'Moved to watched' : 'Moved to not watched') }
}
$('list').addEventListener('change', e => { const c = e.target; if (c.type === 'checkbox') one(L[c.id.slice(1)], c.checked, mid(c)) });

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
  const g = groups()[b.closest('.gh').dataset.g], [a, d] = tally(g.l), on = a < d, l = mark(g.l, on);
  if (ui.show) draw(); toast(on ? `${l.length} marked as watched` : `${l.length} cleared`); on ? l.slice(0, 24).forEach((o, i) => setTimeout(() => fly(mid(b), o), i * 35)) : snd.off();
};
addEventListener('pointerdown', e => { const b = holdable(e); if (!b || e.button) return; const t0 = performance.now(); let last = 0; hd = { b };
  const st = t => { if (hd?.b !== b) return; const u = Math.min(1, (t - t0) / 650); b.style.setProperty('--h', u * 100 + '%'); if (u - last > .12) { last = u; tone(200 + u * 500, .05, 'square', .03) } if (u < 1) return requestAnimationFrame(st); hd = null; b.style.removeProperty('--h'); fire(b) }; requestAnimationFrame(st) });
const letGo = () => { if (hd) { hd.b.style.removeProperty('--h'); toast('Keep holding until it fills', false); hd = null } };
addEventListener('pointerup', letGo); addEventListener('pointercancel', letGo);
addEventListener('contextmenu', e => { if (holdable(e)) e.preventDefault() });
addEventListener('click', e => { const b = holdable(e); if (b && e.detail === 0) fire(b) }); // keyboard

/* ---------- moving around ---------- */
const smooth = calm ? 'auto' : 'smooth';
function jump(i) { let c = $('c' + i); if (!c) { $('q').value = ''; set({ kind: '', show: '', view: 'r' }); c = $('c' + i) } const r = c.closest('.it'); r.scrollIntoView({ block: 'center', behavior: smooth }); setTimeout(() => { r.classList.add('pick'); c.focus({ preventScroll: true }) }, 350); setTimeout(() => r.classList.remove('pick'), 2800) }
$('go').onclick = e => { const i = e.currentTarget.dataset.i; if (i !== '') { snd.tap(); jump(+i) } };
$('city').onclick = e => { const b = e.target.closest('.tw'); if (!b) return; snd.tap(); if (fine && e.target.dataset.i) return jump(+e.target.dataset.i); if (ui.view !== 'r' || !$('g' + b.dataset.e)) { $('q').value = ''; set({ view: 'r', kind: '', show: '' }) } $('g' + b.dataset.e).scrollIntoView({ behavior: smooth }) };
$('rail').onclick = e => { const b = e.target.closest('button'); if (!b) return; snd.tap(); if (!$('g' + b.dataset.g)) { $('q').value = ''; set({ kind: '', show: '' }) } $('g' + b.dataset.g).scrollIntoView({ behavior: smooth }) };
$('mini').onclick = () => { snd.tap(); scrollTo({ top: 0, behavior: smooth }) };
for (const k of ['view', 'kind', 'show']) $(k).onclick = e => { const v = e.target.dataset.v; if (v === undefined) return; snd.tap(); set({ [k]: v }) };
$('q').oninput = draw; $('undo').onclick = undo;
$('snd').onclick = () => { set({ snd: !ui.snd }); snd.hit(1) };

/* no pinch zoom: Safari on iPhone ignores the viewport setting */
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault() }, { passive: false });

/* status bar: red over the city, black under the era bar */
const tint = () => { const s = $('top').getBoundingClientRect().bottom <= 60; if (tint.s === s) return; tint.s = s; document.documentElement.classList.toggle('stuck', s); document.querySelector('meta[name=theme-color]').content = s ? '#0c0c0e' : '#e0121e' };
addEventListener('scroll', tint, { passive: true }); tint();

/* pointer play: the city shifts, cards tilt, buttons lean */
if (fine && !calm) {
  $('top').addEventListener('pointermove', e => { const x = e.clientX / innerWidth - .5, y = e.clientY / 500 - .5; all('[data-depth]').forEach(d => { d.style.setProperty('--px', -x * d.dataset.depth + 'px'); d.style.setProperty('--py', -y * d.dataset.depth / 3 + 'px') }); const i = e.target.dataset.i, t = $('tip'); t.hidden = i === undefined; if (i !== undefined) { const o = L[i]; t.textContent = `${o.t}, ${out(o) ? o.y : o.w}`; t.style.left = Math.max(150, Math.min(innerWidth - 150, e.clientX)) + 'px'; t.style.top = e.clientY + 'px' } });
  $('top').addEventListener('pointerleave', () => $('tip').hidden = true);
  let lean; const reset = () => { if (lean) for (const k of ['--rx', '--ry', '--mx', '--my']) lean.style.removeProperty(k); lean = null };
  addEventListener('pointermove', e => { const t = e.target.closest?.('.it,.btn'); if (t !== lean) reset(); if (!t) return; lean = t; const r = t.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; if (t.matches('.btn')) { t.style.setProperty('--mx', x * 10 + 'px'); t.style.setProperty('--my', y * 6 + 'px') } else { t.style.setProperty('--ry', x * 12 + 'deg'); t.style.setProperty('--rx', -y * 12 + 'deg') } });
}

/* ---------- spin ---------- */
let won, spinT = [];
const pool = () => { const l = ready.filter(o => !seen.has(o.id)), k = l.filter(o => !ui.kind || (ui.kind === 'Movie') === (o.k === 'Movie')); return k.length ? k : l };
const overlay = d => { d.append($('toast'), $('ban'), cv); d.showModal() }; // a modal dialog covers what is outside it
function spin() {
  const l = pool(); spinT.forEach(clearTimeout); spinT = []; if (!l.length) return $('spinD').close();
  if (!$('spinD').open) overlay($('spinD'));
  won = l[Math.random() * l.length | 0]; const N = 34, row = Array.from({ length: N }, () => l[Math.random() * l.length | 0]); row[N - 2] = won;
  const s = $('strip'); s.innerHTML = row.map(o => `<div>${esc(o.t)}</div>`).join(''); $('spinM').textContent = 'Spinning';
  ['sAgain', 'sGo', 'sMark'].forEach(i => $(i).disabled = true);
  const end = -(N - 3) * 90, dur = calm ? 1 : 2900; s.getAnimations().forEach(a => a.cancel());
  s.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${end - 26}px)`, offset: .93 }, { transform: `translateY(${end}px)` }], { duration: dur, easing: 'cubic-bezier(.12,.75,.2,1)', fill: 'forwards' });
  if (!calm) for (let i = 0; i < 24; i++) spinT.push(setTimeout(snd.tick, dur * (i / 24) ** 2.1));
  spinT.push(setTimeout(() => { s.children[N - 2].classList.add('win'); $('spinM').textContent = `${won.k}, ${won.y}`; snd.win(); buzz([20, 40, 40]); const m = mid(document.querySelector('.reel')); shards(m.x, m.y, 46, 15); ['sAgain', 'sGo', 'sMark'].forEach(i => $(i).disabled = false) }, dur));
}
$('spin').onclick = $('sAgain').onclick = spin;
$('sGo').onclick = () => { $('spinD').close(); jump(won.i) };
$('sMark').onclick = e => { mark([won], true); const m = mid(e.currentTarget); hit(m.x, m.y - 60, $('spinD')); $('sMark').disabled = true; $('spinM').textContent = 'Marked as watched' };

/* ---------- swipe mode ---------- */
let dq = [], dh = [], busy = false;
function pile() {
  $('dN').textContent = dq.length ? `${dq.length} left to check` : 'That was the last one';
  $('pile').innerHTML = dq.slice(0, 3).map((o, k) => { const c = eras[o.e].c; return `<div class="card" style="--c:${c[0]};--t:${c[1]};z-index:${3 - k};transform:rotate(${[0, 3, -4][k]}deg) scale(${1 - k * .03})"><p>${o.k}, ${o.y}</p><div class="big">${esc(o.t)}</div><div class="num">${o.i + 1}</div><em>SEEN IT!</em><em class="no">NOT YET</em></div>` }).reverse().join('') || `<div class="card"><p></p><div class="big">Every title is checked</div><p>Press Finish to see your city.</p></div>`;
  ['dYes', 'dNo'].forEach(i => $(i).disabled = !dq.length); $('dUn').disabled = !dh.length;
}
function openDeck() { dq = groups().flatMap(g => g.l).filter(o => pool().includes(o)); dh = []; pile(); overlay($('deckD')) }
function throwCard(yes) {
  if (busy || !dq.length) return; busy = true; const c = $('pile').lastElementChild, o = dq[0];
  c.classList.remove('drag'); c.classList.add('out'); c.querySelector(yes ? 'em' : '.no').style.opacity = 1; void c.offsetWidth; c.style.transform = `translate(${yes ? 130 : -130}vw,-40px) rotate(${yes ? 35 : -35}deg)`;
  if (yes) { mark([o], true); const m = mid($('pile')); hit(m.x, m.y, $('deckD')) } else { tone(240, .13, 'triangle', .15, 120); buzz(8) }
  dh.push({ o, yes }); setTimeout(() => { dq.shift(); busy = false; pile() }, calm ? 0 : 260);
}
$('deck').onclick = () => { snd.tap(); openDeck() };
$('dYes').onclick = () => throwCard(true); $('dNo').onclick = () => throwCard(false);
$('dUn').onclick = () => { if (busy) return; const h = dh.pop(); if (!h) return; if (h.yes) mark([h.o], false, { quiet: true }); dq.unshift(h.o); snd.off(); pile() };
let dg;
$('pile').addEventListener('pointerdown', e => { const c = e.target.closest('.card'); if (!c || c !== $('pile').lastElementChild || busy || !dq.length) return; c.setPointerCapture(e.pointerId); c.classList.add('drag'); dg = { c, x: e.clientX, y: e.clientY, t: performance.now(), dx: 0 } });
$('pile').addEventListener('pointermove', e => { if (!dg) return; const dx = dg.dx = e.clientX - dg.x, dy = e.clientY - dg.y, [a, b] = all('em', dg.c); dg.c.style.transform = `translate(${dx}px,${dy}px) rotate(${dx / 14}deg)`; a.style.opacity = Math.max(0, Math.min(1, dx / 90)); b.style.opacity = Math.max(0, Math.min(1, -dx / 90)) });
const dEnd = e => { if (!dg) return; const { c, dx, t } = dg; dg = null; c.classList.remove('drag'); const fast = Math.abs(dx) > 35 && Math.abs(dx) / (performance.now() - t) > .6; if (e.type === 'pointerup' && (Math.abs(dx) > 95 || fast)) throwCard(dx > 0); else { c.style.transform = ''; all('em', c).forEach(m => m.style.opacity = 0) } };
$('pile').addEventListener('pointerup', dEnd); $('pile').addEventListener('pointercancel', dEnd);
all('dialog').forEach(d => d.addEventListener('close', () => { document.body.append($('toast'), $('ban'), cv); spinT.forEach(clearTimeout); spinT = []; if (ui.show) draw() }));
all('[data-close]').forEach(b => b.onclick = () => { snd.tap(); b.closest('dialog').close() });

addEventListener('keydown', e => {
  if ($('deckD').open) { if (e.key === 'ArrowRight') throwCard(true); if (e.key === 'ArrowLeft') throwCard(false); return }
  if ($('spinD').open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input[type=search]')) return;
  const k = e.key.toLowerCase();
  if (k === '/') { e.preventDefault(); $('q').focus() } else if (k === 'r' && pool().length) spin(); else if (k === 's' && pool().length) openDeck(); else if (k === 'u') undo();
});

/* ---------- progress link: one bit for each title ---------- */
const pack = () => { const b = new Uint8Array(Math.ceil(L.length / 8)); L.forEach(o => { if (seen.has(o.id)) b[o.i >> 3] |= 1 << (o.i & 7) }); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') };
const unpack = s => { try { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return ready.filter(o => b.charCodeAt(o.i >> 3) >> (o.i & 7) & 1) } catch { return [] } };
$('copy').onclick = async () => { const u = location.href.split('#')[0] + '#p=' + pack(); snd.tap(); try { await navigator.clipboard.writeText(u); toast('Progress link copied', false) } catch { prompt('Copy this link', u) } };
function incoming() {
  if (!location.hash.startsWith('#p=')) return; const l = unpack(location.hash.slice(3)), n = l.filter(o => !seen.has(o.id)).length;
  history.replaceState(null, '', location.pathname + location.search); if (!n) return toast('This progress is already here', false);
  $('imp').firstElementChild.textContent = `This link adds ${n} watched title${n > 1 ? 's' : ''}.`; $('imp').hidden = false; $('imp').scrollIntoView({ block: 'center' });
  $('impN').onclick = () => $('imp').hidden = true; $('impY').onclick = () => { $('imp').hidden = true; mark(l, true); draw(); toast(`${n} added`) };
}
addEventListener('hashchange', incoming);
addEventListener('storage', e => { if (e.key === 'mwl-seen') { seen = new Set(load('mwl-seen', [])); draw() } });

if (self !== top) { $('copy').hidden = true; document.querySelector('.move h2').textContent = 'Start over'; document.querySelector('.move p').textContent = 'Progress stays in this browser.' } // a framed page has no link of its own
draw(); incoming();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

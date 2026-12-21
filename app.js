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
let seen = new Set(load('mwl-seen', [])), ui = { ...load('mwl-ui', {}), kind: '', show: '' }; ui.view ||= 'r'; ui.snd ??= true; let hist = [];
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
const snd = { on: () => { tone(392, .3, 'triangle', .14); tone(587, .4, 'triangle', .1, 0, .07) }, off: () => tone(300, .16, 'triangle', .12, 200), tick: () => tone(740, .03, 'triangle', .07), win: () => [392, 494, 587, 784].forEach((f, i) => tone(f, .5, 'triangle', .11, 0, i * .1)) };
const buzz = n => navigator.vibrate?.(n), mid = e => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 } };
let tt; const toast = (t, u = true) => { const d = $('sheet').open ? $('sheet') : document.body; d.append($('toast')); $('toast').firstElementChild.textContent = t; $('undo').hidden = !u; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 4500) };
const info = o => `${o.k}, ${out(o) ? o.y : 'opens ' + o.w}`;

/* ---------- your own pictures: kept in this browser, never uploaded ---------- */
const own = {};
const store = (mode, f) => new Promise((ok, no) => { const q = indexedDB.open('mwl-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => no(q.error); q.onsuccess = () => { const t = q.result.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => { q.result.close(); ok(r) }; t.onerror = t.onabort = () => { q.result.close(); no(t.error) } } });
const hold = (id, buf) => { if (own[id]) URL.revokeObjectURL(own[id]); if (buf) own[id] = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })); else delete own[id] };
async function shrink(file) {
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try { await im.decode(); const k = Math.min(1, 700 / im.naturalWidth, 1050 / im.naturalHeight), c = document.createElement('canvas'); c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .84)); return await b.arrayBuffer() } finally { URL.revokeObjectURL(u) }
}

const pic = o => own[o.id] ? `<img src="${own[o.id]}" alt="" draggable="false">` : '';
(async () => { try { const ks = []; await store('readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const k = c.result; if (k) { ks.push([k.key, k.value]); k.continue() } } }); ks.forEach(([k, v]) => hold(k, v)); if (ks.length) draw() } catch {} })();

/* ---------- the tower: 212 windows, filled from the ground up ---------- */
const TIERS = [[14, 6], [10, 9], [6, 7]], CW = 22, CH = 18, BASE = 500, win = [];
{
  const R = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" class="${c}"/>`; let y = BASE, n = 0, body = '', panes = '';
  TIERS.forEach(([c, r], t) => {
    const w = c * CW + 20, x = 164 - w / 2, h = r * CH + 10; y -= h; body += R(x, y, w, h + 1, 'b');
    for (let k = 0; k < r; k++) for (let q = 0; q < c; q++) { if (!t && !k && q > 4 && q < 9) continue; const o = L[n++]; if (!o) continue; win[o.i] = { x: x + 10 + q * CW + CW / 2, y: y + h - 6 - k * CH - CH / 2 }; panes += `<rect id="w${o.i}" x="${win[o.i].x - 7}" y="${win[o.i].y - 6}" width="14" height="12"/>` }
  });
  body += R(118, y - 20, 92, 21, 'b') + R(160, y - 62, 8, 43, 'b') + R(140, BASE - 18, 48, 18, 'd');
  const far = [[-400, 210, 90], [-300, 150, 70], [-222, 250, 60], [-150, 180, 74], [-66, 290, 62], [12, 210, 50], [262, 250, 60], [330, 330, 58], [398, 190, 80], [486, 270, 64], [560, 160, 90], [660, 230, 80]];
  $('svg').innerHTML = far.map(([x, h, w]) => R(x, BASE - h, w, h, 'f')).join('') + body + `<g>${panes}</g><rect id="cur" width="22" height="20" visibility="hidden"/>`;
}
const point = o => { const p = win[o.i], c = $('cur'), m = $('svg').getScreenCTM(), t = $('tag'); c.setAttribute('x', p.x - 11); c.setAttribute('y', p.y - 10); c.setAttribute('visibility', 'visible'); t.innerHTML = `<b>${esc(o.t)}</b> ${out(o) ? o.y : o.w}`; t.hidden = false; const w = t.offsetWidth / 2 + 12; t.style.left = Math.max(w, Math.min(innerWidth - w, p.x * m.a + m.e)) + 'px'; t.style.top = p.y * m.d + m.f - 22 + 'px' };
const unpoint = () => { $('tag').hidden = true; $('cur').setAttribute('visibility', 'hidden') };
const pulse = (l, d = 0) => l.forEach((o, i) => setTimeout(() => { const e = $('w' + o.i); e.classList.remove('new'); void e.getBoundingClientRect(); e.classList.add('new') }, i * d));

/* slide a finger over the windows, let go to open that title */
{
  const S = $('stage'); let on = false, cur;
  const at = e => { const m = $('svg').getScreenCTM(), x = (e.clientX - m.e) / m.a, y = (e.clientY - m.f) / m.d; let b = null, d = 34 ** 2; L.forEach(o => { const p = win[o.i], q = (p.x - x) ** 2 + (p.y - y) ** 2; if (q < d) { d = q; b = o } }); return b };
  const move = e => { const o = at(e); if (o === cur) return; cur = o; if (o) { point(o); if (on) { snd.tick(); buzz(5) } } else unpoint() };
  S.addEventListener('pointerdown', e => { if (e.button || picking) return; on = true; cur = undefined; move(e) });
  addEventListener('pointermove', e => { if (picking) return; if (on || fine && S.contains(e.target)) move(e); else if (cur) { cur = undefined; unpoint() } });
  addEventListener('pointerup', () => { if (!on) return; on = false; const o = cur; cur = undefined; unpoint(); if (o) open(o) });
  addEventListener('pointercancel', () => { on = false; cur = undefined; unpoint() });
}

/* a light runs over the dark windows and stops on one */
let picking = false;
const pool = () => ready.filter(o => !seen.has(o.id));
function pick() {
  const l = pool(); if (picking || !l.length) return; go('tower'); const won = l[Math.random() * l.length | 0]; if (calm) return open(won, true);
  picking = true; let i = 0; const n = Math.min(20, l.length * 3);
  const step = () => { const last = i++ >= n; point(last ? won : l[Math.random() * l.length | 0]); snd.tick(); if (last) { snd.win(); buzz([20, 40, 30]); setTimeout(() => { picking = false; unpoint(); open(won, true) }, 1100) } else setTimeout(step, 45 + (i / n) ** 3 * 260) }; step();
}

/* ---------- drawing ---------- */
function stats() {
  const [a, b] = tally(L), n = nextUp();
  $('count').firstElementChild.textContent = a; $('count').lastElementChild.textContent = `of ${b} watched`;
  $('nx').firstElementChild.textContent = n ? `Up next, ${n.k.toLowerCase()} from ${n.y}` : 'All done'; $('nx').lastElementChild.textContent = n ? n.t : 'You have watched everything that is out'; $('did').hidden = $('pick').hidden = !n;
  L.forEach(o => { const c = $('w' + o.i).classList; c.toggle('on', seen.has(o.id)); c.toggle('soon', !out(o)) });
  all('.era').forEach(e => { const g = groups()[e.dataset.g], [c, d] = tally(g.l); e.classList.toggle('full', d > 0 && c === d); e.querySelector('.eh span').textContent = d ? `${c} of ${d}` : 'Soon'; e.querySelector('.eh i').style.width = (d ? c / d * 100 : 0) + '%'; const m = e.querySelector('.hold'); if (m) { m.hidden = !d; m.textContent = c === d ? 'Hold to clear all' : 'Hold to mark all' } });
}
const busyFilter = () => $('q').value.trim() || ui.kind || ui.show;
const match = o => { const q = $('q').value.trim().toLowerCase(); return !(q && !(o.t + ' ' + o.y).toLowerCase().includes(q) || ui.kind && (ui.kind === 'Movie') !== (o.k === 'Movie') || ui.show && seen.has(o.id) !== (ui.show === 'seen')) };
let opened = new Set(); { const n = nextUp(); const g = groups().find(g => g.l.includes(n)); if (g) opened.add(g.n) }
function draw() {
  const f = busyFilter(); let n = 0, any = false;
  $('eras').innerHTML = groups().map((g, gi) => {
    const isOpen = f || opened.has(g.n), rows = g.l.map(o => { n++; if (!match(o)) return ''; any = true; return !isOpen ? 'x' : `<label class="it" for="c${o.i}" data-i="${o.i}">${pic(o)}<span><b>${esc(o.t)}</b><small>${info(o)}</small></span><button class="inf" aria-label="Details for ${esc(o.t)}"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9.5"/><path d="M12 11v6M12 6.6v2"/></svg></button><input type="checkbox" id="c${o.i}" ${seen.has(o.id) ? 'checked' : ''} ${out(o) ? '' : 'disabled'} aria-label="Watched ${esc(o.t)}"></label>` }).join('');
    return rows && `<section class="era" data-g="${gi}"><h2><button class="eh" aria-expanded="${!!isOpen}"><b>${g.n}</b><span></span>${f ? '' : '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5l8 8 8-8"/></svg>'}<i></i></button></h2>${isOpen ? `<div>${rows}</div>${f ? '' : '<button class="hold"></button>'}` : ''}</section>` }).join('');
  $('empty').hidden = any; for (const k of ['view', 'kind', 'show']) $(k).value = ui[k];
  $('snd').textContent = ui.snd ? 'Turn sound off' : 'Turn sound on'; stats();
}
const set = o => { Object.assign(ui, o); save('mwl-ui', ui); draw() };

/* ---------- marking ---------- */
function mark(list, on, { quiet, log = true } = {}) {
  list = list.filter(o => out(o) && seen.has(o.id) !== on); if (!list.length) return [];
  const full = eras.map(g => { const [a, b] = tally(g.l); return b && a === b });
  list.forEach(o => on ? seen.add(o.id) : seen.delete(o.id)); if (log) hist.push({ list, on });
  save('mwl-seen', [...seen]); list.forEach(o => { const c = $('c' + o.i); if (c) c.checked = on }); stats();
  if (!quiet) { if (on) { snd.on(); buzz(12); pulse(list, 30) } else snd.off() }
  if (on && !quiet) { const g = eras.find((g, i) => { const [a, b] = tally(g.l); return b && a === b && !full[i] }); if (g) setTimeout(() => { snd.win(); pulse(g.l, 45); toast(`${g.n} is complete`, false) }, 500) }
  return list;
}
function undo() { const h = hist.pop(); $('toast').hidden = true; if (!h) return; mark(h.list, !h.on, { log: false, quiet: true }); snd.off(); if (ui.show) draw(); if ($('sheet').open) state() }
function one(o, on) { mark([o], on); if (ui.show) { setTimeout(draw, 350); toast(on ? 'Moved to watched' : 'Moved to not watched') } }
$('undo').onclick = undo;
$('eras').addEventListener('change', e => { if (e.target.type === 'checkbox') one(L[e.target.id.slice(1)], e.target.checked) });
$('eras').addEventListener('click', e => {
  const i = e.target.closest('.inf'), h = e.target.closest('.eh'); if (i) { e.preventDefault(); return open(L[i.closest('.it').dataset.i]) }
  if (h && !busyFilter()) { const s = h.closest('.era'), g = groups()[s.dataset.g].n; opened.has(g) ? opened.delete(g) : opened.add(g); snd.tick(); const y = s.getBoundingClientRect().top, k = s.dataset.g; draw(); const t = document.querySelector(`.era[data-g="${k}"]`); scrollBy(0, t.getBoundingClientRect().top - y); t.querySelector('.eh').focus({ preventScroll: true }) }
});
$('did').onclick = () => { const o = nextUp(); if (o) { mark([o], true); toast(`${o.t} watched`) } };
$('pick').onclick = pick; $('nx').onclick = () => { const o = nextUp(); if (o) open(o) };

/* swipe a row on a phone */
let sw, stopClick = 0;
$('eras').addEventListener('pointerdown', e => { const r = e.target.closest('.it'); if (e.pointerType !== 'mouse' && r && out(L[r.dataset.i])) sw = { r, x: e.clientX, y: e.clientY, dx: 0 } });
addEventListener('pointermove', e => { if (!sw) return; const dx = e.clientX - sw.x; if (!sw.on && Math.abs(dx) > 12 && Math.abs(dx) > Math.abs(e.clientY - sw.y)) { sw.on = true; sw.r.classList.add('drag') } if (sw.on) { sw.dx = dx; sw.r.style.setProperty('--sx', Math.max(-130, Math.min(130, dx)) + 'px') } });
const swEnd = e => { if (!sw) return; const { r, dx, on } = sw; sw = null; r.classList.remove('drag'); r.style.removeProperty('--sx'); if (on) { stopClick = Date.now(); if (e.type === 'pointerup' && Math.abs(dx) > 80) { const o = L[r.dataset.i]; one(o, !seen.has(o.id), mid($('c' + o.i))) } } };
addEventListener('pointerup', swEnd); addEventListener('pointercancel', swEnd);
$('eras').addEventListener('click', e => { if (Date.now() - stopClick < 350) { e.preventDefault(); e.stopPropagation() } }, true);

/* hold to confirm */
let hd;
const fire = b => {
  if (b.id === 'reset') { const l = mark([...L], false); if (l.length) { draw(); toast(`${l.length} cleared`) } return }
  const g = groups()[b.closest('.era').dataset.g], [a, d] = tally(g.l), on = a < d, l = mark(g.l, on); toast(on ? `${l.length} marked as watched` : `${l.length} cleared`);
};
addEventListener('pointerdown', e => { const b = e.target.closest?.('.hold'); if (!b || e.button) return; const t0 = performance.now(); hd = b; const st = t => { if (hd !== b) return; const u = Math.min(1, (t - t0) / 650); b.style.setProperty('--h', u * 100 + '%'); if (u < 1) return requestAnimationFrame(st); hd = null; b.style.removeProperty('--h'); fire(b) }; requestAnimationFrame(st) });
const letGo = () => { if (hd) { hd.style.removeProperty('--h'); hd = null; toast('Keep holding until it fills', false) } };
addEventListener('pointerup', letGo); addEventListener('pointercancel', () => { if (hd) { hd.style.removeProperty('--h'); hd = null } });
addEventListener('contextmenu', e => { if (e.target.closest?.('.hold, #stage, #pile')) e.preventDefault() });
addEventListener('click', e => { const b = e.target.closest?.('.hold'); if (b && e.detail === 0) fire(b) });

/* ---------- one title ---------- */
let cur; const imdb = o => 'https://www.imdb.com/find/?s=tt&q=' + encodeURIComponent(o.t.replace(/ S\d$/, '') + (/ S[2-9]$/.test(o.t) ? '' : ' ' + o.y));
function state() { const s = seen.has(cur.id); $('sM').disabled = !out(cur); $('sM').textContent = !out(cur) ? 'Opens ' + cur.w : s ? 'Mark as not watched' : 'Watched it'; $('sM').classList.toggle('k', s); $('sP').innerHTML = pic(cur); $('sP').hidden = $('sD').hidden = !own[cur.id]; $('sA').textContent = own[cur.id] ? 'Change my picture' : 'Add my own picture' }
function open(o, tonight) { cur = o; $('sT').textContent = o.t; $('sI').textContent = (tonight ? 'Tonight: ' : '') + `${tonight ? info(o).toLowerCase() : info(o)}, number ${o.i + 1}`; $('sL').href = imdb(o); state(); $('toast').hidden = true; if (!$('sheet').open) $('sheet').showModal() }
const shut = () => $('sheet').close();
$('sX').onclick = shut; $('sheet').onclick = e => { if (e.target === $('sheet')) shut() }; $('sheet').onclose = () => document.body.append($('toast'));
$('sM').onclick = () => { const on = !seen.has(cur.id), o = cur; shut(); setTimeout(() => one(o, on), 180) };
$('sA').onclick = () => $('sF').click();
$('sF').onchange = async e => { const f = e.target.files[0], o = cur; e.target.value = ''; if (!f) return; try { const b = await shrink(f); await store('readwrite', s => s.put(b, o.id)); hold(o.id, b); navigator.storage?.persist?.().catch(() => {}); draw(); if (cur === o) state() } catch { toast('That picture could not be saved', false) } };
$('sD').onclick = async () => { const o = cur; try { await store('readwrite', s => s.delete(o.id)); hold(o.id); draw(); state() } catch { toast('That picture could not be removed', false) } };

/* ---------- swipe ---------- */
let dq = [], dh = [], busy = false; const PL = $('pile'), card = () => PL.lastElementChild;
function pile() {
  $('dN').textContent = dq.length ? `${dq.length} left to check` : '';
  PL.innerHTML = dq.slice(0, 2).map((o, k) => `<div class="card c${o.i % 3} ${own[o.id] ? 'ph' : ''}" ${k ? 'style="transform:scale(.94) translateY(26px)"' : ''}>${pic(o)}<p>${info(o)}</p><b class="${o.t.length > 24 ? 'l' : ''}">${esc(o.t)}</b><em>Watched</em><em class="no">Not yet</em></div>`).reverse().join('') || '<p class="fin">Every title is checked.</p>';
  $('dYes').disabled = $('dNo').disabled = !dq.length; $('dUn').disabled = !dh.length;
}
const deal = () => { const p = new Set(pool()); dq = eras.flatMap(g => g.l).filter(o => p.has(o)); dh = []; pile() };
function toss(yes) {
  if (busy || !dq.length) return; busy = true; const c = card(), o = dq[0]; c.classList.remove('drag'); c.querySelector(yes ? 'em' : '.no').style.opacity = 1; void c.offsetWidth; c.style.transition = 'transform .32s ease-in'; c.style.transform = `translate(${yes ? 130 : -130}vw,0) rotate(${yes ? 14 : -14}deg)`;
  if (yes) mark([o], true); else { snd.off(); buzz(6) } dh.push({ o, yes }); setTimeout(() => { dq.shift(); busy = false; pile() }, calm ? 0 : 260);
}
$('dYes').onclick = () => toss(true); $('dNo').onclick = () => toss(false);
$('dUn').onclick = () => { if (busy) return; const h = dh.pop(); if (!h) return; if (h.yes) mark([h.o], false); dq.unshift(h.o); pile() };
let dg;
PL.addEventListener('pointerdown', e => { const c = e.target.closest('.card'); if (!c || c !== card() || busy) return; c.setPointerCapture(e.pointerId); c.classList.add('drag'); dg = { c, x: e.clientX, t: performance.now(), dx: 0 } });
PL.addEventListener('pointermove', e => { if (!dg) return; const dx = dg.dx = e.clientX - dg.x, [a, b] = all('em', dg.c); dg.c.style.transform = `translateX(${dx}px) rotate(${dx / 24}deg)`; a.style.opacity = Math.max(0, Math.min(1, dx / 80)); b.style.opacity = Math.max(0, Math.min(1, -dx / 80)) });
const dEnd = e => { if (!dg) return; const { c, dx, t } = dg; dg = null; c.classList.remove('drag'); const fast = Math.abs(dx) > 35 && Math.abs(dx) / (performance.now() - t) > .6; if (e.type === 'pointerup' && (Math.abs(dx) > 95 || fast)) toss(dx > 0); else { c.style.transform = ''; all('em', c).forEach(m => m.style.opacity = 0) } };
PL.addEventListener('pointerup', dEnd); PL.addEventListener('pointercancel', dEnd);

/* ---------- the three screens ---------- */
let here = 'tower'; const ys = {};
function go(v) {
  if (v === here) return; ys[here] = scrollY; here = v; $('toast').hidden = true; unpoint();
  all('.view').forEach(e => e.hidden = e.id !== v); document.body.className = 'v-' + v; document.documentElement.classList.toggle('dark', v !== 'tower');
  document.querySelector('meta[name=theme-color]').content = v === 'tower' ? '#d5121d' : '#111013'; tabs(); if (v === 'swipe') deal(); scrollTo(0, ys[v] || 0);
}
const tabs = () => all('#dock button').forEach(b => b.setAttribute('aria-current', b.dataset.v === here ? 'page' : 'false'));
$('dock').onclick = e => { const b = e.target.closest('button'); if (!b || picking) return; snd.tick(); if (b.dataset.v === here) scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); else go(b.dataset.v) };
for (const k of ['view', 'kind', 'show']) $(k).onchange = e => set({ [k]: e.target.value });
$('q').oninput = draw; $('q').onkeydown = e => { if (e.key === 'Enter') e.target.blur() };
$('snd').onclick = () => { set({ snd: !ui.snd }); snd.on() };

/* no pinch zoom: Safari on iPhone ignores the viewport setting */
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1) e.preventDefault() }, { passive: false });
addEventListener('keydown', e => {
  if ($('sheet').open || e.metaKey || e.ctrlKey || e.altKey || e.target.matches('input[type=search],select')) return; const k = e.key.toLowerCase();
  if (here === 'swipe' && k === 'arrowright') toss(true); else if (here === 'swipe' && k === 'arrowleft') toss(false); else if (k === '/') { e.preventDefault(); go('list'); $('q').focus() } else if (k === 'r') pick(); else if (k === 'u') undo();
});

/* ---------- progress link: one bit for each title ---------- */
const pack = () => { const b = new Uint8Array(Math.ceil(L.length / 8)); L.forEach(o => { if (seen.has(o.id)) b[o.i >> 3] |= 1 << (o.i & 7) }); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') };
const unpack = s => { try { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return ready.filter(o => b.charCodeAt(o.i >> 3) >> (o.i & 7) & 1) } catch { return [] } };
$('copy').onclick = async () => { const u = location.href.split('#')[0] + '#p=' + pack(); snd.tick(); try { await navigator.clipboard.writeText(u); toast('Progress link copied', false) } catch { prompt('Copy this link', u) } };
function incoming() {
  if (!location.hash.startsWith('#p=')) return; const l = unpack(location.hash.slice(3)), n = l.filter(o => !seen.has(o.id)).length;
  history.replaceState(null, '', location.pathname + location.search); if (!n) return toast('This progress is already here', false);
  $('imp').querySelector('p').textContent = `This link adds ${n} watched title${n > 1 ? 's' : ''}.`; $('imp').hidden = false; go('list'); scrollTo(0, 0);
  $('impN').onclick = () => $('imp').hidden = true; $('impY').onclick = () => { $('imp').hidden = true; mark(l, true); draw(); toast(`${n} added`) };
}
addEventListener('hashchange', incoming);
addEventListener('storage', e => { if (e.key === 'mwl-seen') { seen = new Set(load('mwl-seen', [])); draw() } });

if (self !== top) $('copy').hidden = true; // a framed page has no link of its own
tabs(); draw(); incoming();
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

/* Marvel watch list. The titles and the lists are in data.js */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], root = document.documentElement;
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, FINE = matchMedia('(hover:hover) and (pointer:fine)').matches, EASE = 'cubic-bezier(.22,.8,.24,1)';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), ti = t => esc(t).replace(/Vol\. /g, 'Vol.&#160;').replace(/\S*-\S*/g, '<nobr>$&</nobr>');
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch { setTimeout(toast, 80, 'This did not save. The phone may be out of space', false) } };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; let TODAY = day();
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), away = d => Math.round((Date.parse(d + 'T12:00') - Date.parse(TODAY + 'T12:00')) / 864e5);

/* ---------- titles and lists ---------- */
const T = TITLES.map(([t, y, k, d, w, f], i) => {
  const id = `${t} (${y})`; let c = ART.substr(i * 2, 2); if (c.length < 2) { let h = 7; for (const x of id) h = (h * 31 + x.charCodeAt(0)) % 9973; c = 'rntvgocswy'[h % 10] + 'abcdefghij'[(h / 10 | 0) % 10] }
  return { i, id, t, y, k, d, w, f: f || (d && k === 'Movie' ? day(new Date(Date.parse(d + 'T12:00') - 2592e5)) : d), a: `art s-${c[0]} k-${c[1]}` } // f: the first day it can be marked. Cinemas here open a film up to three days before the US date
});
/* one color for each list on the Progress page */
const TINT = ['#d9121f', '#e07a00', '#1660d8', '#0a8a8f', '#7a33d6', '#c2246e'], USE = '005123415230415203415203142503142503'; // which of the six each list takes, in the order of LISTS
const LS = LISTS.map(([id, name, sec, gs], i) => { const g = gs.map(([n, l]) => ({ n, l: l.map(i => T[i]) })); return { id, name, sec, g, all: g.flatMap(x => x.l), c: TINT[USE[i] ?? i % 6] } }), LID = Object.fromEntries(LS.map(l => [l.id, l]));
const tidy = v => ({ ...(/^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(v?.d) && { d: v.d }), ...([1, 2, 3, 4, 5].includes(v?.r) && { r: v.r }), ...(+v?.n && { n: +v.n }) }); // a date, a rating and the moment of marking, and nothing else
const read = () => { const s = load('mwl-seen', []), l = load('mwl-log', {}); return [new Set(Array.isArray(s) ? s.filter(x => typeof x === 'string') : []), Object.fromEntries(Object.entries(Array.isArray(l) ? {} : Object(l)).map(([k, v]) => [k, tidy(v)]))] };
let [seen, log] = read(), ui = { list: 'mcu', ...load('mwl-first', {}), f: '' }, hist = [];
if (!LID[ui.list]) ui.list = 'mcu';
const keep = () => save('mwl-first', { list: ui.list }), isOn = o => seen.has(o.id), out = o => !o.d || o.d <= TODAY || isOn(o), may = o => out(o) || o.f <= TODAY, next = l => l.find(o => out(o) && !isOn(o));
const tally = l => { const r = l.filter(out); return [r.filter(isOn).length, r.length] }, count = l => { const [a, b] = tally(l); return !b ? 'Coming' : b > 1 && a === b ? `All ${b} watched` : `${a} of ${b}` };
const told = l => count(l).replace(/^\d.*/, '$& watched');
const exact = o => / \d+,/.test(o.w), sub = o => `${o.k}, ${out(o) ? o.y : o.w}`;
const num = o => exact(o) ? [away(o.d), away(o.d) === 1 ? 'day' : 'days'] : /^\d+$/.test(o.w) ? [o.w, 'no date'] : [o.w.slice(0, 3), o.w.slice(-4)]; // how far off a title is: 20 days, Mar 2027, 2027

/* ---------- your own pictures: kept in this browser, never uploaded ---------- */
const own = {};
const store = (mode, f) => new Promise((ok, no) => { const q = indexedDB.open('mwl-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => no(q.error); q.onsuccess = () => { const t = q.result.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => { q.result.close(); ok(r) }; t.onerror = t.onabort = () => { q.result.close(); no(t.error) } } });
const picOf = async o => (await store('readonly', s => s.get(o.id))).result || null; // the saved picture, or null
const hold = (id, buf) => { if (own[id]) URL.revokeObjectURL(own[id]); if (buf) own[id] = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })); else delete own[id] };
async function shrink(file) {
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try { await im.decode(); const k = Math.min(1, 700 / im.naturalWidth, 1050 / im.naturalHeight), c = document.createElement('canvas'); c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .84)); return await b.arrayBuffer() } finally { URL.revokeObjectURL(u) }
}
const pics = (async () => { try { const ks = []; await store('readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const k = c.result; if (k) { ks.push([k.key, k.value]); k.continue() } } }); ks.forEach(([k, v]) => hold(k, v)); return ks.length } catch { return 0 } })();
/* pairs of [title, picture or null]: saved together, then drawn where they show */
async function setPics(ps) {
  await store('readwrite', s => ps.forEach(([o, b]) => b ? s.put(b, o.id) : s.delete(o.id))); ps.forEach(([o, b]) => hold(o.id, b));
  if (cov) { ps.forEach(([o]) => { const c = $(`.cl[data-i="${o.i}"] .cw`); if (c) c.innerHTML = cover(o) }); $('#cl').textContent = tallyPics(); dock() } else { if (D.open && cur) fill(); render(true) }
}

/* ---------- drawing a cover ---------- */
const CH = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789 &'’.:!?*-,/+()", WEAK = /^(THE|OF|AND|IN|A|ON|TO|&)$/, LONE = /^(\d|S\d|II|III|X)$/;
const WC = [526, 510, 531, 530, 478, 421, 562, 534, 252, 447, 530, 434, 702, 538, 571, 496, 571, 524, 480, 481, 526, 500, 732, 513, 506, 486, 448, 389, 439, 446, 437, 447, 448, 405, 437, 448, 124, 564, 206, 206, 223, 233, 264, 431, 373, 250, 223, 274, 524, 366, 366]; // letter widths of the cover face, in thousandths of an em
const WB = [515, 490, 509, 506, 457, 399, 538, 509, 253, 440, 506, 422, 691, 513, 549, 479, 549, 503, 461, 466, 499, 481, 716, 493, 480, 469, 435, 366, 422, 432, 425, 432, 436, 388, 424, 436, 113, 550, 206, 201, 217, 222, 262, 417, 369, 240, 217, 275, 518, 377, 377]; // and of the face on the big card
/* Every way to break a title into lines is tried once: the largest setting wins, and a line that ends on "the" or a number left alone counts against it.
   z is the letter size as a share of the box width, for a box h times as high as it is wide */
function lay(t, W, h, cap) {
  const w = t.toUpperCase().split(' '), len = s => [...s].reduce((a, c) => a + 2 + (W[CH.indexOf(c)] ?? 560), 0) / 1000; let best;
  for (let m = 0; m < 1 << w.length - 1; m++) {
    const L = [[w[0]]]; w.forEach((x, i) => { if (i) m >> i - 1 & 1 ? L.push([x]) : L.at(-1).push(x) });
    const s = L.map(l => l.join(' ')), ws = s.map(len), top = Math.max(...ws), z = Math.min(cap, 1 / top, h / (.92 * L.length)); let q = z - (top - Math.min(...ws)) / top * .03;
    L.forEach((l, i) => { if (i < L.length - 1 && WEAK.test(l.at(-1))) q -= .04; if (l.slice(0, -1).some(x => x.endsWith(':'))) q -= .05; if (i && l.length < 2 && LONE.test(l[0])) q -= 9 });
    if (!best || q > best.q) best = { q, z, s }
  }
  return { z: Math.floor(best.z * 1000) / 1000, l: best.s.length, h: best.s.map(esc).join('<br>') }
}
const cover = o => { if (own[o.id]) return `<span class="cv pic"><img src="${own[o.id]}" alt="" draggable="false"></span>`; const x = o.c ||= lay(o.t, WC, .78, .4); return `<span class="cv ${o.a}" aria-hidden="true"><b style="--z:${x.z}">${x.h}</b></span>` };
const big = o => { const x = o.b ||= lay(o.t, WB, .71, .36); return `<b class="big" style="--z:${x.z};--l:${x.l}">${x.h}</b>` };
const IC = { back: '<path d="M15 4l-8 8 8 8"/>', down: '<path d="M5 9l7 7 7-7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" stroke-width="2.8"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', star: '<path d="M12 3.600l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 17l-5.200 2.800 1-5.900-4.300-4.100 5.900-.8z"/>' };
const ic = (n, c = '') => `<svg class="i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const tick = o => `<button class="ck" data-a="toggle" role="checkbox" aria-checked="${isOn(o)}" aria-label="Watched ${esc(o.t)}"></button>`;
const share = l => { const [a, b] = tally(l); return a ? Math.max(2.5, a / b * 100).toFixed(1) : 0 }, bar = (l, tint) => `<span class="bar" data-bar="${l.id}" style="--p:${share(l.all)}%${tint ? `;--c:${l.c}` : ''}"><i></i></span>`;
const five = o => [1, 2, 3, 4, 5].map(n => `<button data-a="rate" data-n="${n}" aria-label="${n} of 5" aria-pressed="${log[o.id]?.r === n}" class="${(log[o.id]?.r || 0) >= n ? 'on' : ''}">${ic('star')}</button>`).join(''), stars = o => `<div class="stars" data-i="${o.i}" role="group" aria-label="Your rating">${five(o)}</div>`;
const seg = (names, i, act) => `<div class="seg" role="group" style="--n:${names.length};--i:${i}">${names.map((n, k) => `<button data-a="${act}" data-n="${k}" aria-pressed="${k === i}">${n}</button>`).join('')}</div>`;

/* ---------- Watch: Up next, Coming, Progress ---------- */
const WATCH = ['Up next', 'Coming', 'Progress'], SECT = [['main', 'Main'], ['world', 'Worlds'], ['hero', 'Heroes']], SHOW = [['', 'All'], ['left', 'To watch'], ['seen', 'Watched']];
let tab = 0, part = 0, sect = 0, page = null, cov = false, q = '', full = false; // where you are: tab, part of Watch, part of Lists, open list, its covers, search text, the whole diary
const WIDE = new Set(['every', 'all', 'story']), FIRST = ['xmen', 'raimi', 'street', 'verse', 'series', 'mcu', 'sony', 'amazing', 'blade', 'four', 'shield', 'young', 'dd', 'gr', 'pun', 'toons', 'home', 'hulk0', 'early'];
/* Under the big card: the next title of every other list you started, the latest first, then a few lists to start. A list that only shares titles with the
   main one does not count as started, no title shows twice, and the rows keep their places until the page is opened again */
let held = null;
function queue() {
  const m = LID[ui.list], n = next(m.all), used = new Set(n ? [n] : []);
  if (held?.m !== m) {
    const base = new Set((WIDE.has(m.id) ? LID.mcu : m).all), worlds = new Set(LS.filter(l => l.sec === 'world' && l !== m).flatMap(l => l.all)), at = o => log[o.id]?.n || Date.parse(log[o.id]?.d) || 0, on = [], off = [];
    for (const l of LS) {
      if (l === m || WIDE.has(l.id) || !next(l.all)) continue; const mine = l.all.filter(o => isOn(o) && !base.has(o) && !(l.id === 'series' && worlds.has(o)));
      if (mine.length >= (l.sec === 'hero' ? 3 : 1)) on.push([l, Math.max(...mine.map(at))]); else if (FIRST.includes(l.id)) off.push(l)
    }
    held = { m, on: on.sort((a, b) => b[1] - a[1]).map(x => x[0]), off: off.sort((a, b) => FIRST.indexOf(a.id) - FIRST.indexOf(b.id)), fresh: true }
  }
  const rows = ls => ls.map(l => ({ l, n: next(l.all) })).filter(x => x.n && !used.has(x.n) && used.add(x.n)), on = rows(held.on); let off = rows(held.off);
  if (held.fresh) { off = off.slice(0, 4); held.off = off.map(x => x.l); held.fresh = false } return { m, n, on, off }
}
function hero(m, n) {
  const o = n || m.all.filter(x => !out(x)).sort(byDate)[0]; if (!o) return `<section class="hero done" data-l="${m.id}"><div><h2>${ti(m.name)} is complete</h2><p>All ${m.all.length} watched</p></div><button class="btn" data-a="choose">Choose another list</button></section>`;
  const [a, b] = n ? [] : num(o), side = n || ticked(o) ? tick(o) : `<span class="left"><b>${a}</b>${b}</span>`, name = `aria-label="${esc(o.t)}, details"`;
  return own[o.id] ? `<section class="hero own" data-l="${m.id}" data-i="${o.i}"><img src="${own[o.id]}" alt=""><button class="op" data-a="open" ${name}><span class="tb">${cover(o)}</span><span class="nm"><b>${ti(o.t)}</b><span class="st">${sub(o)}</span></span></button>${side}</section>`
    : `<section class="hero wide ${o.a}" data-l="${m.id}" data-i="${o.i}"><button class="op" data-a="open" ${name}>${big(o)}<span class="st">${sub(o)}</span></button>${side}</section>`
}
const nx = ({ l, n }) => { const [a, b] = tally(l.all); return `<div class="nx" data-l="${l.id}" data-i="${n.i}"><button class="rw" data-a="open"><span class="tb">${cover(n)}</span><span class="tx"><b>${ti(n.t)}</b><small>${ti(l.name)}, ${a ? `${b - a} left` : `${b} title${b === 1 ? '' : 's'}`}</small>${a ? bar(l) : ''}</span></button>${tick(n)}</div>` };
const first = () => { const m = LID[ui.list]; return `${m.name}, ${count(m.all)}. Choose another list` }; // what a screen reader says for the line under the card
const lastFile = () => { const d = saved().d; return /^\d{4}-/.test(d) ? `Last one ${MON[d.slice(5, 7) - 1]} ${+d.slice(8)}` : 'None yet' };
const byDate = (a, b) => a.d.localeCompare(b.d);
const PANE = [
  () => { const { m, n, on, off } = queue(); return `${hero(m, n)}<button class="ml" data-a="choose" aria-label="${esc(first())}"><span><b><span>${ti(m.name)}</span>${ic('down')}</b><small data-cnt="${m.id}">${count(m.all)}</small></span>${bar(m)}</button>${remind()}${on.map(nx).join('')}${off.length ? `<h2 class="new">Start something new</h2>${off.map(nx).join('')}` : ''}<button class="btn gr more" data-a="tab" data-n="1">All lists</button>` },
  () => {
    const [f, ...r] = T.filter(o => !out(o)).sort(byDate); if (!f) return '<p class="none">Nothing new is announced right now.</p>'; const [a, b] = num(f), pic = own[f.id];
    return `<button class="cd1 ${pic ? 'own' : 'wide ' + f.a}" data-a="open" data-i="${f.i}">${pic ? `<img src="${pic}" alt=""><span class="tb">${cover(f)}</span>` : ''}<span class="n"><b>${a}</b>${b}</span><span class="t"><b>${ti(f.t)}</b>${sub(f)}</span></button>${r.map(o => soon(o, ...num(o), exact(o) ? sub(o) : o.k)).join('')}`
  },
  () => {
    const [a, b] = tally(T), rows = f => LS.filter(l => f(l) && l.id !== 'every').map(l => [l, ...tally(l.all)]).filter(x => x[2]).sort((x, y) => !x[1] - !y[1]).map(([l, x, y]) => `<button class="pr" data-a="list" data-l="${l.id}"><span><b>${ti(l.name)}</b><small class="${x === y ? 'all' : ''}">${count(l.all)}</small></span>${bar(l, true)}</button>`).join('');
    return `<p class="sum"><b>${a}</b>of ${b} watched</p>${rows(l => l.sec !== 'hero')}<h2 class="new">Heroes</h2>${rows(l => l.sec === 'hero')}`
  }
];
/* a row with a date in front: titles to come, and the diary */
const soon = (o, a, b, s, more = '') => `<button class="cm" data-a="open" data-i="${o.i}"><span class="n"><b>${a}</b>${b}</span><span class="tx"><b>${ti(o.t)}</b><small>${s}</small>${more}</span><span class="tb">${cover(o)}</span></button>`;

/* ---------- the other pages ---------- */
const card = (l, n) => `<button class="lc" data-a="list" data-l="${l.id}"><span class="fan" style="--k:${n}">${l.all.slice(0, n).map(o => `<span class="tb">${cover(o)}</span>`).join('')}</span><span class="nm"><b>${ti(l.name)}</b><small>${count(l.all)}</small></span>${bar(l)}</button>`;
const cards = i => { const l = LS.filter(x => x.sec === SECT[i][0]); return i ? `<div class="duo">${l.map(x => card(x, 2)).join('')}</div>` : l.map(x => card(x, 4)).join('') };
const about = o => sub(o) + (isOn(o) && log[o.id]?.r ? `<span class="rt" role="img" aria-label="rated ${log[o.id].r} of 5">${ic('star')}${log[o.id].r}</span>` : '');
const ticked = o => out(o) || exact(o) && may(o);
const row = o => `<div class="row" data-i="${o.i}"><button class="rw" data-a="open"><span class="tb">${cover(o)}</span><span class="tx"><b>${ti(o.t)}</b><small>${about(o)}</small></span></button>${ticked(o) ? tick(o) : exact(o) ? `<span class="in"><b>${num(o)[0]}</b>${num(o)[1]}</span>` : ''}</div>`;
const hit = o => !ui.f || isOn(o) === (ui.f === 'seen'), some = g => g.l.filter(out).length;
const inside = g => g.l.filter(hit).map(row).join('') + (ui.f || !some(g) ? '' : `<button class="hold" data-hold="${LID[page].g.indexOf(g)}">${holdText(g)}</button>`), holdText = g => { const [a, b] = tally(g.l); return a === b ? 'Hold to clear' : 'Hold to mark all' };
let folds = []; // which groups of the open list are open
const unfold = (l, o) => { const n = o || next(l.all), k = Math.max(0, l.g.findIndex(g => g.l.includes(n))); return l.g.map((g, i) => !!ui.f || l.all.length <= 14 || i === k) };
const groups = l => l.g.map((g, i) => g.l.some(hit) ? `<section class="grp" data-g="${i}"><h2><button class="gh" data-a="fold" aria-expanded="${folds[i]}"><b>${esc(g.n)}</b><small>${count(g.l)}</small>${ic('down')}</button></h2><div class="gb">${folds[i] ? inside(g) : ''}</div></section>` : '').join('') || `<p class="none">${ui.f === 'seen' ? 'Nothing watched here yet.' : 'You have watched all of it.'}</p>`;
const head = (h, more = '') => `<div class="hd"><h1>${h}</h1>${more}</div>`, backB = more => `<div class="nav"><button class="rd" data-a="back" aria-label="Back">${ic('back')}</button>${more}</div>`;
const VIEW = {
  watch: () => `${head(WATCH[part], `<button class="rd" id="luck" data-a="random" aria-label="Pick one for me" ${part ? 'hidden' : ''}>${ic('dice')}</button>`)}${seg(WATCH, part, 'part')}<div id="pane">${PANE[part]()}</div>`,
  lists: () => `${head('Lists')}${seg(SECT.map(x => x[1]), sect, 'sect')}<div id="pane">${cards(sect)}</div>`,
  search: () => `${head('Search')}<input type="search" id="q" placeholder="Title or year" aria-label="Search" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="search" value="${esc(q)}"><div id="found">${found()}</div>`,
  me() {
    const rated = T.filter(o => isOn(o) && log[o.id]?.r), k = n => tally(T.filter(o => o.k === n)), mv = k('Movie'), sr = k('Series'), avg = rated.length ? (rated.reduce((s, o) => s + log[o.id].r, 0) / rated.length).toFixed(1) : 0;
    const di = T.filter(o => isOn(o) && log[o.id]?.d).sort((x, y) => log[y.id].d.localeCompare(log[x.id].d) || (log[y.id].n || 0) - (log[x.id].n || 0)), line = o => { const [y, m, d] = log[o.id].d.split('-'), r = log[o.id].r; return soon(o, +d, MON[m - 1] + (y === TODAY.slice(0, 4) ? '' : ' ' + y), sub(o), r ? `<span class="s" role="img" aria-label="rated ${r} of 5">${[1, 2, 3, 4, 5].map(n => ic('star', n <= r ? 'on' : '')).join('')}</span>` : '') };
    return `${head('Me')}<dl class="facts"><div><dt>Movies</dt><dd>${mv[0]}<small>of ${mv[1]}</small></dd></div><div><dt>Series</dt><dd>${sr[0]}<small>of ${sr[1]}</small></dd></div><div><dt>Average rating</dt><dd>${avg}<small>${avg ? 'of 5' : 'rated so far'}</small></dd></div></dl>
    <section class="sec di"><h2>Diary</h2>${di.length ? (full ? di : di.slice(0, 12)).map(line).join('') : '<p class="fine">Titles you mark from now on show up here with their date.</p>'}${!full && di.length > 12 ? `<button class="btn gr more" data-a="diary">Show all ${di.length}</button>` : ''}</section>
    <section class="sec"><h2>Appearance</h2>${seg(LOOKS, LOOKS.indexOf(look), 'look')}</section>
    <section class="sec"><h2>Your data</h2><div class="set"><button data-a="covers">Use my own cover pictures</button>${self === top ? `<button data-a="backup">Save a backup file<small>${lastFile()}</small></button><button data-a="restore">Load a file</button><button data-a="copy">Copy my progress link</button>` : ''}<button class="bad" data-a="over">Start over</button></div><p class="fine">Progress, ratings, dates and your pictures stay in this browser. A backup file holds all of it, and Load a file brings it back here or on another phone. The link carries only what you watched and rated. Personal fan page, no link to Marvel.</p></section>`
  },
  list() {
    const l = LID[page], [, b] = tally(l.all), top = ui.list === page;
    return `${backB('<button class="tx1" data-a="covers">Covers</button>')}<h1>${ti(l.name)}</h1><p class="cnt" data-told="${l.id}">${told(l.all)}</p>${bar(l)}
    <div class="acts"><button class="btn" data-a="quick" ${next(l.all) ? '' : 'disabled'}>Quick check</button>${b ? `<button class="btn gr" data-a="lead" ${top ? 'disabled' : ''}>${top ? 'First in Up next' : 'Put first in Up next'}</button>` : ''}</div>
    ${seg(SHOW.map(x => x[1]), SHOW.findIndex(x => x[0] === ui.f), 'filter')}<div id="pane">${groups(l)}</div>`
  },
  covers: () => `${backB('')}<h1>Covers</h1><p class="cnt" id="cl">${esc(tallyPics())}</p><div class="grid">${LID[page].all.map((o, n) => `<button class="cl" data-a="cell" data-n="${n}" data-i="${o.i}"><span class="cf"><span class="cw">${cover(o)}</span></span><b>${ti(o.t)}</b></button>`).join('')}</div>`
};
/* "spiderman", "x men" and "shield" all find their titles */
const plain = s => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
function found() {
  const x = q.trim(), w = x.split(/\s+/).map(plain).filter(Boolean), new_ = [...LID.every.all].reverse(), all = [...new_.filter(out), ...new_.filter(o => !out(o)).reverse()], r = !x ? all : !w.length ? [] : all.filter(o => { const t = plain(o.t); return t.includes(w.join('')) || w.every(k => t.includes(k) || k.length > 1 && o.y.startsWith(k)) });
  return r.length ? `<p class="lead">${r.length} title${r.length === 1 ? '' : 's'}</p>${r.map(row).join('')}` : '<p class="none">No title matches that. Try one word from the name, or a year.</p>'
}
function render(quiet) {
  const y = scrollY, v = page ? cov ? 'covers' : 'list' : ['watch', 'lists', 'search', 'me'][tab], M = $('#main'); if (!quiet) held = null;
  if (quiet && document.activeElement?.id === 'q') $('#found').innerHTML = found(); else { M.className = 'v-' + v; M.innerHTML = VIEW[v](); $('#dock').hidden = !cov; if (cov) dock() }
  if (quiet) scrollTo(0, y); $$('#tabs button').forEach((b, i) => i === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'))
}
const enter = (e, d) => { if (!CALM && e) e.animate([{ opacity: 0, transform: `translateX(${d * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE }) };
function show(d) { hush(); render(); scrollTo(0, 0); if (d !== undefined) enter($('#main'), d) }
/* another part of the same page: the switch slides, only what is under it changes */
const press = (b, n) => { const g = b.parentNode; g.style.setProperty('--i', n); $$('button', g).forEach((e, k) => e.setAttribute('aria-pressed', k === n)) };
function turn(b, n, d, html) { press(b, n); hush(); scrollTo(0, 0); $('#pane').innerHTML = html; enter($('#pane'), d) }

/* ---------- moving between pages ---------- */
/* one level down is a list, or the covers of a list. Each step remembers where its parent was */
history.scrollRestoration = 'manual'; let up = [], skip = false;
const push = () => { try { history.pushState({ deep: up.length }, '') } catch {} }, here = () => ({ y: scrollY, page, cov, folds, f: ui.f });
const unwind = () => { const n = history.state?.deep; if (n) { skip = true; history.go(-n) } }; // the steps behind the page go too, so a swipe back finds nothing stale
function goTab(i) { const d = page ? -1 : Math.sign(i - tab); up = []; tab = i; page = null; cov = false; full = false; ui.f = ''; show(d); unwind() }
function goList(id, o) {
  up.push(here()); page = id; cov = false; ui.f = ''; folds = unfold(LID[id], o); show(1); push();
  const r = o && $(`.row[data-i="${o.i}"]`); if (r) { r.scrollIntoView({ block: 'center' }); r.classList.add('hit') }
}
function goCovers(id) { up.push(here()); page = id; cov = true; swap = false; at = Math.max(0, LID[id].all.findIndex(o => !own[o.id])); show(1); push() }
function back(still) { const u = up.pop(); if (!u) return; page = u.page; cov = u.cov; folds = u.folds; ui.f = u.f; show(still ? undefined : -1); scrollTo(0, u.y) }
addEventListener('popstate', e => { if (skip) { skip = false; return } const less = (e.state?.deep || 0) < up.length; if (D.open || Q.open) { if (less) push(); return D.open ? shut() : Q.close() } if (less) back(e.hasUAVisualTransition) }); // a swipe that closes a sheet leaves the page behind it, so its step goes back in

/* a light tap under the finger: iPhones give one when a switch flips */
let hap; const buzz = () => { try { if (navigator.vibrate) return navigator.vibrate(8); if (!hap) { hap = document.createElement('label'); hap.setAttribute('aria-hidden', 'true'); hap.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'; hap.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(hap) } hap.click() } catch {} };

/* ---------- marking ---------- */
/* the message at the foot of the page: with Undo, and with stars right after a title is marked */
let tt, tu; const stay = ms => { clearTimeout(tt); tt = setTimeout(hush, ms) };
let bye = null; function hush() { clearTimeout(tt); const e = $('#toast'); if (e.hidden || bye) return; if (CALM) return e.hidden = true; bye = e.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 180, easing: 'ease-in' }); bye.onfinish = () => { bye = null; e.hidden = true } }
function toast(t, u = true, o = null) {
  tu = typeof u === 'function' ? u : null; const e = $('#toast'), s = $('.stars', e), fresh = e.hidden || !!bye; if (bye) { bye.cancel(); bye = null } ($('dialog[open]') || document.body).append(e); $('#toast p span').textContent = t; $('#toast p button').hidden = !u;
  s.hidden = !o; if (o) { s.dataset.i = o.i; s.innerHTML = five(o) } e.hidden = false; if (!CALM && fresh) e.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: EASE }); stay(o ? 6000 : 4200)
}
function mark(l, on, o = {}) {
  TODAY = day(); l = l.filter(x => (!on || may(x)) && isOn(x) !== on); if (!l.length) return l;
  const full = LS.map(x => { const [a, b] = tally(x.all); return b && a === b }), was = l.map(x => log[x.id]), p = hist.at(-1);
  const slip = on && !o.un && l.length === 1 && p && !p.on && p.l.length === 1 && p.l[0] === l[0] && Date.now() - p.t < 15e3; // unmarked by a slip a moment ago: what was there comes back, and no new date
  l.forEach(x => { if (on) { seen.add(x.id); if (slip) { if (p.was[0]) log[x.id] = p.was[0] } else if (l.length === 1 && o.date !== false) log[x.id] = { ...log[x.id], d: TODAY, n: Date.now() } } else { seen.delete(x.id); delete log[x.id] } });
  if (!o.un) hist.push({ l, on, was, t: Date.now() }); save('mwl-seen', [...seen]); save('mwl-log', log); fresh(l); if (on) safe();
  if (!o.un) buzz(); if (on && !o.un && o.date !== false) { const d = LS.find((x, i) => { const [a, b] = tally(x.all); return b > 2 && a === b && !full[i] }); if (d) { const h = hist.at(-1); setTimeout(() => { if (hist.at(-1) === h && !Q.open) toast(`${d.name} is complete`, true, l.length === 1 && !D.open ? l[0] : null) }, 700) } } return l
}
function undo() { const h = hist.pop(); hush(); if (!h) return; mark(h.l, !h.on, { un: true }); h.l.forEach((x, i) => { if (h.was[i]) log[x.id] = h.was[i]; else delete log[x.id] }); save('mwl-log', log); fresh(h.l) }
/* change what is on screen in place */
function fresh(l) {
  if (cov) return; l.forEach(o => { $$(`#main [data-i="${o.i}"] .ck`).forEach(e => e.setAttribute('aria-checked', isOn(o))); $$(`.row[data-i="${o.i}"]`).forEach(e => { if (!$('.ck', e) === ticked(o)) e.outerHTML = row(o); else $('small', e).innerHTML = about(o) }) });
  if (page) {
    const x = LID[page]; if (ui.f) $('#pane').innerHTML = groups(x); else $$('.grp').forEach(e => { const g = x.g[e.dataset.g]; $('small', e.firstElementChild).textContent = count(g.l); const h = $$('.hold', e)[0]; if (h) h.textContent = holdText(g) });
    $('.acts .btn').disabled = !next(x.all)
  } else if (tab === 0 && part === 0) later(); else if (tab !== 2) render(true);
  $$('#main [data-cnt]').forEach(e => e.textContent = count(LID[e.dataset.cnt].all)); $$('#main [data-told]').forEach(e => e.textContent = told(LID[e.dataset.told].all)); $$('#main [data-bar]').forEach(e => e.style.setProperty('--p', share(LID[e.dataset.bar].all) + '%')); $('.ml')?.setAttribute('aria-label', first()); if (D.open && cur) fill()
}
/* Up next: a marked title stays for a moment with its tick, then the next one takes its place. Rows that keep their title are not touched, a finger may be on them */
let wait = 0; const later = () => { clearTimeout(wait); wait = setTimeout(moveOn, CALM ? 0 : 800) }, keyOf = e => e.dataset.l || e.className;
function moveOn() {
  if (tab || page || part) return; const P = $('#pane'), t = document.createElement('div'); t.innerHTML = PANE[0](); const now = [...t.children], keys = new Set(now.map(keyOf)), f = document.activeElement?.closest?.('#pane [data-l]')?.dataset.l;
  [...P.children].forEach(e => { if (!keys.has(keyOf(e))) e.remove() }); const old = new Map([...P.children].map(e => [keyOf(e), e])); let c = P.firstElementChild;
  for (const e of now) {
    const o = old.get(keyOf(e)), first = o && o === c; if (first) c = c.nextElementSibling;
    if (o && o.dataset.i === e.dataset.i) { if (!first) P.insertBefore(o, c); const x = $('.tx', o), y = $('.tx', e); if (x && x.textContent !== y.textContent) x.innerHTML = y.innerHTML } else { P.insertBefore(e, c); o?.remove(); if (e.dataset.l) enter(e, 1) }
  }
  if (f && !P.contains(document.activeElement)) $(`#pane [data-l="${f}"] .ck`)?.focus({ preventScroll: true })
}
function rate(o, n) {
  if (!isOn(o)) return;
  const r = log[o.id]?.r === n ? 0 : n; log[o.id] = { ...log[o.id], r }; save('mwl-log', log);
  $$(`.stars[data-i="${o.i}"]`).forEach(e => $$('button', e).forEach((b, i) => { b.classList.toggle('on', i < r); b.setAttribute('aria-pressed', i + 1 === r); if (!CALM && i < r) b.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320, delay: i * 35, easing: EASE }) }));
  $$(`.row[data-i="${o.i}"] small`).forEach(e => e.innerHTML = about(o)); if (tab === 3 && !page) render(true); if (!$('#toast').hidden && !bye) stay(2600)
}

/* ---------- a title ---------- */
let cur = null, lucky = false; const D = $('#sheet'), Q = $('#quick');
const inSheet = html => { const e = $('#toast'), on = D.contains(e) && !e.hidden && !bye; document.body.append(e); D.innerHTML = html; if (on) D.append(e) }; // the message with Undo lives inside the open sheet, so it has to survive a redraw
const imdb = o => 'https://www.imdb.com/find/?s=tt&q=' + encodeURIComponent(o.t.replace(/ S\d$/, '') + (/ S[2-9]$/.test(o.t) ? '' : ' ' + o.y)), TOP = `<div class="grab"></div><button class="rd x" data-a="shut" aria-label="Close">${ic('x')}</button>`;
const dated = o => log[o.id]?.d ? 'Watched on' : 'When did you watch it?';
function fill() {
  const o = cur, on = isOn(o), ls = [...LS.filter(l => l.id !== 'every' && l.all.includes(o)), LID.every], [a, b] = out(o) ? [] : num(o);
  inSheet(`${TOP}<div class="top"><span class="tb">${cover(o)}</span><div><h2 tabindex="-1" autofocus>${ti(o.t)}</h2><p>${out(o) ? sub(o) : o.k}</p></div></div>
  ${!out(o) ? `<p class="open"><span>Opens ${o.w}</span>${exact(o) ? `<span><b>${a}</b> ${b}</span>` : ''}</p>${may(o) ? `<button class="btn" data-a="mark" data-i="${o.i}">Mark as watched</button>` : ''}` : on ? `${stars(o)}<label class="ln">${dated(o)}<input type="date" id="wd" max="${TODAY}" value="${log[o.id]?.d || ''}"></label>` : `<button class="btn" data-a="mark" data-i="${o.i}">Mark as watched</button>${lucky ? '<button class="btn gr" data-a="random">Pick another</button>' : ''}`}
  <a class="ln" href="${imdb(o)}" target="_blank" rel="noopener">Open on IMDb</a><button class="ln" data-a="pic">${own[o.id] ? 'Change my cover picture' : 'Use my own cover picture'}</button>${own[o.id] ? '<button class="ln" data-a="unpic">Remove my cover picture</button>' : ''}${on ? `<button class="ln bad" data-a="unmark" data-i="${o.i}">Mark as not watched</button>` : ''}
  <p class="on3">On these lists</p><div class="chips">${ls.map(l => `<button data-a="jump" data-l="${l.id}">${esc(l.name)}</button>`).join('')}</div>`)
}
function sheetUp(cls) { D.className = cls; hush(); if (!D.open) { D.showModal(); if (!CALM) D.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, easing: EASE }) } D.scrollTop = 0 }
function open(o, luck = false) { const again = D.open; cur = o; lucky = luck; fill(); sheetUp(''); if (again) enter($('#sheet .top'), 1) }
let going = false; function shut() { if (!D.open || going) return; going = true; const end = () => { going = false; document.body.append($('#toast')); D.close(); D.style.transform = ''; cur = null }; if (CALM) return end(); D.animate([{ transform: getComputedStyle(D).transform }, { transform: 'translateY(105%)' }], { duration: 240, easing: 'cubic-bezier(.5,0,.8,.5)', fill: 'forwards' }).onfinish = e => { end(); e.target.cancel() } }
D.addEventListener('cancel', e => { e.preventDefault(); shut() }); D.addEventListener('click', e => { if (e.target !== D) return; const r = D.getBoundingClientRect(); if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) shut() });
D.addEventListener('change', e => { if (e.target.id === 'wd' && cur) { if (e.target.value > TODAY) { e.target.value = TODAY; toast('That day has not come yet', false) } log[cur.id] = { ...log[cur.id], d: e.target.value || undefined }; save('mwl-log', log); e.target.parentNode.firstChild.textContent = dated(cur); if (tab === 3) render(true) } }); // the field itself stays: an iPhone keeps its calendar open on it
{ let g = null; // pull the sheet down to close it. What lies behind never scrolls
  D.addEventListener('touchstart', e => { g = D.scrollTop <= 0 && !e.target.closest('input') ? { y: e.touches[0].clientY, d: 0, t: e.timeStamp } : null }, { passive: true });
  D.addEventListener('touchmove', e => { const no = () => { if (e.cancelable) e.preventDefault() }, y = e.touches[0].clientY; if (e.target === D && y < D.getBoundingClientRect().top) no(); if (!g) return; const d = y - g.y; if (d <= 0 && !g.on) { g = null; return } if (d > 6) g.on = true; if (g.on) { no(); g.d = Math.max(0, d); D.style.transform = `translateY(${g.d}px)` } }, { passive: false });
  const end = e => { if (!g) return; const k = g; g = null; if (!k.on) return; if (e.type === 'touchend' && (k.d > 110 || k.d > 24 && k.d / (e.timeStamp - k.t) > .6)) return shut(); if (!CALM) D.animate([{ transform: `translateY(${k.d}px)` }, { transform: 'none' }], { duration: 260, easing: EASE }); D.style.transform = '' };
  D.addEventListener('touchend', end); D.addEventListener('touchcancel', end) }
function choose() { cur = null; inSheet(`${TOP}<h2 tabindex="-1" autofocus>First in Up next</h2>${SECT.map(([id, h]) => `<h3>${h}</h3>${LS.filter(l => l.sec === id).map(l => `<button class="ln" data-a="lead" data-l="${l.id}" aria-pressed="${l.id === ui.list}"><span>${ti(l.name)}</span>${l.id === ui.list ? ic('check') : `<small>${count(l.all)}</small>`}</button>`).join('')}`).join('')}`); sheetUp('ch') }
function lead(id) { ui.list = id; keep(); held = null; const l = LID[id]; if (D.open) { shut(); $('#pane').innerHTML = PANE[0](); enter($('#pane'), 1); return scrollTo(0, 0) } render(true); toast(`${l.name} is now first in Up next`, false) }
function random(b) {
  if (die) return die(); const l = LID[ui.list], n = next(l.all), p = l.all.filter(o => out(o) && !isOn(o) && o !== cur), r = p.length > 1 ? p.filter(o => o !== n) : p;
  if (!r.length) return toast(`Nothing ${cur ? 'else ' : ''}left to pick on this list`, false); roll(b, () => open(r[Math.random() * r.length | 0], true))
}

/* ---------- the dice: it leaves its button, tumbles, bounces twice and comes to rest. A tap ends it at once ---------- */
let die = null; const where = () => `${tab} ${page} ${D.open}`; // die ends the roll that is running
const unit = v => { const n = Math.hypot(...v); return v.map(x => x / n) }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], by = (m, v) => m.map(r => dot(r, v)), times = (a, b) => a.map(r => [0, 1, 2].map(k => r[0] * b[0][k] + r[1] * b[1][k] + r[2] * b[2][k]));
const spin = ([x, y, z], a) => { const c = Math.cos(a), s = Math.sin(a), d = 1 - c; return [[c + x * x * d, x * y * d - z * s, x * z * d + y * s], [y * x * d + z * s, c + y * y * d, y * z * d - x * s], [z * x * d - y * s, z * y * d + x * s, c + z * z * d]] }; // a turn around an axis
/* a cube with round edges, from -1 to 1: 6 flat sides, 12 edges in three strips, 8 corners in small triangles */
const DIE = (() => {
  const F = .74, R = 1 - F, N = 3, out = [], put = (a, b, c, v) => { const p = []; p[a] = v[0]; p[b] = v[1]; p[c] = v[2]; return p }, on = (v, s) => v.map((x, i) => s[i] * F + R * x), add = (p, n) => out.push({ p, n: unit(n) }), mid = l => [0, 1, 2].map(i => l.reduce((t, v) => t + v[i], 0));
  for (const s of [-1, 1]) for (const a of [0, 1, 2]) add([[-F, -F], [F, -F], [F, F], [-F, F]].map(([x, y]) => put(a, (a + 1) % 3, (a + 2) % 3, [s, x, y])), put(a, (a + 1) % 3, (a + 2) % 3, [s, 0, 0]));
  const arc = k => [Math.cos(k / N * Math.PI / 2), Math.sin(k / N * Math.PI / 2)];
  for (const a of [0, 1, 2]) for (const s of [-1, 1]) for (const t of [-1, 1]) for (let k = 0; k < N; k++) {
    const q = (k, z) => { const [c, d] = arc(k); return put((a + 1) % 3, (a + 2) % 3, a, [s * (F + R * c), t * (F + R * d), z * F]) }, [c, d] = arc(k + .5); add([q(k, -1), q(k + 1, -1), q(k + 1, 1), q(k, 1)], put((a + 1) % 3, (a + 2) % 3, a, [s * c, t * d, 0]))
  }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
    const v = (i, j) => unit([x * i, y * j, z * (N - i - j)].map(w => Math.sign(w) * Math.sin(Math.abs(w) / N * Math.PI / 2))), tri = (...l) => add(l.map(w => on(w, [x, y, z])), mid(l));
    for (let i = 0; i < N; i++) for (let j = 0; j < N - i; j++) { tri(v(i, j), v(i + 1, j), v(i, j + 1)); if (i + j < N - 1) tri(v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)) }
  }
  const G = .43, at = { 1: [[0, 0]], 2: [[-G, -G], [G, G]], 3: [[-G, -G], [0, 0], [G, G]], 4: [[-G, -G], [G, G], [-G, G], [G, -G]], 5: [[-G, -G], [G, G], [-G, G], [G, -G], [0, 0]], 6: [[-G, -G], [-G, 0], [-G, G], [G, -G], [G, 0], [G, G]] };
  [6, 5, 4, 1, 2, 3].forEach((n, i) => { out[i].dots = at[n].map(([x, y]) => Array.from({ length: 22 }, (_, k) => put(i % 3, (i + 1) % 3, (i + 2) % 3, [i < 3 ? -1 : 1, x + .165 * Math.cos(k * Math.PI / 11), y + .165 * Math.sin(k * Math.PI / 11)]))) }); return out
})();
function roll(b, then) {
  const cv = document.createElement('canvas'), g = cv.getContext('2d'); if (CALM || !g) return then();
  const el = document.createElement('button'), sh = document.createElement('i'), home = D.open ? D : document.body, here = where(), r = b.getBoundingClientRect(), S = Math.min(60, innerWidth * .15), B = Math.ceil(S * 3.9), K = Math.min(3, devicePixelRatio || 1), X = innerWidth / 2, Y = innerHeight * .47, x0 = r.left + r.width / 2, y0 = r.top + r.height / 2, hop = Math.min(S * 1.5, Math.max((Y - y0) * .3, (y0 - S) * .8)); // it never jumps off the top
  el.id = 'die'; el.dataset.a = 'skip'; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true'); cv.width = cv.height = B * K; cv.style.width = cv.style.height = B + 'px'; sh.style.cssText = `width:${S * 3}px;height:${S * 2.3}px`; el.append(sh, cv); hush(); home.append(el); b.classList.add('off');
  /* the table: x to the right, y up, z toward you. The eye looks down on it. The way it goes gives the axis that it rolls around */
  const q = Math.PI / 2, any = n => Math.random() * n, eye = spin([1, 0, 0], .92), yaw = spin([0, 1, 0], .42 + any(.24)), way = unit([X - x0 || .01, 0, Y - y0]), side = x0 > X + 20 ? -1 : 1, a1 = unit([way[2], .3 * side, -way[0]]), a2 = unit([way[2] + .3, -.25 * side, -way[0]]);
  const ax = [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(v => by(yaw, v)).sort((m, n) => dot(n, a1) - dot(m, a1))[0], rest = times(yaw, times(spin([1, 0, 0], q * (any(4) | 0)), times(spin([0, 0, 1], q * (any(4) | 0)), spin([0, 1, 0], q * (any(4) | 0)))));
  const MS = [470, 330, 215, 170], W = [8.6 + any(1.2), 4.5 + any(.6), q], last = times(spin(ax, -W[2]), rest), two = times(spin(a2, -W[1]), last), light = unit([-.5, .72, .62]), half = unit([light[0], light[1], light[2] + 1]), tone = [[78, 8, 16], [205, 18, 32], [255, 92, 100]], dx = side * S * -.75;
  let raf = 0, t0 = 0, hits = 0;
  const frame = now => {
    if (die !== end) return; raf = requestAnimationFrame(frame); t0 = t0 || now; let t = now - t0, i = 0; while (i < 3 && t >= MS[i]) t -= MS[i++]; if (i > hits) { hits = i; buzz() } if (i === 3 && t >= MS[3]) return end();
    const u = Math.min(1, t / MS[i]), up = 4 * u * (1 - u), grow = 1 - (1 - u) ** 2;
    const [x, y, k, m, h] = i === 0 ? [x0 + (X + dx - x0) * u, y0 + (Y - y0) * u - hop * up, 8 / S + (1 - 8 / S) * grow, times(spin(a1, -W[0] * (1 - u)), two), 1 - u * u] : i === 1 ? [X + dx * (1 - u * .8), Y - S * 1.25 * up, 1 + .08 * up, times(spin(a2, -W[1] * (1 - u)), last), .55 * up] : i === 2 ? [X + dx * .2 * (1 - u), Y - S * .3 * up, 1, times(spin(ax, -W[2] * (1 - u)), rest), .14 * up] : [X, Y, 1, times(spin(ax, .07 * (1 - u) ** 2 * Math.sin(u * 9)), rest), 0]; // h: how far it is from the table
    draw(times(eye, m), S * k); cv.style.transform = `translate3d(${x - B / 2}px,${y - B / 2}px,0)`; sh.style.opacity = 1 - h; sh.style.transform = `translate3d(${x - S * 1.3}px,${Y - S * .55}px,0) scale(${1 - .4 * h})`
  };
  const draw = (m, s) => {
    g.setTransform(K, 0, 0, K, B * K / 2, B * K / 2); g.clearRect(-B / 2, -B / 2, B, B); g.lineJoin = 'round'; const see = v => { const [x, y, z] = by(m, v), f = 10 / (10 - z); return [x * f * s, -y * f * s] }, path = l => { g.beginPath(); l.forEach((v, i) => g[i ? 'lineTo' : 'moveTo'](...see(v))); g.closePath() };
    for (const f of DIE) {
      const n = by(m, f.n), c = by(m, f.p[0]); if (n[2] * 10 <= dot(n, c)) continue; // it looks away
      const a = Math.max(0, Math.min(1, .5 + .5 * dot(n, light))), h = Math.max(0, dot(n, half)) ** 26 * .42, [p, w] = a < .5 ? [0, a * 2] : [1, a * 2 - 1], rgb = tone[p].map((v, i) => Math.round((v + (tone[p + 1][i] - v) * w) * (1 - h) + 255 * h));
      g.fillStyle = g.strokeStyle = `rgb(${rgb})`; g.lineWidth = .8; path(f.p); g.fill(); g.stroke(); if (f.dots) { g.fillStyle = `rgba(255,255,255,${.62 + .38 * a})`; for (const l of f.dots) { path(l); g.fill() } }
    }
  };
  const end = die = () => {
    if (die !== end) return; die = null; cancelAnimationFrame(raf); b.classList.remove('off'); if (here !== where()) return el.remove(); // the page changed under it
    then(); delete el.dataset.a; el.style.pointerEvents = 'none'; if (home === D) D.append(el); else el.className = 'out'; el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, easing: 'ease-out' }).onfinish = () => el.remove()
  };
  raf = requestAnimationFrame(frame)
}
$('#file').onchange = async e => { const f = e.target.files[0], o = cur; e.target.value = ''; if (!f || !o) return; try { await setPics([[o, await shrink(f)]]); navigator.storage?.persist?.().catch(() => {}) } catch { toast('That picture could not be saved', false) } };

/* ---------- covers: your own pictures, many at a time ---------- */
let at = 0, swap = false, adding = ''; // the chosen cover, waiting for a second one to swap with, progress text
const tallyPics = () => { const l = LID[page]; return `${l.name}, ${l.all.filter(o => own[o.id]).length} of ${l.all.length} with your picture` };
function dock(move) {
  const l = LID[page].all, o = l[at], has = own[o.id]; $$('.cl').forEach((c, n) => c.setAttribute('aria-pressed', n === at)); $('.grid').classList.toggle('sw', swap);
  $('#dock').innerHTML = `<p><b>${esc(o.t)}</b><small role="status">${adding || (swap ? 'Tap the cover to swap it with' : has ? 'This is your picture' : 'Your next picture goes here')}</small></p><div><button class="btn" data-a="pics" ${adding ? 'disabled' : ''}>Add pictures</button><button class="btn gr" data-a="swap" aria-pressed="${swap}" ${has && !adding ? '' : 'disabled'}>Swap</button><button class="btn gr" data-a="unpic" ${has && !adding ? '' : 'disabled'}>Remove</button></div>`;
  if (move) $$('.cl')[at].scrollIntoView({ block: 'center', behavior: CALM ? 'auto' : 'smooth' })
}
async function cell(n) {
  const l = LID[page].all, a = l[at], b = l[n]; if (!swap || a === b) { at = n; swap = false; return dock() }
  swap = false; try { const [x, y] = [await picOf(a), await picOf(b)]; at = n; await setPics([[a, y], [b, x]]); toast('Pictures swapped', () => setPics([[a, x], [b, y]])) } catch { toast('Those pictures could not be swapped', false) }
}
/* a file named after a title goes to that title, wherever it is in the pile */
const norm = s => ' ' + s.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, ' ').replace(/\b(the|and)\b/g, ' ').replace(/ +/g, ' ').trim() + ' ';
let names; const byName = (file, l) => {
  names ||= T.flatMap(o => { const m = o.t.match(/^(.*) S(\d)$/), a = [o.t], c = o.t.split(': ')[1]; if (m) { a.push(`${m[1]} season ${m[2]}`); if (m[2] === '1') a.push(m[1]) } else if (c?.length > 5) a.push(c); return a.map(x => [norm(x), o]) }).sort((a, b) => b[0].length - a[0].length);
  const f = norm(file.replace(/\.\w+$/, '')), hits = names.filter(([x]) => f.includes(x)), top = hits.filter(h => h[0].length === hits[0][0].length).map(h => h[1]);
  return top.find(o => f.includes(` ${o.y} `)) || top.find(o => l.includes(o)) || (top.length === 1 ? top[0] : null)
};
async function take(files) {
  const id = page, l = LID[id].all, fs = [...files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|avif|heic|gif)$/i.test(f.name)); if (adding || !fs.length) return;
  const named = new Set, job = fs.map(f => { const o = fs.length > 1 ? byName(f.name, l) : null; if (!o || named.has(o)) return [f]; named.add(o); return [f, o] });
  const free = [...l.slice(at), ...l.slice(0, at)].filter((o, i) => !named.has(o) && (!i || !own[o.id])), was = []; let bad = 0, over = 0, full = false, last = l[at];
  for (const [k, [f, to]] of job.entries()) {
    adding = `Adding ${k + 1} of ${fs.length}`; if (cov) dock(); let b; try { b = await shrink(f) } catch { bad++; continue }
    const o = to || free.shift(); if (!o) { over++; continue } try { const old = await picOf(o); await setPics([[o, b]]); was.push([o, old]); last = o } catch { full = true; break }
  }
  adding = ''; navigator.storage?.persist?.().catch(() => {}); if (cov && page === id) { const from = l.indexOf(last), e = i => !own[l[i].id], ix = l.map((_, i) => i); at = ix.find(i => i > from && e(i)) ?? ix.find(e) ?? Math.max(0, from); dock(true) }
  const n = was.length; toast(`${n} picture${n === 1 ? '' : 's'} added${bad ? `, ${bad} could not be read` : ''}${over ? `, ${over} had no empty cover` : ''}${full ? ', then this browser ran out of space' : ''}`, n ? () => setPics(was) : false)
}
$('#files').onchange = e => { const f = [...e.target.files]; e.target.value = ''; if (cov) take(f) };
addEventListener('dragover', e => { if (cov) e.preventDefault() }); addEventListener('drop', e => { if (!cov) return; e.preventDefault(); const c = e.target.closest?.('.cl'); if (c) { swap = false; at = +c.dataset.n } take(e.dataTransfer.files) });
addEventListener('paste', e => { if (cov && e.clipboardData?.files.length) { e.preventDefault(); take(e.clipboardData.files) } });

/* ---------- quick check: one cover at a time ---------- */
let dq = [], dh = [], busy = false; const top1 = () => $('#pile').lastElementChild;
function pile() { $('#qn').textContent = dq.length ? `${dq.length} left${own[dq[0].id] ? `, ${dq[0].t}` : ''}` : ''; $('#pile').innerHTML = dq.slice(0, 2).map((o, k) => `<div class="cd" ${k ? 'style="transform:scale(.93) translateY(24px);opacity:.35"' : ''}>${cover(o)}<em>Watched</em><em class="no">Not yet</em></div>`).reverse().join('') || '<p class="none">That was the last one.</p>'; $$('#quick [data-y]').forEach(b => b.disabled = !dq.length); $('#quick [data-a=qundo]').disabled = !dh.length }
function quick() { hush(); document.body.append($('#toast')); dq = LID[page].all.filter(o => out(o) && !isOn(o)); dh = []; Q.innerHTML = `<div class="qh"><p id="qn" tabindex="-1" autofocus></p><button class="btn gr" data-a="qend">Done</button></div><div id="pile"></div><div class="acts"><button class="btn gr" data-a="qtoss" data-y="0">Not yet</button><button class="btn gr" data-a="qundo">Undo</button><button class="btn" data-a="qtoss" data-y="1">Watched</button></div>`; pile(); Q.showModal(); if (!CALM) Q.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE }) }
function toss(yes) { if (busy || !dq.length) return; busy = true; const c = top1(), o = dq[0]; $(yes ? 'em' : '.no', c).style.opacity = 1; c.style.transition = 'transform .3s ease-in'; void c.offsetWidth; c.style.transform = `translate(${yes ? 130 : -130}vw,0) rotate(${yes ? 16 : -16}deg)`; if (yes) mark([o], true); dh.push({ o, yes }); setTimeout(() => { dq.shift(); busy = false; pile() }, CALM ? 0 : 250) }
{ let g = null; Q.addEventListener('pointerdown', e => { const c = e.target.closest('.cd'); if (!c || c !== top1() || busy) return; c.setPointerCapture(e.pointerId); g = { c, x: e.clientX, t: e.timeStamp, d: 0 }; c.style.transition = 'none' });
  Q.addEventListener('pointermove', e => { if (!g) return; const d = g.d = e.clientX - g.x, [a, b] = $$('em', g.c); g.c.style.transform = `translateX(${d}px) rotate(${d / 22}deg)`; a.style.opacity = Math.max(0, Math.min(1, d / 80)); b.style.opacity = Math.max(0, Math.min(1, -d / 80)) });
  const end = e => { if (!g) return; const { c, d, t } = g; g = null; if (e.type === 'pointerup' && (Math.abs(d) > 95 || Math.abs(d) > 35 && Math.abs(d) / (e.timeStamp - t) > .6)) return toss(d > 0); c.style.transition = 'transform .35s ' + EASE; c.style.transform = ''; $$('em', c).forEach(m => m.style.opacity = 0) };
  Q.addEventListener('pointerup', end); Q.addEventListener('pointercancel', end); Q.addEventListener('close', () => { document.body.append($('#toast')); render(true) }) }

/* ---------- one listener for every control ---------- */
const at0 = e => T[e.closest('[data-i]').dataset.i];
const ACT = {
  tab(e) {
    const i = +e.dataset.n; if (i !== tab || e.closest('#main')) return goTab(i); if (page) { const u = up[0]; up = [u]; back(); return unwind() } // the tab you are in: up to its first page, then to the top
    if (scrollY > 4) scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }); else if (!i && part) ACT.part($('.seg button'))
  },
  part(e) { const n = +e.dataset.n, d = Math.sign(n - part); if (!d) return; part = n; held = null; turn(e, n, d, PANE[n]()); $('h1').textContent = WATCH[n]; $('#luck').hidden = !!n },
  sect(e) { const n = +e.dataset.n, d = Math.sign(n - sect); if (!d) return; sect = n; turn(e, n, d, cards(n)) },
  look(e) { const n = +e.dataset.n; if (LOOKS[n] === look) return; look = LOOKS[n]; save('mwl-look', look.toLowerCase()); const go = () => { press(e, LOOKS.indexOf(look)); paint() }; if (CALM || !document.startViewTransition) go(); else document.startViewTransition(go).ready.catch(() => {}) },
  filter(e) { const n = +e.dataset.n; if (SHOW[n][0] === ui.f) return; ui.f = SHOW[n][0]; folds = unfold(LID[page]); const g = e.parentNode, y = scrollY; press(e, n); hush(); $('#pane').innerHTML = groups(LID[page]); scrollTo(0, Math.min(y, g.offsetTop - 20)); enter($('#pane'), 0) },
  fold(e) {
    const s = e.closest('.grp'), k = +s.dataset.g, b = s.lastElementChild, on = folds[k] = !folds[k]; e.setAttribute('aria-expanded', on); b.getAnimations().forEach(a => a.cancel()); if (on) b.innerHTML = inside(LID[page].g[k]); const h = b.scrollHeight, end = () => { if (!folds[k]) b.innerHTML = '' };
    if (CALM) return end(); b.animate(on ? [{ height: 0, opacity: 0 }, { height: h + 'px', opacity: 1 }] : [{ height: h + 'px', opacity: 1 }, { height: 0, opacity: 0 }], { duration: 300, easing: EASE }).onfinish = end
  },
  open: e => open(at0(e)),
  toggle(e) { const o = at0(e), on = !isOn(o); mark([o], on); if (!on) { $('#q')?.blur(); toast(`${o.t} is not watched`) } else if (!tab && !page) toast(`${o.t} is watched`, true, o); else if (page && ui.f) toast('Moved to watched'); else hush() },
  mark: e => mark([at0(e)], true), unmark(e) { const o = at0(e); shut(); mark([o], false); setTimeout(toast, 260, `${o.t} is not watched`) }, rate(e) { if (!bye || !e.closest('#toast')) rate(at0(e), +e.dataset.n) },
  choose, lead: e => lead(e.dataset.l || page), list: e => goList(e.dataset.l), back() { if (history.state?.deep) history.back(); else back() }, jump(e) { const id = e.dataset.l, o = cur; if (!o) return; shut(); setTimeout(() => page === id && !cov ? find(o) : goList(id, o), CALM ? 0 : 200) },
  quick, qend: () => Q.close(), qtoss: e => toss(e.dataset.y === '1'), qundo() { if (busy) return; const h = dh.pop(); if (!h) return; if (h.yes) { mark([h.o], false, { un: true }); hist.pop() } dq.unshift(h.o); pile() },
  random, skip: () => die?.(), undo() { if (bye) return; const f = tu; hush(); if (f) f(); else undo() }, shut, diary() { full = true; render(true) },
  pic: () => $('#file').click(), pics: () => $('#files').click(), covers: () => goCovers(page || ui.list), cell: e => cell(+e.dataset.n), swap() { swap = !swap; dock() }, backup, later: () => quiet({}), restore: () => $('#bk').click(), copy,
  over() {
    const n = seen.size; if (!n) return toast('There is nothing to remove yet', false);
    ask('Start over?', `This removes ${n} watched title${n === 1 ? '' : 's'} with ratings and dates. Your cover pictures stay.`, () => { shut(); setTimeout(() => { const l = mark([...T], false); toast(`${l.length} cleared`); stay(1e4) }, CALM ? 0 : 280) }, 'Remove it all', 'Keep my progress', self === top ? '<button class="btn gr" data-a="backup">Save a backup file first</button>' : '')
  },
  async unpic() { const o = cur || LID[page].all[at]; try { const b = await picOf(o); await setPics([[o, null]]); toast('Picture removed', () => setPics([[o, b]])) } catch { toast('That picture could not be removed', false) } }
};
/* the title is on the list that is already open: show it there */
function find(o) { if (!hit(o)) { ui.f = ''; folds = unfold(LID[page], o); render(true) } const k = LID[page].g.findIndex(g => g.l.includes(o)); if (!folds[k]) { folds[k] = true; render(true) } const r = $(`.row[data-i="${o.i}"]`); r.scrollIntoView({ block: 'center', behavior: CALM ? 'auto' : 'smooth' }); r.classList.remove('hit'); void r.offsetWidth; r.classList.add('hit') }
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b) });
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; $('#found').innerHTML = found(); if (scrollY > 60) scrollTo(0, 0) } });
document.addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter') e.target.blur(); if (Q.open) { if (e.key === 'ArrowRight') toss(true); if (e.key === 'ArrowLeft') toss(false) } });

/* hold to confirm */
let hd = null; const fire = b => { const g = LID[page].g[b.dataset.hold], [a, c] = tally(g.l), on = a < c, l = mark(on ? g.l.filter(out) : g.l, on); toast(on ? `${l.length} marked as watched` : `${l.length} cleared`) };
addEventListener('pointerdown', e => { const b = e.target.closest?.('.hold'); if (!b || e.button) return; const t0 = performance.now(); hd = b; const st = t => { if (hd !== b) return; const u = Math.max(0, Math.min(1, (t - t0) / 650)); b.style.setProperty('--h', u); if (u < 1) return requestAnimationFrame(st); hd = null; b.style.removeProperty('--h'); fire(b) }; requestAnimationFrame(st) });
addEventListener('pointerup', () => { if (hd) { hd.style.removeProperty('--h'); hd = null; toast('Keep holding until it fills', false) } }); addEventListener('pointercancel', () => { if (hd) { hd.style.removeProperty('--h'); hd = null } });
addEventListener('click', e => { const b = e.target.closest?.('.hold'); if (b && e.detail === 0) fire(b) }); addEventListener('contextmenu', e => { if (e.target.closest?.('.hold,#pile,.tb,.cv')) e.preventDefault() });
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchstart', () => {}, { passive: true }); // without a listener iPhones show no pressed state

/* ---------- progress link: one bit for each title, then one digit for each rating ---------- */
const pack = () => { const b = new Uint8Array(Math.ceil(T.length / 8)); T.forEach(o => { if (isOn(o)) b[o.i >> 3] |= 1 << (o.i & 7) }); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') };
const unpack = s => { try { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return T.filter(o => may(o) && b.charCodeAt(o.i >> 3) >> (o.i & 7) & 1) } catch { return [] } };
async function copy() { const r = T.map(o => log[o.id]?.r || 0).join('').replace(/0+$/, ''), u = location.href.split('#')[0] + '#p=' + pack() + (r ? '&r=' + r : ''); try { await navigator.clipboard.writeText(u); toast('Progress link copied', false) } catch { prompt('Copy this link', u) } }
function incoming() {
  const m = location.hash.match(/^#p=([\w-]*)(?:&r=([0-5]*))?/); if (!m) return; const l = unpack(m[1]), n = l.filter(o => !isOn(o)).length, r = [...m[2] || ''].map((c, i) => [T[i], +c]).filter(([o, c]) => o && c && !log[o.id]?.r && (isOn(o) || l.includes(o))); history.replaceState(null, '', location.pathname + location.search);
  if (!n && !r.length) return toast('This progress is already here', false);
  ask('Add this progress?', `The link adds ${[n && `${n} watched title${n === 1 ? '' : 's'}`, r.length && `${r.length} rating${r.length === 1 ? '' : 's'}`].filter(Boolean).join(' and ')} to this device. Nothing here is removed.`, () => {
    const was = r.map(([o]) => [o, log[o.id]]); mark(l, true, { date: false }); r.forEach(([o, c]) => { log[o.id] = { ...log[o.id], r: c } }); save('mwl-log', log); shut(); held = null; render(true);
    setTimeout(toast, 300, n ? `${n} added` : `${r.length} rating${r.length === 1 ? '' : 's'} added`, n > 0 && (() => { undo(); was.forEach(([o, v]) => { if (v) log[o.id] = v; else delete log[o.id] }); save('mwl-log', log); fresh(was.map(w => w[0])) }))
  })
}
/* ---------- backup: progress, dates, ratings and pictures in one file ---------- */
/* All of it is only in this browser. So the browser is asked to keep it, and once a month a line on Up next asks for a backup file */
let asked = false; function safe() { if (asked) return; asked = true; const s = navigator.storage; s?.persisted?.().then(p => p || s.persist?.()).catch(() => {}) }
const saved = () => Object(load('mwl-saved', {})), quiet = v => { save('mwl-saved', { ...saved(), ...v, q: TODAY }); $('.keep')?.remove() }; // d: the day of the last file, n: titles in it, q: quiet since
const due = () => { const k = saved(); return self === top && seen.size > 9 && seen.size !== k.n && !(away(k.q || '2000-01-01') > -30) };
const remind = () => due() ? `<section class="keep"><p><b>Save a backup file</b>Your progress is only ${APP ? 'on this phone' : 'in this browser'}. Keep a copy in Files or iCloud.</p><div><button class="btn" data-a="backup">Save it</button><button class="btn gr" data-a="later">Not now</button></div></section>` : '';
async function backup() {
  try {
    let lost = false; const ps = (await Promise.all(T.filter(o => own[o.id]).map(async o => [o.id, await picOf(o).catch(() => null)]))).filter(p => p[1] || (lost = true, false)), head = new TextEncoder().encode(JSON.stringify({ seen: [...seen], log, pics: ps.map(([k, b]) => [k, b.byteLength]) }));
    const f = new File(['MWL1', new Uint32Array([head.length]), head, ...ps.map(p => p[1])], `watch-list-${TODAY}.mwl`, { type: 'application/octet-stream' });
    const done = () => { quiet({ d: TODAY, n: seen.size }); if (tab === 3 && !page) render(true); toast(lost ? 'Saved, but some pictures could not be read' : 'Backup saved', false) };
    if (!FINE && navigator.canShare?.({ files: [f] })) try { await navigator.share({ files: [f] }); return done() } catch (e) { if (e.name === 'AbortError') return }
    const a = document.createElement('a'), u = a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4); done()
  } catch { toast('The backup could not be made', false) }
}
$('#bk').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const a = await f.slice(0, 8).arrayBuffer(); if (new TextDecoder().decode(a.slice(0, 4)) !== 'MWL1') throw 0;
    const n = new DataView(a).getUint32(4, true), h = JSON.parse(await f.slice(8, 8 + n).text()), by = new Map(T.map(o => [o.id, o])), ps = []; let p = 8 + n;
    for (const [k, z] of h.pics || []) { if (!(z > 0 && p + z <= f.size)) throw 0; if (by.has(k)) ps.push([by.get(k), await f.slice(p, p + z).arrayBuffer()]); p += z }
    const l = h.seen.map(k => by.get(k)).filter(o => o && may(o)), m = l.filter(o => !isOn(o)).length, c = ps.length;
    ask('Load this file?', `It adds ${[m && `${m} watched title${m === 1 ? '' : 's'}`, c && `${c} picture${c === 1 ? '' : 's'}`].filter(Boolean).join(' and ') || 'nothing new'}.${c ? ' Where a title already has your picture, the one in the file takes its place.' : ''} Nothing else here changes.`, async () => {
      for (const [k, v] of Object.entries(h.log || {})) { const o = by.get(k); if (o && (isOn(o) || l.includes(o))) log[k] = { ...tidy(v), ...log[k] } }
      save('mwl-log', log); mark(l, true, { date: false }); shut(); held = null; try { if (c) await setPics(ps); else render(true); setTimeout(toast, 300, 'File loaded', false) } catch { setTimeout(toast, 300, 'The pictures did not fit in this browser', false) }
    })
  } catch { toast('That file was not made by this app', false) }
};
function ask(h, p, yes, go = 'Add to this device', no = 'Not now', more = '') { cur = null; inSheet(`<div class="grab"></div><h2 tabindex="-1" autofocus>${h}</h2><p class="fine">${p}</p>${more}<button class="btn" id="yes">${go}</button><button class="ln" data-a="shut">${no}</button>`); sheetUp('as'); $('#yes').onclick = e => { e.target.disabled = true; yes() } }
addEventListener('hashchange', incoming); addEventListener('storage', e => { if (e.key === 'mwl-seen' || e.key === 'mwl-log') { [seen, log] = read(); held = null; render(true) } });
document.addEventListener('visibilitychange', () => { if (!document.hidden && day() !== TODAY) { TODAY = day(); held = null; if (!D.open && !Q.open) render(true) } }); // left open overnight: the countdowns move on

/* ---------- dark or light ---------- */
/* the first line of this is in index.html, so a light page does not start dark */
const LOOKS = ['Dark', 'Light', 'Auto'], sun = matchMedia('(prefers-color-scheme:light)'); let look = LOOKS.find(x => x.toLowerCase() === load('mwl-look')) || LOOKS[0];
function paint() { const l = look === 'Light' || look === 'Auto' && sun.matches; root.classList.toggle('light', l); $('meta[name=theme-color]').content = l ? '#ffffff' : '#000000' }
paint(); sun.addEventListener('change', paint);

/* ---------- the edges of the iPhone screen ---------- */
/* On the Home Screen the page is drawn under the clock (class "over"). There iOS can also leave the last 59 points of the screen out
   of the page: that strip has the color of the page, like the bar, so the bar gives up its own room for the home line and its labels stay where a thumb expects them */
const APP = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches, probe = document.createElement('div');
probe.style.cssText = 'position:fixed;inset:0 auto 0 0;width:0;padding-top:env(safe-area-inset-top,0px);visibility:hidden;pointer-events:none'; document.body.append(probe);
function edges() {
  const st = parseFloat(getComputedStyle(probe).paddingTop) || 0, up = matchMedia('(orientation:portrait)').matches, H = up ? Math.max(screen.width, screen.height) : Math.min(screen.width, screen.height), miss = H - probe.offsetHeight;
  root.classList.toggle('app', APP); root.classList.toggle('over', APP && st > 0); if (APP && st > 0 && up && miss > 20 && miss < 100) root.style.setProperty('--sb', '0px'); else root.style.removeProperty('--sb')
}
edges(); new ResizeObserver(edges).observe(probe);
let begun = false; const begin = () => { if (!begun) { begun = true; unwind(); render(); incoming(); if (APP && seen.size) safe() } }; pics.then(n => { if (begun && n) render(true); begin() }); setTimeout(begin, 300); // drawn once, with your pictures, but never later than that
/* The app opens from its saved copy, and a new version is saved behind it. It shows at once if nothing was touched yet, otherwise when the app comes back to the front */
if ('serviceWorker' in navigator && location.protocol === 'https:') {
  const sw = navigator.serviceWorker; let had = !!sw.controller, ready = false, used = false, left = 0;
  const swapIn = () => { if (ready && !up.length && !D.open && !Q.open && !adding && document.activeElement?.id !== 'q') location.reload() };
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, () => { used = true }, { capture: true, once: true });
  sw.addEventListener('controllerchange', () => { ready = had; had = true; if (!used) swapIn() });
  document.addEventListener('visibilitychange', () => { if (document.hidden) left = Date.now(); else if (Date.now() - left > 6e4) swapIn() });
  sw.register('sw.js').catch(() => {})
}
}

{
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const CALM = matchMedia('(prefers-reduced-motion:reduce)').matches, FINE = matchMedia('(hover:hover) and (pointer:fine)').matches, EASE = 'cubic-bezier(.22,.8,.24,1)';
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const load = (k, f) => { try { return JSON.parse(localStorage.getItem(k)) ?? f } catch { return f } }, save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)) } catch {} };
const day = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`, TODAY = day();
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), nice = d => { const [y, m, a] = d.split('-'); return `${MON[m - 1]} ${+a}, ${y}` };
const away = d => Math.round((Date.parse(d + 'T12:00') - Date.parse(TODAY + 'T12:00')) / 864e5);

/* ---------- titles and lists ---------- */
/* two close tones, one deep tone for the cut shapes, and the ink that reads on them */
const PAL = [['#E3222B', '#D81A45', '#960A20', '#fff'], ['#FF8A1F', '#FF6B2C', '#CC4400', '#1c0a00'], ['#FFCB2E', '#FFB515', '#F08A00', '#1d1200'], ['#14C2A0', '#0FB0B0', '#008078', '#001512'], ['#2866F2', '#2450DE', '#102E9C', '#fff'], ['#8F48F7', '#7A38E6', '#4B1AA8', '#fff'], ['#FF5C9E', '#FF4A86', '#D22B74', '#20000f'], ['#8FD42F', '#74C83A', '#43981F', '#0c1500'], ['#1FB6F0', '#2AA0F5', '#0F6CC4', '#00101a']];
const T = TITLES.map(([t, y, k, d, w], i) => ({ i, id: `${t} (${y})`, t, y, k, d, w, c: null }));
const LS = LISTS.map(([id, name, sec, gs]) => ({ id, name, sec, g: gs.map(([n, l]) => ({ n, l: l.map(i => T[i]) })) }));
LS.forEach(l => l.all = l.g.flatMap(g => g.l)); const LID = Object.fromEntries(LS.map(l => [l.id, l]));
/* a book keeps one color everywhere: its phase in the MCU, otherwise its own world */
{ let n = 0; const paint = (l, c) => l.forEach(o => { if (o.c === null) { o.c = c; o.v = n++ } }); LID.mcu.g.forEach((g, i) => paint(g.l, i)); LID.all.g.forEach((g, i) => paint(g.l, i)); [8, 8, 6, 7].forEach((c, i) => paint(LID.xmen.g[i].l, c)); LS.filter(l => l.sec === 'world').forEach((l, i) => l.g.forEach((g, k) => paint(g.l, (i * 4 + k * 3 + 3) % 9))) }
T.forEach(o => { let h = 7; for (const c of o.id) h = (h * 31 + c.charCodeAt(0)) % 9973; o.r = h; o.hh = 86 + h % 5 * 3.5 });
const out = o => !o.d || o.d <= TODAY, ready = T.filter(out), when = o => out(o) ? o.y : o.w, sub = o => `${o.k}, ${when(o)}`;
let seen = new Set(load('mwl-seen', [])), log = load('mwl-log', {}), ui = { list: 'mcu', ...load('mwl-ui2', {}), at: {}, f: '' }, hist = [];
if (!LID[ui.list]) ui.list = 'mcu';
const keep = () => save('mwl-ui2', { list: ui.list }), isOn = o => seen.has(o.id);
const tally = l => { const r = l.filter(out); return [r.filter(isOn).length, r.length] }, next = l => l.find(o => out(o) && !isOn(o));
const count = l => { const [a, b] = tally(l); return b ? `${a} of ${b}` : 'Coming' };

/* ---------- your own pictures: kept in this browser, never uploaded ---------- */
const own = {};
const store = (mode, f) => new Promise((ok, no) => { const q = indexedDB.open('mwl-pictures', 1); q.onupgradeneeded = () => q.result.createObjectStore('p'); q.onerror = () => no(q.error); q.onsuccess = () => { const t = q.result.transaction('p', mode), r = f(t.objectStore('p')); t.oncomplete = () => { q.result.close(); ok(r) }; t.onerror = t.onabort = () => { q.result.close(); no(t.error) } } });
const picOf = async o => (await store('readonly', s => s.get(o.id))).result || null; // the saved picture, or null
const hold = (id, buf) => { if (own[id]) URL.revokeObjectURL(own[id]); if (buf) own[id] = URL.createObjectURL(new Blob([buf], { type: 'image/jpeg' })); else delete own[id] };
async function shrink(file) {
  const u = URL.createObjectURL(file), im = new Image(); im.src = u;
  try { await im.decode(); const k = Math.min(1, 700 / im.naturalWidth, 1050 / im.naturalHeight), c = document.createElement('canvas'); c.width = Math.max(1, im.naturalWidth * k); c.height = Math.max(1, im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const b = await new Promise(r => c.toBlob(r, 'image/jpeg', .84)); return await b.arrayBuffer() } finally { URL.revokeObjectURL(u) }
}

(async () => { try { const ks = []; await store('readonly', s => { const c = s.openCursor(); c.onsuccess = () => { const k = c.result; if (k) { ks.push([k.key, k.value]); k.continue() } } }); ks.forEach(([k, v]) => hold(k, v)); if (ks.length) render(true) } catch {} })();
/* pairs of [title, picture or null]: saved together, then drawn where they show */
async function setPics(ps) {
  await store('readwrite', s => ps.forEach(([o, b]) => b ? s.put(b, o.id) : s.delete(o.id))); ps.forEach(([o, b]) => hold(o.id, b));
  if (cov) { ps.forEach(([o]) => { const c = $(`.cl[data-i="${o.i}"] .cw`); if (c) c.innerHTML = cover(o) }); $('#cl').textContent = tallyPics(); dock() } else { if (D.open && cur) fill(); render(true) }
}

/* ---------- drawing a book ---------- */
const col = o => { const [a, b, d, k] = PAL[o.c ?? 0]; return `--c:${o.v % 2 ? b : a};--d:${d};--k:${k}` };
/* letter widths of the cover face, in hundredths of an em: they give the largest size at which a title still fits */
const LW = {}; "15 ,18'.:,23il,25I,27*,32f,33Jt,34r,35-,371,43z,44L,46s,47F,48?c,49Eey,502Tv,513o,5257Zgk,53abdhnpqux,5469,55PS,56B,574,58R,59KU,60CDY,61ANV,62HX,64GO,65Q,67&,73w,76M,83m,88W".split(',').forEach(g => [...g.slice(2)].forEach(c => LW[c] = +g.slice(0, 2)));
const wide = t => [...t].reduce((a, c) => a + (LW[c] || 55), 0), ti = t => esc(t).replace(/\S*-\S*/g, '<nobr>$&</nobr>');
/* every way to split a title over lines is tried once: the largest setting wins, and a line that ends on "the" or a number left alone counts against it */
const WEAK = /^(the|of|and|in|a|on|to|with|&)$/i, lay = o => {
  if (o.lay) return o.lay; const w = o.t.split(' '); let best;
  for (let m = 0; m < 1 << w.length - 1; m++) {
    const L = [[w[0]]]; w.forEach((x, i) => { if (i) m >> i - 1 & 1 ? L.push([x]) : L.at(-1).push(x) });
    const W = L.map(l => wide(l.join(' '))), top = Math.max(...W), z = Math.min(31, 8350 / top, 64 / L.length); let c = z - (top - Math.min(...W)) / top * 2.5;
    L.forEach((l, i) => { if (i < L.length - 1 && WEAK.test(l.at(-1))) c -= 3; if (l.slice(0, -1).some(x => x.endsWith(':'))) c -= 4; if (i && l.length < 2 && /^(\d|S\d|II|III|X)$/.test(l[0])) c -= 99 });
    if (!best || c > best.c) best = { c, z, L }
  }
  return o.lay = { z: best.z.toFixed(1), h: best.L.map(l => esc(l.join(' '))).join('<br>') }
};
const cover = o => own[o.id] ? `<div class="cv pic"><img src="${own[o.id]}" alt="" draggable="false"></div>` : `<div class="cv a${(o.v * 3 + (o.v >> 3)) % 8}" style="${col(o)}"><i></i><u>${o.y}</u><b style="font-size:${lay(o).z}cqw">${lay(o).h}</b><span>${o.k}</span></div>`;
const IC = { back: '<path d="M15 4l-8 8 8 8"/>', down: '<path d="M5 9l7 7 7-7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', info: '<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="3.4"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="4.5"/><path d="M9 9h.01M15 15h.01M15 9h.01M9 15h.01" stroke-width="2.8"/>', check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>', star: '<path d="M12 3.6l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 17l-5.200 2.8 1-5.9L3.500 9.800l5.900-.8z"/>' };
const ic = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${IC[n]}</svg>`;
const strip = l => `<span class="mini${l.length > 110 ? ' many' : ''}">${l.map(o => `<i class="${isOn(o) ? 'on' : out(o) ? '' : 'soon'}" style="height:${o.hh}%;${isOn(o) ? col(o) : ''}"></i>`).join('')}</span>`;
const stars = o => `<div class="stars" data-i="${o.i}" role="group" aria-label="Your rating">${[1, 2, 3, 4, 5].map(n => `<button data-a="rate" data-n="${n}" aria-label="${n} of 5" class="${(log[o.id]?.r || 0) >= n ? 'on' : ''}">${ic('star')}</button>`).join('')}</div>`;

/* ---------- pages ---------- */
const TABS = ['shelf', 'lists', 'search', 'stats']; let tab = 'shelf', page = null, cov = false, q = '';
const row = o => `<div class="row" data-i="${o.i}"><button class="rw" data-a="open"><span class="tb">${cover(o)}</span><span class="tx"><b>${ti(o.t)}</b><small>${sub(o)}${log[o.id]?.r ? `, rated ${log[o.id].r} of 5` : ''}</small></span></button>${out(o) ? `<button class="ck" data-a="toggle" role="checkbox" aria-checked="${isOn(o)}" aria-label="Watched ${esc(o.t)}">${ic('check')}</button>` : ''}</div>`;
const PAGES = {
  shelf() {
    const l = LID[ui.list];
    return `<section class="shelf"><header><button class="pickl" data-a="lists" aria-label="Change shelf, now ${esc(l.name)}"><h1>${esc(l.name)}</h1>${ic('down')}</button><button class="gl rd" data-a="random" aria-label="Pick one for me">${ic('dice')}</button></header>
    <p class="cnt" id="cnt"></p><div id="map" aria-hidden="true"></div>
    <div id="stage" tabindex="0" role="group" aria-label="${esc(l.name)}, use the left and right arrow keys"><div id="books"></div></div><div class="plank"></div>
    <div id="deskb"></div></section>`
  },
  lists() {
    const sec = (id, h) => `<section class="case"><h2>${h}</h2>${LS.filter(l => l.sec === id).map(l => `<button class="sh ${id}" data-a="list" data-l="${l.id}"><span class="hd"><b>${esc(l.name)}</b><small>${count(l.all)}</small></span>${strip(l.all)}</button>`).join('')}</section>`;
    return `<h1 class="big">Lists</h1>${sec('main', 'Start here')}${sec('world', 'Worlds')}${sec('hero', 'Heroes')}`
  },
  list() {
    const l = LID[page], f = ui.f, hit = o => !f || isOn(o) === (f === 'seen'), any = l.all.some(hit);
    return `<div class="nav"><button class="gl rd" data-a="back" aria-label="Back">${ic('back')}</button><button class="btn gl" data-a="covers">Covers</button></div><h1 class="big">${esc(l.name)}</h1><p class="lead">${count(l.all)} watched</p>${strip(l.all)}
    <div class="acts"><button class="btn" data-a="onshelf">Open on shelf</button><button class="btn gl" data-a="quick" ${next(l.all) ? '' : 'disabled'}>Quick check</button></div>
    <div class="seg" role="group" aria-label="Show">${[['', 'All'], ['left', 'To watch'], ['seen', 'Watched']].map(([v, n]) => `<button data-a="filter" data-v="${v}" aria-pressed="${f === v}">${n}</button>`).join('')}</div>
    ${l.g.map((g, gi) => { const r = g.l.filter(hit), [a, b] = tally(g.l); return r.length ? `<section class="grp"><div class="gh"><h2>${esc(g.n)}</h2>${b ? `<button class="hold" data-hold="${gi}">${a === b ? 'Hold to clear' : 'Hold to mark all'}</button>` : ''}</div>${r.map(row).join('')}</section>` : '' }).join('')}${any ? '' : `<p class="none">${f === 'seen' ? 'Nothing watched here yet.' : 'You have watched all of it.'}</p>`}`
  },
  covers() {
    return `<div class="nav"><button class="gl rd" data-a="back" aria-label="Back">${ic('back')}</button></div><h1 class="big">Covers</h1><p class="lead" id="cl">${esc(tallyPics())}</p>
    <div class="grid">${LID[page].all.map((o, n) => `<button class="cl" data-a="cell" data-n="${n}" data-i="${o.i}"><span class="cw">${cover(o)}</span><b>${ti(o.t)}</b></button>`).join('')}</div><div id="dock"></div>`
  },
  search() { return `<h1 class="big">Search</h1><input type="search" id="q" placeholder="Title or year" aria-label="Search" autocomplete="off" enterkeyhint="search" value="${esc(q)}"><div id="found">${found()}</div>` },
  stats() {
    const [a, b] = tally(T), rated = Object.entries(log).filter(([k, v]) => v.r && seen.has(k)), k = n => tally(T.filter(o => n.includes(o.k)));
    const diary = T.filter(o => isOn(o) && log[o.id]?.d).sort((x, y) => log[y.id].d.localeCompare(log[x.id].d) || (log[y.id].n || 0) - (log[x.id].n || 0)), avg = rated.length ? (rated.reduce((s, [, v]) => s + v.r, 0) / rated.length).toFixed(1) : null, mv = k(['Movie']), sr = k(['Series']);
    return `<h1 class="big">Stats</h1><p class="huge">${a}<span>of ${b} watched</span></p>${strip([...ready].sort((x, y) => isOn(y) - isOn(x) || x.c - y.c))}
    <dl class="facts"><div><dt>Movies</dt><dd>${mv[0]}<small>of ${mv[1]}</small></dd></div><div><dt>Series</dt><dd>${sr[0]}<small>of ${sr[1]}</small></dd></div><div><dt>Average rating</dt><dd>${avg ?? '0'}<small>${avg ? 'of 5' : 'rated'}</small></dd></div></dl>
    <section class="grp"><div class="gh"><h2>Diary</h2></div>${diary.length ? diary.slice(0, 30).map(o => `<button class="di" data-a="open" data-i="${o.i}"><span>${nice(log[o.id].d)}</span><b>${ti(o.t)}</b><small>${log[o.id].r ? log[o.id].r + ' of 5' : ''}</small></button>`).join('') : '<p class="none">Titles you mark from now on show up here with their date.</p>'}</section>
    <section class="grp"><div class="gh"><h2>Your data</h2></div><div class="set"><button data-a="covers">Use my own cover pictures</button>${self === top ? '<button data-a="backup">Save a backup file</button><button data-a="restore">Load a file</button><button data-a="copy">Copy my progress link</button>' : ''}<button class="hold bad" data-hold="reset">Hold to start over</button></div><p class="fine">Progress, ratings, dates and your pictures stay in this browser. A backup file holds all of it, and Load a file brings it back here or on another phone. The link carries only what you watched and rated. Personal fan page, no link to Marvel.</p></section>`
  }
};
function found() {
  const s = q.trim().toLowerCase(), r = s ? T.filter(o => (o.t + ' ' + o.y).toLowerCase().includes(s)) : [];
  if (s) return r.length ? `<p class="lead">${r.length} title${r.length > 1 ? 's' : ''}</p>` + r.map(row).join('') : '<p class="none">No title matches that. Try one word from the name, or a year.</p>';
  const c = T.filter(o => !out(o)).sort((a, b) => a.d.localeCompare(b.d));
  return `<section class="grp"><div class="gh"><h2>Coming up</h2></div>${c.map(o => `<button class="cu" data-a="open" data-i="${o.i}"><span class="tb">${cover(o)}</span><span class="tx"><b>${ti(o.t)}</b><small>${o.k}, ${o.w}</small></span>${/ \d+,/.test(o.w) ? `<span class="dd"><b>${away(o.d)}</b>days</span>` : ''}</button>`).join('')}</section>`
}
function render(quiet) {
  const y = scrollY, v = page ? cov ? 'covers' : 'list' : tab, M = $('#main'), f = document.activeElement?.id === 'q'; if (quiet && f) { $('#found').innerHTML = found(); return }
  M.className = 'v-' + v; M.innerHTML = PAGES[v](); if (v === 'shelf') shelf(); if (cov) dock(); if (quiet) scrollTo(0, y); glass()
}
function show(dir) { $('#toast').hidden = true; render(); scrollTo(0, 0); if (!CALM && dir !== undefined) $('#main').animate([{ opacity: 0, transform: `translateX(${dir * 28}px)` }, { opacity: 1, transform: 'none' }], { duration: 300, easing: EASE }); glass(340) }
function goTab(i) { const from = TABS.indexOf(tab), was = page; tab = TABS[i]; page = null; cov = false; show(was ? -1 : Math.sign(i - from)); bar?.update({ selected: i, position: i }) }
/* one level down: a list, or the covers of a list. Each remembers how far its parent was scrolled */
history.scrollRestoration = 'manual'; let up = []; const push = () => { try { history.pushState({ deep: up.length }, '') } catch {} };
function goList(id) { up = [{ y: scrollY }]; page = id; ui.f = ''; show(1); push() }
function goCovers(id) { up.push({ y: scrollY, l: page }); page = id; cov = true; swap = false; at = Math.max(0, LID[id].all.findIndex(o => !own[o.id])); show(1); push() }
function back() { const u = up.pop(); page = u?.l || null; cov = false; show(-1); scrollTo(0, u?.y || 0) }
addEventListener('popstate', () => { if ($('#sheet').open) shut(); else if (page) back() });

/* ---------- the shelf: books turn as they reach the middle ---------- */
let S = null; const TURN = 11; // degrees the open book keeps, so its spine still shows
function shelf() {
  const l = LID[ui.list], n = l.all.length, start = ui.at[l.id] ?? Math.max(0, l.all.indexOf(next(l.all)));
  const at = Math.max(0, Math.min(n - 1, start)); if (S) S.dead = true;
  const s = S = { l: l.all, x: at, to: at, v: 0, els: new Map(), cur: -1, raf: 0, t: 0, held: false };
  const G = $('#stage'), B = $('#books'), Mp = $('#map'); let bw, bh, W0 = 40;
  const fit = () => { const was = bh; bh = Math.min(G.clientHeight - 26, 620); bw = Math.min(bh * .655, G.clientWidth - 152); bh = bw / .655; W0 = Math.round(Math.max(40, Math.min(56, bh * .1))); B.style.cssText = `--bw:${bw}px;--bh:${bh}px;--t:${W0}px`; if (was && Math.abs(was - bh) > 2) { s.els.forEach(e => e.remove()); s.els.clear() } draw() };
  const spine = o => { const z = (bh * o.hh / 100 - 92) / (wide(o.t) / 100 * .95); return z < 12.5 ? ' class="two"' : ` style="font-size:${Math.min(W0 * .44, z).toFixed(1)}px"` };
  const make = i => { const o = s.l[i], e = document.createElement('div'); e.className = 'bk' + (isOn(o) ? ' on' : out(o) ? '' : ' soon'); e.dataset.i = i; e.style.cssText = col(o) + `;--h:${o.hh / 100}`; e.innerHTML = `<div class="f">${cover(o)}</div><div class="sp s${o.v % 4}"><i></i><b${spine(o)}>${ti(o.t)}</b><u>${o.y}</u></div><div class="r"></div>`; B.append(e); s.els.set(i, e); return e };
  const draw = () => {
    const half = Math.ceil(G.clientWidth / 2 / (W0 + 3)) + 2, a = Math.max(0, Math.floor(s.x - half)), b = Math.min(n - 1, Math.ceil(s.x + half));
    for (const [i, e] of s.els) if (i < a - 3 || i > b + 3) { e.remove(); s.els.delete(i) }
    for (let i = a; i <= b; i++) {
      const e = s.els.get(i) || make(i), d = i - s.x, m = Math.min(1, Math.abs(d)), u = m * m * (3 - 2 * m), r = (TURN + (90 - TURN) * u) * Math.PI / 180, first = bw / 2 + W0 / 2 + 15, X = Math.sign(d) * (m * first + Math.max(0, Math.abs(d) - 1) * (W0 + 3));
      const o = s.l[i], hs = 1 - (1 - o.hh / 100) * u; // the open book stands at full height
      e.style.transform = `translate3d(${X.toFixed(1)}px,0,${(-(bw / 2) * Math.sin(r) - W0 / 2 * Math.cos(r) + 34 * (1 - u)).toFixed(1)}px) rotateY(${(TURN + (90 - TURN) * u).toFixed(2)}deg) scaleY(${hs.toFixed(3)})`; e.style.zIndex = 100 - Math.round(Math.abs(d) * 2); const flat = u > .992; if (e.flat !== flat) { e.flat = flat; e.firstElementChild.style.visibility = flat ? 'hidden' : '' }
    }
    const c = Math.max(0, Math.min(n - 1, Math.round(s.x))); if (c !== s.cur) { if (s.cur >= 0 && (s.held || Mp.on)) buzz(); s.cur = c; ui.at[l.id] = c; under(); mark_() }
  };
  const tick = t => {
    s.raf = 0; if (s.dead) return; const h = Math.min(.032, (t - s.t) / 1000 || .016) / 2; s.t = t;
    for (let k = 0; k < 2; k++) { s.v += ((s.to - s.x) * (s.held ? 900 : 150) - s.v * (s.held ? 60 : 23)) * h; s.x += s.v * h }
    if (Math.abs(s.to - s.x) < .002 && Math.abs(s.v) < .02) { s.x = s.to; s.v = 0; draw(); return } draw(); s.raf = requestAnimationFrame(tick)
  };
  const run = () => { if (CALM) { s.x = s.to; s.v = 0; draw() } else if (!s.raf) { s.t = performance.now(); s.raf = requestAnimationFrame(tick) } };
  s.go = (i, now) => { s.to = Math.max(0, Math.min(n - 1, i)); if (now) { s.x = s.to; s.v = 0; draw() } else run() };
  s.redo = () => { for (const [i, e] of s.els) { const o = s.l[i]; e.classList.toggle('on', isOn(o)) } under(); map() };
  const under = () => { const o = s.l[s.cur], g = l.g.find(g => g.l.includes(o)); $('#deskb').innerHTML = `<p aria-live="polite">${own[o.id] ? `${esc(o.t)}, ${o.y}` : isOn(o) ? `Watched${log[o.id]?.d ? ' ' + nice(log[o.id].d) : ''}` : `${o === next(l.all) ? 'Up next, ' : ''}${esc(g.n)}, number ${s.cur + 1}`}</p><div>${!out(o) ? `<span class="btn off">${/ \d+,/.test(o.w) ? `Opens in ${away(o.d)} days` : 'Opens ' + o.w}</span>` : isOn(o) ? stars(o) : `<button class="btn cc" style="${col(o)}" data-a="mark" data-i="${o.i}">Mark as watched</button>`}<button class="gl rd" data-a="open" data-i="${o.i}" aria-label="Details for ${esc(o.t)}">${ic('info')}</button></div>`; $('#cnt').textContent = count(l.all) + ' watched' };
  const map = () => { $('#map').innerHTML = strip(s.l); mark_() }, mark_ = () => { const m = $$('#map i'); m.forEach((e, i) => e.classList.toggle('at', i === s.cur)) };
  /* finger on the shelf */
  let p = null, moved = false; const STEP = 74;
  G.onpointerdown = e => { if (e.button) return; moved = false; p = { id: e.pointerId, x: e.clientX, y: e.clientY, from: s.x, t: e.timeStamp, l: e.clientX, v: 0 } };
  G.onpointermove = e => { if (!p || e.pointerId !== p.id) return; const dx = e.clientX - p.x; if (!p.on) { if (Math.abs(e.clientY - p.y) > 10) moved = true; if (Math.abs(dx) < 7) return; p.on = moved = true; p.x = e.clientX; p.from = s.x; G.setPointerCapture(p.id); s.held = true; return } const dt = Math.max(1, e.timeStamp - p.t); p.v = p.v * .6 + (e.clientX - p.l) / dt * .4; p.l = e.clientX; p.t = e.timeStamp; let to = p.from - (e.clientX - p.x) / STEP; if (to < 0) to *= .3; if (to > n - 1) to = n - 1 + (to - n + 1) * .3; s.to = to; run() };
  const end = e => { if (!p) return; const k = p; p = null; s.held = false; if (k.on) s.go(Math.round(s.to - (e.timeStamp - k.t < 90 ? k.v : 0) * 260 / STEP)) };
  const tap = e => { const b = !moved && e.target.closest('.bk'); if (!b) return; const i = +b.dataset.i; if (i === s.cur) open(s.l[i]); else s.go(i) };
  G.onclick = tap; G.addEventListener('touchend', e => { if (!moved && e.cancelable) { e.preventDefault(); tap(e) } }); // a finger acts at once, and no late click can land on the sheet that just opened
  G.onpointerup = end; G.onpointercancel = e => { moved = true; end(e) };
  G.onkeydown = e => { if (e.key === 'ArrowRight') s.go(Math.round(s.to) + 1); else if (e.key === 'ArrowLeft') s.go(Math.round(s.to) - 1); else if (e.key === 'Enter') open(s.l[s.cur]); else return; e.preventDefault() };
  let wh = 0; G.onwheel = e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); wh += e.deltaX; if (Math.abs(wh) > 46) { s.go(Math.round(s.to) + Math.sign(wh)); wh = 0 } };
  const scrub = e => { const r = Mp.getBoundingClientRect(), w = $('#map .mini').lastElementChild.getBoundingClientRect().right - r.left; s.go(Math.round((e.clientX - r.left) / w * n - .5)) };
  Mp.onpointerdown = e => { Mp.setPointerCapture(e.pointerId); Mp.on = true; scrub(e) }; Mp.onpointermove = e => { if (Mp.on) scrub(e) }; Mp.onpointerup = Mp.onpointercancel = () => Mp.on = false;
  s.fit = fit; map(); fit(); new ResizeObserver(() => { if (!s.dead && G.isConnected) fit() }).observe(G)
}
function random() { const l = S.l.map((o, i) => [o, i]).filter(([o, i]) => out(o) && !isOn(o) && i !== S.cur); if (!l.length) return toast('Nothing left to pick on this shelf', false); S.go(l[Math.random() * l.length | 0][1]) }

/* a light tap under the finger: iPhones give one when a switch flips */
let hap; const buzz = () => { try { if (navigator.vibrate) return navigator.vibrate(8); if (!hap) { hap = document.createElement('label'); hap.setAttribute('aria-hidden', 'true'); hap.style.cssText = 'position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none'; hap.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(hap) } hap.click() } catch {} };

/* ---------- marking ---------- */
let tt, tu; function toast(t, u = true) { tu = typeof u === 'function' ? u : null; const h = $('dialog[open]') || document.body, e = $('#toast'); h.append(e); e.firstElementChild.textContent = t; e.lastElementChild.hidden = !u; e.hidden = false; if (!CALM) e.animate([{ transform: 'translateY(24px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, easing: EASE }); clearTimeout(tt); tt = setTimeout(() => e.hidden = true, 4200) }
function mark(l, on, o = {}) {
  l = l.filter(x => out(x) && isOn(x) !== on); if (!l.length) return l;
  const full = LS.map(x => { const [a, b] = tally(x.all); return b && a === b }), was = l.map(x => log[x.id]);
  l.forEach(x => { if (on) { seen.add(x.id); if (l.length === 1 && o.date !== false) log[x.id] = { ...log[x.id], d: TODAY, n: Date.now() } } else { seen.delete(x.id); if (log[x.id]) { delete log[x.id] } } });
  if (!o.un) hist.push({ l, on, was }); save('mwl-seen', [...seen]); save('mwl-log', log); fresh(l);
  if (!o.un) buzz(); if (on && !o.un && o.date !== false) { const d = LS.find((x, i) => { const [a, b] = tally(x.all); return b > 2 && a === b && !full[i] }); if (d) setTimeout(() => toast(`${d.name} is complete`, false), 700) } return l
}
function undo() { const h = hist.pop(); $('#toast').hidden = true; if (!h) return; mark(h.l, !h.on, { un: true }); if (!h.on) { h.l.forEach((x, i) => { if (h.was[i]) log[x.id] = h.was[i] }); save('mwl-log', log); fresh(h.l) } }
/* change what is on screen in place */
function fresh(l) {
  if (tab === 'shelf' && !page) { S.redo(); if (!CALM) l.forEach(o => { const e = S.els.get(S.l.indexOf(o)); if (e && isOn(o)) e.classList.add('pop'), setTimeout(() => e.classList.remove('pop'), 700) }) }
  else if (page && ui.f) render(true);
  else { l.forEach(o => $$(`.row[data-i="${o.i}"] .ck`).forEach(e => e.setAttribute('aria-checked', isOn(o)))); if (page) { const x = LID[page]; $('.lead').textContent = count(x.all) + ' watched'; $('#main>.mini').outerHTML = strip(x.all); $$('.hold').forEach(b => { const [a, c] = tally(x.g[b.dataset.hold].l); b.textContent = a === c ? 'Hold to clear' : 'Hold to mark all' }) } else if (tab !== 'search') render(true) }
  if ($('#sheet').open && cur) fill()
}
function rate(o, n) { const r = log[o.id]?.r === n ? 0 : n; log[o.id] = { ...log[o.id], r }; save('mwl-log', log); $$(`.stars[data-i="${o.i}"]`).forEach(e => $$('button', e).forEach((b, i) => { b.classList.toggle('on', i < r); if (!CALM && i < r) b.animate([{ transform: 'scale(.6)' }, { transform: 'scale(1.18)' }, { transform: 'none' }], { duration: 320, delay: i * 35, easing: EASE }) })); if (tab === 'stats' || page) render(true) }

/* ---------- a title ---------- */
let cur = null; const D = $('#sheet'), inSheet = html => { const e = $('#toast'), show = D.contains(e) && !e.hidden; document.body.append(e); D.innerHTML = html; if (show) D.append(e) }; // the message with Undo lives inside the open sheet, so it has to survive a redraw
const imdb = o => 'https://www.imdb.com/find/?s=tt&q=' + encodeURIComponent(o.t.replace(/ S\d$/, '') + (/ S[2-9]$/.test(o.t) ? '' : ' ' + o.y));
function fill() {
  const o = cur, on = isOn(o), ls = [...LS.filter(l => l.id !== 'every' && l.all.includes(o)), LID.every];
  inSheet(`<div class="grab"></div><button class="gl rd x" data-a="shut" aria-label="Close">${ic('x')}</button><div class="top"><div class="cb">${cover(o)}</div><div><h2 tabindex="-1" autofocus>${ti(o.t)}</h2><p>${sub(o)}</p></div></div>
  ${!out(o) ? `<span class="btn off">Opens ${o.w}</span>` : on ? `${stars(o)}<label class="ln">Watched on<input type="date" id="wd" max="${TODAY}" value="${log[o.id]?.d || ''}"></label>` : `<button class="btn cc" style="${col(o)}" data-a="mark" data-i="${o.i}">Mark as watched</button>`}
  <a class="ln" href="${imdb(o)}" target="_blank" rel="noopener">Open on IMDb</a><button class="ln" data-a="pic">${own[o.id] ? 'Change my cover picture' : 'Use my own cover picture'}</button>${own[o.id] ? '<button class="ln" data-a="unpic">Remove my cover picture</button>' : ''}${on ? `<button class="ln bad" data-a="unmark" data-i="${o.i}">Mark as not watched</button>` : ''}
  <p class="inl">On these shelves</p><div class="chips">${ls.map(l => `<button class="gl" data-a="jump" data-l="${l.id}">${esc(l.name)}</button>`).join('')}</div>`)
}
function sheetUp(cls) { D.className = cls; $('#toast').hidden = true; if (!D.open) { D.showModal(); if (!CALM) D.animate([{ transform: 'translateY(100%)' }, { transform: 'none' }], { duration: 420, easing: EASE }) } D.scrollTop = 0 }
function open(o) { cur = o; fill(); sheetUp('') }
function shut() { if (!D.open) return; const end = () => { document.body.append($('#toast')); D.close(); cur = null }; if (CALM) return end(); D.animate([{ transform: getComputedStyle(D).transform }, { transform: 'translateY(105%)' }], { duration: 240, easing: 'cubic-bezier(.5,0,.8,.5)' }).onfinish = end }
D.addEventListener('cancel', e => { e.preventDefault(); shut() }); D.addEventListener('click', e => { if (e.target === D && e.clientY < D.getBoundingClientRect().top) shut() });
D.addEventListener('change', e => { if (e.target.id === 'wd' && cur) { log[cur.id] = { ...log[cur.id], d: e.target.value || undefined }; save('mwl-log', log); if (tab === 'stats') render(true) } });
{ let g = null; // pull the sheet down to close it
  D.addEventListener('touchstart', e => { if (D.scrollTop <= 0 && !e.target.closest('input')) g = { y: e.touches[0].clientY, d: 0, t: e.timeStamp } }, { passive: true });
  D.addEventListener('touchmove', e => { if (!g) return; const d = e.touches[0].clientY - g.y; if (d <= 0 && !g.on) { g = null; return } if (d > 6) g.on = true; if (g.on) { if (e.cancelable) e.preventDefault(); g.d = Math.max(0, d); D.style.transform = `translateY(${g.d}px)` } }, { passive: false });
  D.addEventListener('touchend', e => { if (!g) return; const k = g; g = null; if (!k.on) return; if (k.d > 110 || k.d / (e.timeStamp - k.t) > .6) { shut(); setTimeout(() => D.style.transform = '', 260) } else { D.animate([{ transform: `translateY(${k.d}px)` }, { transform: 'none' }], { duration: 260, easing: EASE }); D.style.transform = '' } }) }
function chooser() { cur = null; const s = (id, h) => `<h3>${h}</h3>${LS.filter(l => l.sec === id).map(l => `<button class="ln ${l.id === ui.list ? 'now' : ''}" data-a="jump" data-l="${l.id}">${esc(l.name)}<small>${count(l.all)}</small></button>`).join('')}`; inSheet(`<div class="grab"></div><button class="gl rd x" data-a="shut" aria-label="Close">${ic('x')}</button><h2 tabindex="-1" autofocus>Choose a shelf</h2>${s('main', 'Start here')}${s('world', 'Worlds')}${s('hero', 'Heroes')}`); sheetUp('ch') }
function onShelf(id, o) { ui.list = id; if (o) ui.at[id] = LID[id].all.indexOf(o); keep(); page = null; cov = false; if (tab === 'shelf') show(0); else goTab(0) }
$('#file').onchange = async e => { const f = e.target.files[0], o = cur; e.target.value = ''; if (!f || !o) return; try { await setPics([[o, await shrink(f)]]); navigator.storage?.persist?.().catch(() => {}) } catch { toast('That picture could not be saved', false) } };

/* ---------- covers: your own pictures, many at a time ---------- */
let at = 0, swap = false, adding = ''; // the chosen cover, waiting for a second one to swap with, progress text
const tallyPics = () => { const l = LID[page]; return `${l.name}, ${l.all.filter(o => own[o.id]).length} of ${l.all.length} with your picture` };
function dock(move) {
  const l = LID[page].all, o = l[at], has = own[o.id]; $$('.cl').forEach((c, n) => c.setAttribute('aria-pressed', n === at)); $('.grid').classList.toggle('sw', swap);
  $('#dock').innerHTML = `<p><b>${esc(o.t)}</b><small role="status">${adding || (swap ? 'Tap the cover to swap it with' : has ? 'This is your picture' : 'Your next picture goes here')}</small></p><div><button class="btn" data-a="pics" ${adding ? 'disabled' : ''}>Add pictures</button><button class="btn gl" data-a="swap" aria-pressed="${swap}" ${has && !adding ? '' : 'disabled'}>Swap</button><button class="btn gl" data-a="unpic" ${has && !adding ? '' : 'disabled'}>Remove</button></div>`;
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
const Q = $('#quick'); let dq = [], dh = [], busy = false;
const card = () => $('#pile').lastElementChild;
function pile() { $('#qn').textContent = dq.length ? `${dq.length} left${own[dq[0].id] ? `, ${dq[0].t}` : ''}` : ''; $('#pile').innerHTML = dq.slice(0, 2).map((o, k) => `<div class="cd" ${k ? 'style="transform:scale(.93) translateY(22px);filter:brightness(.45)"' : ''}>${cover(o)}<em>Watched</em><em class="no">Not yet</em></div>`).reverse().join('') || '<p class="none">That was the last one.</p>'; $$('#quick [data-y]').forEach(b => b.disabled = !dq.length); $('#quick [data-a=qundo]').disabled = !dh.length }
function quick() { dq = LID[page].all.filter(o => out(o) && !isOn(o)); dh = []; Q.innerHTML = `<div class="qh"><p id="qn" tabindex="-1" autofocus></p><button class="btn gl" data-a="qend">Done</button></div><div id="pile"></div><div class="acts"><button class="btn gl" data-a="qtoss" data-y="0">Not yet</button><button class="btn gl" data-a="qundo">Undo</button><button class="btn" data-a="qtoss" data-y="1">Watched</button></div>`; pile(); Q.showModal(); if (!CALM) Q.animate([{ opacity: 0, transform: 'scale(.96)' }, { opacity: 1, transform: 'none' }], { duration: 280, easing: EASE }) }
function toss(yes) { if (busy || !dq.length) return; busy = true; const c = card(), o = dq[0]; c.querySelector(yes ? 'em' : '.no').style.opacity = 1; c.style.transition = 'transform .3s ease-in'; void c.offsetWidth; c.style.transform = `translate(${yes ? 130 : -130}vw,0) rotate(${yes ? 16 : -16}deg)`; if (yes) mark([o], true); dh.push({ o, yes }); setTimeout(() => { dq.shift(); busy = false; pile() }, CALM ? 0 : 250) }
{ let g = null; Q.addEventListener('pointerdown', e => { const c = e.target.closest('.cd'); if (!c || c !== card() || busy) return; c.setPointerCapture(e.pointerId); g = { c, x: e.clientX, t: e.timeStamp, d: 0 }; c.style.transition = 'none' });
  Q.addEventListener('pointermove', e => { if (!g) return; const d = g.d = e.clientX - g.x, [a, b] = $$('em', g.c); g.c.style.transform = `translateX(${d}px) rotate(${d / 22}deg)`; a.style.opacity = Math.max(0, Math.min(1, d / 80)); b.style.opacity = Math.max(0, Math.min(1, -d / 80)) });
  const end = e => { if (!g) return; const { c, d, t } = g; g = null; if (e.type === 'pointerup' && (Math.abs(d) > 95 || Math.abs(d) > 35 && Math.abs(d) / (e.timeStamp - t) > .6)) return toss(d > 0); c.style.transition = 'transform .35s ' + EASE; c.style.transform = ''; $$('em', c).forEach(m => m.style.opacity = 0) };
  Q.addEventListener('pointerup', end); Q.addEventListener('pointercancel', end); Q.addEventListener('close', () => { document.body.append($('#toast')); render(true) }) }

/* ---------- one listener for every control ---------- */
const ACT = {
  open: e => open(T[e.dataset.i ?? e.closest('[data-i]').dataset.i]), toggle: e => { const o = T[e.closest('[data-i]').dataset.i], on = !isOn(o); mark([o], on); if (ui.f && page) toast(on ? 'Moved to watched' : 'Moved to not watched') },
  mark: e => { const o = T[e.dataset.i]; mark([o], true); if (!D.open) toast(`${o.t} is watched`) }, unmark: e => { const o = T[e.dataset.i]; mark([o], false); shut(); setTimeout(toast, 260, 'Marked as not watched') }, rate: e => rate(T[e.closest('[data-i]').dataset.i], +e.dataset.n),
  lists: chooser, list: e => goList(e.dataset.l), back: () => { if (history.state?.deep) history.back(); else back() }, onshelf: () => onShelf(page), jump: e => { const id = e.dataset.l, o = cur; shut(); setTimeout(onShelf, CALM ? 0 : 200, id, o) },
  quick, qend: () => Q.close(), qtoss: e => toss(e.dataset.y === '1'), qundo: () => { if (busy) return; const h = dh.pop(); if (!h) return; if (h.yes) { mark([h.o], false, { un: true }); hist.pop() } dq.unshift(h.o); pile() },
  random, filter: e => { ui.f = e.dataset.v; render(true) }, undo: () => { const f = tu; $('#toast').hidden = true; if (f) f(); else undo() }, shut,
  pic: () => $('#file').click(), pics: () => $('#files').click(), covers: () => goCovers(page || ui.list), cell: e => cell(+e.dataset.n), swap: () => { swap = !swap; dock() }, backup, restore: () => $('#bk').click(),
unpic: async () => { const o = cur || LID[page].all[at]; try { const b = await picOf(o); await setPics([[o, null]]); toast('Picture removed', () => setPics([[o, b]])) } catch { toast('That picture could not be removed', false) } }, copy
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) ACT[b.dataset.a](b) });
document.addEventListener('input', e => { if (e.target.id === 'q') { q = e.target.value; $('#found').innerHTML = found(); glass() } });
document.addEventListener('keydown', e => { if (e.target.id === 'q' && e.key === 'Enter') e.target.blur(); if (Q.open) { if (e.key === 'ArrowRight') toss(true); if (e.key === 'ArrowLeft') toss(false) } });

/* hold to confirm */
let hd = null; const fire = b => { const k = b.dataset.hold; if (k === 'reset') { const l = mark([...T], false); render(true); if (l.length) toast(`${l.length} cleared`); return } const g = LID[page].g[k], [a, c] = tally(g.l), on = a < c, l = mark(g.l, on); toast(on ? `${l.length} marked as watched` : `${l.length} cleared`) };
addEventListener('pointerdown', e => { const b = e.target.closest?.('.hold'); if (!b || e.button) return; const t0 = performance.now(); hd = b; const st = t => { if (hd !== b) return; const u = Math.min(1, (t - t0) / 650); b.style.setProperty('--p', u); if (u < 1) return requestAnimationFrame(st); hd = null; b.style.removeProperty('--p'); fire(b) }; requestAnimationFrame(st) });
addEventListener('pointerup', () => { if (hd) { hd.style.removeProperty('--p'); hd = null; toast('Keep holding until it fills', false) } }); addEventListener('pointercancel', () => { if (hd) { hd.style.removeProperty('--p'); hd = null } });
addEventListener('click', e => { const b = e.target.closest?.('.hold'); if (b && e.detail === 0) fire(b) }); addEventListener('contextmenu', e => { if (e.target.closest?.('.hold,#stage,#map,#pile')) e.preventDefault() });
for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
document.addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault() }, { passive: false });

/* ---------- progress link: one bit for each title, then one digit for each rating ---------- */
const pack = () => { const b = new Uint8Array(Math.ceil(T.length / 8)); T.forEach(o => { if (isOn(o)) b[o.i >> 3] |= 1 << (o.i & 7) }); return btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '') };
const unpack = s => { try { const b = atob(s.replace(/-/g, '+').replace(/_/g, '/')); return ready.filter(o => b.charCodeAt(o.i >> 3) >> (o.i & 7) & 1) } catch { return [] } };
async function copy() { const r = T.map(o => log[o.id]?.r || 0).join('').replace(/0+$/, ''), u = location.href.split('#')[0] + '#p=' + pack() + (r ? '&r=' + r : ''); try { await navigator.clipboard.writeText(u); toast('Progress link copied', false) } catch { prompt('Copy this link', u) } }
function incoming() {
  const m = location.hash.match(/^#p=([\w-]*)(?:&r=([0-5]*))?/); if (!m) return; const l = unpack(m[1]), n = l.filter(o => !isOn(o)).length, r = m[2] || ''; history.replaceState(null, '', location.pathname + location.search);
  if (!n && !r) return toast('This progress is already here', false);
  ask('Add this progress?', `The link adds ${n} watched title${n === 1 ? '' : 's'}${r ? ' and your ratings' : ''} to this device. Nothing here is removed.`, () => { [...r].forEach((c, i) => { if (+c && T[i] && !log[T[i].id]?.r) log[T[i].id] = { ...log[T[i].id], r: +c } }); save('mwl-log', log); mark(l, true, { date: false }); shut(); delete ui.at[ui.list]; render(true); setTimeout(toast, 300, `${n} added`) })
}
/* ---------- backup: progress, dates, ratings and pictures in one file ---------- */
async function backup() {
  try {
    const ps = await Promise.all(T.filter(o => own[o.id]).map(async o => [o.id, await picOf(o)])), head = new TextEncoder().encode(JSON.stringify({ seen: [...seen], log, pics: ps.map(([k, b]) => [k, b.byteLength]) }));
    const f = new File(['MWL1', new Uint32Array([head.length]), head, ...ps.map(p => p[1])], `watch-list-${TODAY}.mwl`, { type: 'application/octet-stream' });
    if (!FINE && navigator.canShare?.({ files: [f] })) try { return await navigator.share({ files: [f] }) } catch (e) { if (e.name === 'AbortError') return }
    const a = document.createElement('a'), u = a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 6e4)
  } catch { toast('The backup could not be made', false) }
}
$('#bk').onchange = async e => {
  const f = e.target.files[0]; e.target.value = ''; if (!f) return;
  try {
    const a = await f.slice(0, 8).arrayBuffer(); if (new TextDecoder().decode(a.slice(0, 4)) !== 'MWL1') throw 0;
    const n = new DataView(a).getUint32(4, true), h = JSON.parse(await f.slice(8, 8 + n).text()), by = Object.fromEntries(T.map(o => [o.id, o])), ps = []; let p = 8 + n;
    for (const [k, z] of h.pics) { if (by[k]) ps.push([by[k], await f.slice(p, p + z).arrayBuffer()]); p += z }
    const l = h.seen.map(k => by[k]).filter(o => o && out(o)), m = l.filter(o => !isOn(o)).length, c = ps.length;
    ask('Load this file?', `It adds ${[m && `${m} watched title${m === 1 ? '' : 's'}`, c && `${c} picture${c === 1 ? '' : 's'}`].filter(Boolean).join(' and ') || 'nothing new'}.${c ? ' Where a title already has your picture, the one in the file takes its place.' : ''} Nothing else here changes.`, async () => {
      for (const [k, v] of Object.entries(h.log || {})) if (by[k]) log[k] = { ...(/^\d{4}-\d\d-\d\d$/.test(v.d) && { d: v.d }), ...([1, 2, 3, 4, 5].includes(v.r) && { r: v.r }), ...(+v.n && { n: +v.n }), ...log[k] };
      save('mwl-log', log); mark(l, true, { date: false }); shut(); delete ui.at[ui.list]; try { if (c) await setPics(ps); else render(true); setTimeout(toast, 300, 'File loaded', false) } catch { setTimeout(toast, 300, 'The pictures did not fit in this browser', false) }
    })
  } catch { toast('That file was not made by this app', false) }
};
function ask(h, p, yes) { cur = null; inSheet(`<div class="grab"></div><h2 tabindex="-1" autofocus>${h}</h2><p class="fine">${p}</p><button class="btn" id="yes">Add to this device</button><button class="ln" data-a="shut">Not now</button>`); sheetUp('as'); $('#yes').onclick = yes }
addEventListener('hashchange', incoming); addEventListener('storage', e => { if (e.key === 'mwl-seen' || e.key === 'mwl-log') { seen = new Set(load('mwl-seen', [])); log = load('mwl-log', {}); render(true) } });

/* ---------- the Liquid Glass bar ---------- */
/* On the Home Screen, iOS leaves the foot of the screen out until the page is as tall as the screen, and the bar hangs above a black strip.
   The style sheet makes every page that tall there; if the bar still sits too high, --gap brings it down to the foot of the page */
const APP = navigator.standalone === true || matchMedia('(display-mode:standalone)').matches, root = document.documentElement; root.classList.toggle('app', APP);
const probe = document.createElement('div'); probe.style.cssText = 'position:fixed;inset:0 auto 0 0;width:1px;visibility:hidden;pointer-events:none'; document.body.append(probe);
const foot = () => { const h = $('#main').offsetHeight, v = probe.offsetHeight; root.style.setProperty('--gap', (APP && h === screen.height && v < h ? h - v : 0) + 'px') };
let bar = null, gt = 0;
function glass(ms = 0) { foot(); if (!bar) return; const end = Date.now() + ms; clearTimeout(gt); (function go() { bar.refresh(); if (Date.now() < end) gt = setTimeout(go, 50) })() }
{ const I = p => 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="120" height="90" viewBox="-4.95 -0.7 33.9 25.4" color="#000">${p}</svg>`), F = 'fill="currentColor"', L = 'fill="none" stroke="currentColor" stroke-width="2.9" stroke-linecap="round"';
  const tabs = [['Shelf', `<rect x="2.500" y="3" width="5.200" height="18.500" rx="1.700" ${F}/><rect x="9" y="6.500" width="4.600" height="15" rx="1.600" ${F}/><rect x="14.900" y="3.700" width="5" height="18.200" rx="1.700" ${F} transform="rotate(-13 17.400 21.900)"/>`], ['Lists', `<rect x="2.500" y="3.500" width="19" height="4.600" rx="1.700" ${F}/><rect x="2.500" y="10" width="19" height="4.600" rx="1.700" ${F}/><rect x="2.500" y="16.500" width="12.500" height="4.600" rx="1.700" ${F}/>`], ['Search', `<circle cx="10.400" cy="10.400" r="6.700" ${L}/><path d="M15.600 15.600l5.200 5.200" ${L}/>`], ['Stats', `<rect x="2.800" y="12" width="4.900" height="9.300" rx="1.700" ${F}/><rect x="9.600" y="3" width="4.900" height="18.300" rx="1.700" ${F}/><rect x="16.400" y="7.700" width="4.900" height="13.600" rx="1.700" ${F}/>`]].map(([label, p]) => ({ label, icon: I(p) }));
  try { bar = LiquidBar.createTabBar($('#gbar'), { tabs, selected: 0, scheme: 'dark', tint: '#FF4A50', backdrop: () => [$('#main')], onSelect: i => requestAnimationFrame(() => setTimeout(goTab, 0, i)), onReselect: () => { if (page) ACT.back(); else if (tab === 'shelf') { const n = S.l.indexOf(next(S.l)); if (n >= 0) S.go(n) } else scrollTo({ top: 0, behavior: CALM ? 'auto' : 'smooth' }) } }) } catch (e) { console.warn(e) } }

new ResizeObserver(() => glass()).observe(probe); render(); incoming(); document.fonts?.ready.then(() => S?.fit?.());
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
}

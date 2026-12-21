/* The 3D city. One tower for each era, one window for each title.
   City(canvas, eras, calm) returns null when the browser has no WebGL. */
window.City = (canvas, eras, calm) => {
  const T = window.THREE; if (!T) return null;
  let gl; try { gl = new T.WebGLRenderer({ canvas, alpha: true, antialias: true }) } catch { return null }
  gl.setClearColor(0, 0);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 200);
  scene.fog = new T.Fog('#c4141c', 24, 74);
  let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
  const basic = (c, x = {}) => new T.MeshBasicMaterial({ color: c, ...x });
  const INK = '#0b0709', SIDE = '#4d0811', TOP = '#8d101b', LIT = new T.Color('#ffd61f'), OFF = new T.Color('#3a2328'), SOON = new T.Color('#1d1115'), WHITE = new T.Color('#ffffff'), SLIT = new T.Color('#c98a12'), SOFF = new T.Color('#6d101b');
  const skin = (f, s, t) => { const a = basic(s), b = basic(t), c = basic(f); return [a, a, b, b, c, c] };
  const dark = skin(INK, SIDE, TOP), far = skin('#5b0a13', '#7c0f19', '#7c0f19'), gold = skin('#ffd61f', '#b88500', '#ffe98a');
  const unit = new T.BoxGeometry(1, 1, 1);
  const box = (w, h, d, x, y, z, m, into = scene) => { const b = new T.Mesh(unit, m); b.scale.set(w, h, d); b.position.set(x, y + h / 2, z); into.add(b); return b };

  /* era towers */
  const GAP = 3.75, Z = [0, -2.4, .5, -1.6, .9, -2.8, 0, -1.4, .7, -2.6], towers = [], front = [], side = [];
  eras.forEach((g, e) => {
    const n = g.l.length, cols = n > 20 ? 4 : 3, rows = Math.ceil(n / cols), w = cols * .74 + .42, d = 2.1, lift = 1.7 + rnd() * 2.6, h = lift + rows * .95 + .35, x = e * GAP, z = Z[e % 10];
    const body = box(w, h, d, x, 0, z, dark), crown = []; body.userData.e = e;
    const a = box(w * .68, .55, d * .68, x, h, z, dark); crown.push(a); let top = h + .55;
    if (e % 3 === 0) { crown.push(box(w * .36, .5, d * .36, x, top, z, dark)); top += .5; crown.push(box(.1, 1.9, .1, x, top, z, dark)); top += 1.9 }
    else if (e % 3 === 1) { for (const q of [-.3, .3]) crown.push(box(.07, .5, .07, x + q, top, z, dark)); crown.push(box(.85, .75, .85, x, top + .45, z, dark)); top += 1.2 }
    else { crown.push(box(.1, 1.3, .1, x - w * .2, top, z, dark), box(.1, .8, .1, x + w * .2, top, z, dark)); top += 1.3 }
    towers.push({ e, x, z, w, h, d, top, crown, body });
    g.l.forEach((o, i) => front.push({ o, e, x: x - w / 2 + .58 + (i % cols) * .74, y: h - .72 - Math.floor(i / cols) * .95, z: z + d / 2 + .02 }));
    for (const s of [-1, 1]) for (let r = 0; r < rows + Math.floor(lift / .95) - 1; r++) for (const q of [-.5, .5]) side.push({ e, k: rnd(), s, x: x + s * (w / 2 + .02), y: h - .72 - r * .95, z: z + q });
  });
  const LAST = (eras.length - 1) * GAP;

  /* the rest of town */
  for (let i = 0; i < 74; i++) { const x = -26 + rnd() * (LAST + 52), z = -9 - rnd() * 26, h = 3 + rnd() * 9 + (-z) * .12; box(1.8 + rnd() * 2.6, h, 2, x, 0, z, far); if (rnd() < .3) box(.12, 1.8, .12, x, h, z, far) }
  for (let x = -24; x < LAST + 24; x += 1.5 + rnd() * 1.6) { const w = 1.2 + rnd() * 1.8, h = .5 + rnd() * 1.5; box(w, h, 1.2, x, 0, 4.1 + rnd() * .5, dark); if (rnd() < .35) box(.06, .7, .06, x, h, 4.2, dark) }
  const ground = new T.Mesh(new T.PlaneGeometry(260, 60), basic('#0b0709', { fog: false })); ground.rotation.x = -Math.PI / 2; ground.position.set(LAST / 2, 0, 18); scene.add(ground);

  /* windows */
  const m4 = new T.Matrix4(), q0 = new T.Quaternion(), q1 = new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), Math.PI / 2), v = new T.Vector3(), s3 = new T.Vector3();
  const pane = new T.PlaneGeometry(1, 1), mk = n => { const m = new T.InstancedMesh(pane, basic('#fff', { side: T.DoubleSide, fog: false }), n); scene.add(m); return m };
  const wF = mk(front.length), wS = mk(side.length), at = {};
  const put = (i, k = 1) => { const p = front[i]; m4.compose(v.set(p.x, p.y, p.z + (k > 1 ? .12 : 0)), q0, s3.set(.48 * k, .64 * k, 1)); wF.setMatrixAt(i, m4); wF.instanceMatrix.needsUpdate = true };
  front.forEach((p, i) => { put(i); at[p.o.i] = i; wF.setColorAt(i, OFF) });
  side.forEach((p, i) => { m4.compose(v.set(p.x, p.y, p.z), q1, s3.set(.5, .5, 1)); wS.setMatrixAt(i, m4); wS.setColorAt(i, SOFF) });

  /* searchlight on the tower that holds the next title */
  const bg = new T.BufferGeometry(); bg.setAttribute('position', new T.BufferAttribute(new Float32Array([-.12, 0, 0, .12, 0, 0, 2.7, 17, 0, -.12, 0, 0, 2.7, 17, 0, -2.7, 17, 0]), 3));
  const beam = new T.Mesh(bg, basic('#ffe98a', { transparent: true, opacity: .34, fog: false, side: T.DoubleSide, depthWrite: false })); scene.add(beam);

  /* traffic */
  const cars = calm ? [] : Array.from({ length: 16 }, (_, i) => { const dir = i % 2 ? 1 : -1, c = box(.62, .1, .1, rnd() * (LAST + 40) - 20, .22, dir > 0 ? 6.4 : 5.7, basic(dir > 0 ? '#ffe9a0' : '#ff3038', { fog: false })); c.userData.v = dir * (2.4 + rnd() * 2.6); return c });

  /* camera: x is a place in time */
  let x = 0, goal = 0, vel = 0, zoom = 0, zoomTo = 0, zt = null, px = 0, py = 0, dist = 22, W = 1, H = 1, on = true, raf = 0, last = 0, flash = [], era = -1, api;
  const clampX = n => Math.max(-1.2, Math.min(LAST + 1.2, n));
  const aim = () => {
    const k = zoom * zoom * (3 - 2 * zoom), t = zt || towers[0], d = dist + (13 - dist) * k, ly = .345 * dist - 1.1;
    const cx = x + (t.x - x) * k;
    cam.position.set(cx + px * 1.6 - vel * .5, 3.4 + (t.h * .62 - 3.4) * k + py * .6, d + (zt ? t.z * k : 0));
    cam.lookAt(cx + vel * .8, ly + (t.h * .68 - ly) * k, zt ? t.z * k : 0);
  };
  const size = () => { const r = canvas.parentElement.getBoundingClientRect(); if (!r.width) return; W = r.width; H = r.height; gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); gl.setSize(W, H, false); cam.aspect = W / H; dist = Math.max(20.5, 12.6 / (.689 * W / H)); cam.updateProjectionMatrix(); once() };
  const tick = t => {
    raf = 0; const dt = Math.min(.05, (t - last) / 1000 || .016); last = t;
    if (api.held) { vel += ((goal - x) - vel) * .3; x = goal } else { const d = goal - x; vel += (d * .22 - vel) * .2; x += d * (1 - Math.exp(-dt * 5.5)) }
    zoom += (zoomTo - zoom) * (1 - Math.exp(-dt * 6)); if (calm) { x = goal; zoom = zoomTo; vel = 0 }
    flash = flash.filter(f => { const u = (t - f.t) / 520; if (u >= 1) { put(f.i); wF.setColorAt(f.i, LIT); wF.instanceColor.needsUpdate = true; return false } put(f.i, 1 + Math.sin(Math.min(1, u) * Math.PI) * 1.3); wF.setColorAt(f.i, u < .5 ? WHITE : LIT); wF.instanceColor.needsUpdate = true; return true });
    for (const c of cars) { c.position.x += c.userData.v * dt; if (c.position.x > LAST + 22) c.position.x = -22; if (c.position.x < -22) c.position.x = LAST + 22 }
    beam.rotation.z = calm ? -.16 : Math.sin(t / 2300) * .3;
    const e = Math.max(0, Math.min(eras.length - 1, Math.round(x / GAP))); if (e !== era) { era = e; api.onera?.(e) }
    aim(); gl.render(scene, cam);
    if (on && !document.hidden && (!calm || flash.length)) raf = requestAnimationFrame(tick);
  };
  const once = () => { if (!raf) raf = requestAnimationFrame(tick) };
  const ray = new T.Raycaster(), p2 = new T.Vector2();
  api = {
    held: false, onera: null,
    paint(seen, out) { front.forEach((p, i) => { if (!flash.some(f => f.i === i)) wF.setColorAt(i, seen(p.o) ? LIT : out(p.o) ? OFF : SOON) }); wF.instanceColor.needsUpdate = true;
      const sh = eras.map(g => { const l = g.l.filter(out); return l.length ? l.filter(seen).length / l.length : 0 });
      side.forEach((p, i) => wS.setColorAt(i, p.k < sh[p.e] ? SLIT : SOFF)); wS.instanceColor.needsUpdate = true;
      towers.forEach(t => t.crown.forEach(c => c.material = sh[t.e] === 1 ? gold : dark)); once() },
    light(i) { if (!calm) flash.push({ i: at[i], t: performance.now() }); once() },
    beam(e) { beam.visible = e >= 0; if (e >= 0) { const t = towers[e]; beam.position.set(t.x, t.h + .5, t.z - .9) } once() },
    to(e, now) { goal = clampX(e * GAP); if (now) { x = goal; vel = 0 } once() },
    nudge(dxPx) { goal = clampX(goal - dxPx * dist * .689 * cam.aspect / W); once() },
    fling(vPx) { goal = clampX(goal - vPx * 260 * dist * .689 * cam.aspect / W); once() },
    look(a, b) { px = a; py = b },
    dive(e) { zt = towers[e]; zoomTo = 1; once(); return new Promise(r => setTimeout(r, calm ? 0 : 520)) },
    rise() { zoomTo = 0; once() },
    pick(cx, cy) { const r = canvas.getBoundingClientRect(); p2.set((cx - r.left) / r.width * 2 - 1, 1 - (cy - r.top) / r.height * 2); ray.setFromCamera(p2, cam); const h = ray.intersectObjects([wF, ...towers.map(t => t.body)])[0]; if (!h) return null; return h.object === wF ? { e: front[h.instanceId].e, o: front[h.instanceId].o } : { e: h.object.userData.e } },
    where(i) { const p = front[at[i]]; v.set(p.x, p.y, p.z).project(cam); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height, ok: Math.abs(v.x) < 1 && Math.abs(v.y) < 1 } },
    run(b) { on = b; if (b) once() }
  };
  new ResizeObserver(size).observe(canvas.parentElement); size();
  document.addEventListener('visibilitychange', once);
  return api;
};

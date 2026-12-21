/* An original poster for every title: flat shapes drawn from a seed, the same each time. */
window.Poster = o => {
  let s = [...(o.t + o.y)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 2147483647, 17); for (let i = 0; i < 4; i++) s = s * 16807 % 2147483647;
  const r = (a = 1, b = 0) => (s = s * 16807 % 2147483647) / 2147483647 * (a - b) + b, f = n => n.toFixed(1);
  const [bg, mid, ink, hot] = [['#e0121e', '#a30a15', '#12080b', '#ffd61f'], ['#ffd61f', '#f29a0c', '#170c0a', '#e0121e'], ['#14307e', '#0c1c52', '#070d26', '#ffd61f'], ['#f2f2ee', '#cfcfca', '#141214', '#e0121e'], ['#ff6a2b', '#d23c12', '#1a0a08', '#fff0c4'], ['#1a1417', '#3a1a22', '#000', '#ff3a3f'], ['#0f7f78', '#075450', '#04211f', '#ffe06a']][o.i * 5 % 7];
  const poly = (p, c) => `<polygon fill="${c}" points="${p.map(q => q.map(f).join()).join(' ')}"/>`, rect = (x, y, w, h, c) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}"/>`, circ = (x, y, q, c, e = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(q)}" fill="${c}" ${e}/>`;
  const rays = (x, y, c) => { const n = 11; return Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n + .2; return poly([[x, y], [x + 900 * Math.cos(a), y + 900 * Math.sin(a)], [x + 900 * Math.cos(a + .28), y + 900 * Math.sin(a + .28)]], c) }).join('') };
  const town = (base, c, lit) => { let h = '', x = -10; while (x < 410) { const w = r(74, 40), t = r(210, 70); h += rect(x, base - t, w, t + 300, c); if (r() < .4) h += rect(x + w / 2 - 2, base - t - 32, 4, 34, c); if (lit) for (let k = base - t + 14; k < base + 60; k += 24) for (let q = x + 9; q < x + w - 12; q += 17) if (r() < .32) h += rect(q, k, 9, 13, lit); x += w + r(8) } return h };
  const art = [
    () => rays(200, 330, mid) + circ(200, 250, r(120, 84), hot) + town(400, ink, hot),
    () => { const x = r(270, 130); return circ(x, 230, r(150, 110), mid) + circ(x + 34, 200, 84, hot) + [0, 1, 2].map(i => `<ellipse cx="${f(x)}" cy="230" rx="${190 + i * 46}" ry="${44 + i * 20}" fill="none" stroke="${i % 2 ? hot : ink}" stroke-width="7" transform="rotate(-24 ${f(x)} 230)"/>`).join('') + circ(x - 168, 318, 15, ink) },
    () => { const y = 330; return circ(r(300, 100), 170, 74, hot) + poly([[-20, 470], [r(150, 60), r(200, 130)], [290, 480]], mid) + poly([[90, 480], [r(290, 220), r(190, 110)], [430, 480]], ink) + poly([[-20, 480], [120, y], [280, 480]], ink) + rect(0, 440, 400, 170, ink) },
    () => { const x = r(250, 170); return rays(x, 120, mid) + poly([[x + 40, -10], [x - 78, 236], [x + 4, 226], [x - 58, 430], [x + 108, 168], [x + 22, 180], [x + 120, -10]], ink) + poly([[x + 32, -10], [x - 62, 220], [x + 20, 208], [x - 30, 366], [x + 82, 180], [x + 2, 194], [x + 100, -10]], hot) },
    () => { let h = '', n = 7; for (let i = 0; i < n; i++) h += `<path d="M-20 ${f(150 + i * 46)}q105 ${f(r(-20, -86))} 210 0t210 0V620H-20z" fill="${[mid, ink, hot][i % 3]}"/>`; return circ(r(290, 110), 120, 70, hot) + h },
    () => { const x = r(240, 160), n = 9; let h = ''; for (let i = 0; i < n; i++) h += `<rect x="${f(x - 165 + i * 17)}" y="${f(230 - 165 + i * 17)}" width="${330 - i * 34}" height="${330 - i * 34}" fill="${[mid, ink, hot][i % 3]}" transform="rotate(${f(i * 6 + 8)} ${f(x)} 230)"/>`; return h },
    () => poly([[60, 470], [200, 470], [r(420, 330), -20], [r(200, 100), -20]], hot) + poly([[190, 470], [250, 470], [420, 60], [420, -20], [370, -20]], mid) + town(440, ink, hot),
    () => { let h = ''; for (let i = 0; i < 24; i++) { const x = r(400), y = r(420), q = r(52, 12), a = r(6.3); h += poly([0, 2.2, 4].map(d => [x + q * Math.cos(a + d), y + q * Math.sin(a + d)]), [mid, ink, hot][i % 3]) } return rays(200, 220, mid) + h + circ(200, 220, 62, hot) }
  ][Math.floor(r(8))]();
  const L = o.t.length, z = L < 12 ? 66 : L < 22 ? 54 : L < 36 ? 44 : 36;
  const e = t => t.replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
  return `<svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="400" height="600" fill="${bg}"/>${art}${rect(0, 420, 400, 180, ink)}</svg><div class="pt"><b style="font-size:calc(${z} * var(--u))">${e(o.t)}</b><span>${o.k}, ${o.y}</span></div>`;
};

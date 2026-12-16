// Stickman Bunker Build — drawing kit.
// Clean closed ink lines, flat registered fills, one soft shade per object, soft cast shadows.
// World: x right, z away from the viewer, y up. One fixed high-angle oblique projection for the base shot.

export const C = {
  ink: '#1E1A17', paper: '#FFFFFF',
  ochre: '#C9973F', brown: '#8A6A4C', olive: '#7A7F3C', rust: '#A5532F', grey: '#9A9A94', greyD: '#76766F', greyL: '#BDBDB6',
  sky: '#B9D0DC', skyTop: '#8FB3C8', snow: '#F2F4F2', snowS: '#C7D3DA', snowD: '#A9BAC5',
  wood: '#9C6B3F', woodD: '#744C2A', woodL: '#BF8E5C', roof: '#6E4A35', rock: '#7D7A73', rockD: '#5C5A55',
  fir: '#4E5A3A', firD: '#38422A', window: '#F3D27A', windowD: '#C99A3A',
  hat: { green: '#5E8A3A', red: '#B5452E', blue: '#3E6E9E', grey: '#4A4846' }, hatD: { green: '#43662A', red: '#86321F', blue: '#2C527A', grey: '#2E2C2A' },
  hair: '#6B4526', skin: '#FFFFFF', night: '#1F2A44', alarm: '#C8302B', yellow: '#FFD43B',
};
export const TAU = Math.PI * 2;
export const lerp = (a, b, t) => a + (b - a) * t;
export function rng(seed) { let s = seed | 0 || 1; return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

export function path(ctx, pts, closed = true) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); if (closed) ctx.closePath(); }
export const ellipse = (cx, cy, rx, ry, n = 40, a0 = 0, a1 = TAU) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
export const rect = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export function spline(pts, closed = false, n = 8) {
  const out = [], N = pts.length, get = i => closed ? pts[(i + N) % N] : pts[Math.max(0, Math.min(N - 1, i))];
  const segs = closed ? N : N - 1;
  for (let i = 0; i < segs; i++) { const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)]); } }
  if (!closed) out.push(pts[N - 1]); return out;
}

// the core call: flat fill + optional shade planes (clipped) + clean ink outline
export function poly(ctx, pts, fill, o = {}) {
  const lw = o.lw ?? 3;
  ctx.save();
  if (fill) { path(ctx, pts); ctx.fillStyle = fill; ctx.fill();
    if (o.shade) { ctx.save(); path(ctx, pts); ctx.clip(); for (const s of [].concat(o.shade)) { path(ctx, s.pts); ctx.globalAlpha = s.alpha ?? 0.6; ctx.fillStyle = s.color; ctx.fill(); } ctx.restore(); } }
  if (lw > 0) { path(ctx, pts, o.closed !== false); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = o.color || C.ink; ctx.stroke(); }
  ctx.restore();
}
export function line(ctx, pts, lw = 3, color = C.ink) { ctx.save(); path(ctx, pts, false); ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = color; ctx.stroke(); ctx.restore(); }
export function shadow(ctx, pts, alpha = 0.28, color = '#3A4A5A') { ctx.save(); path(ctx, pts); ctx.globalAlpha = alpha; ctx.fillStyle = color; ctx.fill(); ctx.restore(); }

// ---------------------------------------------------------------- projection for the base shot (fixed forever)
// warm lights that survive the night grade: registered while drawing, painted after grade()
export const LIGHTS = [];
export function glow(ctx, x, y, r, col, a = 0.5) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); ctx.restore(); }
// the three lights. day: nothing. night: multiply toward deep blue. danger: night + alarm-red wash. Then the registered lights.
export function grade(ctx, W, H, mode) {
  if (mode === 'night' || mode === 'danger') {
    ctx.save(); ctx.globalCompositeOperation = 'multiply'; ctx.fillStyle = mode === 'danger' ? '#9A6070' : '#55648F'; ctx.fillRect(0, 0, W, H);
    if (mode === 'danger') { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 0.16; ctx.fillStyle = C.alarm; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }
  LIGHTS.splice(0).forEach(f => f(ctx));
}
export const CAM = { ox: 900, oy: 930, kz: 0.52, sx: 0.42 };
export const P = (x, y, z) => [CAM.ox + x + z * CAM.sx, CAM.oy - z * CAM.kz - y];

// ---------------------------------------------------------------- landscape
export function sky(ctx, W, H, mode = 'day') {
  const g = ctx.createLinearGradient(0, 0, 0, H * 0.6);
  if (mode === 'night') { g.addColorStop(0, '#121A2E'); g.addColorStop(1, '#2A3858'); }
  else { g.addColorStop(0, C.skyTop); g.addColorStop(1, C.sky); }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
export function mountains(ctx, W, baseY, seed = 3) {
  const R = rng(seed);
  const peaks = [[-80, 0.55], [260, 0.92], [520, 0.62], [760, 1.0], [1060, 0.7], [1340, 0.95], [1620, 0.6], [1900, 0.82], [2100, 0.5]];
  // far range (pale)
  const far = [[-100, baseY]]; peaks.forEach(([x, h], i) => { far.push([x + 120, baseY - 250 * h - 40]); far.push([x + 260, baseY - 120 * h]); }); far.push([2100, baseY]);
  poly(ctx, far, '#A8BCC8', { lw: 0 });
  // near range: rock + snow caps
  peaks.forEach(([x, h], i) => {
    const top = [x + 140, baseY - 330 * h], L = [x - 140, baseY], Rr = [x + 420, baseY];
    poly(ctx, [L, top, Rr], C.rock, { lw: 3, shade: [{ pts: [top, Rr, [top[0] + 20, baseY]], color: C.rockD, alpha: 0.7 }] });
    const s = 0.38 + R() * 0.1, a = [lerp(top[0], L[0], s), lerp(top[1], L[1], s)], b = [lerp(top[0], Rr[0], s), lerp(top[1], Rr[1], s)];
    const cap = [a, [lerp(a[0], top[0], .4), a[1] + 22], [lerp(a[0], b[0], .5), a[1] - 6], [lerp(top[0], b[0], .6), b[1] + 18], b, top];
    poly(ctx, cap, C.snow, { lw: 2.5, shade: [{ pts: [top, b, [top[0] + 10, b[1] + 30]], color: C.snowS, alpha: 0.9 }] });
  });
}
export function fir(ctx, x, y, h, o = {}) {
  const w = h * 0.42;
  shadow(ctx, ellipse(x + w * 0.5, y, w * 0.9, w * 0.25), 0.22);
  poly(ctx, rect(x - h * 0.04, y - h * 0.16, h * 0.08, h * 0.16), C.woodD, { lw: 2 });
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const t0 = y - h * (0.12 + i * 0.26), tw = w * (1 - i * 0.24), th = h * 0.42;
    const tri = [[x - tw, t0], [x, t0 - th], [x + tw, t0]];
    poly(ctx, tri, C.fir, { lw: 2.5, shade: [{ pts: [[x, t0 - th], [x + tw, t0], [x + 2, t0]], color: C.firD, alpha: 0.8 }] });
    if (!o.bare) poly(ctx, [[x - tw * 0.55, t0 - th * 0.45], [x, t0 - th], [x + tw * 0.55, t0 - th * 0.45], [x + tw * 0.2, t0 - th * 0.52], [x - tw * 0.1, t0 - th * 0.4]], C.snow, { lw: 2 });
  }
}

// ---------------------------------------------------------------- a box in the base-shot projection
// faces: front (z = z0), right (x = x1), top (y = y1). Light from the upper left: right faces shaded.
export function box(ctx, x0, z0, w, d, h, col, o = {}) {
  const x1 = x0 + w, z1 = z0 + d, b = o.y0 || 0; h += b;
  const F = [P(x0, b, z0), P(x1, b, z0), P(x1, h, z0), P(x0, h, z0)];
  const Rr = [P(x1, b, z0), P(x1, b, z1), P(x1, h, z1), P(x1, h, z0)];
  const T = [P(x0, h, z0), P(x1, h, z0), P(x1, h, z1), P(x0, h, z1)];
  if (o.shadow !== false) shadow(ctx, [P(x1, 0, z0), P(x1 + h * 0.5, 0, z0 + h * 0.15), P(x1 + h * 0.5, 0, z1 + h * 0.15), P(x1, 0, z1)], 0.22);
  poly(ctx, F, col.front || col, { lw: o.lw ?? 3 });
  poly(ctx, Rr, col.side || col, { lw: o.lw ?? 3, shade: [{ pts: Rr, color: C.ink, alpha: 0.22 }] });
  if (o.top !== false) poly(ctx, T, col.top || col, { lw: o.lw ?? 3 });
  return { F, R: Rr, T };
}

// ---------------------------------------------------------------- the ski hut (chalet), gable to the front
export function hut(ctx, x0, z0, o = {}) {
  const w = 300, d = 230, h = 130, rh = 120, ov = 26;
  const x1 = x0 + w, z1 = z0 + d, xm = x0 + w / 2;
  const night = o.night;
  shadow(ctx, [P(x1, 0, z0), P(x1 + 150, 0, z0 + 40), P(x1 + 150, 0, z1 + 40), P(x1, 0, z1)], 0.25);
  // stone base
  poly(ctx, [P(x0, 0, z0), P(x1, 0, z0), P(x1, 26, z0), P(x0, 26, z0)], C.grey, { lw: 3 });
  poly(ctx, [P(x1, 0, z0), P(x1, 0, z1), P(x1, 26, z1), P(x1, 26, z0)], C.greyD, { lw: 3 });
  for (let i = 0; i < 6; i++) line(ctx, [P(x0 + 20 + i * 48, 4, z0), P(x0 + 40 + i * 48, 22, z0)], 1.5, C.greyD);
  // walls: front gable + right side
  const front = [P(x0, 26, z0), P(x1, 26, z0), P(x1, h, z0), P(xm, h + rh, z0), P(x0, h, z0)];
  poly(ctx, front, C.wood, { lw: 3.5 });
  for (let y = 40; y < h + rh - 10; y += 18) { const half = y < h ? w / 2 : (w / 2) * (1 - (y - h) / rh); line(ctx, [P(xm - half + 2, y, z0), P(xm + half - 2, y, z0)], 1.6, C.woodD); }
  const side = [P(x1, 26, z0), P(x1, 26, z1), P(x1, h, z1), P(x1, h, z0)];
  poly(ctx, side, C.woodD, { lw: 3.5 });
  for (let y = 40; y < h; y += 18) line(ctx, [P(x1, y, z0 + 2), P(x1, y, z1 - 2)], 1.4, '#5A3A20');
  // windows (warm at night) + door
  const win = (cx, cy, ww, hh) => { const q = [P(cx - ww / 2, cy - hh / 2, z0), P(cx + ww / 2, cy - hh / 2, z0), P(cx + ww / 2, cy + hh / 2, z0), P(cx - ww / 2, cy + hh / 2, z0)];
    if (o.shutters) { // nailed planks over the window; at night a warm slit of light between them
      poly(ctx, q, '#2A2320', { lw: 3 });
      if (night) LIGHTS.push(c => { const m = [P(cx - ww / 2, cy - 2, z0), P(cx + ww / 2, cy - 2, z0), P(cx + ww / 2, cy + 3, z0), P(cx - ww / 2, cy + 3, z0)]; glow(c, (m[0][0] + m[1][0]) / 2, m[0][1], 40, '#F3C25A', 0.3); poly(c, m, C.window, { lw: 0 }); });
      for (const k of [-0.32, 0.3]) { const yy = cy + k * hh; poly(ctx, [P(cx - ww / 2 - 6, yy - hh * 0.22, z0), P(cx + ww / 2 + 6, yy - hh * 0.22, z0), P(cx + ww / 2 + 6, yy + hh * 0.2, z0), P(cx - ww / 2 - 6, yy + hh * 0.2, z0)], C.woodL, { lw: 2.2 }); }
      line(ctx, [P(cx - ww / 2, cy - hh / 2, z0), P(cx + ww / 2, cy + hh / 2, z0)], 2.2, C.woodD);
      return;
    }
    poly(ctx, q, night ? C.window : '#5E7A8C', { lw: 3, shade: night ? null : [{ pts: [q[0], q[1], q[3]], color: '#9DB8C8', alpha: 0.7 }] });
    if (night) LIGHTS.push(c => { glow(c, (q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, 70, '#F3C25A', 0.35); poly(c, q, C.window, { lw: 3 }); line(c, [P(cx, cy - hh / 2, z0), P(cx, cy + hh / 2, z0)], 2); line(c, [P(cx - ww / 2, cy, z0), P(cx + ww / 2, cy, z0)], 2); });
    line(ctx, [P(cx, cy - hh / 2, z0), P(cx, cy + hh / 2, z0)], 2); line(ctx, [P(cx - ww / 2, cy, z0), P(cx + ww / 2, cy, z0)], 2);
    poly(ctx, [P(cx - ww / 2 - 8, cy - hh / 2 - 8, z0), P(cx + ww / 2 + 8, cy - hh / 2 - 8, z0), P(cx + ww / 2 + 8, cy - hh / 2, z0), P(cx - ww / 2 - 8, cy - hh / 2, z0)], C.woodL, { lw: 2 }); };
  win(x0 + 62, 92, 56, 48); win(x1 - 62, 92, 56, 48); win(xm, 178, 46, 40);
  poly(ctx, [P(xm - 30, 26, z0), P(xm + 30, 26, z0), P(xm + 30, 112, z0), P(xm - 30, 112, z0)], C.roof, { lw: 3 });
  ctx.save(); ctx.fillStyle = C.ochre; ctx.beginPath(); const kn = P(xm + 18, 66, z0); ctx.arc(kn[0], kn[1], 4, 0, TAU); ctx.fill(); ctx.restore();
  // side windows
  for (const zz of [z0 + 60, z0 + 160]) { const q = [P(x1, 70, zz), P(x1, 70, zz + 44), P(x1, 112, zz + 44), P(x1, 112, zz)]; poly(ctx, q, o.shutters ? C.woodL : night ? C.windowD : '#4F6878', { lw: 2.5 }); if (o.shutters) line(ctx, [q[0], q[2]], 2, C.woodD); }
  // roof: two planes with snow, overhang
  const rl = [P(x0 - ov, h - 12, z0 - ov), P(xm, h + rh + 6, z0 - ov), P(xm, h + rh + 6, z1 + ov), P(x0 - ov, h - 12, z1 + ov)];
  const rr = [P(xm, h + rh + 6, z0 - ov), P(x1 + ov, h - 12, z0 - ov), P(x1 + ov, h - 12, z1 + ov), P(xm, h + rh + 6, z1 + ov)];
  poly(ctx, rl, C.snow, { lw: 3.5 });
  poly(ctx, rr, C.snow, { lw: 3.5, shade: [{ pts: rr, color: C.snowS, alpha: 0.9 }] });
  // roof edge (wood fascia visible at the front)
  poly(ctx, [P(x0 - ov, h - 12, z0 - ov), P(xm, h + rh + 6, z0 - ov), P(x1 + ov, h - 12, z0 - ov), P(x1 + ov, h - 24, z0 - ov), P(xm, h + rh - 8, z0 - ov), P(x0 - ov, h - 24, z0 - ov)], C.roof, { lw: 3 });
  // chimney with smoke
  const cz = z0 + 150, cx = xm + 60; box(ctx, cx, cz, 30, 30, 70, { front: C.grey, side: C.greyD, top: C.rockD }, { shadow: false, top: true, lw: 2.5, y0: h + rh * 0.55 });
  // icicles
  for (let i = 0; i < 9; i++) { const a = P(x0 - ov + 20 + i * 36, h - 24, z0 - ov); poly(ctx, [[a[0] - 4, a[1]], [a[0] + 4, a[1]], [a[0], a[1] + 10 + (i % 3) * 6]], '#E6F0F5', { lw: 1.5 }); }
  return { door: P(xm, 26, z0) };
}

// ---------------------------------------------------------------- small props
export function woodpile(ctx, x, z) {
  for (let r = 0; r < 3; r++) for (let i = 0; i < 5 - r; i++) { const p = P(x + i * 22 + r * 11, 6 + r * 20, z); poly(ctx, ellipse(p[0], p[1], 11, 10, 14), C.woodL, { lw: 2 }); poly(ctx, ellipse(p[0], p[1], 4, 3.5, 10), C.woodD, { lw: 0 }); }
}
export function skis(ctx, x, z) {
  [['#B5452E', 0], ['#3E6E9E', 14], ['#C9973F', 28]].forEach(([c, dx]) => { const a = P(x + dx, 0, z), b = P(x + dx + 8, 110, z); poly(ctx, [[a[0] - 4, a[1]], [a[0] + 4, a[1]], [b[0] + 4, b[1]], [b[0] - 1, b[1] - 6]], c === '#B5452E' || c === '#3E6E9E' ? C.greyL : c, { lw: 2 }); });
}
// stage 1: wooden fence around a rectangle
export function fence(ctx, x0, z0, x1, z1, o = {}) {
  const posts = [];
  const sideRun = (a, b, n) => { for (let i = 0; i <= n; i++) posts.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); };
  const back = [], front = [];
  // back and side posts first (drawn behind), front last
  const draw = (pts) => {
    for (let i = 0; i < pts.length - 1; i++) {
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1];
      for (const yy of [26, 52]) poly(ctx, [P(ax, yy, az), P(bx, yy, bz), P(bx, yy + 8, bz), P(ax, yy + 8, az)], C.woodL, { lw: 1.8 });
    }
    for (const [px, pz] of pts) { const b = P(px, 0, pz), t = P(px, 70, pz); poly(ctx, [[b[0] - 5, b[1]], [b[0] + 5, b[1]], [t[0] + 5, t[1]], [t[0], t[1] - 6], [t[0] - 5, t[1]]], C.wood, { lw: 2 }); poly(ctx, [[t[0] - 5, t[1]], [t[0], t[1] - 6], [t[0] + 5, t[1]], [t[0] + 2, t[1] + 3]], C.snow, { lw: 1.5 }); }
  };
  // the gate: two wings in the front gap (o.broken: wings knocked flat into the yard)
  const gL = x0 + (x1 - x0) * 0.42, gR = x0 + (x1 - x0) * 0.58, gm = (gL + gR) / 2;
  const wing = (a, b, broken) => { for (const yy of [14, 38, 58]) poly(ctx, broken ? [P(a, 2, z0 + 8), P(b, 2, z0 + 40), P(b, 10, z0 + 44), P(a, 10, z0 + 12)] : [P(a, yy, z0), P(b, yy, z0), P(b, yy + 8, z0), P(a, yy + 8, z0)], C.woodL, { lw: 1.8 });
    if (!broken) poly(ctx, [P(a, 14, z0), P(a + 6, 14, z0), P(b, 58, z0), P(b - 6, 58, z0)], C.wood, { lw: 1.5 }); };
  const gate = () => { if (o.broken) { wing(gL, gm, true); wing(gm + 30, gR + 30, true); } else { wing(gL, gm - 2, false); wing(gR, gm + 2, false); } };
  const pts = n => (a, b) => { const o2 = []; for (let i = 0; i <= n; i++) o2.push([lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n)]); return o2; };
  if (o.part !== 'front') { draw(pts(14)([x0, z1], [x1, z1])); draw(pts(8)([x0, z0], [x0, z1])); draw(pts(8)([x1, z0], [x1, z1])); }
  if (o.part !== 'back') { draw(pts(6)([x0, z0], [gL, z0])); draw(pts(6)([gR, z0], [x1, z0])); if (o.gate) gate(); }
  return { gate: [gm, z0], lamp: [gR, z0] };
}

// alarm lamp on a post (lit: red dome, rays and glow survive the grade)
export function alarmLamp(ctx, x, z, lit) {
  const b = P(x, 0, z), t = P(x, 120, z);
  poly(ctx, [[b[0] - 5, b[1]], [b[0] + 5, b[1]], [t[0] + 5, t[1]], [t[0] - 5, t[1]]], C.greyD, { lw: 2 });
  const dome = () => poly(ctx, [...ellipse(t[0], t[1] - 4, 16, 18, 20, Math.PI, TAU), [t[0] + 16, t[1] + 4], [t[0] - 16, t[1] + 4]], lit ? '#FF5A4A' : '#7A2A26', { lw: 2.5 });
  dome();
  if (lit) LIGHTS.push(c => { glow(c, t[0], t[1] - 8, 260, '#FF3A2A', 0.55); for (let i = 0; i < 8; i++) { const a = -Math.PI * (0.1 + i * 0.115); line(c, [[t[0] + Math.cos(a) * 30, t[1] - 8 + Math.sin(a) * 30], [t[0] + Math.cos(a) * 62, t[1] - 8 + Math.sin(a) * 62]], 4, '#FF6A55'); }
    poly(c, [...ellipse(t[0], t[1] - 4, 16, 18, 20, Math.PI, TAU), [t[0] + 16, t[1] + 4], [t[0] - 16, t[1] + 4]], '#FF5A4A', { lw: 2.5 }); poly(c, ellipse(t[0] - 5, t[1] - 12, 5, 4), '#FFD0C8', { lw: 0 }); });
}
// a zombie: the same stick grammar, grey-green head, no hat, arms out front, slack face
export function zombie(ctx, x, y, h, o = {}) {
  const dir = o.dir ?? -1, lw = Math.max(1.6, h * 0.032), R = h * 0.17 * (o.head ?? 1), R0 = rng(o.seed ?? 1);
  const lean = h * 0.06 * dir, hip = [x, y - h * 0.42], neck = [x + lean, y - h * 0.74], sh = [x + lean * 0.9, y - h * 0.68];
  const legs = [[hip, [x - h * 0.1, y]], [hip, [x + h * 0.13, y - h * 0.02]]];
  const arms = [[sh, [sh[0] + dir * h * 0.36, sh[1] - h * 0.02]], [sh, [sh[0] + dir * h * 0.32, sh[1] + h * 0.06]]];
  if (o.halo !== false) { ctx.save(); ctx.globalAlpha = 0.6; [...legs, ...arms, [hip, neck]].forEach(s => line(ctx, s, lw + 5, '#D8DCCB')); ctx.restore(); }
  shadow(ctx, ellipse(x + h * 0.06, y, h * 0.2, h * 0.04), 0.25);
  [...legs, [hip, neck], ...arms].forEach(s => line(ctx, s, lw));
  const hx = neck[0] + dir * R * 0.25, hy = neck[1] - R * 0.9 + R * 0.12;
  poly(ctx, ellipse(hx, hy, R, R, 32), '#A9B394', { lw, shade: [{ pts: ellipse(hx + R * 0.5, hy + R * 0.3, R * 0.7, R * 0.8), color: '#6F7A5A', alpha: 0.45 }] });
  ctx.save(); ctx.strokeStyle = '#3E3A2E'; ctx.lineWidth = Math.max(1.2, R * 0.1); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const a = -Math.PI * (0.25 + R0() * 0.5); ctx.beginPath(); ctx.moveTo(hx + Math.cos(a) * R, hy + Math.sin(a) * R); ctx.lineTo(hx + Math.cos(a) * R * 1.3, hy + Math.sin(a) * R * 1.25); ctx.stroke(); }
  ctx.restore();
  if (R > 5) { const fx = hx + dir * R * 0.2; [-1, 1].forEach(s => { poly(ctx, ellipse(fx + s * R * 0.3, hy - R * 0.05, R * 0.17, R * 0.17, 12), '#EDEBD8', { lw: Math.max(1, lw * 0.6) }); });
    poly(ctx, ellipse(fx, hy + R * 0.48, R * 0.16, R * 0.12, 12), C.ink, { lw: 0 }); }
}
// binoculars: keep two overlapping circles, black around them
export function binoculars(ctx, W, H) {
  const r = 430, cy = H / 2 - 30, c1 = W / 2 - 330, c2 = W / 2 + 330;
  ctx.save(); ctx.globalCompositeOperation = 'destination-in'; ctx.beginPath(); ctx.arc(c1, cy, r, 0, TAU); ctx.moveTo(c2 + r, cy); ctx.arc(c2, cy, r, 0, TAU); ctx.fill();
  ctx.globalCompositeOperation = 'destination-over'; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.save(); const g = ctx.createRadialGradient(W / 2, cy, r * 0.9, W / 2, cy, r * 1.9); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.6)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore();
}

// ---------------------------------------------------------------- stick figure
// (x,y) = feet on screen; h = height in px. o: { hat:'green'|'red'|'blue', face:'neutral'|'worried'|'shock'|'happy'|'determined',
//   dir: 1|-1 (facing), pose:'stand'|'point'|'carry'|'wave'|'binoc', head: head-size factor (close-ups) }
export function stick(ctx, x, y, h, o = {}) {
  const dir = o.dir ?? 1, k = o.head ?? 1;
  const lw = Math.max(2.2, h * 0.032), R = h * 0.17 * k;
  const hip = [x, y - h * 0.42], neck = [x, y - h * 0.74], head = [x + dir * R * 0.08, neck[1] - R * 0.95];
  // halo so figures read on busy sets
  ctx.save(); ctx.globalAlpha = o.bright ? 1 : 0.85;
  const halo = (pts) => line(ctx, pts, lw + (o.bright ? 10 : 6), '#FFFFFF');
  const legs = [[hip, [x - h * 0.12, y]], [hip, [x + h * 0.12, y]]];
  const pose = o.pose || 'stand';
  const sh = [x, y - h * 0.68];
  let arms;
  if (pose === 'point') arms = [[sh, [x - dir * h * 0.14, y - h * 0.46]], [sh, [x + dir * h * 0.36, y - h * 0.76]]];
  else if (pose === 'wave') arms = [[sh, [x - dir * h * 0.14, y - h * 0.46]], [sh, [x + dir * h * 0.2, y - h * 0.98]]];
  else if (pose === 'carry') arms = [[sh, [x + dir * h * 0.22, y - h * 0.56]], [sh, [x + dir * h * 0.2, y - h * 0.62]]];
  else if (pose === 'binoc') arms = [[sh, [x + dir * h * 0.16, y - h * 0.84]], [sh, [x + dir * h * 0.08, y - h * 0.86]]];
  else if (pose === 'up') arms = [[sh, [x - h * 0.22, y - h * 1.02]], [sh, [x + h * 0.22, y - h * 1.02]]];
  else arms = [[sh, [x - h * 0.15, y - h * 0.44]], [sh, [x + h * 0.15, y - h * 0.44]]];
  [...legs, ...arms, [hip, neck]].forEach(halo);
  ctx.restore();
  // shadow
  shadow(ctx, ellipse(x + h * 0.06, y, h * 0.2, h * 0.04), 0.25);
  [...legs, [hip, neck], ...arms].forEach(s => line(ctx, s, lw));
  // mittens
  arms.forEach(([, p]) => { ctx.save(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(p[0], p[1], lw * 1.1, 0, TAU); ctx.fill(); ctx.restore(); });
  if (o.prop) o.prop(ctx, arms[1][1], arms[0][1]);
  drawHead(ctx, head[0], head[1], R, { ...o, dir });
}
export function drawHead(ctx, cx, cy, R, o = {}) {
  const dir = o.dir ?? 1, face = o.face || 'neutral', lw = Math.max(2.2, R * 0.075);
  const R0 = rng(o.seed ?? 5);
  // head
  poly(ctx, ellipse(cx, cy, R, R, 48), C.skin, { lw });
  // messy brown hair (strokes peeking out under the hat at the sides + tuft)
  ctx.save(); ctx.strokeStyle = C.hair; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2, R * 0.11);
  for (let i = 0; i < 8; i++) { const side = i < 4 ? -1 : 1, a = Math.PI * (side < 0 ? 1.05 + i * 0.06 : -0.05 - (i - 4) * 0.06);
    const sx = cx + Math.cos(a) * R * 0.92, sy = cy - R * 0.25 + Math.sin(a) * R * 0.2 + (i % 4) * R * 0.09;
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + side * R * (0.14 + R0() * 0.1), sy + R * (0.08 + R0() * 0.12)); ctx.stroke(); }
  ctx.restore();
  // bobble hat
  const col = C.hat[o.hat || 'green'], colD = C.hatD[o.hat || 'green'];
  const dome = [...ellipse(cx, cy - R * 0.3, R * 1.02, R * 0.85, 30, Math.PI, TAU)];
  poly(ctx, [...dome, [cx + R * 1.02, cy - R * 0.3]], col, { lw, shade: [{ pts: ellipse(cx + R * 0.5, cy - R * 0.6, R * 0.6, R * 0.6), color: colD, alpha: 0.6 }] });
  for (let i = -2; i <= 2; i++) line(ctx, [[cx + i * R * 0.3, cy - R * 0.4], [cx + i * R * 0.22, cy - R * 1.0 + Math.abs(i) * R * 0.16]], Math.max(1.5, lw * 0.55), colD);
  poly(ctx, [[cx - R * 1.1, cy - R * 0.46], [cx + R * 1.1, cy - R * 0.46], [cx + R * 1.08, cy - R * 0.16], [cx - R * 1.08, cy - R * 0.16]], col, { lw, shade: [{ pts: [[cx, cy - R], [cx + R * 2, cy - R], [cx + R * 2, cy], [cx, cy]], color: colD, alpha: 0.5 }] });
  for (let i = -4; i <= 4; i++) line(ctx, [[cx + i * R * 0.23, cy - R * 0.44], [cx + i * R * 0.23, cy - R * 0.18]], Math.max(1.2, lw * 0.45), colD);
  poly(ctx, ellipse(cx + R * 0.05, cy - R * 1.2, R * 0.3, R * 0.27, 20), col, { lw, shade: [{ pts: ellipse(cx + R * 0.2, cy - R * 1.12, R * 0.2, R * 0.2), color: colD, alpha: 0.6 }] });
  // face (sits low enough that the brows clear the hat brim)
  const fx = cx + dir * R * 0.18, ey = cy + R * 0.26;
  const eyeR = Math.max(2, R * 0.085) * (face === 'shock' ? 1.35 : 1);
  [-1, 1].forEach(s => { ctx.save(); ctx.fillStyle = C.ink; ctx.beginPath(); ctx.arc(fx + s * R * 0.28, ey, eyeR, 0, TAU); ctx.fill(); ctx.restore(); });
  // brows: [inner raise, outer raise] in units of R
  const BR = { neutral: [0, 0], worried: [0.12, -0.04], shock: [0.12, 0.12], happy: [0.06, 0.06], determined: [-0.08, 0.04], angry: [-0.12, 0.06] }[face] || [0, 0];
  const by = ey - R * 0.22, bw = R * 0.2;
  [-1, 1].forEach(s => { const xi = fx + s * R * 0.28 - s * bw, xo = fx + s * R * 0.28 + s * bw; line(ctx, [[xi, by - BR[0] * R], [xo, by - BR[1] * R]], Math.max(1.8, lw * 0.85)); });
  const my = cy + R * 0.6;
  if (face === 'shock') poly(ctx, ellipse(fx, my, R * 0.13, R * 0.17, 16), C.ink, { lw: 0 });
  else if (face === 'happy') line(ctx, spline([[fx - R * 0.22, my - R * 0.05], [fx, my + R * 0.1], [fx + R * 0.22, my - R * 0.05]], false, 6), Math.max(1.8, lw * 0.8));
  else if (face === 'worried') line(ctx, spline([[fx - R * 0.18, my + R * 0.05], [fx, my - R * 0.04], [fx + R * 0.18, my + R * 0.05]], false, 6), Math.max(1.8, lw * 0.8));
  else line(ctx, [[fx - R * 0.16, my], [fx + R * 0.16, my]], Math.max(1.8, lw * 0.8));
}

// ---------------------------------------------------------------- subtitles: 2–4 words, caps, white with black outline, key words yellow
export function subtitle(ctx, W, H, words, keys = []) {
  const px = 74; ctx.save(); ctx.font = `800 ${px}px Mont`; ctx.textBaseline = 'alphabetic'; ctx.lineJoin = 'round';
  const parts = words.map(w => w.toUpperCase()); const gap = px * 0.3;
  const ws = parts.map(p => ctx.measureText(p).width); const total = ws.reduce((a, b) => a + b, 0) + gap * (parts.length - 1);
  let x = W / 2 - total / 2; const y = H - 120;
  parts.forEach((p, i) => { ctx.lineWidth = 14; ctx.strokeStyle = '#000'; ctx.strokeText(p, x, y); ctx.fillStyle = keys.includes(i) ? C.yellow : '#FFFFFF'; ctx.fillText(p, x, y); x += ws[i] + gap; });
  ctx.restore();
}

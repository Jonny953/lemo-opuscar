// Folge 1 — every picture of the episode. Each is a still: nothing depends on time.
import { C, P, poly, line, shadow, ellipse, rect, sky, mountains, fir, box, hut, woodpile, skis, fence, stick, drawHead, rng, spline, grade, LIGHTS, glow, alarmLamp, zombie, binoculars, TAU, lerp } from './engine/kit.js';
export const W = 1920, H = 1080;
const FEN = [-360, 20, 400, 620];
export const at = (x, z) => P(x, 0, z);
const begin = () => { LIGHTS.length = 0; };

// ---------------------------------------------------------------- shared bits
function stars(ctx, seed, yMax) { const R = rng(seed); LIGHTS.push(c => { for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * yMax, r = 1 + R() * 1.8; c.save(); c.fillStyle = '#E8ECF6'; c.globalAlpha = 0.5 + R() * 0.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); } }); }
function moon(ctx, x, y) { LIGHTS.push(c => { glow(c, x, y, 160, '#9FB0D8', 0.35); poly(c, ellipse(x, y, 44, 44), '#F1F0E2', { lw: 3 }); poly(c, ellipse(x + 14, y - 8, 10, 8), '#D9D7C2', { lw: 0 }); poly(c, ellipse(x - 12, y + 14, 7, 6), '#D9D7C2', { lw: 0 }); }); }
function label(ctx, txt, x, y, px = 28, col = C.ink) { ctx.save(); ctx.font = `700 ${px}px Mont`; ctx.textAlign = 'center'; ctx.fillStyle = col; ctx.fillText(txt, x, y); ctx.restore(); }
function planks(ctx, col = C.woodL, step = 90) { poly(ctx, rect(0, 0, W, H), col, { lw: 0 }); for (let x = 0; x < W; x += step) line(ctx, [[x, 0], [x, H]], 2, C.woodD); }
function tableTop(ctx, y) { poly(ctx, [[-10, y], [W + 10, y], [W + 10, H + 10], [-10, H + 10]], C.wood, { lw: 4, shade: [{ pts: rect(0, y + 70, W, 400), color: C.woodD, alpha: 0.55 }] }); for (let i = 1; i < 4; i++) line(ctx, [[-10, y + i * 24], [W + 10, y + i * 24]], 1.5, C.woodD); }
function win(ctx, wx, wy, ww, wh, night) {
  poly(ctx, rect(wx, wy, ww, wh), night ? '#24304E' : C.sky, { lw: 5 });
  poly(ctx, [[wx, wy + wh * 0.7], [wx + ww * 0.37, wy + wh * 0.4], [wx + ww * 0.68, wy + wh * 0.63], [wx + ww, wy + wh * 0.47], [wx + ww, wy + wh], [wx, wy + wh]], night ? '#8C9AB5' : C.snow, { lw: 3 });
  line(ctx, [[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 5); line(ctx, [[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], 5);
  poly(ctx, rect(wx - 20, wy + wh, ww + 40, 22), C.wood, { lw: 3 });
}
function tin(ctx, x, y, s, col = C.rust) { // a tin can standing, bottom centre at (x,y)
  const w = 60 * s, h = 80 * s, e = 12 * s;
  poly(ctx, [[x - w / 2, y - h], [x + w / 2, y - h], [x + w / 2, y], ...ellipse(x, y, w / 2, e, 16, 0, Math.PI), [x - w / 2, y]], C.greyL, { lw: 3, shade: [{ pts: rect(x + w * 0.2, y - h, w, h + e), color: C.ink, alpha: 0.2 }] });
  poly(ctx, [[x - w / 2, y - h * 0.78], [x + w / 2, y - h * 0.78], [x + w / 2, y - h * 0.22], [x - w / 2, y - h * 0.22]], col, { lw: 2.5 });
  poly(ctx, ellipse(x, y - h, w / 2, e, 20), C.greyL, { lw: 3 }); poly(ctx, ellipse(x, y - h, w * 0.38, e * 0.7, 20), C.grey, { lw: 1.5 });
}
function house(ctx, x, y, w, h, o = {}) { // front-on village house: wall, snowy roof, windows
  shadow(ctx, [[x + w, y], [x + w + h * 0.4, y], [x + w + h * 0.3, y - h * 0.3], [x + w, y - h * 0.3]], 0.2);
  poly(ctx, rect(x, y - h, w, h), o.wall || '#D9CDB4', { lw: 3, shade: [{ pts: rect(x + w * 0.75, y - h, w, h), color: C.ink, alpha: 0.15 }] });
  poly(ctx, [[x - w * 0.12, y - h], [x + w / 2, y - h - w * 0.45], [x + w * 1.12, y - h]], C.roof, { lw: 3 });
  poly(ctx, [[x - w * 0.12, y - h], [x + w / 2, y - h - w * 0.45], [x + w * 1.12, y - h], [x + w * 0.9, y - h - 6], [x + w / 2, y - h - w * 0.38], [x + w * 0.1, y - h - 6]], C.snow, { lw: 2.5 });
  const n = Math.max(1, Math.floor(w / 50));
  for (let i = 0; i < n; i++) { const wx = x + (i + 0.5) * w / n - 11, wy = y - h * 0.7; const q = rect(wx, wy, 22, 22); poly(ctx, q, o.lit ? C.window : '#4F6878', { lw: 2 }); if (o.lit) LIGHTS.push(c => { glow(c, wx + 11, wy + 11, 40, '#F3C25A', 0.3); poly(c, q, C.window, { lw: 2 }); }); }
  if (o.sign) { poly(ctx, rect(x + w * 0.15, y - h * 0.38, w * 0.7, 30), '#E9DDBE', { lw: 2.5 }); label(ctx, o.sign, x + w / 2, y - h * 0.38 + 23, 20); }
  if (o.door) poly(ctx, rect(x + w / 2 - 14, y - 44, 28, 44), C.woodD, { lw: 2.5 });
}
function snowGround(ctx, y, seed = 4, col = C.snow) {
  poly(ctx, [[-10, y], [W + 10, y], [W + 10, H + 10], [-10, H + 10]], col, { lw: 0 });
  line(ctx, [[-10, y + 2], [W + 10, y + 2]], 3, '#6F8592');
  const R = rng(seed); for (let i = 0; i < 12; i++) { const x = R() * W, yy = y + 30 + R() * (H - y); line(ctx, spline([[x - 60, yy], [x, yy - 8], [x + 70, yy + 2]], false, 6), 2, C.snowS); }
}
const axe = (ctx, a) => { line(ctx, [[a[0] - 4, a[1] + 30], [a[0] + 10, a[1] - 46]], 5, C.woodD); poly(ctx, [[a[0] + 4, a[1] - 52], [a[0] + 34, a[1] - 60], [a[0] + 32, a[1] - 30], [a[0] + 8, a[1] - 34]], C.greyL, { lw: 2.5 }); };
const bar = (ctx, a) => { line(ctx, [[a[0] - 8, a[1] + 40], [a[0] + 12, a[1] - 60], [a[0] + 26, a[1] - 64]], 6, C.alarm === '#C8302B' ? '#5C5A55' : C.ink); };
const torch = (ctx, a) => { poly(ctx, [[a[0] - 6, a[1] - 4], [a[0] + 26, a[1] - 14], [a[0] + 30, a[1] - 2], [a[0] - 2, a[1] + 8]], C.greyD, { lw: 2 }); };
const binocs = (ctx, a) => { poly(ctx, rect(a[0] - 12, a[1] - 10, 26, 16), C.ink, { lw: 0 }); };
const rope = (sx, sy) => (ctx, a) => { line(ctx, [a, [sx, sy]], 2.5, C.brown); };

// ---------------------------------------------------------------- the base shot (one master scene; stages as layers)
// stage: 0 hut alone · 1 shutters + woodpiles · 2 fence + gate · 3 palisade + snow wall · 4 lookout · 5 water tun · 6 smoke house · 7 alarm lamp
function palisade(ctx, part, gateState) {
  const [x0, z0, x1, z1] = FEN, gL = x0 + (x1 - x0) * 0.42, gR = x0 + (x1 - x0) * 0.58;
  const log = (x, z, h) => { const b = P(x, 0, z), t = P(x, h, z); poly(ctx, [[b[0] - 8, b[1]], [b[0] + 8, b[1]], [t[0] + 8, t[1]], [t[0], t[1] - 16], [t[0] - 8, t[1]]], C.wood, { lw: 2.2, shade: [{ pts: [[b[0] + 2, b[1]], [b[0] + 9, b[1]], [t[0] + 9, t[1]], [t[0] + 2, t[1] - 10]], color: C.woodD, alpha: 0.7 }] }); poly(ctx, [[t[0] - 8, t[1]], [t[0], t[1] - 16], [t[0] + 8, t[1]], [t[0] + 1, t[1] - 4]], C.snow, { lw: 1.5 }); };
  const run = (a, b, n, h = 118) => { for (let i = 0; i <= n; i++) log(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), h + ((i * 7) % 5) * 3); };
  if (part === 'back') { run([x0, z1], [x1, z1], 40); run([x0, z1], [x0, z0], 30); run([x1, z1], [x1, z0], 30); }
  else {
    run([x0, z0], [gL, z0], 16); run([gR, z0], [x1, z0], 14);
    const gw = (a, b, broken) => { if (broken) { const q = [P(a, 2, z0 + 10), P(b, 2, z0 + 60), P(b, 14, z0 + 66), P(a, 14, z0 + 16)]; poly(ctx, q, C.woodL, { lw: 2.2 }); return; }
      poly(ctx, [P(a, 0, z0), P(b, 0, z0), P(b, 112, z0), P(a, 112, z0)], C.woodL, { lw: 2.5 }); for (let k = 1; k < 4; k++) line(ctx, [P(lerp(a, b, k / 4), 2, z0), P(lerp(a, b, k / 4), 110, z0)], 1.6, C.woodD);
      line(ctx, [P(a, 20, z0), P(b, 92, z0)], 4, C.woodD); };
    const gm = (gL + gR) / 2;
    if (gateState === 'broken') { gw(gL, gm, true); gw(gm + 20, gR + 20, true); } else { gw(gL, gm, false); gw(gm, gR, false); poly(ctx, [P(gm - 30, 60, z0), P(gm + 30, 60, z0), P(gm + 30, 70, z0), P(gm - 30, 70, z0)], C.woodD, { lw: 2 }); }
  }
}
function snowWall(ctx) {
  const [x0, z0, x1] = FEN, gL = x0 + (x1 - x0) * 0.4, gR = x0 + (x1 - x0) * 0.6;
  const mound = (a, b) => { const pts = []; for (let i = 0; i <= 16; i++) { const x = lerp(a, b, i / 16), hh = 34 * Math.sin(Math.PI * i / 16) ** 0.4 + ((i * 13) % 7); pts.push(P(x, hh, z0 - 40)); } pts.push(P(b, 0, z0 - 40), P(a, 0, z0 - 40)); poly(ctx, pts, C.snow, { lw: 2.5, shade: [{ pts: pts.map(([x, y]) => [x, y + 14]), color: C.snowS, alpha: 0.8 }] }); };
  mound(x0 - 30, gL); mound(gR, x1 + 30);
}
function lookout(ctx, fig) {
  const y0 = 230, y1 = 300, xs = [-46, 46], zs = [300, 360];
  for (const x of xs) for (const z of zs) line(ctx, [P(x, y0, z), P(x, y1, z)], 5, C.woodD);
  poly(ctx, [P(-56, y1, 290), P(56, y1, 290), P(56, y1, 370), P(-56, y1, 370)], C.woodL, { lw: 2.5 });
  poly(ctx, [P(-56, y1, 290), P(56, y1, 290), P(56, y1 - 8, 290), P(-56, y1 - 8, 290)], C.wood, { lw: 2 });
  if (fig) fig(ctx, P(0, y1, 330));
  for (const z of [290]) line(ctx, [P(-56, y1 + 36, z), P(56, y1 + 36, z)], 3.5, C.woodD);
  line(ctx, [P(56, y1 + 36, 290), P(56, y1 + 36, 370)], 3.5, C.woodD);
  for (const x of [-56, 0, 56]) line(ctx, [P(x, y1, 290), P(x, y1 + 36, 290)], 3, C.woodD);
  line(ctx, [P(-40, y1 - 8, 292), P(-40, 140, 186)], 3.5, C.woodD); // ladder rail
}
function tun(ctx) { const p = P(320, 0, 430); shadow(ctx, ellipse(p[0] + 30, p[1], 46, 12), 0.25); poly(ctx, [[p[0] - 30, p[1] - 76], [p[0] + 30, p[1] - 76], [p[0] + 30, p[1]], ...ellipse(p[0], p[1], 30, 9, 14, 0, Math.PI), [p[0] - 30, p[1]]], '#6F8592', { lw: 2.5, shade: [{ pts: rect(p[0] + 8, p[1] - 80, 40, 90), color: C.ink, alpha: 0.2 }] }); poly(ctx, ellipse(p[0], p[1] - 76, 30, 9, 18), '#9DB8C8', { lw: 2.5 }); for (const k of [0.3, 0.7]) line(ctx, [[p[0] - 30, p[1] - 76 * k], [p[0] + 30, p[1] - 76 * k]], 2, C.ink); line(ctx, [P(150, 120, 440), [p[0] - 10, p[1] - 80]], 3, C.greyD); }
function smokehouse(ctx) { box(ctx, -320, 470, 80, 70, 80, { front: C.wood, side: C.woodD, top: C.woodD }, { top: false }); const a = P(-320, 80, 470), b = P(-240, 80, 470), m = P(-280, 120, 470), a2 = P(-240, 80, 540), m2 = P(-280, 120, 540);
  poly(ctx, [a, m, b], C.wood, { lw: 2.5 }); poly(ctx, [m, b, a2, m2], C.snow, { lw: 2.5, shade: [{ pts: [m, b, a2, m2], color: C.snowS, alpha: 0.8 }] });
  const s = P(-280, 130, 500); [[0, 0, 14], [12, -26, 18], [-4, -58, 22]].forEach(([dx, dy, r]) => poly(ctx, ellipse(s[0] + dx, s[1] + dy, r, r * 0.8), '#D7DCDD', { lw: 2 })); }
function ditch(ctx) {
  const [x0, z0, x1, z1] = FEN, d = 110, w = 60;
  const ring = (k) => [[x0 - d - k, z0 - d - k], [x1 + d + k, z0 - d - k], [x1 + d + k, z1 + d + k], [x0 - d - k, z1 + d + k]];
  const a = ring(0), b = ring(w);
  poly(ctx, [...b.map(([x, z]) => P(x, 0, z)), P(b[0][0], 0, b[0][1])], '#8FA3AF', { lw: 2.5 });
  poly(ctx, [...a.map(([x, z]) => P(x, 0, z)), P(a[0][0], 0, a[0][1])], C.snow, { lw: 2.5 });
  // plank bridge at the gate
  const gm = x0 + (x1 - x0) * 0.5; poly(ctx, [P(gm - 70, 2, z0 - d - w - 6), P(gm + 50, 2, z0 - d - w - 6), P(gm + 50, 2, z0 - d + 6), P(gm - 70, 2, z0 - d + 6)], C.woodL, { lw: 2.5 });
  for (let k = 1; k < 6; k++) line(ctx, [P(gm - 70, 2, z0 - d - w + k * 12), P(gm + 50, 2, z0 - d - w + k * 12)], 1.4, C.woodD);
}
function genshed(ctx, dark) { box(ctx, 230, 500, 110, 80, 80, { front: C.greyL, side: C.grey, top: C.snow }); const f = P(250, 20, 500); poly(ctx, rect(f[0], f[1] - 40, 40, 40), C.olive, { lw: 2 }); line(ctx, [P(285, 80, 540), P(285, 110, 540)], 6, C.greyD); if (dark) LIGHTS.push(c => poly(c, rect(f[0] + 6, f[1] - 34, 8, 6), '#9CE06A', { lw: 0 })); }
function floods(ctx, on) {
  const [x0, z0, x1, z1] = FEN;
  [[x0, z0], [x1, z0], [x0, z1], [x1, z1]].forEach(([x, z], i) => { const b = P(x, 0, z), t = P(x, 170, z); line(ctx, [b, t], 5, C.greyD); const dx = i % 2 ? -1 : 1; poly(ctx, [[t[0] - 12, t[1] - 10], [t[0] + 12, t[1] - 10], [t[0] + 14, t[1] + 6], [t[0] - 14, t[1] + 6]], on ? '#FFF4C8' : C.grey, { lw: 2.5 });
    if (on) LIGHTS.push(c => { c.save(); c.globalCompositeOperation = 'lighter'; const tgt = P(x + dx * 140, 0, z + (i < 2 ? -150 : 150)); const g = c.createRadialGradient(t[0], t[1], 5, t[0], t[1], 420); g.addColorStop(0, 'rgba(255,240,190,0.45)'); g.addColorStop(1, 'rgba(255,240,190,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(t[0], t[1]); c.lineTo(tgt[0] - 160, tgt[1]); c.lineTo(tgt[0] + 160, tgt[1]); c.closePath(); c.fill(); c.restore(); poly(c, [[t[0] - 12, t[1] - 10], [t[0] + 12, t[1] - 10], [t[0] + 14, t[1] + 6], [t[0] - 14, t[1] + 6]], '#FFF4C8', { lw: 2.5 }); }); });
}
function stoneGate(ctx) {
  const [x0, z0, x1] = FEN, gL = x0 + (x1 - x0) * 0.42, gR = x0 + (x1 - x0) * 0.58;
  [[gL - 60, gL - 6], [gR + 6, gR + 60]].forEach(([a, b]) => { const r = box(ctx, a, z0 - 20, b - a, 40, 150, { front: C.grey, side: C.greyD, top: C.snow });
    for (let k = 1; k < 6; k++) line(ctx, [P(a, k * 25, z0 - 20), P(b, k * 25, z0 - 20)], 1.5, C.greyD); for (let k = 0; k < 6; k++) { const xx = a + ((k % 2) ? 18 : 34); line(ctx, [P(xx, k * 25, z0 - 20), P(xx, k * 25 + 25, z0 - 20)], 1.5, C.greyD); } });
}
function greenhouse(ctx) { const x = -330, z = 100, w = 120, d = 120, h = 60; box(ctx, x, z, w, d, h, { front: '#CFE3EC', side: '#B5CCD6', top: '#CFE3EC' }, { top: false });
  for (let k = 1; k < 4; k++) line(ctx, [P(x + k * w / 4, 0, z), P(x + k * w / 4, h, z)], 1.8, C.greyD);
  const a = P(x, h, z), b = P(x + w, h, z), m = P(x + w / 2, h + 40, z), a2 = P(x + w, h, z + d), m2 = P(x + w / 2, h + 40, z + d);
  poly(ctx, [a, m, b], '#DCEBF1', { lw: 2.5 }); poly(ctx, [m, b, a2, m2], '#C2D8E2', { lw: 2.5 }); line(ctx, [P(x + 20, 8, z), P(x + 30, 30, z), P(x + 40, 10, z)], 3, C.olive); line(ctx, [P(x + 70, 8, z), P(x + 80, 32, z), P(x + 90, 10, z)], 3, C.olive); }
export function truck(ctx, mode) { // olive truck coming up the road towards the gate, back to the viewer; mode 'road' | 'gate'
  const zc = mode === 'gate' ? -20 : mode === 'ditch' ? -110 : mode === 'rescue' ? -330 : -150, x = -40;
  const R = rng(31), men = [];
  if (mode !== 'ditch') for (let i = 0; i < 6; i++) men.push([x + (i % 2 ? 210 + R() * 120 : -150 - R() * 120), zc - 40 - R() * 160]);
  men.filter(m => m[1] > zc - 120).forEach(drawMan);
  const hl = P(x + 70, 50, zc + 70); if (mode !== 'ditch') LIGHTS.push(c => { glow(c, hl[0] - 40, hl[1], 140, '#FFF0C0', 0.55); glow(c, hl[0] + 40, hl[1], 140, '#FFF0C0', 0.55); });
  box(ctx, x + 10, zc, 120, 70, 100, { front: '#6C7034', side: '#55592A', top: '#8D9250' });
  box(ctx, x, zc - 200, 140, 200, 120, { front: C.olive, side: '#5E622E', top: '#8D9250' });
  const b = P(x, 0, zc - 200); poly(ctx, rect(b[0] + 20, b[1] - 110, 100, 80), '#5E622E', { lw: 2.5 });
  [P(x - 6, 0, zc - 180), P(x + 140, 0, zc - 180)].forEach(p => poly(ctx, ellipse(p[0], p[1] - 4, 18, 20), C.ink, { lw: 0 }));
  [P(x + 20, 14, zc - 200), P(x + 120, 14, zc - 200)].forEach(p => poly(ctx, rect(p[0] - 8, p[1] - 6, 16, 10), C.alarm, { lw: 1.5 }));
  men.filter(m => m[1] <= zc - 120).forEach(drawMan);
  function drawMan([mx, mz]) { const p = P(mx, 0, mz); stick(ctx, p[0], p[1], 100, { hat: 'grey', face: 'angry', pose: 'point', dir: mx > x + 70 ? -1 : 1, prop: torchLit }); }
}
export const torchLit = (ctx, a) => { line(ctx, [[a[0], a[1] + 10], [a[0] + 6, a[1] - 34]], 5, C.woodD); LIGHTS.push(c => { glow(c, a[0] + 7, a[1] - 44, 90, '#FFB040', 0.6); poly(c, [[a[0] - 2, a[1] - 34], [a[0] + 7, a[1] - 62], [a[0] + 16, a[1] - 34]], '#FFB040', { lw: 2 }); }); };
function tower(ctx, fig) {
  const x = 330, z = 10, w = 80, h = 230;
  box(ctx, x, z, w, w, h, { front: C.grey, side: C.greyD, top: C.greyL });
  for (let k = 1; k < 9; k++) line(ctx, [P(x, k * 25, z), P(x + w, k * 25, z)], 1.4, C.greyD);
  poly(ctx, [P(x - 12, h, z - 12), P(x + w + 12, h, z - 12), P(x + w + 12, h + 10, z - 12), P(x - 12, h + 10, z - 12)], C.wood, { lw: 2.5 });
  if (fig) fig(ctx, P(x + w / 2, h + 10, z + w / 2));
  for (const xx of [x - 12, x + w + 12]) line(ctx, [P(xx, h + 10, z - 12), P(xx, h + 70, z - 12)], 4, C.woodD);
  poly(ctx, [P(x - 24, h + 70, z - 24), P(x + w / 2, h + 120, z + w / 2), P(x + w + 24, h + 70, z - 24)], C.roof, { lw: 2.5 });
  poly(ctx, [P(x - 24, h + 70, z - 24), P(x + w / 2, h + 120, z + w / 2), P(x + w + 24, h + 70, z - 24), P(x + w / 2, h + 110, z + w / 2)], C.snow, { lw: 2 });
}
function windwheel(ctx) {
  const b = P(-280, 0, 560), t = P(-280, 300, 560); line(ctx, [b, t], 7, C.greyD); line(ctx, [b, t], 3, C.greyL);
  [0, 2.09, 4.19].forEach(a => { const e = [t[0] + Math.cos(a - 1.2) * 110, t[1] + Math.sin(a - 1.2) * 110]; poly(ctx, [[t[0], t[1]], [e[0] - 8, e[1] - 8], [e[0] + 8, e[1] + 8]], C.paper, { lw: 2.5 }); });
  poly(ctx, ellipse(t[0], t[1], 10, 10), C.greyD, { lw: 2 });
}
function helipad(ctx) {
  const q = (x0, z0, x1, z1, col, lw = 2.5) => poly(ctx, [P(x0, 1, z0), P(x1, 1, z0), P(x1, 1, z1), P(x0, 1, z1)], col, { lw });
  q(540, 80, 780, 320, '#E6ECEE');
  q(580, 180, 740, 220, C.rust, 1.5); q(640, 120, 680, 280, C.rust, 1.5);
}
export function heli(ctx, x, y, s = 1, o = {}) { // army helicopter, side view facing left; (x,y) = skids on the ground
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, [[-120, 0], [110, 0]], 7); line(ctx, [[-80, 0], [-70, -30]], 5); line(ctx, [[60, 0], [50, -30]], 5);
  poly(ctx, [[-150, -90], ...ellipse(-60, -80, 110, 60, 20, Math.PI * 0.5, Math.PI * 1.5).reverse(), [100, -130], [320, -115], [330, -100], [110, -70], [40, -30]], C.olive, { lw: 4, shade: [{ pts: rect(-170, -60, 520, 40), color: C.ink, alpha: 0.2 }] });
  poly(ctx, [[-150, -100], [-120, -130], [-60, -132], [-60, -90]], '#9DB8C8', { lw: 3 });
  poly(ctx, [[300, -115], [330, -170], [350, -170], [335, -100]], C.olive, { lw: 3 });
  line(ctx, [[-10, -140], [-10, -160]], 6); line(ctx, o.blur ? [[-260, -162], [240, -158]] : [[-230, -166], [210, -154]], 6);
  poly(ctx, ellipse(340, -165, 26, 26), null, { lw: 3 });
  ctx.restore();
}
export function base(ctx, o = {}) {
  begin();
  const light = o.light || 'day', dark = light !== 'day', st = o.stage || 0;
  sky(ctx, W, H);
  if (dark) { stars(ctx, 9, 330); moon(ctx, 1640, 120); }
  mountains(ctx, W, 400, 7);
  snowGround(ctx, 392);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44 + (i % 3) * 9, 420 + (i % 2) * 10, 70 + (i % 4) * 10);
  const road = [P(-60, 0, -400), P(60, 0, -400), P(20, 0, 30), P(-40, 0, 140), P(-100, 0, 140), P(-60, 0, 30)];
  poly(ctx, road, '#DCE3E6', { lw: 2.5, color: C.snowD });
  [[-520, 760], [-430, 820], [470, 780], [560, 700], [640, 860], [-600, 640], [380, 900]].forEach(([x, z]) => { const p = P(x, 0, z); fir(ctx, p[0], p[1], 150); });
  if (st >= 9) ditch(ctx);
  if (st >= 3) palisade(ctx, 'back'); else if (st >= 2) fence(ctx, ...FEN, { part: 'back' });
  if (st >= 8) genshed(ctx, dark);
  if (st >= 13) windwheel(ctx);
  if (st >= 14) helipad(ctx);
  if (st >= 6) smokehouse(ctx);
  hut(ctx, -150, 210, { night: dark, shutters: st >= 1 });
  if (st >= 4) lookout(ctx, o.watch);
  if (st >= 5) tun(ctx);
  if (st >= 11) greenhouse(ctx);
  woodpile(ctx, 190, 260); skis(ctx, -210, 205);
  if (st >= 1) { woodpile(ctx, 190, 330); woodpile(ctx, 250, 300); woodpile(ctx, -330, 330); }
  (o.inside || []).forEach(f => f(ctx));
  if (st >= 3) palisade(ctx, 'front', o.broken ? 'broken' : 'closed'); else if (st >= 2) fence(ctx, ...FEN, { part: 'front', gate: true, broken: o.broken });
  if ((st >= 7 && !o.noLamp) || o.lamp !== undefined) alarmLamp(ctx, st >= 3 ? 190 : 170, st >= 3 ? 0 : 20, !!o.lamp);
  if (st >= 3) snowWall(ctx);
  if (st >= 10) stoneGate(ctx);
  if (st >= 12) tower(ctx, o.towerFig);
  if (st >= 8) floods(ctx, dark && o.floods !== false);
  if (o.heli) heli(ctx, ...P(660, 0, 200), 0.45);
  if (o.truck) truck(ctx, o.truck);
  [[-700, 120], [-820, 300], [700, 90], [820, 330], [-560, -40]].forEach(([x, z]) => { const p = P(x, 0, z); fir(ctx, p[0], p[1], 190); });
  (o.front || []).forEach(f => f(ctx));
  if (o.horde) horde(ctx, o.horde);
  grade(ctx, W, H, light);
}
function horde(ctx, mode) {
  const R = rng(21), Z = [];
  if (mode === 'gate') {
    for (let i = 0; i < 5; i++) Z.push([0 + R() * 120, 70 + R() * 90]);
    for (let i = 0; i < 12; i++) Z.push([-80 + R() * 260, -30 - R() * 120]);
    for (let i = 0; i < 8; i++) Z.push([-600 + R() * 400, -60 - R() * 120]);
    for (let i = 0; i < 8; i++) Z.push([360 + R() * 400, -60 - R() * 120]);
  } else { // approach: up the road and across the snow, short of the wall
    for (let i = 0; i < 14; i++) Z.push([-120 + R() * 240, -110 - R() * 260]);
    for (let i = 0; i < 9; i++) Z.push([-700 + R() * 420, -100 - R() * 200]);
    for (let i = 0; i < 9; i++) Z.push([420 + R() * 420, -100 - R() * 200]);
  }
  Z.sort((a, b) => b[1] - a[1]).forEach(([x, z], i) => { const p = P(x, 0, z); zombie(ctx, p[0], p[1], 96 - z * 0.05, { dir: x > 60 ? -1 : 1, seed: i + 2 }); });
}
export const fig = (x, z, h, o) => ctx => { const p = at(x, z); stick(ctx, p[0], p[1], h, o); };

// ---------------------------------------------------------------- close-ups and other set-ups
export function heads(ctx, o = {}) {
  begin(); const night = o.light && o.light !== 'day';
  planks(ctx); win(ctx, 1380, 120, 380, 300, night);
  line(ctx, [[600, 0], [600, 90]], 3); poly(ctx, [[540, 150], [660, 150], [630, 90], [570, 90]], C.ochre, { lw: 3 });
  if (night) LIGHTS.push(c => { glow(c, 600, 160, 300, '#F3C25A', 0.25); poly(c, [[540, 150], [660, 150], [630, 90], [570, 90]], C.ochre, { lw: 3 }); });
  const F = o.faces || ['worried', 'determined', 'shock'];
  [[480, 'red'], [960, 'green'], [1440, 'blue']].forEach(([x, hat], i) => {
    line(ctx, [[x, 760], [x, 1100]], 9); line(ctx, [[x, 840], [x - 160, 1000]], 9); line(ctx, [[x, 840], [x + 160, 1000]], 9);
    drawHead(ctx, x, 560 - (i === 1 ? 30 : 0), 200, { hat, face: F[i], dir: i === 2 ? -1 : 1, seed: i + 3 });
  });
  tableTop(ctx, 900);
  grade(ctx, W, H, o.light || 'day');
}
// one huge head; bg: 'hut' | 'snow' | 'night' | 'forest'
export function oneHead(ctx, o = {}) {
  begin(); const bg = o.bg || 'hut';
  if (bg === 'hut') { planks(ctx); win(ctx, 1380, 140, 360, 280); }
  else { sky(ctx, W, H); mountains(ctx, W, 560, o.seed || 5); snowGround(ctx, 552, 2); for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 580 + (i % 2) * 10, 80 + (i % 4) * 12); if (bg === 'night') { stars(ctx, 4, 400); moon(ctx, 1600, 140); } }
  if (o.rail) { poly(ctx, rect(-10, 860, W + 20, 30), C.woodL, { lw: 3 }); for (let x = 60; x < W; x += 220) poly(ctx, rect(x, 880, 26, 220), C.wood, { lw: 3 }); }
  const x = o.x || 960;
  line(ctx, [[x, 760], [x, 1100]], 10);
  if (o.binoc) { line(ctx, [[x, 840], [x - 110, 690]], 10); line(ctx, [[x, 840], [x + 110, 690]], 10); }
  else { line(ctx, [[x, 840], [x - 180, 1010]], 10); line(ctx, [[x, 840], [x + 180, 1010]], 10); }
  drawHead(ctx, x, 520, 250, { hat: o.hat || 'green', face: o.face || 'neutral', dir: o.dir || 1, seed: 7 });
  if (o.binoc) { poly(ctx, rect(x - 150, 560, 130, 95), C.ink, { lw: 0 }); poly(ctx, rect(x + 20, 560, 130, 95), C.ink, { lw: 0 }); poly(ctx, rect(x - 20, 585, 40, 40), C.ink, { lw: 0 }); poly(ctx, ellipse(x - 85, 655, 42, 14), C.greyD, { lw: 3 }); poly(ctx, ellipse(x + 85, 655, 42, 14), C.greyD, { lw: 3 }); }
  if (o.rail) poly(ctx, rect(-10, 860, W + 20, 30), C.woodL, { lw: 3 });
  grade(ctx, W, H, bg === 'night' ? 'night' : o.light || 'day');
}
export function radio(ctx, o = {}) {
  begin(); planks(ctx); win(ctx, 1420, 100, 340, 260, o.night);
  tableTop(ctx, 700);
  shadow(ctx, [[640, 700], [1300, 700], [1380, 740], [700, 740]], 0.3);
  poly(ctx, rect(620, 320, 680, 380), C.rust, { lw: 5, shade: [{ pts: rect(1180, 320, 140, 380), color: C.ink, alpha: 0.22 }] });
  poly(ctx, ellipse(800, 510, 120, 120), C.ochre, { lw: 4 }); for (let i = -3; i <= 3; i++) line(ctx, [[700 + Math.abs(i) * 12, 510 + i * 28], [900 - Math.abs(i) * 12, 510 + i * 28]], 3);
  poly(ctx, rect(980, 400, 260, 90), '#E9DDBE', { lw: 3 }); for (let i = 0; i < 9; i++) line(ctx, [[1000 + i * 27, 470], [1000 + i * 27, 482 - (i % 2) * 8]], 2); line(ctx, [[1080, 410], [1095, 482]], 4, C.alarm);
  poly(ctx, ellipse(1040, 590, 40, 40), C.greyL, { lw: 3 }); poly(ctx, ellipse(1180, 590, 40, 40), C.greyL, { lw: 3 });
  line(ctx, [[1240, 320], [1380, 90]], 5);
  if (o.waves !== false) [0, 1, 2].forEach(k => line(ctx, spline([[1360 + k * 50, 380 - k * 40], [1400 + k * 50, 470], [1360 + k * 50, 560 + k * 40]], false, 8), 6));
  grade(ctx, W, H, o.night ? 'night' : 'day');
}
export function phone(ctx) {
  begin(); planks(ctx, C.woodL); tableTop(ctx, 420);
  ctx.save(); ctx.translate(960, 640); ctx.rotate(-0.18);
  shadow(ctx, rect(-170, -300, 360, 620), 0.3);
  poly(ctx, [[-180, -310], [180, -310], [180, 300], [-180, 300]], C.ink, { lw: 5 }); poly(ctx, rect(-160, -270, 320, 520), '#2E3A4A', { lw: 3 });
  label(ctx, 'KEIN NETZ', 0, -40, 44, '#E8ECF6');
  [0, 1, 2, 3].forEach(i => poly(ctx, rect(-60 + i * 30, 60 - i * 22, 20, 30 + i * 22), '#7A8698', { lw: 0 }));
  line(ctx, [[-80, 100], [70, -30]], 10, C.alarm === '#C8302B' ? '#E8ECF6' : '#fff');
  ctx.restore();
  grade(ctx, W, H, 'day');
}
export function stores(ctx) {
  begin(); planks(ctx, '#C9A070');
  poly(ctx, rect(200, 150, 1520, 26), C.wood, { lw: 3 }); poly(ctx, rect(200, 360, 1520, 26), C.wood, { lw: 3 }); // empty shelves
  tableTop(ctx, 640);
  tin(ctx, 640, 820, 2.2, C.olive); tin(ctx, 860, 840, 2.2, C.rust); tin(ctx, 1080, 820, 2.2, C.ochre);
  const bx = 1380, by = 800; poly(ctx, [[bx - 170, by], ...spline([[bx - 170, by], [bx - 120, by - 130], [bx, by - 160], [bx + 30, by - 140]], false, 8), [bx + 30, by]], '#C98E4A', { lw: 4, shade: [{ pts: rect(bx - 170, by - 40, 220, 60), color: C.woodD, alpha: 0.5 }] });
  poly(ctx, [[bx + 30, by - 140], [bx + 30, by], [bx + 10, by], [bx + 10, by - 130]], '#F0E0B8', { lw: 3 });
  for (let i = 0; i < 3; i++) line(ctx, [[bx - 120 + i * 50, by - 110 + i * 6], [bx - 90 + i * 50, by - 140 + i * 4]], 3, C.woodD);
  grade(ctx, W, H, 'day');
}
export function plan(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), C.wood, { lw: 0 }); for (let y = 0; y < H; y += 120) line(ctx, [[0, y], [W, y]], 2, C.woodD);
  shadow(ctx, [[420, 120], [1540, 110], [1560, 900], [440, 910]], 0.3);
  poly(ctx, [[400, 90], [1510, 80], [1530, 870], [420, 880]], '#EFE4C8', { lw: 4 });
  label(ctx, 'PLAN', 960, 170, 46);
  const items = [[620, 'HOLZ'], [960, 'ESSEN'], [1300, 'ZAUN']];
  items.forEach(([x, t], i) => { poly(ctx, rect(x - 130, 250, 260, 260), null, { lw: 3 });
    if (i === 0) { for (let r = 0; r < 3; r++) for (let k = 0; k < 4 - r; k++) { const cx = x - 75 + k * 50 + r * 25, cy = 460 - r * 44; poly(ctx, ellipse(cx, cy, 24, 22), C.woodL, { lw: 2.5 }); poly(ctx, ellipse(cx, cy, 8, 7), C.woodD, { lw: 0 }); } }
    if (i === 1) { tin(ctx, x - 50, 470, 1.4, C.olive); tin(ctx, x + 50, 480, 1.4, C.rust); }
    if (i === 2) { for (let k = 0; k < 5; k++) { const px = x - 100 + k * 50; poly(ctx, [[px - 8, 480], [px + 8, 480], [px + 8, 320], [px, 306], [px - 8, 320]], C.wood, { lw: 2.5 }); } poly(ctx, rect(x - 112, 360, 224, 14), C.woodL, { lw: 2 }); poly(ctx, rect(x - 112, 420, 224, 14), C.woodL, { lw: 2 }); }
    label(ctx, t, x, 580, 40); poly(ctx, rect(x - 24, 620, 48, 48), null, { lw: 4 }); });
  line(ctx, [[1600, 900], [1360, 640]], 14, C.ochre); line(ctx, [[1360, 640], [1340, 618]], 8);
  line(ctx, [[1920, 980], [1640, 900]], 9); poly(ctx, ellipse(1630, 900, 22, 22), C.ink, { lw: 0 });
  line(ctx, [[0, 1000], [300, 900]], 9); poly(ctx, ellipse(305, 898, 22, 22), C.ink, { lw: 0 });
  grade(ctx, W, H, 'day');
}
// the valley seen from above the hut: village, road, avalanche
export function valley(ctx, o = {}) {
  begin(); const light = o.light || 'day';
  sky(ctx, W, H); if (light !== 'day') { stars(ctx, 6, 260); moon(ctx, 300, 120); }
  mountains(ctx, W, 380, 3);
  snowGround(ctx, 372, 8);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 400 + (i % 2) * 8, 60 + (i % 4) * 8);
  // valley floor band with river
  poly(ctx, [[-10, 560], [W + 10, 520], [W + 10, 760], [-10, 800]], '#E4EAEC', { lw: 2.5, color: C.snowD });
  line(ctx, spline([[-10, 700], [500, 660], [1000, 690], [1500, 620], [1930, 640]], false, 10), 10, '#6F8592');
  // village
  const hs = [[620, 640, 90, 60], [730, 630, 70, 54], [840, 650, 110, 70, 'LADEN'], [990, 630, 80, 56], [1090, 645, 70, 50], [700, 720, 90, 60], [880, 730, 80, 56], [1020, 715, 100, 66]];
  hs.forEach(([x, y, w, h, s]) => house(ctx, x, y, w, h, { sign: s, lit: light !== 'day' && !o.dark, door: true }));
  poly(ctx, [[935, 520], [955, 520], [960, 600], [930, 600]], C.greyL, { lw: 2.5 }); poly(ctx, [[925, 520], [945, 470], [965, 520]], C.roof, { lw: 2.5 });
  // road from the bottom up to the village
  const road = spline([[1500, 1100], [1300, 940], [1460, 820], [1200, 740], [1050, 700]], false, 10);
  const L = road.map(([x, y]) => [x - 10 - (y - 700) * 0.1, y]), Rr = road.map(([x, y]) => [x + 10 + (y - 700) * 0.1, y]).reverse();
  poly(ctx, [...L, ...Rr], '#D3DBDF', { lw: 2.5, color: C.snowD });
  if (o.avalanche) { const ax = 1380, ay = 870; poly(ctx, [[ax - 420, ay + 110], [ax - 250, ay - 60], [ax - 60, ay - 130], [ax + 180, ay - 80], [ax + 400, ay + 90]], C.snow, { lw: 3, shade: [{ pts: rect(ax, ay - 80, 300, 200), color: C.snowS, alpha: 0.8 }] }); const R = rng(3); for (let i = 0; i < 26; i++) { const x = ax - 330 + R() * 660, y = ay - 40 + R() * 110; poly(ctx, ellipse(x, y, 26 + R() * 22, 16 + R() * 10, 10), R() < 0.3 ? C.rock : '#E6ECEE', { lw: 2 }); } poly(ctx, [[ax - 90, ay - 40], [ax - 60, ay - 70], [ax - 50, ay - 30]], C.woodD, { lw: 2 }); }
  if (o.zombies) { const R = rng(12); for (let i = 0; i < 30; i++) { const x = 600 + R() * 560, y = 660 + R() * 110; zombie(ctx, x, y, 28 + (y - 600) * 0.1, { dir: R() < 0.5 ? 1 : -1, seed: i, halo: false }); } }
  [[160, 980, 280], [360, 1060, 300], [1760, 1000, 300], [1620, 1100, 260]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  if (o.hero) stick(ctx, 520, 1010, 190, { hat: 'green', face: o.hero, pose: 'stand', dir: 1, bright: light !== 'day' });
  if (o.sledge) { stick(ctx, 520, 1010, 190, { hat: 'green', face: 'determined', pose: 'carry', dir: 1, bright: true, prop: rope(430, 1000) }); poly(ctx, [[300, 1000], [440, 1000], [450, 984], [310, 984]], C.rust, { lw: 3 }); line(ctx, [[290, 1010], [455, 1010], [470, 996]], 3); }
  grade(ctx, W, H, light);
}
// forest: wood mission. o.hero: 'chop'; o.hunter: zombie between the trees
export function forest(ctx, o = {}) {
  begin();
  sky(ctx, W, H); mountains(ctx, W, 360, 9); snowGround(ctx, 352, 5);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 380 + (i % 2) * 8, 70 + (i % 4) * 10);
  [[160, 640, 420], [520, 560, 360], [1520, 600, 380], [1800, 700, 460], [1180, 520, 320], [820, 500, 300]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  if (o.hunter) zombie(ctx, 1280, 640, 200, { dir: -1, seed: 4 });
  if (o.hunter) { const hx = 1280 - 12 - 200 * 0.06, hy = 640 - 200 * 0.74 - 200 * 0.17 * 0.9; poly(ctx, [[hx - 34, hy - 14], [hx + 30, hy - 14], [hx + 24, hy - 40], [hx - 28, hy - 40]], C.ochre, { lw: 2.5 }); poly(ctx, [[hx - 50, hy - 14], [hx + 10, hy - 14], [hx + 10, hy - 8], [hx - 50, hy - 8]], C.ochre, { lw: 2.5 }); }
  // the fallen trunk and the hero chopping
  poly(ctx, [[500, 900], [1000, 860], [1010, 900], [505, 940]], C.wood, { lw: 3.5, shade: [{ pts: [[500, 925], [1010, 885], [1010, 905], [505, 945]], color: C.woodD, alpha: 0.7 }] });
  poly(ctx, ellipse(1000, 880, 16, 22), C.woodL, { lw: 3 });
  for (let i = 0; i < 6; i++) poly(ctx, ellipse(300 + (i % 3) * 46 + Math.floor(i / 3) * 23, 950 - Math.floor(i / 3) * 40, 22, 20), C.woodL, { lw: 2.5 });
  stick(ctx, 760, 980, 240, { hat: 'green', face: o.face || 'determined', pose: 'up', dir: 1, prop: o.axe === false ? null : (c, a) => axe(c, a) });
  grade(ctx, W, H, 'day');
}
export function hunterHead(ctx) {
  begin(); sky(ctx, W, H); snowGround(ctx, 600, 3); for (let i = 0; i < 20; i++) fir(ctx, -40 + i * 110, 640 + (i % 2) * 20, 300 + (i % 3) * 60);
  const cx = 960, cy = 560, R = 270;
  line(ctx, [[cx, 830], [cx, 1100]], 12); line(ctx, [[cx, 900], [cx + 380, 880]], 12); line(ctx, [[cx, 930], [cx + 360, 960]], 12);
  poly(ctx, ellipse(cx, cy, R, R, 48), '#A9B394', { lw: 9, shade: [{ pts: ellipse(cx + R * 0.5, cy + R * 0.3, R * 0.7, R * 0.8), color: '#6F7A5A', alpha: 0.45 }] });
  [-1, 1].forEach(s => { poly(ctx, ellipse(cx + s * 95, cy + 40, 46, 46), '#EDEBD8', { lw: 6 }); poly(ctx, ellipse(cx + s * 95, cy + 40, 58, 58, 30, Math.PI * 1.1, Math.PI * 1.9), null, { lw: 5, closed: false }); });
  poly(ctx, ellipse(cx, cy + 170, 56, 40), C.ink, { lw: 0 });
  line(ctx, [[cx - 210, cy + 120], [cx - 160, cy + 160]], 5, '#6F7A5A'); line(ctx, [[cx + 170, cy - 40], [cx + 220, cy + 20]], 5, '#6F7A5A');
  // hunter's cap: crown, peak, ear flap
  poly(ctx, [[cx - 262, cy - 60], ...ellipse(cx, cy - 70, 262, 210, 30, Math.PI, TAU).slice(1), [cx + 262, cy - 60]], C.ochre, { lw: 8, shade: [{ pts: ellipse(cx + 150, cy - 160, 160, 140), color: C.ink, alpha: 0.18 }] });
  line(ctx, [[cx - 40, cy - 278], [cx - 20, cy - 80]], 4, '#8E6A28');
  poly(ctx, [[cx + 120, cy - 70], [cx + 420, cy - 50], [cx + 400, cy - 20], [cx + 110, cy - 30]], C.ochre, { lw: 7, shade: [{ pts: rect(cx + 100, cy - 40, 340, 30), color: C.ink, alpha: 0.25 }] });
  poly(ctx, [[cx - 262, cy - 70], [cx - 190, cy - 70], [cx - 200, cy + 70], [cx - 270, cy + 50]], C.ochre, { lw: 7 });
  grade(ctx, W, H, 'day');
}
export function skiEscape(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 300, 4); snowGround(ctx, 292, 3, '#E4EAEC');
  poly(ctx, [[-10, 260], [W + 10, 760], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 3, color: '#6F8592' });
  [[200, 380, 200], [420, 470, 180], [1500, 1000, 300], [1750, 1060, 260], [120, 900, 320]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  zombie(ctx, 470, 520, 190, { dir: 1, seed: 6 }); zombie(ctx, 330, 470, 160, { dir: 1, seed: 8 });
  // tracks in the snow
  for (const d of [-14, 14]) line(ctx, spline([[480, 560 + d], [800, 650 + d], [1000, 720 + d]], false, 8), 2.5, C.snowD);
  // the hero crouched on skis, going downhill to the right
  const x = 1120, y = 770, a = 0.27;
  ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  for (const d of [0, 14]) poly(ctx, [[-170, d], [170, d], [190, d - 14], [176, d - 18], [170, d - 6], [-170, d - 6]], C.greyL, { lw: 2.5 });
  ctx.restore();
  stick(ctx, x - 10, y - 10, 230, { hat: 'green', face: 'shock', pose: 'carry', dir: 1 });
  line(ctx, [[x + 40, y - 120], [x + 80, y + 20]], 4); line(ctx, [[x - 20, y - 120], [x - 60, y + 10]], 4);
  for (let i = 0; i < 4; i++) line(ctx, [[x - 260 - i * 30, y - 170 + i * 40], [x - 160 - i * 30, y - 140 + i * 40]], 4);
  grade(ctx, W, H, 'day');
}
// the village shop at night: shelves, torch light, o.zombies behind the shelves
export function shop(ctx, o = {}) {
  begin(); poly(ctx, rect(0, 0, W, H), '#8C7A62', { lw: 0 });
  poly(ctx, rect(720, 120, 380, 260), '#24304E', { lw: 5 }); LIGHTS.push(c => { poly(c, ellipse(1010, 190, 26, 26), '#F1F0E2', { lw: 2 }); });
  line(ctx, [[910, 120], [910, 380]], 5); line(ctx, [[720, 250], [1100, 250]], 5);
  poly(ctx, [[-10, 860], [W + 10, 860], [W + 10, H + 10], [-10, H + 10]], '#6E6252', { lw: 4 });
  for (let x = 0; x < W; x += 160) line(ctx, [[x, 860], [x - 60, H]], 2, C.ink);
  const R = rng(14), cols = [C.rust, C.olive, C.ochre, '#6F8592', C.brown, C.greyL];
  const shelf = (sx, w) => { poly(ctx, rect(sx, 160, w, 700), C.woodD, { lw: 4 }); for (let r = 0; r < 4; r++) { const y = 330 + r * 170; poly(ctx, rect(sx + 10, y, w - 20, 16), C.woodL, { lw: 2.5 }); let x = sx + 30; while (x < sx + w - 60) { const s = 0.6 + R() * 0.3; if (R() < 0.75) { if (R() < 0.6) tin(ctx, x + 20, y, s, cols[Math.floor(R() * cols.length)]); else poly(ctx, rect(x, y - 90 * s, 70 * s, 90 * s), cols[Math.floor(R() * cols.length)], { lw: 2.5 }); } x += 60 + R() * 20; } } };
  if (o.zombies) { zombie(ctx, 640, 860, 330, { dir: 1, seed: 3 }); zombie(ctx, 1460, 860, 340, { dir: -1, seed: 5 }); }
  shelf(80, 520); shelf(1180, 600);
  if (o.sign) { poly(ctx, rect(700, 400, 420, 70), '#E9DDBE', { lw: 3 }); label(ctx, o.sign, 910, 450, 40); }
  if (o.zombies) { zombie(ctx, 560, 900, 360, { dir: 1, seed: 9 }); }
  // the hero with the torch and a sack
  stick(ctx, 960, 900, 300, { hat: 'green', face: o.zombies ? 'shock' : 'determined', pose: 'point', dir: o.zombies ? -1 : 1, prop: torch, bright: true });
  poly(ctx, [[1040, 900], ...spline([[1040, 900], [1030, 820], [1080, 780], [1130, 820], [1120, 900]], false, 6)], '#C9A46A', { lw: 3 });
  grade(ctx, W, H, 'night');
  // the torch beam survives the night
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const d = o.zombies ? -1 : 1, hx = 960 + d * 300 * 0.36, hy = 900 - 300 * 0.76;
  const gr = ctx.createRadialGradient(hx, hy, 10, hx, hy, 700); gr.addColorStop(0, 'rgba(255,220,150,0.55)'); gr.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = gr;
  ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + d * 760, hy - 330); ctx.lineTo(hx + d * 760, hy + 360); ctx.closePath(); ctx.fill(); ctx.restore();
}
export function finds(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), C.wood, { lw: 0 }); for (let y = 0; y < H; y += 130) line(ctx, [[0, y], [W, y]], 2, C.woodD);
  tin(ctx, 430, 640, 2.4, C.olive); tin(ctx, 640, 700, 2.4, C.rust); tin(ctx, 520, 860, 2.4, C.ochre);
  line(ctx, [[860, 900], [1500, 330], [1560, 320]], 22, C.ink); line(ctx, [[860, 900], [1500, 330], [1560, 320]], 12, C.rockD); line(ctx, [[860, 900], [830, 870]], 18, C.ink);
  [[1300, 700], [1420, 760], [1540, 700]].forEach(([x, y]) => { poly(ctx, rect(x - 34, y - 110, 68, 140), C.ochre, { lw: 4 }); poly(ctx, rect(x - 34, y - 110, 68, 40), C.ink, { lw: 3 }); poly(ctx, rect(x - 12, y - 128, 24, 18), C.greyL, { lw: 3 }); });
  grade(ctx, W, H, 'day');
}
export function backdoor(ctx) {
  begin(); sky(ctx, W, H); stars(ctx, 2, 300); moon(ctx, 1600, 120);
  poly(ctx, [[-10, 900], [W + 10, 300], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 3, color: '#6F8592' });
  house(ctx, 40, 960, 330, 300, { wall: '#CDBFA4' }); poly(ctx, rect(250, 830, 70, 130), C.window, { lw: 3 }); LIGHTS.push(c => { glow(c, 285, 890, 160, '#F3C25A', 0.4); poly(c, rect(250, 830, 70, 130), C.window, { lw: 3 }); });
  zombie(ctx, 300, 980, 200, { dir: 1, seed: 2 }); zombie(ctx, 430, 1000, 220, { dir: 1, seed: 7 }); zombie(ctx, 180, 1040, 200, { dir: 1, seed: 11 });
  [[1500, 470, 260], [1760, 420, 240], [900, 560, 200]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  const x = 1120, y = 620;
  poly(ctx, [[x - 330, y + 140], [x - 140, y + 70], [x - 130, y + 50], [x - 320, y + 120]], C.rust, { lw: 3 });
  for (let i = 0; i < 3; i++) tin(ctx, x - 290 + i * 55, y + 120 - i * 22, 0.6, [C.olive, C.rust, C.ochre][i]);
  stick(ctx, x, y, 230, { hat: 'green', face: 'shock', pose: 'carry', dir: 1, bright: true, prop: rope(x - 140, y + 60) });
  grade(ctx, W, H, 'night');
}
// the cable car down the slope: o.climb puts the hero on the mast
export function cablecar(ctx, o = {}) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 360, 11);
  poly(ctx, [[-10, 360], [W + 10, 360], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  poly(ctx, [[-10, 470], [W + 10, 900], [W + 10, H + 10], [-10, H + 10]], '#E8EEF0', { lw: 3, color: '#6F8592' });
  for (let i = 0; i < 40; i++) fir(ctx, -20 + i * 50, 390 + (i % 2) * 8, 60 + (i % 4) * 10);
  const mast = (x, y, h) => { poly(ctx, [[x - 30, y], [x + 30, y], [x + 10, y - h], [x - 10, y - h]], C.grey, { lw: 3, shade: [{ pts: [[x, y], [x + 30, y], [x + 10, y - h], [x, y - h]], color: C.ink, alpha: 0.2 }] }); for (let k = 1; k < 6; k++) { const yy = y - h * k / 6; line(ctx, [[x - 28 + 20 * k / 6, yy], [x + 28 - 20 * k / 6, yy - h / 6]], 2); } poly(ctx, rect(x - 70, y - h - 12, 140, 14), C.greyD, { lw: 2.5 }); return [x - 60, y - h - 6, x + 60]; };
  const m1 = mast(260, 560, 320), m2 = mast(1000, 760, 330), m3 = mast(1720, 960, 330);
  const cab = (a, b, k) => spline([[a[0], a[1]], [lerp(a[0], b[0], 0.5), lerp(a[1], b[1], 0.5) + 40], [b[0], b[1]]], false, 12);
  const c1 = [...cab([m1[2], m1[1]], [m2[0], m2[1]]), ...cab([m2[2], m2[1]], [m3[0], m3[1]])]; line(ctx, c1, 3);
  const g = [700, 430 + 300 * 0.0 + 230]; // gondola hangs between m1 and m2
  const gx = 640, gy = 470; line(ctx, [[gx, gy - 20], [gx, gy + 30]], 4);
  poly(ctx, [[gx - 70, gy + 30], [gx + 70, gy + 30], [gx + 80, gy + 140], [gx - 80, gy + 140]], C.ochre, { lw: 3.5, shade: [{ pts: rect(gx + 30, gy + 20, 60, 130), color: C.ink, alpha: 0.2 }] });
  poly(ctx, rect(gx - 54, gy + 46, 108, 50), '#5E7A8C', { lw: 3 });
  drawHead(ctx, gx - 10, gy + 78, 20, { hat: 'blue', face: 'shock', seed: 2 });
  if (o.climb) { stick(ctx, 1000, 560, 150, { hat: 'green', face: 'determined', pose: 'up', dir: -1, bright: true }); }
  else { stick(ctx, 1300, 870, 170, { hat: 'green', face: 'neutral', pose: 'point', dir: -1, bright: true }); }
  zombie(ctx, 900, 790, 130, { dir: 1, seed: 3 }); zombie(ctx, 1110, 800, 120, { dir: -1, seed: 5 });
  grade(ctx, W, H, 'day');
}
export function gondola(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 700, 2); snowGround(ctx, 700, 9);
  line(ctx, [[-10, 90], [W + 10, 40]], 6); line(ctx, [[960, 66], [960, 200]], 10);
  poly(ctx, [[560, 200], [1360, 200], [1420, 1000], [500, 1000]], C.ochre, { lw: 6, shade: [{ pts: rect(1180, 180, 300, 840), color: C.ink, alpha: 0.18 }] });
  poly(ctx, rect(620, 270, 680, 420), '#9DB8C8', { lw: 5 });
  line(ctx, [[960, 690], [960, 760]], 9); line(ctx, [[960, 720], [820, 690]], 9); line(ctx, [[960, 720], [1100, 690]], 9);
  drawHead(ctx, 960, 520, 170, { hat: 'blue', face: 'happy', seed: 4 });
  line(ctx, [[620, 270], [1300, 270]], 5); poly(ctx, rect(620, 690, 680, 30), C.ochre, { lw: 5 });
  for (const k of [0.25, 0.5, 0.75]) line(ctx, [[620 + 680 * k - 30, 300], [620 + 680 * k + 10, 330]], 4, '#E6F0F5');
  grade(ctx, W, H, 'day');
}
export function station(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 420, 13); snowGround(ctx, 412, 6);
  for (let i = 0; i < 40; i++) fir(ctx, -20 + i * 50, 440 + (i % 2) * 8, 60 + (i % 4) * 10);
  box(ctx, -500, 260, 560, 260, 260, { front: C.grey, side: C.greyD, top: C.snow });
  const o = P(-220, 120, 260); poly(ctx, ellipse(o[0], o[1], 120, 90, 30, Math.PI, TAU), '#3A3E44', { lw: 3 }); poly(ctx, rect(o[0] - 120, o[1], 240, 120 - 26), '#3A3E44', { lw: 3 });
  poly(ctx, ellipse(o[0], o[1] + 10, 80, 28), C.greyL, { lw: 4 });
  line(ctx, [P(-220, 220, 260), [1940, -20]], 3);
  const s = P(-260, 200, 258); poly(ctx, rect(s[0] - 120, s[1] - 26, 240, 52), '#E9DDBE', { lw: 3 }); label(ctx, 'TALSTATION', s[0], s[1] + 10, 28);
  stick(ctx, ...at(250, 60), 170, { hat: 'red', face: 'happy', pose: 'wave', dir: 1, bright: true });
  stick(ctx, ...at(470, -40), 170, { hat: 'green', face: 'neutral', pose: 'stand', dir: -1 });
  stick(ctx, ...at(560, -60), 175, { hat: 'blue', face: 'happy', pose: 'stand', dir: -1 });
  [[-700, 40], [-820, 240], [760, 140], [880, 320]].forEach(([x, z]) => { const p = P(x, 0, z); fir(ctx, p[0], p[1], 200); });
  grade(ctx, W, H, 'day');
}
export function trek(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 380, 7);
  poly(ctx, [[-10, 420], [W + 10, 420], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  poly(ctx, [[-10, 1000], [700, 700], [1300, 520], [W + 10, 440], [W + 10, H + 10], [-10, H + 10]], '#EEF2F3', { lw: 3, color: '#6F8592' });
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 440 + (i % 2) * 8, 60 + (i % 4) * 8);
  // the hut far up the slope
  ctx.save(); ctx.translate(1560, 500); ctx.scale(0.35, 0.35); ctx.translate(-900, -930); hut(ctx, -150, 210, {}); ctx.restore();
  for (let i = 0; i < 9; i++) { const k = i / 9; poly(ctx, ellipse(lerp(300, 1300, k), lerp(960, 560, k), 10, 5), C.snowD, { lw: 0 }); }
  const T = [[640, 830, 'red', 'determined'], [860, 740, 'green', 'neutral'], [1060, 660, 'blue', 'happy']];
  T.reverse().forEach(([x, y, hat, face]) => stick(ctx, x, y, 200, { hat, face, pose: 'carry', dir: 1, prop: (c, a) => poly(c, rect(a[0] - 26, a[1] - 40, 52, 46), C.brown, { lw: 2.5 }) }));
  [[200, 1060, 320], [1700, 900, 280], [1820, 1060, 300]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  grade(ctx, W, H, 'day');
}
// the dollhouse section of the hut, rooms labelled
export function dollhouse(ctx, o = {}) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 420, 7); snowGround(ctx, 760, 2);
  poly(ctx, [[-10, 412], [W + 10, 412], [W + 10, 770], [-10, 770]], C.snow, { lw: 0 });
  const x0 = 360, x1 = 1560, yG = 770, yF = 560, yR = 180;
  // cellar under the snow
  poly(ctx, rect(x0 + 40, yG, x1 - x0 - 80, 220), '#6E6252', { lw: 5 });
  // walls and floors (cut)
  poly(ctx, [[x0, yG], [x1, yG], [x1, yF], [(x0 + x1) / 2, yR], [x0, yF]], '#E3D2B0', { lw: 6 });
  poly(ctx, [[x0 - 60, yF + 20], [(x0 + x1) / 2, yR - 50], [x1 + 60, yF + 20], [x1 + 60, yF - 10], [(x0 + x1) / 2, yR - 80], [x0 - 60, yF - 10]], C.snow, { lw: 5 });
  poly(ctx, rect(x0, yF - 14, x1 - x0, 18), C.wood, { lw: 4 }); line(ctx, [[960, yF], [960, yG]], 8, C.wood);
  // stores (left)
  for (let r = 0; r < 3; r++) { poly(ctx, rect(x0 + 40, 680 + r * 42, 400, 8), C.woodD, { lw: 2 }); for (let k = 0; k < 9; k++) tin(ctx, x0 + 70 + k * 44, 680 + r * 42, 0.4, [C.olive, C.rust, C.ochre][(k + r) % 3]); }
  label(ctx, 'VORRÄTE', x0 + 240, 620, 30);
  stick(ctx, x0 + 500, yG, 150, { hat: 'red', face: 'happy', pose: 'carry', dir: -1, prop: (c, a) => tin(c, a[0] - 10, a[1] + 10, 0.4, C.olive) });
  // stove (right)
  poly(ctx, rect(1300, 620, 160, 150), C.rockD, { lw: 4 }); poly(ctx, rect(1330, 680, 100, 60), C.window, { lw: 3 }); line(ctx, [[1380, 620], [1380, yF]], 18, C.greyD);
  label(ctx, 'OFEN', 1380, 610, 30);
  stick(ctx, 1150, yG, 150, { hat: 'green', face: 'neutral', pose: 'point', dir: 1 });
  // attic: three beds
  for (let i = 0; i < 3; i++) { const bx = 720 + i * 170; poly(ctx, rect(bx, 500, 140, 40), '#9DB8C8', { lw: 3 }); poly(ctx, rect(bx, 490, 40, 22), C.paper, { lw: 2.5 }); }
  drawHead(ctx, 1080, 476, 24, { hat: 'blue', face: 'happy', seed: 1 });
  label(ctx, 'SCHLAFEN', 960, 440, 30);
  // cellar: water and wood
  for (let i = 0; i < 4; i++) { const p = [520 + i * 90, 960]; poly(ctx, rect(p[0] - 32, p[1] - 110, 64, 110), '#6F8592', { lw: 3 }); line(ctx, [[p[0] - 32, p[1] - 70], [p[0] + 32, p[1] - 70]], 2); }
  label(ctx, 'WASSER', 640, 830, 30);
  if (o.diesel) { for (let i = 0; i < 3; i++) poly(ctx, rect(880 + i * 52, 890, 44, 70), C.rust, { lw: 3 }); label(ctx, 'DIESEL', 950, 870, 24); }
  for (let r = 0; r < 3; r++) for (let k = 0; k < 6 - r; k++) poly(ctx, ellipse(1080 + k * 50 + r * 25, 950 - r * 44, 24, 22), C.woodL, { lw: 2.5 });
  label(ctx, 'HOLZ', 1220, 830, 30);
  grade(ctx, W, H, 'day');
}
export function tracks(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), C.snow, { lw: 0 });
  for (let i = 0; i < 26; i++) { const x = -40 + i * 78, h = 380 + (i % 3) * 20; poly(ctx, [[x, h], [x + 70, h], [x + 70, -10], [x, -10]], C.wood, { lw: 3, shade: [{ pts: rect(x + 40, -10, 40, h + 20), color: C.woodD, alpha: 0.6 }] }); }
  poly(ctx, [[-10, 420], [W + 10, 420], [W + 10, 470], [-10, 470]], C.snowS, { lw: 0 });
  const R = rng(5); line(ctx, spline([[-20, 820], [400, 700], [900, 760], [1400, 640], [1940, 700]], false, 10), 34, C.snowS);
  for (let i = 0; i < 22; i++) { const k = i / 22, x = lerp(0, 1900, k), y = 760 - Math.sin(k * 6) * 50 + (i % 2) * 70 - 35; ctx.save(); ctx.translate(x, y); ctx.rotate(-0.1 + R() * 0.3); poly(ctx, ellipse(0, 0, 30, 15), '#B8C6CE', { lw: 2.5, color: '#7D8E99' }); [-1, 0, 1].forEach(t => poly(ctx, ellipse(34, t * 9, 6, 4), '#B8C6CE', { lw: 1.5, color: '#7D8E99' })); ctx.restore(); }
  grade(ctx, W, H, 'day');
}
export function bino(ctx) {
  begin(); sky(ctx, W, H); stars(ctx, 3, 300); moon(ctx, 1240, 150);
  mountains(ctx, W, 470, 12);
  poly(ctx, [[-10, 462], [W + 10, 462], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  for (let i = 0; i < 50; i++) fir(ctx, -20 + i * 40 + (i % 3) * 7, 488 + (i % 2) * 8, 60 + (i % 4) * 8);
  const road = spline([[900, 500], [1010, 600], [860, 720], [1000, 880], [900, 1100]], false, 10);
  const L = road.map(([x, y]) => [x - 14 - (y - 500) * 0.16, y]), Rr = road.map(([x, y]) => [x + 14 + (y - 500) * 0.16, y]).reverse();
  poly(ctx, [...L, ...Rr], '#D3DBDF', { lw: 2.5, color: C.snowD });
  [[300, 640, 170], [520, 700, 190], [1460, 620, 170], [1660, 760, 220], [200, 860, 260], [1500, 950, 260], [700, 900, 240]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  const R = rng(8), Z = [];
  for (let i = 0; i < 80; i++) { const k = R(), p = road[Math.floor(k * (road.length - 1))], w = 20 + (p[1] - 500) * 0.2; Z.push([p[0] + (R() - 0.5) * w * 2.4, p[1] + (R() - 0.5) * 20]); }
  for (let i = 0; i < 30; i++) Z.push([600 + R() * 760, 540 + R() * 360]);
  Z.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => zombie(ctx, x, y, 30 + (y - 480) * 0.28, { dir: x < 950 ? 1 : -1, seed: i, halo: y > 650 }));
  grade(ctx, W, H, 'night');
  binoculars(ctx, W, H);
}
export function black(ctx) { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }

export { begin, stars, moon, label, planks, tableTop, win, tin, house, snowGround, FEN };

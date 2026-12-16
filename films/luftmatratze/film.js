// "Die Luftmatratzen-Methode": a 1950s classroom film on surviving the zombie apocalypse on an air mattress.
// One timeline (bars at 112 BPM) drives picture, captions, sound events and the score.
import { PAL, setClock, shape, ink, plane, text, fit, measure, arrow, star, sparkle, rays, ellipse, spline, rect, rrect, move, xform,
  clamp, lerp, seg, ss, eo, eio, back, twos, TAU, hash, dashed, paperFinish, subpath, plen, pointAt, boomerang, kidney, atom } from './engine/toon.js';
import { COL, drawHerbert, drawZombie, drawZombieTop, drawMatTop, drawCooler, drawCan, drawPoolSide, waterFront, herbJoints, herbToWorld, valvePos, matTop, herbHead } from './engine/chars.js';

const W = 1920, H = 1080;
export const BPM = 112, BEAT = 60 / BPM, BAR = BEAT * 4;
// sections in bars
const SEC = [
  ['hook', 0, 2], ['title', 2, 5], ['r1', 5, 11], ['r2', 11, 16], ['r3', 16, 22], ['turn', 22, 28], ['payoff', 28, 33], ['end', 33, 38],
].map(([id, b0, b1], i) => ({ id, i, b0, b1, t0: b0 * BAR, t1: b1 * BAR }));
export const DUR = SEC[SEC.length - 1].t1;
const S = id => SEC.find(s => s.id === id);
const AT = (id, bar, beat = 0) => S(id).t0 + bar * BAR + beat * BEAT;   // bar/beat within a section (0-based)

// ground colour per section (one per scene)
const tint = (c, k) => mix(c, '#FFFFFF', k), shade = (c, k) => mix(c, '#2B2420', k);
function mix(a, b, k) { const h = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); }
const GROUND = { hook: PAL.paper, title: PAL.mustard, r1: PAL.blue, r2: PAL.pink, r3: PAL.plum, turn: PAL.kraftL, payoff: PAL.avocado, end: PAL.blue };
const RULES = [
  { n: 1, sec: 'r1', title: 'Bleiben Sie in der Mitte' },
  { n: 2, sec: 'r2', title: 'Vorrat in Reichweite' },
  { n: 3, sec: 'r3', title: 'Nachts nicht abtreiben' },
  { n: 4, sec: 'turn', title: 'Flicken immer dabei', at: () => AT('turn', 1, 2) },
];

// ------------------------------------------------------------------ voice lines (start times on the grid)
export const LINES = [
  { id: 'l01', t: () => AT('hook', 0, 1.2), text: 'Die Zombie-Apokalypse. Sie ist da.' },
  { id: 'l02', t: () => AT('title', 0, 1), text: 'Keine Sorge. Es gibt eine Methode.' },
  { id: 'l03', t: () => AT('r1', 0, 0.5), text: 'Regel eins. Bleiben Sie in der Mitte.', rate: '-14%', say: 'Regel, eins. Bleiben Sie in der Mitte.', asr: 'Regel 1. Bleiben Sie in der Mitte.', sub: 'Regel 1: Bleiben Sie in der Mitte.' },
  { id: 'l04', t: () => AT('r1', 2, 0), text: 'Ein Zombie reicht achtzig Zentimeter weit.', rate: '-12%', say: 'Ein Zombie, reicht achtzig Zentimeter weit.', asr: 'Ein Zombie reicht 80 cm weit.', sub: 'Ein Zombie reicht 80 cm weit.' },
  { id: 'l05', t: () => AT('r1', 3, 2), text: 'Ihr Becken ist breiter.' },
  { id: 'l06', t: () => AT('r2', 0, 0.75), text: 'Regel zwei. Vorrat in Reichweite.', asr: 'Regel 2. Vorrat in Reichweite.', sub: 'Regel 2: Vorrat in Reichweite.' },
  { id: 'l07', t: () => AT('r2', 3, 0), text: 'Dosenpfirsiche. Für vierzig Tage.', rate: '-12%', asr: 'Dosenfersiche. Für 40 Tage.', sub: 'Dosenpfirsiche. Für 40 Tage.' },
  { id: 'l08', t: () => AT('r3', 0, 0.75), text: 'Regel drei. Nachts nicht abtreiben.', asr: 'Regel 3. Nachts nicht abtreiben.', sub: 'Regel 3: Nachts nicht abtreiben.' },
  { id: 'l09', t: () => AT('r3', 4, 2), text: 'Eine Hand bleibt immer im Wasser.' },
  { id: 'l10', t: () => AT('turn', 1, 2.5), text: 'Regel vier. Flicken immer dabei.', asr: 'Regel 4. Flicken immer dabei.', sub: 'Regel 4: Flicken immer dabei.' },
  { id: 'l11', t: () => AT('payoff', 2, 3), text: 'Tag vierzig. Alles nach Plan.', asr: 'Tag 40. Alles nach Plan.', sub: 'Tag 40. Alles nach Plan.' },
  { id: 'l12', t: () => AT('end', 0, 0.5), text: 'Zombies können nicht schwimmen.' },
  { id: 'l13', t: () => AT('end', 2, 1), text: 'Noch nicht.' },
];
let DURS = {};
const lineDur = L => DURS[L.id] ?? (L.text.split(/\s+/).length / 2.5 + 0.3);
let CUES = [];
function buildCues() {
  CUES = LINES.map(L => ({ id: L.id, t0: L.t(), t1: 0, text: L.sub || L.text, dur: lineDur(L) }));
  CUES.forEach((c, i) => {
    const want = Math.max(c.t0 + 1.8, c.t0 + c.dur + 0.6, c.t0 + c.text.length / 12 + 1);
    const nx = CUES[i + 1];
    c.t1 = Math.min(want, nx ? nx.t0 - 0.05 : DUR - 0.1);
  });
}
export function srtCues() { return CUES.map(c => ({ t0: +c.t0.toFixed(3), t1: +c.t1.toFixed(3), text: c.text })); }

// ------------------------------------------------------------------ key times (pictures and sound read the same numbers)
const K = {};
function buildKeys() {
  K.irisHook = 0;
  K.r1Lunge = AT('r1', 1, 1);          // zombie lunges, swipes empty air
  K.r1Arrow80 = AT('r1', 2, 1);        // 80 cm arrow (slide whistle)
  K.r1Arrow25 = AT('r1', 3, 0);        // 2,5 m arrow
  K.r1Wave = AT('r1', 4, 2);           // Herbert waves
  K.r2Pulls = [AT('r2', 1, 0), AT('r2', 1, 2), AT('r2', 2, 0), AT('r2', 2, 2)];
  K.r2Tok = AT('r2', 2, 3.5);          // cooler bumps the mattress
  K.r2Call = AT('r2', 3, 0);
  K.r2Tag = AT('r2', 3, 1);
  K.r3DriftA = AT('r3', 0, 2), K.r3DriftB = AT('r3', 4, 0);
  K.r3Wake = AT('r3', 3, 3);
  K.r3Paddle = AT('r3', 4, 0);
  K.turnHiss = AT('turn', 1, 0);
  K.turnPatch = AT('turn', 3, 0);
  K.turnPuffs = [AT('turn', 3, 2.5), AT('turn', 4, 0.5), AT('turn', 4, 2.5)];
  K.turnHappy = AT('turn', 5, 0);
  K.payDays0 = AT('payoff', 0, 2), K.payDays1 = AT('payoff', 3, 0);
  K.endToast = AT('end', 0, 2);
  K.endIris = AT('end', 1, 2), K.endIris1 = AT('end', 2, 0);
  K.endGag = AT('end', 2, 0.5);
  K.endClose = AT('end', 3, 2), K.endClose1 = AT('end', 3, 3);
}

export function setup(durs) { DURS = durs || {}; buildKeys(); buildCues(); buildEvents(); }

// ------------------------------------------------------------------ helpers
function cam(ctx, c) { ctx.translate(W / 2, H / 2); ctx.scale(c.z, c.z); ctx.rotate(c.r || 0); ctx.translate(-c.cx, -c.cy); }
const w2s = (x, y, c) => { const dx = x - c.cx, dy = y - c.cy, co = Math.cos(c.r || 0), si = Math.sin(c.r || 0); return [W / 2 + c.z * (co * dx - si * dy), H / 2 + c.z * (si * dx + co * dy)]; };
function bg(ctx, col) { ctx.fillStyle = col; ctx.fillRect(-4000, -4000, 9920, 9080); }
const pop = (t, t0, d = 0.28) => back(seg(t, t0, t0 + d), 1.9);
const pulse = (t, t0, a, b, c) => { const u = t - t0; return u < -a ? 0 : u < 0 ? ss((u + a) / a) * -0.35 : u < b ? lerp(-0.35, 1, eo(u / b)) : lerp(1, 0, ss((u - b) / c)); }; // anticipation, action, settle

// caption card (bottom centre)
function subtitle(ctx, t) {
  const cue = CUES.find(s => t >= s.t0 && t < s.t1); if (!cue) return;
  const a = Math.min(ss(seg(t, cue.t0, cue.t0 + 0.16)), 1 - ss(seg(t, cue.t1 - 0.16, cue.t1)));
  const f = fit(ctx, cue.text, '500 {px}px Jost', 42, 1280, 1, 30);
  const w = measure(ctx, f.lines[0], f.font) + 120, h = 78, x = W / 2 - w / 2, y = H - 60 - h;
  ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * 10);
  shape(ctx, rrect(x, y, w, h, 12), { fill: PAL.paper, line: 3.2, seed: 901, grain: 0.15, breaks: 0.08, off: [5, 5] });
  star(ctx, x + 30, y + h / 2, 14, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: t * 0.8 });
  star(ctx, x + w - 30, y + h / 2, 14, { n: 8, inner: 0.4, fill: PAL.coral, off: [0, 0], rot: -t * 0.8 });
  text(ctx, f.lines[0], W / 2, y + h / 2 + f.px * 0.34, { font: f.font, fill: PAL.ink, align: 'center' });
  ctx.restore();
}
// rule header (ink disc + "REGEL n VON 4" + slab title), slides in on twos after the medallion lands
const HDR = { x: 128, y: 132 };
function ruleT0(r) { return r.at ? r.at() : S(r.sec).t0; }
function ruleHeader(ctx, t, r) {
  const t0 = ruleT0(r) + BEAT * 0.9;
  const k = eo(seg(twos(t), t0, t0 + 0.35)); if (k <= 0) return;
  ctx.save(); ctx.translate(-(1 - k) * 700, 0);
  shape(ctx, ellipse(HDR.x, HDR.y, 54, 54, 40), { fill: PAL.ink, line: 0, seed: 700, grain: 0.1, off: [0, 0] });
  text(ctx, String(r.n), HDR.x, HDR.y + 22, { font: '62px Slab', fill: PAL.paper, align: 'center' });
  text(ctx, `REGEL ${r.n} VON 4`, 206, 104, { font: '600 22px Jost', fill: PAL.ink, track: 6 });
  text(ctx, r.title, 204, 170, { font: '60px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4] });
  ctx.restore();
}
// the stamp: a big numbered medallion lands, holds a beat, then flies into the header disc
function ruleStamp(ctx, t, r, x, y) {
  const t0 = ruleT0(r) + 0.12, k = pop(t, t0, 0.24); if (k <= 0) return;
  const fly = eio(seg(t, t0 + BEAT * 1.2, t0 + BEAT * 1.9)); if (fly >= 1) return;
  const cx = lerp(x, HDR.x, fly), cy = lerp(y, HDR.y, fly), R = lerp(110, 54, fly);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(k, k); ctx.rotate((1 - k) * 0.4);
  star(ctx, 0, 0, R * 1.22, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0], rot: r.n * 0.2, alpha: 1 - fly });
  shape(ctx, ellipse(0, 0, R, R, 64), { fill: lerp(0, 1, fly) > 0.6 ? PAL.ink : PAL.coral, line: 5, seed: 730 + r.n, grain: 0.3 });
  text(ctx, String(r.n), 0, R * 0.38, { font: `${Math.round(R * 1.1)}px Slab`, fill: PAL.ink, plate: PAL.white, off: [5, 5], align: 'center' });
  ctx.restore();
}
// detail tag
function tag(ctx, t, t0, str, x, y, o = {}) {
  const k = pop(t, t0); if (k <= 0) return null;
  const f = fit(ctx, str, '500 {px}px Jost', o.px || 38, o.maxW || 620, 2, 24);
  const w = Math.max(...f.lines.map(l => measure(ctx, l, f.font))) + 96, h = 30 + f.lines.length * f.px * 1.2;
  const X = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
  ctx.save(); ctx.translate(X + w / 2, y + h / 2); ctx.scale(k, k); ctx.translate(-(X + w / 2), -(y + h / 2));
  shape(ctx, rrect(X, y, w, h, 14), { fill: PAL.paper, line: 3.6, seed: 710, grain: 0.15, off: [6, 5] });
  star(ctx, X + 38, y + h / 2, 17, { n: 8, inner: 0.42, fill: PAL.coral, off: [0, 0], rot: t * 0.6 });
  f.lines.forEach((l, i) => text(ctx, l, X + 66, y + 15 + f.px * 0.92 + i * f.px * 1.2, { font: f.font, fill: PAL.ink }));
  ctx.restore();
  return { x: X, y, w, h };
}
// round call-out with a leader line
function callout(ctx, t, t0, cx, cy, r, inner, bgc, leader) {
  const k = back(seg(t, t0, t0 + 0.32), 1.5); if (k <= 0) return;
  const R = r * k;
  if (leader) { const a = Math.atan2(leader[1] - cy, leader[0] - cx); dashed(ctx, [[cx + Math.cos(a) * (R + 14), cy + Math.sin(a) * (R + 14)], leader], 4, 14, 10, -t * 40, PAL.ink, clamp(k)); shape(ctx, ellipse(leader[0], leader[1], 9, 9, 12), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 }); }
  shape(ctx, ellipse(cx, cy, R + 16, R + 16, 72), { fill: PAL.paper, line: 4.5, seed: 720, grain: 0.15, breaks: 0.05 });
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, TAU); ctx.clip();
  ctx.fillStyle = bgc; ctx.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  ctx.translate(cx, cy); ctx.scale(k, k); inner(ctx); ctx.restore();
  ink(ctx, ellipse(cx, cy, R, R, 72), 4, { closed: true, seed: 721, breaks: 0.1 });
}
// a manual dimension arrow with a label (double-headed, draws on)
function dimension(ctx, t, t0, a, b, label, o = {}) {
  const u = eo(seg(t, t0, t0 + 0.45)); if (u <= 0) return;
  const col = o.color || PAL.ink, mx = lerp(a[0], b[0], 0.5), my = lerp(a[1], b[1], 0.5);
  [a, b].forEach((p, i) => ink(ctx, [[p[0], p[1] - 26], [p[0], p[1] + 26]], 3.4, { seed: 740 + i, color: col, taper: false }));
  arrow(ctx, [mx, my], [lerp(mx, a[0], u * 0.98), my], { u: 1, bend: 0, w: 5, color: col, fill: o.fill || PAL.white, head: 24, seed: 742 });
  arrow(ctx, [mx, my], [lerp(mx, b[0], u * 0.98), my], { u: 1, bend: 0, w: 5, color: col, fill: o.fill || PAL.white, head: 24, seed: 744 });
  const k = pop(t, t0 + 0.3);
  if (k > 0) { ctx.save(); ctx.translate(mx, my - 46); ctx.scale(k, k);
    const w = measure(ctx, label, '600 40px Jost') + 44;
    shape(ctx, rrect(-w / 2, -32, w, 58, 12), { fill: o.plate || PAL.paper, line: 3.2, seed: 746, grain: 0.1, off: [4, 4] });
    text(ctx, label, 0, 12, { font: '600 40px Jost', fill: PAL.ink, align: 'center' }); ctx.restore(); }
}
function zSway(t, seed, amp = 0.04) { const f = twos(t, 6); return Math.sin(f * 1.9 + seed * 2.3) * amp; }

// ------------------------------------------------------------------ pool geometry (side cutaway, shared by r1/r2/r3/turn/end)
const POOL = { x0: 330, x1: 1590, yDeck: 600, yW: 618, yB: 1060 };
function sidePool(ctx, t, sec, o = {}) {
  const g = GROUND[sec];
  bg(ctx, tint(g, 0.42));
  // abstract backdrop: a horizon band with gaps, a few mid-century shapes
  ink(ctx, [[-2000, 420], [180, 420]], 3, { seed: 750, breaks: 0.3 }); ink(ctx, [[260, 420], [640, 420]], 3, { seed: 751, breaks: 0.3 }); ink(ctx, [[1280, 420], [1460, 420]], 3, { seed: 753, breaks: 0.3 }); ink(ctx, [[1540, 420], [4000, 420]], 3, { seed: 752, breaks: 0.3 });
  if (o.sky) o.sky(ctx);
  drawPoolSide(ctx, t, { ...POOL, deck: PAL.paperD, earth: shade(g, 0.18) });
}

// ------------------------------------------------------------------ HOOK: the whole problem from above
const TOP = { cx: 960, cy: 530, w: 1180, h: 640 };
function zRing(n = 22) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU + 0.13, ex = TOP.w / 2 + 70 + hash(i, 1) * 40, ey = TOP.h / 2 + 64 + hash(i, 2) * 30;
    out.push({ x: TOP.cx + Math.cos(a) * ex, y: TOP.cy + Math.sin(a) * ey, ang: a + Math.PI, shirt: COL.zshirts[i % 4], i });
  }
  return out;
}
const RING = zRing();
function topPool(ctx, t, lawn) {
  bg(ctx, lawn);
  // lawn stripes as flat planes
  for (let i = -6; i < 12; i++) plane(ctx, [[i * 220, -400], [i * 220 + 110, -400], [i * 220 + 110 + 400, 1500], [i * 220 + 400, 1500]], tint(lawn, 0.12), { alpha: 0.5 });
  const { cx, cy, w, h } = TOP;
  shape(ctx, rrect(cx - w / 2 - 36, cy - h / 2 - 36, w + 72, h + 72, 120), { fill: COL.tile, line: 4.5, seed: 800, grain: 0.15 });
  shape(ctx, rrect(cx - w / 2, cy - h / 2, w, h, 90), { fill: COL.water, line: 4, seed: 801, grain: 0.3,
    shade: [{ pts: rrect(cx - w / 2 + 60, cy - h / 2 + 50, w - 120, h - 100, 60), color: COL.waterL, alpha: 0.25 }] });
  // ripples
  for (let i = 0; i < 18; i++) {
    const x = cx - w / 2 + 80 + hash(i, 7) * (w - 160), y = cy - h / 2 + 60 + hash(i, 8) * (h - 120), ph = twos(t) * 1.2 + i;
    ink(ctx, [[x, y], [x + 24 + Math.sin(ph) * 8, y - 5], [x + 48, y]], 3, { seed: 810 + i, color: COL.waterL, taper: true });
  }
  // ladder
  ink(ctx, [[cx + w / 2 - 150, cy - h / 2 - 30], [cx + w / 2 - 150, cy - h / 2 + 40]], 6, { seed: 830, color: PAL.chromeD, taper: false });
  ink(ctx, [[cx + w / 2 - 100, cy - h / 2 - 30], [cx + w / 2 - 100, cy - h / 2 + 40]], 6, { seed: 831, color: PAL.chromeD, taper: false });
}
function sceneHook(ctx, t, s) {
  const u = t - s.t0;
  const c = { cx: 960, cy: 540, z: lerp(1.0, 1.05, ss(u / 4.3)) };
  ctx.save(); cam(ctx, c);
  topPool(ctx, t, PAL.avocadoL);
  RING.forEach(z => drawZombieTop(ctx, z.x + Math.cos(z.ang) * Math.sin(twos(t, 6) * 2 + z.i) * 6, z.y + Math.sin(z.ang) * Math.sin(twos(t, 6) * 2 + z.i) * 6, z.ang, 0.62, z.shirt, z.i, 0.5 + 0.5 * Math.sin(twos(t, 6) * 1.5 + z.i)));
  drawMatTop(ctx, TOP.cx + Math.sin(u * 0.5) * 10, TOP.cy + Math.cos(u * 0.4) * 6, -0.25 + Math.sin(u * 0.3) * 0.06, 1.0);
  ctx.restore();
  return { focus: w2s(TOP.cx, TOP.cy, c) };
}

// ------------------------------------------------------------------ TITLE card
function sceneTitle(ctx, t, s) {
  const u = t - s.t0;
  bg(ctx, PAL.mustard);
  rays(ctx, W / 2, 470, 30, 1500, PAL.mustardL, { rot: u * 0.05, alpha: 0.55 });
  shape(ctx, ellipse(W / 2, 470, 420, 420, 90), { fill: PAL.paper, line: 5, seed: 850, grain: 0.2 });
  // kicker in script, writes on left→right
  const kw = seg(u, 0.25, 1.3);
  ctx.save(); ctx.beginPath(); ctx.rect(0, 0, 360 + kw * 1200, H); ctx.clip();
  text(ctx, 'Überleben leicht gemacht', W / 2, 330, { font: '700 76px Oleo', fill: PAL.coral, plate: PAL.ink, off: [3, 3], align: 'center', rot: -0.04 });
  ctx.restore();
  const k = pop(u, 1.1, 0.3);
  if (k > 0) {
    ctx.save(); ctx.translate(W / 2, 470); ctx.scale(k, k);
    text(ctx, 'Die Luftmatratzen-', 0, 0, { font: '78px Slab', fill: PAL.ink, plate: PAL.coralL, off: [6, 5], align: 'center' });
    text(ctx, 'Methode', 0, 96, { font: '96px Slab', fill: PAL.ink, plate: PAL.coralL, off: [6, 5], align: 'center' });
    ctx.restore();
  }
  // a little mattress floating under the title
  const k2 = pop(u, 1.6, 0.3);
  if (k2 > 0) { ctx.save(); ctx.translate(W / 2, 700 + Math.sin(u * 3) * 6); ctx.scale(k2 * 0.62, k2 * 0.62); drawMatTop(ctx, 0, 0, 0, 1, { herbert: false }); ctx.restore(); }
  [[560, 220], [1360, 250], [1420, 640], [500, 660]].forEach(([x, y], i) => sparkle(ctx, x, y, 30 + 10 * Math.sin(twos(t) * 4 + i), { fill: PAL.white, rot: i }));
}

// ------------------------------------------------------------------ R1: stay in the middle
const MATX = 960;
function zombiePairSide(ctx, t, o = {}) {
  const L = o.left || {}, R = o.right || {};
  drawZombie(ctx, L.x ?? 210, POOL.yDeck - 14, { s: 0.66, dir: 1, sway: (L.sway ?? 0) + zSway(t, 1), reach: L.reach ?? 0.5, shirt: COL.zshirts[0], face: L.face || 'grr', wings: L.wings });
  if (R.hide) return;
  drawZombie(ctx, R.x ?? 1710, POOL.yDeck - 14, { s: 0.66, dir: -1, sway: (R.sway ?? 0) + zSway(t, 2), reach: R.reach ?? 0.5, shirt: COL.zshirts[1], face: R.face || 'grr' });
}
function sceneR1(ctx, t, s) {
  const u = t - s.t0, r = RULES[0];
  const push = ss(seg(t, K.r1Arrow80 - 0.6, K.r1Arrow80 + 0.6)), back2 = ss(seg(t, K.r1Wave - 1.0, K.r1Wave + 0.2));
  const c = { cx: lerp(960, lerp(760, 960, back2), push), cy: lerp(540, lerp(560, 540, back2), push), z: lerp(1, lerp(1.12, 1.04, back2), push) };
  ctx.save(); cam(ctx, c);
  sidePool(ctx, t, 'r1', { sky: g => { shape(g, ellipse(1500, 250, 80, 80, 40), { fill: PAL.mustardL, line: 4, seed: 860 }); kidney(g, 0, 0, 1); } });
  // left zombie lunges on its beat: anticipation (lean back), swipe, recoil
  const p = pulse(t, K.r1Lunge, 0.35, 0.2, 0.7);
  zombiePairSide(ctx, t, { left: { sway: -p * 0.12, reach: 0.5 + p * 0.5, face: p > 0.6 ? 'grr' : 'grr' } });
  // Herbert at the centre; waves at the zombie later
  const wv = seg(t, K.r1Wave - 0.2, K.r1Wave + 1.4), wave = wv > 0 && wv < 1;
  const armF = wave ? { a1: -1.6 + Math.sin(wv * TAU * 2) * 0.12, a2: -1.9 + Math.sin(wv * TAU * 2.5) * 0.45 } : { a1: 1.0, a2: 0.2 };
  const pose = { x: MATX + Math.sin(u * 0.8) * 6, y: POOL.yW + 6, s: 0.8, face: wave ? 'happy' : (t > K.r1Lunge && t < K.r1Lunge + 1.2 ? 'focus' : 'neutral'), armF, handF: wave ? 'open' : 'open', look: [-6, 0] };
  drawHerbert(ctx, pose, t);
  waterFront(ctx, t, POOL.x0, POOL.x1, POOL.yW);
  // dimensions: zombie reach vs. pool half-width
  dimension(ctx, t, K.r1Arrow80, [256, 500], [392, 500], '80 cm');
  dimension(ctx, t, K.r1Arrow25, [POOL.x0, 760], [MATX - 230, 760], '2,5 m', { color: PAL.ink, fill: PAL.white });
  // whoosh lines on the swipe
  if (p > 0.6) for (let i = 0; i < 3; i++) ink(ctx, [[400, 330 + i * 26], [460 + i * 10, 336 + i * 26]], 3, { seed: 870 + i });
  ctx.restore();
  ruleStamp(ctx, t, r, ...w2s(MATX, 300, c));
  ruleHeader(ctx, t, r);
  return { focus: w2s(MATX, 400, c) };
}

// ------------------------------------------------------------------ R2: supplies within reach (the rope and the cool box)
function coolerX(t) {
  let x = 1660;
  K.r2Pulls.forEach((tp, i) => { x -= 84 * eo(seg(t, tp, tp + BEAT * 0.9)); });
  return x - 40 * eo(seg(t, K.r2Tok - BEAT * 0.5, K.r2Tok));
}
function sceneR2(ctx, t, s) {
  const u = t - s.t0, r = RULES[1];
  const c = { cx: lerp(1050, 1010, ss(u / 10)), cy: 470, z: 1.42 };
  ctx.save(); cam(ctx, c);
  sidePool(ctx, t, 'r2', { sky: g => { rays(g, 1500, 200, 24, 900, PAL.white, { alpha: 0.25, rot: u * 0.04 }); } });
  zombiePairSide(ctx, t, { right: { reach: 0.6 } });
  // pulls: the front hand reaches out (open), grips, pulls back (grip) on each beat
  let ph = 0; K.r2Pulls.forEach(tp => { const q = seg(t, tp - BEAT * 0.6, tp + BEAT * 0.9); if (q > 0 && q < 1) ph = q; });
  const reachOut = ph < 0.4 ? ss(ph / 0.4) : 1 - eo((ph - 0.4) / 0.6);
  const pulling = t > K.r2Pulls[0] - BEAT * 0.6 && t < K.r2Pulls[3] + BEAT;
  const done = t > K.r2Tok + 0.3;
  const armF = pulling ? { a1: lerp(0.5, -0.1, reachOut), a2: lerp(0.1, -0.15, reachOut) } : done ? { a1: -0.9, a2: -1.4 } : { a1: 1.0, a2: 0.2 };
  const pose = { x: MATX, y: POOL.yW + 6, s: 0.8, face: done ? 'happy' : pulling ? 'focus' : 'neutral', armF, handF: pulling ? (ph > 0.35 ? 'grip' : 'open') : done ? 'grip' : 'open', prop: done ? { kind: 'can', rot: 0.2 } : null };
  // rope from the hand to the cooler's ring
  const cx = coolerX(t), bob = Math.sin(twos(t) * 3) * 4;
  const J = herbJoints(pose), hw = herbToWorld(pose, J.ha);
  drawHerbert(ctx, pose, t);
  const ringP = drawCooler(ctx, cx, POOL.yW + 30 + bob, 0.8, { rot: Math.sin(twos(t) * 2) * 0.03 });
  if (!done) { const sag = pulling && reachOut < 0.5 ? 6 : 40; ink(ctx, spline([[hw[0] + 20, hw[1]], [(hw[0] + ringP[0]) / 2, Math.max(hw[1], ringP[1]) + sag], ringP], false, 10), 4, { seed: 880, taper: false, color: PAL.brown }); }
  waterFront(ctx, t, POOL.x0, POOL.x1, POOL.yW);
  ctx.restore();
  // call-out: inside the box
  callout(ctx, t, K.r2Call, 1560, 330, 170, g => {
    shape(g, rect(-200, -200, 400, 400), { fill: tint(COL.water, 0.6), line: 0, off: [0, 0], grain: 0.2 });
    for (let i = 0; i < 6; i++) drawCan(g, -100 + (i % 3) * 100, -40 + Math.floor(i / 3) * 110, 1.25, (i - 2) * 0.05);
    sparkle(g, 110, -120, 26, { fill: PAL.white });
  }, tint(COL.water, 0.6), w2s(cx, POOL.yW - 40, c));
  tag(ctx, t, K.r2Tag, 'Dosenpfirsiche · 40 Tage', 1560, 540, { align: 'center' });
  ruleStamp(ctx, t, r, ...w2s(MATX - 80, 260, c));
  ruleHeader(ctx, t, r);
  return { focus: w2s(MATX, 400, c) };
}

// ------------------------------------------------------------------ R3: night drift
function driftX(t) {
  const a = ss(seg(t, K.r3DriftA, K.r3DriftB - 0.2)), b = eo(seg(t, K.r3Paddle, K.r3Paddle + 1.4));
  return lerp(lerp(MATX, 580, a), MATX, b);
}
function sceneR3(ctx, t, s) {
  const u = t - s.t0, r = RULES[2];
  const mx = driftX(t);
  const c = { cx: lerp(960, mx, 0.3), cy: 520, z: 1.12 };
  ctx.save(); cam(ctx, c);
  sidePool(ctx, t, 'r3', { sky: g => {
    shape(g, ellipse(1480, 230, 90, 90, 48), { fill: PAL.paper, line: 4, seed: 890 });
    shape(g, ellipse(1450, 210, 20, 16, 16), { fill: PAL.paperD, line: 0, seed: 891 }); shape(g, ellipse(1510, 260, 14, 12, 14), { fill: PAL.paperD, line: 0, seed: 892 });
    for (let i = 0; i < 16; i++) sparkle(g, -100 + hash(i, 9) * 2200, 60 + hash(i, 10) * 300, 10 + 10 * hash(i, 11) + 4 * Math.sin(twos(t) * 3 + i), { fill: PAL.mustardL, rot: i });
  } });
  // left zombie reaches as the mattress drifts close; swipes empty air after the paddle
  const near = ss(seg(mx, 900, 660));
  const swipe = pulse(t, K.r3Paddle + 0.35, 0.25, 0.2, 0.8);
  zombiePairSide(ctx, t, { left: { reach: 0.4 + near * 0.6, sway: near * 0.08 - swipe * 0.1, face: t > K.r3Paddle + 0.8 ? 'sad' : 'grr' }, right: { reach: 0.3 } });
  const pd = seg(t, K.r3Paddle - BEAT * 0.7, K.r3Paddle + BEAT * 1.4);
  const paddling = pd > 0 && pd < 1;
  const dip = paddling ? (pd < 0.33 ? -ss(pd / 0.33) * 0.3 : eo((pd - 0.33) / 0.67)) : 0;
  const armF = paddling ? { a1: lerp(0.6, 1.45, Math.max(0, dip)) - (dip < 0 ? 0.4 : 0), a2: lerp(0.4, 1.3, Math.max(0, dip)) } : t > K.r3Paddle ? { a1: 1.2, a2: 0.9 } : { a1: 1.0, a2: 0.2 };
  const asleep = t < K.r3Wake;
  const pose = { x: mx, y: POOL.yW + 6, s: 0.8, face: asleep ? 'sleep' : t < K.r3Paddle + 0.6 ? 'wow' : 'neutral', armF, handF: paddling ? 'flat' : 'open', look: [-8, 0] };
  drawHerbert(ctx, pose, t);
  waterFront(ctx, t, POOL.x0, POOL.x1, POOL.yW);
  // Z z z while asleep
  if (asleep && u > 0.8) { const hp = herbToWorld(pose, herbHead(pose)); for (let i = 0; i < 3; i++) { const q = ((u * 0.6 + i / 3) % 1); text(ctx, 'z', hp[0] + 40 + q * 60, hp[1] - 60 - q * 90, { font: `${Math.round(30 + q * 26)}px Slab`, fill: PAL.paper, plate: PAL.ink, off: [3, 3], alpha: Math.sin(q * Math.PI) }); } }
  // splash on the paddle
  if (paddling && dip > 0.3) { const J = herbJoints(pose), hw = herbToWorld(pose, J.ha); for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + (i - 3) * 0.3, rr = 150 + 120 * dip; shape(ctx, ellipse(hw[0] + 40 + Math.cos(a) * rr * 1.2, POOL.yW + 40 + Math.sin(a) * rr, 7, 15, 10, 0, TAU, a + Math.PI / 2), { fill: PAL.white, line: 2.6, seed: 900 + i, grain: 0 }); } }
  ctx.restore();
  ruleStamp(ctx, t, r, ...w2s(MATX, 280, c));
  ruleHeader(ctx, t, r);
  return { focus: w2s(mx, 400, c) };
}

// ------------------------------------------------------------------ TURN: the hiss, the patch, the puffs
function inflateAt(t) {
  let k = 1 - 0.75 * ss(seg(t, K.turnHiss, K.turnHiss + 3.0));
  K.turnPuffs.forEach((tp, i) => { k += 0.25 * eo(seg(t, tp, tp + BEAT * 1.2)); });
  return clamp(k, 0, 1);
}
function sceneTurn(ctx, t, s) {
  const u = t - s.t0, r = RULES[3];
  const c = { cx: 900, cy: 470, z: 1.38 };
  ctx.save(); cam(ctx, c);
  sidePool(ctx, t, 'turn');
  zombiePairSide(ctx, t, { right: { hide: false, reach: 0.4 } });
  const inf = inflateAt(t);
  // hand choreography: eat (can) → alarm → reach to valve with the patch → slap → hose → puffs → thumbs up
  const reachV = ss(seg(t, K.turnPatch - BEAT * 1.6, K.turnPatch - BEAT * 0.2));
  const slap = pulse(t, K.turnPatch, 0.15, 0.12, 0.4);
  const hose = t > K.turnPatch + BEAT * 1.2 && t < K.turnHappy;
  const happy = t >= K.turnHappy;
  let armF, handF = 'open', prop = null, face = 'happy';
  if (t < K.turnHiss) { armF = { a1: -0.9, a2: -1.4 }; handF = 'grip'; prop = { kind: 'can', rot: 0.2 }; }
  else if (t < K.turnPatch - BEAT * 1.6) { armF = { a1: -0.6, a2: -1.1 }; handF = 'grip'; prop = { kind: 'can', rot: 0.5 }; face = 'wow'; }
  else if (!hose && !happy) { armF = { a1: lerp(0.3, 1.25, reachV) - slap * 0.05, a2: lerp(0.0, 1.05, reachV) + slap * 0.12 }; handF = t < K.turnPatch ? 'grip' : 'flat'; prop = t < K.turnPatch ? { kind: 'patch' } : null; face = 'focus'; }
  else if (hose) { armF = { a1: 0.5, a2: -1.1 }; handF = 'grip'; prop = { kind: 'hose' }; const pf = K.turnPuffs.some(tp => t > tp - 0.25 && t < tp + BEAT * 0.9); face = pf ? 'puff' : 'focus'; }
  else { armF = { a1: -0.4, a2: -1.5 }; handF = 'thumb'; face = 'happy'; }
  const pose = { x: MATX, y: POOL.yW + 6 + (1 - inf) * 10, s: 0.8, inflate: inf, face, armF, handF, prop, patch: t >= K.turnPatch ? 1 : 0, look: t > K.turnHiss && t < K.turnPatch ? [8, 6] : [0, 0] };
  drawHerbert(ctx, pose, t);
  waterFront(ctx, t, POOL.x0, POOL.x1, POOL.yW);
  // air escaping from the valve
  const [vx, vy] = herbToWorld(pose, valvePos(inf));
  if (t > K.turnHiss && t < K.turnPatch) for (let i = 0; i < 4; i++) { const q = ((u * 1.8 + i / 4) % 1); ink(ctx, [[vx - 30 - q * 120, vy - 10 - i * 8], [vx - 60 - q * 120, vy - 14 - i * 8]], 3, { seed: 920 + i, alpha: 1 - q }); }
  ctx.restore();
  // the call-out on the valve: PSSST
  const cout = t > K.turnHiss && t < K.turnPatch + 1.2;
  if (cout) callout(ctx, t, K.turnHiss + 0.05, 1500, 330, 165, g => {
    shape(g, rect(-200, -200, 400, 400), { fill: COL.mat, line: 0, off: [0, 0], grain: 0.3 });
    shape(g, ellipse(-30, 40, 46, 38, 24), { fill: PAL.white, line: 4.5, seed: 930, grain: 0 });
    if (t >= K.turnPatch) { const k = pop(t, K.turnPatch, 0.2); g.save(); g.translate(-30, 40); g.scale(k * 2.2, k * 2.2); shape(g, ellipse(0, 0, 22, 18, 24), { fill: PAL.mustardL, line: 2.6, seed: 222, grain: 0.2 }); ink(g, [[-10, -7], [10, 7]], 2, { seed: 223, taper: false }); ink(g, [[-10, 7], [10, -7]], 2, { seed: 224, taper: false }); g.restore(); }
    else text(g, 'PSSST', 10, -50, { font: '64px Slab', fill: PAL.paper, plate: PAL.ink, off: [4, 4], align: 'center', rot: -0.08 + Math.sin(twos(t) * 20) * 0.03 });
  }, COL.mat, [vx, vy] && w2s(MATX + valvePos(inf)[0] * 0.8, POOL.yW + 6 + valvePos(inf)[1] * 0.8, c));
  ruleStamp(ctx, t, r, 560, 330);
  ruleHeader(ctx, t, r);
  const pw = w2s(MATX + (valvePos(1)[0] + 26) * 0.8, POOL.yW + 6 + valvePos(1)[1] * 0.8, c);
  return { focus: pw };
}

// ------------------------------------------------------------------ PAYOFF: 40 days drawn as a pattern (camera still)
let ROSE = null;
function rose() {
  if (ROSE) return ROSE;
  // a hypotrochoid that keeps to the middle of the pool: function becomes ornament
  const pts = [], R = 7, r = 4, d = 2.6, N = 1400;
  for (let i = 0; i <= N; i++) { const a = i / N * TAU * 4; const x = (R - r) * Math.cos(a) + d * Math.cos((R - r) / r * a), y = (R - r) * Math.sin(a) - d * Math.sin((R - r) / r * a); pts.push([TOP.cx + x * 52, TOP.cy + y * 38]); }
  ROSE = pts; return ROSE;
}
function dayAt(t) { return Math.max(1, Math.min(40, 1 + Math.floor(39 * eio(seg(t, K.payDays0, K.payDays1))))); }
function scenePayoff(ctx, t, s) {
  const u = t - s.t0;
  topPool(ctx, t, PAL.avocado);
  RING.forEach(z => drawZombieTop(ctx, z.x, z.y, z.ang, 0.5, z.shirt, z.i, 0.3 + 0.3 * Math.sin(twos(t, 6) + z.i)));
  const P = rose(), prog = eio(seg(t, K.payDays0, K.payDays1));
  const sub = subpath(P, prog);
  if (sub.length > 1) {
    ink(ctx, sub, 5, { seed: 950, color: PAL.white, wob: 0.2, taper: false, breaks: 0.08 });
    dashed(ctx, sub.map(([x, y]) => [x + 6, y + 5]), 3, 10, 12, 0, PAL.coralL);
  }
  // stars at the outer lobes, as they are passed
  for (let i = 0; i < 7 * 1; i++) { const a = i / 7; if (prog > a + 0.02) { const pt = P[Math.floor(a * (P.length - 1))]; star(ctx, pt[0], pt[1], 16, { n: 8, inner: 0.4, fill: PAL.mustardL, off: [0, 0], rot: twos(t) + i }); } }
  // atom ornament at the centre once the pattern closes
  if (prog > 0.98) atom(ctx, TOP.cx, TOP.cy, 46, { color: PAL.white, w: 2.6, rot: u * 0.2, nucleus: PAL.mustard });
  const head = pointAt(P, Math.max(0.002, prog));
  drawMatTop(ctx, head.x, head.y, head.a, 0.42);
  // day counter medallion (sun icon), top-left
  const d = dayAt(t), k = pop(t, s.t0 + 0.3);
  if (k > 0) { ctx.save(); ctx.translate(180, 170); ctx.scale(k, k);
    star(ctx, 0, 0, 120, { n: 16, inner: 0.84, fill: PAL.white, off: [0, 0] });
    shape(ctx, ellipse(0, 0, 100, 100, 60), { fill: PAL.mustard, line: 5, seed: 960, grain: 0.3 });
    text(ctx, 'TAG', 0, -34, { font: '600 26px Jost', fill: PAL.ink, align: 'center', track: 6 });
    text(ctx, String(d), 0, 48, { font: '76px Slab', fill: PAL.ink, plate: PAL.white, off: [4, 4], align: 'center' });
    ctx.restore(); }
  return { focus: [head.x, head.y] };
}

// ------------------------------------------------------------------ END: the toast, the iris, the water wings
function sceneEndInner(ctx, t, s) {
  const c = { cx: 900, cy: 430, z: 1.4 };
  ctx.save(); cam(ctx, c);
  sidePool(ctx, t, 'end', { sky: g => rays(g, MATX - 140, 200, 30, 1400, PAL.white, { alpha: 0.3, rot: (t - s.t0) * 0.04 }) });
  zombiePairSide(ctx, t, { left: { reach: 0.6 }, right: { hide: true } });
  const toast = pulse(t, K.endToast, 0.3, 0.18, 0.6);
  const pose = { x: MATX, y: POOL.yW + 6, s: 0.8, face: 'happy', armF: { a1: -1.0 - toast * 0.25, a2: -1.5 - toast * 0.2 }, handF: 'grip', prop: { kind: 'can', rot: 0.1 - toast * 0.3 }, patch: 1 };
  drawHerbert(ctx, pose, t);
  waterFront(ctx, t, POOL.x0, POOL.x1, POOL.yW);
  ctx.restore();
  return { herb: w2s(MATX - 120, POOL.yW - 210, c) };
}
function gagInner(ctx, t) {
  // a zombie at the pool's edge, pulling on water wings, determined
  bg(ctx, tint(PAL.blue, 0.42));
  shape(ctx, rect(-400, 260, 3000, 600), { fill: PAL.paperD, line: 0, off: [0, 0] });
  shape(ctx, rect(1470, 280, 600, 600), { fill: COL.water, line: 0, off: [0, 0] });
  ink(ctx, [[1470, 280], [2000, 280]], 3.4, { seed: 970 });
  const k = ss(seg(t, K.endGag + 0.2, K.endGag + 0.9));
  drawZombie(ctx, 1330, 262, { s: 1.0, dir: 1, reach: 0.15, shirt: COL.zshirts[2], face: 'grim', wings: k, sway: 0.02 });
}
function sceneEnd(ctx, t, s) {
  const u = t - s.t0;
  if (t >= K.endClose1) {
    bg(ctx, PAL.paper);
    rays(ctx, W / 2, H / 2 - 20, 30, 1400, PAL.paperD, { alpha: 0.6, rot: u * 0.03 });
    const k = pop(t, K.endClose1 + 0.1, 0.35);
    if (k > 0) { ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(k, k); text(ctx, 'Ende', 0, 40, { font: '700 170px Oleo', fill: PAL.coral, plate: PAL.ink, off: [6, 5], align: 'center', rot: -0.04 }); ctx.restore();
      star(ctx, W / 2 - 300, H / 2 - 40, 30, { n: 8, fill: PAL.mustard, rot: twos(t) }); star(ctx, W / 2 + 300, H / 2 - 40, 30, { n: 8, fill: PAL.mustard, rot: -twos(t) }); }
    return {};
  }
  const r = sceneEndInner(ctx, t, s);
  // iris closes on Herbert, then a second circle opens on the gag; both close on the beat
  const kc = eio(seg(t, K.endIris, K.endIris1)), kz = eio(seg(t, K.endClose, K.endClose1));
  if (kc > 0) {
    const cx = lerp(W / 2, r.herb[0], kc), cy = lerp(H / 2, r.herb[1], kc), R = lerp(1250, 250, kc) * (1 - kz);
    const g2 = { x: 1460, y: 560, R: 260 * back(seg(t, K.endGag, K.endGag + 0.3), 1.6) * (1 - kz) };
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, Math.max(R, 0.01), 0, TAU, true);
    if (g2.R > 0) { ctx.moveTo(g2.x + g2.R, g2.y); ctx.arc(g2.x, g2.y, g2.R, 0, TAU, true); }
    ctx.fillStyle = PAL.ink; ctx.fill('evenodd'); ctx.restore();
    if (R > 1) ink(ctx, ellipse(cx, cy, R, R, 90), 7, { closed: true, seed: 975, color: PAL.ink });
    if (g2.R > 1) {
      ctx.save(); ctx.beginPath(); ctx.arc(g2.x, g2.y, g2.R, 0, TAU); ctx.clip();
      ctx.translate(g2.x - 1380, g2.y + 70); gagInner(ctx, t); ctx.restore();
      shape(ctx, ellipse(g2.x, g2.y, g2.R, g2.R, 72), { fill: null, line: 6, seed: 976 });
    }
  }
  return {};
}

// ------------------------------------------------------------------ renderer + transitions
const SCN = { hook: sceneHook, title: sceneTitle, r1: sceneR1, r2: sceneR2, r3: sceneR3, turn: sceneTurn, payoff: scenePayoff, end: sceneEnd };
export function section(t) { return SEC.find(s => t >= s.t0 && t < s.t1) || SEC[SEC.length - 1]; }
function draw(ctx, t, s) { ctx.save(); const r = SCN[s.id](ctx, t, s) || {}; ctx.restore(); return r; }
// transition into each section: [kind, duration]
const TRANS = { title: ['wipeUp', 0.35], r1: ['wipeL', 0.35], r2: ['wipeR', 0.35], r3: ['wipeL', 0.35], turn: ['cut', 0], payoff: ['iris', 0.5], end: ['wipeR', 0.35] };
export function renderFilm(ctx, t, Q) {
  setClock(t);
  const s = section(t), pv = SEC[s.i - 1], tr = TRANS[s.id];
  if (s.id === 'hook') {
    // iris opens on the pool
    const k = eio(seg(t, 0.1, 0.9));
    bg(ctx, PAL.ink);
    ctx.save(); ctx.beginPath(); ctx.arc(W / 2, H / 2, Math.max(1, k * 1200), 0, TAU); ctx.clip(); draw(ctx, t, s); ctx.restore();
    if (k < 1) ink(ctx, ellipse(W / 2, H / 2, k * 1200, k * 1200, 90), 7, { closed: true, seed: 980 });
  } else if (tr && tr[0] !== 'cut' && t < s.t0 + tr[1]) {
    const k = eio(seg(t, s.t0, s.t0 + tr[1]));
    if (tr[0] === 'iris') {
      const f = draw(ctx, pv.t1 - 1e-3, pv).focus || [W / 2, H / 2];
      const cx = lerp(f[0], W / 2, k), cy = lerp(f[1], H / 2, k), r = lerp(30, 1250, k * k);
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.clip(); draw(ctx, Math.max(t, s.t0 + 1e-3), s); ctx.restore();
      ink(ctx, ellipse(cx, cy, r, r, 90), 7, { closed: true, seed: 981 });
    } else {
      draw(ctx, pv.t1 - 1e-3, pv);
      ctx.save(); ctx.beginPath();
      let edge;
      if (tr[0] === 'wipeUp') { ctx.rect(0, H * (1 - k), W, H); edge = [[-10, H * (1 - k)], [W + 10, H * (1 - k)]]; }
      else if (tr[0] === 'wipeL') { ctx.rect(W * (1 - k), 0, W, H); edge = [[W * (1 - k), -10], [W * (1 - k), H + 10]]; }
      else { ctx.rect(0, 0, W * k, H); edge = [[W * k, -10], [W * k, H + 10]]; }
      ctx.clip(); draw(ctx, Math.max(t, s.t0 + 1e-3), s); ctx.restore();
      ink(ctx, edge, 6, { seed: 982 });
    }
  } else draw(ctx, t, s);
  paperFinish(ctx, W, H, 1);
  if (!(Q && Q.has('nosubs'))) subtitle(ctx, t);
}

// ------------------------------------------------------------------ texts for readcheck
export function texts(t) {
  const out = [], s = section(t);
  for (const r of RULES) { const t0 = ruleT0(r) + BEAT * 0.9 + 0.35, sec = S(r.sec); if (t >= t0 && t < sec.t1 && s.id === r.sec) out.push({ id: 'hdr' + r.n, text: `REGEL ${r.n} VON 4 ${r.title}`, x0: 70, y0: 70, x1: 1300, y1: 200 }); }
  if (s.id === 'title' && t > s.t0 + 1.45) out.push({ id: 'title', text: 'Überleben leicht gemacht Die Luftmatratzen-Methode', x0: 300, y0: 250, x1: 1620, y1: 600 });
  if (t >= K.r1Arrow80 + 0.6 && s.id === 'r1') out.push({ id: 'd80', text: '80 cm', x0: 200, y0: 200, x1: 500, y1: 360 });
  if (t >= K.r1Arrow25 + 0.6 && s.id === 'r1') out.push({ id: 'd25', text: '2,5 m', x0: 300, y0: 650, x1: 800, y1: 800 });
  if (t >= K.r2Tag + 0.3 && s.id === 'r2') out.push({ id: 'tag2', text: 'Dosenpfirsiche · 40 Tage', x0: 1100, y0: 540, x1: 1900, y1: 640 });
  if (t >= K.turnHiss + 0.4 && t < K.turnPatch && s.id === 'turn') out.push({ id: 'pssst', text: 'PSSST', x0: 1350, y0: 180, x1: 1650, y1: 480, pass: true });
  if (s.id === 'payoff') out.push({ id: 'day' + dayAt(t), text: 'TAG ' + dayAt(t), x0: 60, y0: 50, x1: 300, y1: 290, pass: true });
  if (t >= K.endClose1 + 0.45) out.push({ id: 'ende', text: 'Ende', x0: 600, y0: 380, x1: 1320, y1: 640 });
  return out;
}

// ------------------------------------------------------------------ sound events (the mixer reads these)
let EVS = [];
export function events() { return EVS; }
const ev = (t, type, o = {}) => EVS.push({ t: +t.toFixed(4), type, ...o });
function buildEvents() {
  EVS = [];
  SEC.forEach(s => ev(s.t0, 'section', { id: s.id, bar: s.b0 }));
  ev(0.1, 'iris');
  ev(S('title').t0, 'swish'); ev(S('title').t0 + 1.1, 'pop');
  ['r1', 'r2', 'r3', 'end'].forEach(id => ev(S(id).t0, 'swish'));
  RULES.forEach(r => ev(ruleT0(r) + 0.12, 'stamp', { n: r.n }));
  ev(K.r1Lunge - 0.35, 'groan', { pan: -0.6 }); ev(K.r1Lunge, 'swipe', { pan: -0.6 });
  ev(K.r1Arrow80, 'slide'); ev(K.r1Arrow25, 'slide', { up: 1 });
  ev(K.r1Wave, 'splash', { small: 1 });
  K.r2Pulls.forEach((tp, i) => ev(tp, 'pull', { i }));
  ev(K.r2Tok, 'tok'); ev(K.r2Call, 'pop'); ev(K.r2Tag, 'pop');
  ev(S('r3').t0 + 2, 'crickets', { dur: S('r3').t1 - S('r3').t0 - 2 });
  ev(K.r3DriftB - 2.2, 'groan', { pan: -0.7, near: 1 });
  ev(K.r3Wake, 'gasp'); ev(K.r3Paddle, 'splash'); ev(K.r3Paddle + 0.35, 'swipe', { pan: -0.6 });
  ev(S('turn').t0, 'silence', { dur: K.turnHiss - S('turn').t0 });
  ev(K.turnHiss, 'hiss', { dur: K.turnPatch - K.turnHiss });
  ev(K.turnPatch, 'slap');
  K.turnPuffs.forEach((tp, i) => ev(tp, 'puff', { i }));
  ev(K.turnHappy, 'squeak');
  ev(S('payoff').t0, 'iris');
  for (let d = 2; d <= 40; d++) { // one pip per day as the counter turns
    const target = (d - 1) / 39; let lo = 0, hi = 1; for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; if (eio(m) < target) lo = m; else hi = m; }
    ev(lerp(K.payDays0, K.payDays1, hi), 'tick', { d });
  }
  ev(K.endToast, 'clink');
  ev(K.endIris, 'iris'); ev(K.endGag, 'pop'); ev(K.endGag + 0.3, 'squeak', { wings: 1 });
  ev(K.endClose, 'iris'); ev(K.endClose1, 'snap');
}

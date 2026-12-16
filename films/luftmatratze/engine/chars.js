// Cast for "Die Luftmatratzen-Methode": Herbert (reclining on his air mattress), the mattress (the "product",
// always tomato red), the zombies, the pool (side cutaway and top view), the cool box and a peach can.
// Limited animation: bodies are held drawings; only arms, hands, eyes, mouth and props move.
import { PAL, shape, ink, ellipse, spline, xform, move, rrect, rect, TAU, clamp, lerp, reg, path, text, twos, hash, star, sparkle } from './toon.js';

export const COL = {
  mat: '#D9573A', matD: '#A93C25', matL: '#EE8B70',
  shirt: PAL.mustard, shirtD: PAL.mustardD,
  shorts: '#7F9CC0', shortsD: '#5B789E',
  zskin: '#A9B87A', zskinD: '#7F8F52', zshirts: ['#6E4A6B', '#5B789E', '#A8704A', '#8C6D5A'],
  water: '#3FA7A0', waterD: '#257A74', waterL: '#8ACFC6',
  tile: '#FBF6EA', can: '#E8903A', canD: '#B8652B',
};

// ---------------------------------------------------------------- glove hand (four fingers), lifted from the style engine
export function drawHand(ctx, x, y, a, kind = 'open', side = 1, k = 1, skin = PAL.skin) {
  const parts = [], seps = [];
  const E = (cx, cy, rx, ry, rot = 0) => parts.push(ellipse(cx, cy, rx, ry, 18, 0, TAU, rot));
  E(12, 0, 15, 13.5);
  if (kind === 'open') {
    [-0.62, 0, 0.62].forEach(r => E(12 + Math.cos(r) * 25, Math.sin(r) * 25, 12, 5, r));
    E(4, -15 * side, 10, 5, -1.35 * side);
  } else if (kind === 'flat') {
    [-10, 0, 10].forEach((dy, i) => E(34 + (i === 1 ? 3 : 0), dy, 13, 4.8));
    E(10, -15 * side, 9, 5, -0.9 * side);
    seps.push([[24, -5], [40, -5]], [[24, 5], [40, 5]]);
  } else if (kind === 'point') {
    E(38, -5 * side, 19, 4.8); E(25, 5 * side, 7, 6); E(20, 11 * side, 6, 5.5); E(8, -14 * side, 8.5, 5, -1.0 * side);
  } else if (kind === 'thumb') {
    E(26, -2, 6.5, 6.5); E(27, 7, 6.5, 6.5); E(24, 15, 6, 6); E(10, -22 * side, 14, 5.5, -1.45 * side);
  } else { E(26, -8, 6.5, 6.5); E(28, 1, 6.5, 6.5); E(25, 10, 6, 6); E(12, -14 * side, 9, 5.5, -0.4 * side); seps.push([[22, -3.5], [30, -3.5]], [[22, 5.5], [29, 5.5]]); }
  const P = parts.map(p => xform(p, x, y, a, k));
  ctx.save(); ctx.strokeStyle = PAL.ink; ctx.lineWidth = 6 * k; ctx.lineJoin = 'round';
  for (const p of P) { path(ctx, p); ctx.stroke(); }
  const o = reg(77, 0.6); ctx.fillStyle = skin;
  for (const p of P) { path(ctx, move(p, o[0] * 0.5, o[1] * 0.5)); ctx.fill(); }
  ctx.lineWidth = 2.4 * k; ctx.lineCap = 'round';
  for (const s2 of seps) { const q = xform(s2, x, y, a, k); ctx.beginPath(); ctx.moveTo(...q[0]); ctx.lineTo(...q[1]); ctx.stroke(); }
  ctx.restore();
}

// ---------------------------------------------------------------- the air mattress, side view
// (x,y) = centre of the waterline. o: { s, inflate 0..1 (1 = full), patch 0..1, valveOpen }
export const MAT = { L: 560, H: 56 };
export function matTop(inflate = 1) { return -(14 + (MAT.H - 14) * (0.45 + 0.55 * inflate)); }
export function valvePos(inflate = 1) { return [-96, matTop(inflate) * 0.5 + 6]; }
export function drawMattress(ctx, x, y, o = {}) {
  const s = o.s ?? 1, inf = o.inflate ?? 1, top = matTop(inf), sag = (1 - inf) * 16;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const L = MAT.L / 2;
  // body: a long pillow with a raised head chamber at the left
  const pts = spline([[-L, top * 1.35], [-L + 70, top * 1.55], [-L + 110, top * 1.05], [-40, top + sag], [120, top + sag * 0.7], [L - 20, top * 1.02], [L, top * 0.55], [L, 10], [L - 30, 16], [-L + 30, 16], [-L, 8]], true, 6);
  shape(ctx, pts, { fill: COL.mat, line: 4.5, seed: 210, grain: 0.3, breaks: 0.15,
    shade: [{ pts: [[-L - 20, 2], [L + 20, 2], [L + 20, 30], [-L - 20, 30]], color: COL.matD, alpha: 0.75 }] });
  // chamber seams
  for (let i = 0; i < 6; i++) {
    const cx = -L + 130 + i * 72, yt = top + sag * (0.6 + 0.4 * Math.sin(i)) + 8;
    ink(ctx, [[cx, yt], [cx + 2, 6]], 2.6, { seed: 211 + i, color: COL.matD, taper: true });
  }
  // highlight dashes on the top
  ink(ctx, spline([[-L + 140, top + sag + 10], [0, top + sag + 8], [L - 60, top + 12]], false, 6), 3, { seed: 220, color: COL.matL, breaks: 0.4, taper: true });
  // valve on the front face
  const [vx, vy] = valvePos(inf);
  shape(ctx, ellipse(vx, vy, 11, 9, 14), { fill: PAL.white, line: 3, seed: 221, grain: 0 });
  if (o.patch > 0) {
    const k = o.patch;
    ctx.save(); ctx.translate(vx + 26, vy - 2); ctx.scale(k, k);
    shape(ctx, ellipse(0, 0, 22, 18, 24), { fill: PAL.mustardL, line: 3.2, seed: 222, grain: 0.2 });
    ink(ctx, [[-10, -7], [10, 7]], 2.4, { seed: 223, taper: false }); ink(ctx, [[-10, 7], [10, -7]], 2.4, { seed: 224, taper: false });
    ctx.restore();
  }
  ctx.restore();
}

// ---------------------------------------------------------------- Herbert, reclining on the mattress (faces right)
// pose: { x, y (waterline centre of the mattress), s, inflate, face, blink, look:[dx,dy],
//         armF:{a1,a2}, handF, armB:'head'|{a1,a2}, handB, prop:{kind:'can'|'rope'|'hose', ...}, leg (0..1 knee lift) }
const UA = 82, FA = 74;
const HIP = [-30, -14], SHO = [-150, -150];
export function herbJoints(pose) {
  const top = matTop(pose.inflate ?? 1);
  const dy = top + 4;
  const sh = [SHO[0] + 34, SHO[1] + dy + 6];
  const arm = pose.armF || { a1: 1.0, a2: 0.2 };
  const el = [sh[0] + Math.cos(arm.a1) * UA, sh[1] + Math.sin(arm.a1) * UA];
  const ha = [el[0] + Math.cos(arm.a2) * FA, el[1] + Math.sin(arm.a2) * FA];
  return { sh, el, ha, a2: arm.a2, dy };
}
export function herbToWorld(pose, p) { const s = pose.s ?? 1; return [pose.x + p[0] * s, pose.y + p[1] * s]; }
export function herbHead(pose) { const dy = matTop(pose.inflate ?? 1) + 4; return [-176, -250 + dy]; }

function limb(ctx, P, w, col, seed) {
  ink(ctx, P, w + 8, { seed, taper: false, wob: 0.08 });
  const o = reg(seed, 1);
  ink(ctx, move(P, o[0] * 0.5, o[1] * 0.5), w, { seed: seed + 1, taper: false, wob: 0.05, color: col });
}
function armDraw(ctx, J, hand, side, seed, sleeve = true) {
  const mid = [(J.sh[0] + J.el[0]) / 2, (J.sh[1] + J.el[1]) / 2];
  limb(ctx, [J.sh, mid, J.el, J.ha], 17, PAL.skin, seed);
  if (sleeve) limb(ctx, [J.sh, [lerp(J.sh[0], J.el[0], 0.55), lerp(J.sh[1], J.el[1], 0.55)]], 26, COL.shirt, seed + 3);
  drawHand(ctx, J.ha[0], J.ha[1], J.a2, hand, side, 0.95);
}

export function drawHerbert(ctx, pose, t = 0) {
  const s = pose.s ?? 1, inf = pose.inflate ?? 1;
  drawMattress(ctx, pose.x, pose.y, { s, inflate: inf, patch: pose.patch });
  ctx.save(); ctx.translate(pose.x, pose.y); ctx.scale(s, s);
  const dy = matTop(inf) + 4;
  ctx.translate(0, dy);
  // back arm: tucked behind the head (held drawing)
  if (pose.armB !== 'none') {
    const sh = [SHO[0] - 6, SHO[1] + 4], el = [-238, -236], ha = [-196, -262];
    limb(ctx, [sh, el], 17, PAL.skin, 300); limb(ctx, [sh, [lerp(sh[0], el[0], .5), lerp(sh[1], el[1], .5)]], 26, COL.shirt, 303);
    limb(ctx, [el, ha], 17, PAL.skin, 306);
  }
  // legs: back leg straight, front leg with a lifted knee
  const kl = pose.leg ?? 0.6;
  const footB = [214, -12], kneeF = [70, -40 - 40 * kl], footF = [196, -22 + 6 * kl];
  limb(ctx, [[HIP[0] + 30, HIP[1] + 4], [100, -14], footB], 26, PAL.skin, 310);
  shape(ctx, spline([[footB[0] - 6, footB[1] - 16], [footB[0] + 14, footB[1] - 22], [footB[0] + 30, footB[1] - 4], [footB[0] + 6, footB[1] + 10]], true, 4), { fill: PAL.skin, line: 3.4, seed: 312, grain: 0 });
  limb(ctx, [[HIP[0] + 20, HIP[1] - 10], kneeF, footF], 28, PAL.skin, 314);
  shape(ctx, spline([[footF[0] - 6, footF[1] - 16], [footF[0] + 16, footF[1] - 24], [footF[0] + 32, footF[1] - 6], [footF[0] + 6, footF[1] + 10]], true, 4), { fill: PAL.skin, line: 3.4, seed: 316, grain: 0 });
  // shorts
  shape(ctx, spline([[-90, -6], [-60, -64], [10, -78], [lerp(HIP[0] + 20, kneeF[0], 0.72), lerp(HIP[1] - 10, kneeF[1], 0.72) - 24], [lerp(HIP[0] + 20, kneeF[0], 0.78) + 18, lerp(HIP[1] - 10, kneeF[1], 0.78) + 4], [60, -2], [0, 6]], true, 5),
    { fill: COL.shorts, line: 4, seed: 318, grain: 0.3, shade: [{ pts: [[-100, -20], [80, -20], [80, 10], [-100, 10]], color: COL.shortsD, alpha: 0.6 }] });
  // torso (shirt), propped up on the head chamber
  const torso = spline([[-70, -4], [-198, -98], [-200, -170], [-150, -196], [-104, -176], [-40, -104], [0, -58], [-10, -8]], true, 6);
  shape(ctx, torso, { fill: COL.shirt, line: 4.2, seed: 320, grain: 0.35, breaks: 0.18,
    shade: [{ pts: [[-230, -120], [-120, -40], [-80, 20], [-240, 20]], color: COL.shirtD, alpha: 0.55 }] });
  // shirt print: little boomerangs
  [[-120, -120], [-70, -70], [-150, -70]].forEach(([bx, by], i) => ink(ctx, spline([[bx - 10, by + 4], [bx, by - 6], [bx + 10, by + 2]], false, 4), 3.2, { seed: 330 + i, color: PAL.coral, taper: false }));
  // collar
  shape(ctx, [[-170, -186], [-138, -180], [-150, -158]], { fill: PAL.white, line: 3, seed: 334, grain: 0 });
  shape(ctx, [[-136, -182], [-112, -168], [-130, -152]], { fill: PAL.white, line: 3, seed: 335, grain: 0 });
  // head
  drawHerbHead(ctx, -176, -250, pose, t);
  // front arm + prop
  const J = herbJoints(pose); J.sh[1] -= dy; J.el[1] -= dy; J.ha[1] -= dy;
  const pr = pose.prop;
  if (pr && pr.kind === 'hose') {
    // a thin valve tube from the valve up to the mouth
    const [vx, vy] = valvePos(inf), m = [-134, -232];
    ink(ctx, spline([[vx, vy - dy], [vx - 30, vy - dy - 60], [J.ha[0] + 10, J.ha[1]], m], false, 8), 6, { seed: 340, taper: false, color: PAL.ink });
    ink(ctx, spline([[vx, vy - dy], [vx - 30, vy - dy - 60], [J.ha[0] + 10, J.ha[1]], m], false, 8), 3, { seed: 341, taper: false, color: PAL.white });
  }
  armDraw(ctx, J, pose.handF || 'open', -1, 350);
  if (pr && pr.kind === 'can') drawCan(ctx, J.ha[0] + 24, J.ha[1] - 18, 0.8, pr.rot ?? 0);
  if (pr && pr.kind === 'patch') {
    ctx.save(); ctx.translate(J.ha[0] + 30, J.ha[1]);
    shape(ctx, ellipse(0, 0, 22, 18, 24), { fill: PAL.mustardL, line: 3.2, seed: 222, grain: 0.2 });
    ctx.restore();
  }
  ctx.restore();
}

function drawHerbHead(ctx, hx, hy, pose, t) {
  const face = pose.face || 'neutral', blink = pose.blink ?? 0, look = pose.look || [0, 0];
  ctx.save(); ctx.translate(hx, hy);
  // neck
  shape(ctx, rect(18, 44, 30, 36), { fill: PAL.skin, line: 0, seed: 360, grain: 0 });
  // back-of-head fringe (bald on top)
  shape(ctx, spline([[-58, -10], [-64, 22], [-50, 52], [-26, 60], [-30, 30], [-40, 0]], true, 5), { fill: PAL.hair, line: 0, seed: 361, grain: 0.3 });
  // ONE outline from the brow round the skull to the nose tip
  const chain = [[52, -8], [50, -32], [34, -58], [-6, -72], [-44, -56], [-62, -16], [-58, 26], [-38, 56], [-8, 70], [24, 68], [42, 56], [48, 38], [54, 22]];
  const head = [...spline(chain, false, 6), [96, 8]];
  const cheek = face === 'puff' ? 1 : 0;
  if (cheek) { head.splice(head.length - 14, 0, [50, 50], [62, 40]); }
  shape(ctx, head, { fill: PAL.skin, line: 4, seed: 362, grain: 0.15, breaks: 0.12 });
  if (cheek) shape(ctx, ellipse(30, 40, 30, 24, 20), { fill: PAL.skin, line: 3.4, seed: 363, grain: 0.1, breaks: 0.2 });
  // three hairs on top
  [[-20, -70, -30, -92, -12, -100], [-4, -72, 0, -98, 16, -104], [12, -70, 26, -92, 40, -94]].forEach((h, i) =>
    ink(ctx, spline([[h[0], h[1]], [h[2], h[3]], [h[4], h[5]]], false, 5), 3.2, { seed: 364 + i, taper: true }));
  // sunglasses pushed up on the forehead
  ink(ctx, [[-30, -50], [56, -48]], 3.4, { seed: 368, taper: false });
  shape(ctx, rrect(2, -62, 26, 20, 8), { fill: PAL.ink, line: 0, seed: 369, grain: 0, off: [0, 0] });
  shape(ctx, rrect(32, -60, 22, 18, 7), { fill: PAL.ink, line: 0, seed: 370, grain: 0, off: [0, 0] });
  // ear
  shape(ctx, ellipse(-28, 12, 11, 15, 14), { fill: PAL.skin, line: 3.4, seed: 371, grain: 0 });
  ink(ctx, spline([[-30, 4], [-24, 12], [-30, 20]], false, 4), 2.4, { seed: 372 });
  // eyes + brows
  [[10, -10], [40, -12]].forEach(([x, y], i) => eye(ctx, x + look[0], y + look[1], face, blink, i, i ? 0.78 : 1));
  // mouth
  mouth(ctx, 40, 44, face);
  shape(ctx, ellipse(-4, 30, 11, 7.5, 14), { fill: PAL.pink, line: 0, grain: 0, seed: 374, alpha: 0.85 });
  // stubble dots
  for (let i = 0; i < 7; i++) shape(ctx, ellipse(8 + (i % 4) * 9, 56 + Math.floor(i / 4) * 7, 1.6, 1.6, 6), { fill: PAL.inkSoft, line: 0, grain: 0, off: [0, 0], alpha: 0.6 });
  ctx.restore();
}
function eye(ctx, x, y, face, blink, i, sx = 1) {
  if (face === 'happy' || face === 'sleep' || blink > 0.5 || face === 'puff') {
    const up = face === 'happy';
    ink(ctx, up ? [[x - 8 * sx, y + 3], [x, y - 5], [x + 8 * sx, y + 3]] : face === 'sleep' ? [[x - 8 * sx, y - 1], [x, y + 4], [x + 8 * sx, y - 1]] : [[x - 8 * sx, y], [x + 8 * sx, y]], 4, { seed: 380 + i, taper: false });
  } else {
    const r = face === 'wow' ? 9 : 6.8;
    if (face === 'wow') shape(ctx, ellipse(x, y, r * 1.2 * sx, r * 1.5, 14), { fill: PAL.white, line: 2.6, line: 2.6, seed: 384 + i, grain: 0, off: [0, 0] });
    shape(ctx, ellipse(x + (face === 'wow' ? 2 : 0), y, r * 0.7 * sx, r * (face === 'wow' ? 0.8 : 1.3), 14), { fill: PAL.ink, line: 0, grain: 0, off: [0, 0] });
    if (face !== 'wow') shape(ctx, ellipse(x + 1.5, y - 3.5, 2.2, 2.6, 8), { fill: PAL.white, line: 0, grain: 0, off: [0, 0] });
  }
  const by = face === 'wow' ? y - 26 : face === 'focus' ? y - 13 : y - 19, tilt = face === 'focus' ? (i ? -3 : 3) : face === 'sleep' ? 2 : 0;
  ink(ctx, [[x - 9 * sx, by + tilt], [x + 9 * sx, by - tilt - 2]], 3.4, { seed: 390 + i, taper: true });
}
function mouth(ctx, x, y, face) {
  if (face === 'happy') shape(ctx, spline([[x - 18, y - 6], [x + 10, y - 10], [x + 4, y + 10], [x - 12, y + 9]], true, 6), { fill: PAL.coralD, line: 3.2, seed: 395, grain: 0, breaks: 0 });
  else if (face === 'wow') shape(ctx, ellipse(x - 2, y + 2, 8, 11, 16), { fill: PAL.coralD, line: 3.2, seed: 396, grain: 0, breaks: 0 });
  else if (face === 'puff') shape(ctx, ellipse(x + 8, y - 2, 4, 4, 10), { fill: PAL.coralD, line: 2.6, seed: 397, grain: 0, breaks: 0 });
  else if (face === 'sleep') shape(ctx, ellipse(x - 2, y + 2, 5, 6, 12), { fill: PAL.coralD, line: 2.6, seed: 398, grain: 0, breaks: 0 });
  else if (face === 'focus') ink(ctx, [[x - 12, y + 2], [x + 8, y - 2]], 3.4, { seed: 399 });
  else ink(ctx, spline([[x - 14, y - 2], [x - 2, y + 4], [x + 8, y - 3]], false, 5), 3.4, { seed: 400 });
}

// ---------------------------------------------------------------- props
export function drawCan(ctx, x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  shape(ctx, rrect(-22, -32, 44, 64, 6), { fill: PAL.chrome, line: 3.4, seed: 410, grain: 0.1 });
  shape(ctx, rect(-22, -20, 44, 40), { fill: COL.can, line: 0, seed: 411, grain: 0.3 });
  shape(ctx, ellipse(0, 0, 11, 10, 14), { fill: PAL.mustardL, line: 2.4, seed: 412, grain: 0 });
  shape(ctx, ellipse(3, -8, 6, 3, 8, 0, TAU, -0.5), { fill: PAL.avocado, line: 0, seed: 413, grain: 0 });
  ctx.restore();
}
export function drawCooler(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(o.rot ?? 0);
  shape(ctx, rrect(-90, -96, 180, 104, 14), { fill: PAL.white, line: 4.2, seed: 420, grain: 0.25, shade: [{ pts: [[40, -110], [100, -110], [100, 20], [40, 20]], color: PAL.paperD }] });
  shape(ctx, rrect(-98, -118, 196, 30, 10), { fill: '#3B6FA0', line: 4, seed: 421, grain: 0.3 });
  ink(ctx, spline([[-40, -118], [-30, -140], [30, -140], [40, -118]], false, 6), 6, { seed: 422, taper: false });
  ink(ctx, [[-60, -60], [60, -60]], 3, { seed: 423, color: PAL.paperDD, taper: false });
  // a ring on the side for the rope
  ink(ctx, ellipse(-92, -54, 10, 12, 18), 3.4, { closed: true, seed: 424 });
  ctx.restore();
  return [x - 92 * s, y - 54 * s];
}

// ---------------------------------------------------------------- zombies
// side view: feet at (0,0), faces dir (+1 right). o: { s, dir, sway (rad), reach 0..1, shirt, face:'grr'|'sad'|'grim', wings 0..1, armUp }
export function drawZombie(ctx, x, y, o = {}) {
  const s = o.s ?? 1, dir = o.dir ?? 1, shirt = o.shirt || COL.zshirts[0];
  ctx.save(); ctx.translate(x, y); ctx.scale(s * dir, s); ctx.rotate(o.sway ?? 0);
  // shadow
  ctx.save(); ctx.globalAlpha = 0.16; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(10, 2, 70, 9, 0, 0, TAU); ctx.fill(); ctx.restore();
  const reach = o.reach ?? 0;
  // back arm
  const shB = [-8, -330], shF = [22, -328];
  const armPts = (sh, k, dropA) => { const a = -0.08 - reach * 0.12 + dropA; const el = [sh[0] + Math.cos(a) * (92 + 26 * reach * k), sh[1] + Math.sin(a) * 80]; const ha = [el[0] + Math.cos(a + 0.12) * (84 + 30 * reach * k), el[1] + Math.sin(a + 0.12) * 84]; return { sh, el, ha, a: a + 0.25 }; };
  const AB = armPts(shB, 0.7, -0.12), AF = armPts(shF, 1, 0.06);
  const zarm = (A, seed) => {
    limb(ctx, [A.sh, A.el, A.ha], 18, COL.zskin, seed);
    limb(ctx, [A.sh, [lerp(A.sh[0], A.el[0], 0.7), lerp(A.sh[1], A.el[1], 0.7)]], 30, shirt, seed + 3);
    if (o.wings) { ctx.save(); const k = o.wings; ctx.translate(lerp(A.sh[0], A.el[0], 0.5), lerp(A.sh[1], A.el[1], 0.5) - 4); ctx.scale(k * 1.5, k * 1.5);
      shape(ctx, rrect(-30, -30, 60, 54, 24), { fill: PAL.mustard, line: 4, seed: seed + 6, grain: 0.2 });
      ink(ctx, [[-10, -26], [-10, 20]], 2.4, { seed: seed + 7, color: PAL.mustardD, taper: false }); ctx.restore(); }
    drawHand(ctx, A.ha[0], A.ha[1], A.a, 'open', 1, 0.95, COL.zskin);
  };
  zarm(AB, 500);
  // legs: stiff, ragged trousers
  [[-34, 0], [12, 0]].forEach(([lx], i) => {
    shape(ctx, [[lx, -220], [lx + 40, -220], [lx + 38, -30], [lx + 30, -22], [lx + 22, -32], [lx + 12, -22], [lx + 2, -30]], { fill: '#5A5148', line: 3.8, seed: 510 + i, grain: 0.3 });
    shape(ctx, rect(lx + 10, -30, 20, 18), { fill: COL.zskin, line: 0, seed: 512 + i, grain: 0 });
    shape(ctx, spline([[lx + 2, -14], [lx + 34, -16], [lx + 58, -6], [lx + 54, 0], [lx + 2, 0]], true, 4), { fill: PAL.ink, line: 0, off: [0, 0], grain: 0 });
  });
  // torso with a torn hem
  shape(ctx, [[-44, -340], [44, -344], [52, -260], [46, -212], [30, -226], [16, -206], [0, -224], [-14, -204], [-30, -222], [-46, -208], [-50, -270]],
    { fill: shirt, line: 4, seed: 520, grain: 0.4, breaks: 0.2, shade: [{ pts: [[20, -350], [70, -350], [70, -190], [24, -190]], color: PAL.ink, alpha: 0.18 }] });
  ink(ctx, [[-20, -300], [-6, -280], [-22, -262]], 2.6, { seed: 521, color: PAL.ink, taper: true });
  // head: a squarish egg, flat top, droopy
  ctx.save(); ctx.translate(14, -404); ctx.rotate(0.12);
  shape(ctx, rect(-14, 40, 30, 30), { fill: COL.zskin, line: 0, seed: 530, grain: 0 });
  const head = [...spline([[44, -6], [40, -40], [10, -58], [-30, -52], [-50, -18], [-48, 24], [-30, 50], [4, 58], [32, 50], [44, 30], [48, 14]], false, 6), [70, 6]];
  shape(ctx, head, { fill: COL.zskin, line: 4, seed: 531, grain: 0.3, breaks: 0.12, shade: [{ pts: [[-60, 20], [60, 20], [60, 70], [-60, 70]], color: COL.zskinD, alpha: 0.45 }] });
  // tufts
  [[-30, -50, -42, -70], [-8, -56, -6, -80], [14, -54, 26, -72]].forEach((h, i) => ink(ctx, [[h[0], h[1]], [h[2], h[3]]], 3.4, { seed: 532 + i, taper: true }));
  // eyes: one big, one small, heavy lids
  const f = o.face || 'grr';
  shape(ctx, ellipse(8, -12, 12, 12, 16), { fill: PAL.white, line: 3, seed: 535, grain: 0 });
  shape(ctx, ellipse(11, -10, 3.6, 3.6, 8), { fill: PAL.ink, line: 0, seed: 536, grain: 0, off: [0, 0] });
  shape(ctx, ellipse(38, -10, 6.5, 7, 12), { fill: PAL.white, line: 2.6, seed: 537, grain: 0 });
  shape(ctx, ellipse(40, -9, 2.4, 2.4, 8), { fill: PAL.ink, line: 0, seed: 538, grain: 0, off: [0, 0] });
  const bt = f === 'sad' ? -1 : f === 'grim' ? 1.4 : 1;
  ink(ctx, [[-6, -26 - 6 * bt], [20, -24 + 4 * bt]], 4, { seed: 539, taper: false });
  ink(ctx, [[30, -22 + 3 * bt], [46, -24 - 3 * bt]], 3.6, { seed: 540, taper: false });
  // mouth
  if (f === 'grim') ink(ctx, [[14, 30], [44, 26]], 3.6, { seed: 541, taper: false });
  else shape(ctx, spline([[12, 22], [40, 20], [38, 40], [18, 42]], true, 5), { fill: '#4A2A2A', line: 3, seed: 542, grain: 0 });
  if (f !== 'grim') { shape(ctx, rect(20, 21, 7, 7), { fill: PAL.white, line: 0, seed: 543, grain: 0, off: [0, 0] }); }
  // ear + stitch
  shape(ctx, ellipse(-26, 6, 10, 14, 14), { fill: COL.zskin, line: 3.2, seed: 544, grain: 0 });
  ink(ctx, [[-40, -30], [-20, -36]], 2.4, { seed: 545, taper: false }); [-34, -26].forEach((sx, i) => ink(ctx, [[sx, -40], [sx + 2, -26]], 2, { seed: 546 + i, taper: false }));
  ctx.restore();
  zarm(AF, 560);
  ctx.restore();
}
// top view zombie: (x,y) centre, ang = facing direction
export function drawZombieTop(ctx, x, y, ang, s = 1, shirt = COL.zshirts[0], seed = 0, reach = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  [-1, 1].forEach((side, i) => {
    const P = [[0, side * 30], [42 + reach * 14, side * 26], [84 + reach * 24, side * 20]];
    ink(ctx, P, 22, { seed: 600 + seed * 4 + i, taper: false }); ink(ctx, P.map(([a, b]) => [a + 2, b + 2]), 14, { seed: 601 + seed * 4 + i, taper: false, color: COL.zskin });
  });
  shape(ctx, ellipse(0, 0, 30, 50, 24), { fill: shirt, line: 3.6, seed: 610 + seed, grain: 0.3 });
  shape(ctx, ellipse(4, 0, 27, 25, 20), { fill: COL.zskin, line: 3.6, seed: 611 + seed, grain: 0.2 });
  ink(ctx, [[-6, -8], [-16, -14]], 2.6, { seed: 612 + seed }); ink(ctx, [[-4, 6], [-14, 12]], 2.6, { seed: 613 + seed });
  ctx.restore();
}
// top view mattress + Herbert: (x,y) centre, ang = heading of his feet
export function drawMatTop(ctx, x, y, ang, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s);
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.ellipse(10, 12, 150, 64, 0, 0, TAU); ctx.fill(); ctx.restore();
  shape(ctx, rrect(-150, -60, 300, 120, 34), { fill: COL.mat, line: 4.2, seed: 620, grain: 0.3 });
  shape(ctx, rrect(-146, -56, 58, 112, 26), { fill: COL.matL, line: 3, seed: 621, grain: 0.2 });
  for (let i = 0; i < 4; i++) ink(ctx, [[-70 + i * 50, -52], [-70 + i * 50, 52]], 2.4, { seed: 622 + i, color: COL.matD, taper: true });
  if (o.herbert !== false) {
    // legs
    ink(ctx, [[10, -14], [110, -26]], 22, { seed: 630, taper: false }); ink(ctx, [[10, -14], [110, -26]], 14, { seed: 631, taper: false, color: PAL.skin });
    ink(ctx, [[10, 14], [110, 24]], 22, { seed: 632, taper: false }); ink(ctx, [[10, 14], [110, 24]], 14, { seed: 633, taper: false, color: PAL.skin });
    shape(ctx, rrect(-12, -30, 44, 60, 14), { fill: COL.shorts, line: 3.4, seed: 634, grain: 0.2 });
    shape(ctx, rrect(-90, -38, 82, 76, 22), { fill: COL.shirt, line: 3.6, seed: 635, grain: 0.3 });
    // arms (one waving / out)
    ink(ctx, [[-70, -36], [-30, -70], [10, -70]], 18, { seed: 636, taper: false }); ink(ctx, [[-70, -36], [-30, -70], [10, -70]], 11, { seed: 637, taper: false, color: PAL.skin });
    ink(ctx, [[-70, 36], [-110, 54]], 18, { seed: 638, taper: false }); ink(ctx, [[-70, 36], [-110, 54]], 11, { seed: 639, taper: false, color: PAL.skin });
    shape(ctx, ellipse(-112, 0, 30, 30, 24), { fill: PAL.skin, line: 3.6, seed: 640, grain: 0.1 });
    shape(ctx, ellipse(-124, 0, 18, 24, 18), { fill: PAL.hair, line: 0, seed: 641, grain: 0.2 });
    shape(ctx, ellipse(-104, 0, 14, 18, 18), { fill: PAL.skin, line: 0, seed: 642, grain: 0, off: [0, 0] });
    [-8, 0, 8].forEach((d, i) => ink(ctx, [[-118, d], [-96, d * 1.4]], 2.4, { seed: 643 + i }));
  }
  ctx.restore();
}

// ---------------------------------------------------------------- pool, side cutaway
// x0..x1 inner walls, deck at yDeck, waterline at yW, bottom yB. ground colours: deck, earth.
export function drawPoolSide(ctx, t, o) {
  const { x0, x1, yDeck, yW, yB, deck, earth, water = COL.water, waterD = COL.waterD } = o;
  // earth cross-section
  shape(ctx, rect(-3000, yDeck, 8000, 3000), { fill: earth, line: 0, grain: 0.3, off: [0, 0] });
  // deck surface strip
  shape(ctx, rect(-3000, yDeck - 18, 8000, 26), { fill: deck, line: 0, grain: 0.25, off: [0, 0] });
  ink(ctx, [[-3000, yDeck - 18], [x0 - 26, yDeck - 18]], 4, { seed: 700, breaks: 0.25 });
  ink(ctx, [[x1 + 26, yDeck - 18], [5000, yDeck - 18]], 4, { seed: 701, breaks: 0.25 });
  // basin walls (white tile), then water
  shape(ctx, [[x0 - 26, yDeck - 18], [x1 + 26, yDeck - 18], [x1 + 26, yB + 26], [x0 - 26, yB + 26]], { fill: COL.tile, line: 4.5, seed: 702, grain: 0.15, breaks: 0.15 });
  const surf = [];
  for (let i = 0; i <= 60; i++) { const x = lerp(x0, x1, i / 60); surf.push([x, yW + Math.sin(x * 0.02 + twos(t) * 3) * 4]); }
  shape(ctx, [...surf, [x1, yB], [x0, yB]], { fill: water, line: 0, seed: 703, grain: 0.25, off: reg(703, 0.6) });
  shape(ctx, [[x0, yB - 80], [x1, yB - 80], [x1, yB], [x0, yB]], { fill: waterD, line: 0, seed: 704, grain: 0.2, alpha: 0.55, off: [0, 0] });
  ink(ctx, surf, 3.4, { seed: 705, breaks: 0.22, color: PAL.ink });
  // tile grid on the walls
  for (let y = yDeck + 30; y < yB; y += 46) { ink(ctx, [[x0 - 22, y], [x0 - 4, y]], 2, { seed: 706 + y, color: PAL.paperDD, taper: false }); ink(ctx, [[x1 + 4, y], [x1 + 22, y]], 2, { seed: 707 + y, color: PAL.paperDD, taper: false }); }
  // light ripples
  for (let i = 0; i < 14; i++) {
    const rx = lerp(x0 + 60, x1 - 60, hash(i, 3)), ry = lerp(yW + 60, yB - 100, hash(i, 4)), ph = twos(t) * 1.3 + i;
    ink(ctx, [[rx, ry], [rx + 26 + Math.sin(ph) * 8, ry - 4], [rx + 50, ry]], 3, { seed: 720 + i, color: COL.waterL, taper: true, alpha: 0.8 });
  }
}
// waves drawn over the mattress' lower edge so it sits IN the water
export function waterFront(ctx, t, x0, x1, yW, k = 1) {
  const pts = [];
  for (let i = 0; i <= 40; i++) { const x = lerp(x0, x1, i / 40); pts.push([x, yW + 8 + Math.sin(x * 0.03 - twos(t) * 4) * 4]); }
  ctx.save(); ctx.globalAlpha = 0.5 * k; path(ctx, [...pts, [x1, yW + 40], [x0, yW + 40]]); ctx.fillStyle = COL.water; ctx.fill(); ctx.restore();
  ink(ctx, pts, 2.6, { seed: 730, breaks: 0.4, color: COL.waterL });
}

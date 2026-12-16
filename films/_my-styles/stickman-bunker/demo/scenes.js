// The demo's pictures. Every picture is a still; nothing in it depends on time.
import { C, P, poly, line, shadow, ellipse, rect, sky, mountains, fir, hut, woodpile, skis, fence, stick, drawHead, rng, spline, grade, LIGHTS, glow, alarmLamp, zombie, binoculars, TAU } from './engine/kit.js';
const W = 1920, H = 1080;
const FEN = [-360, 20, 400, 620];

function stars(ctx, seed, yMax) { const R = rng(seed); LIGHTS.push(c => { for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * yMax, r = 1 + R() * 1.8; c.save(); c.fillStyle = '#E8ECF6'; c.globalAlpha = 0.5 + R() * 0.5; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.restore(); } }); }
function moon(ctx, x, y) { LIGHTS.push(c => { glow(c, x, y, 160, '#9FB0D8', 0.35); poly(c, ellipse(x, y, 44, 44), '#F1F0E2', { lw: 3 }); poly(c, ellipse(x + 14, y - 8, 10, 8), '#D9D7C2', { lw: 0 }); poly(c, ellipse(x - 12, y + 14, 7, 6), '#D9D7C2', { lw: 0 }); }); }

// the base shot: one master scene, stages and states as layers. o = { stage, light:'day'|'night'|'danger', lamp, broken, horde, figure }
export function base(ctx, o = {}) {
  const light = o.light || 'day', dark = light !== 'day';
  LIGHTS.length = 0;
  sky(ctx, W, H);
  if (dark) { stars(ctx, 9, 330); moon(ctx, 1640, 120); }
  mountains(ctx, W, 400, 7);
  poly(ctx, [[-10, 392], [W + 10, 392], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  line(ctx, [[-10, 394], [W + 10, 394]], 3, '#6F8592');
  const R = rng(4);
  for (let i = 0; i < 14; i++) { const x = R() * W, y = 430 + R() * 600; line(ctx, spline([[x - 60, y], [x, y - 8], [x + 70, y + 2]], false, 6), 2, C.snowS); }
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44 + (i % 3) * 9, 420 + (i % 2) * 10, 70 + (i % 4) * 10);
  const road = [P(-60, 0, -400), P(60, 0, -400), P(20, 0, 30), P(-40, 0, 140), P(-100, 0, 140), P(-60, 0, 30)];
  poly(ctx, road, '#DCE3E6', { lw: 2.5, color: C.snowD });
  [[-520, 760], [-430, 820], [470, 780], [560, 700], [640, 860], [-600, 640], [380, 900]].forEach(([x, z]) => { const p = P(x, 0, z); fir(ctx, p[0], p[1], 150); });
  const st = o.stage || 0;
  if (st >= 1) fence(ctx, ...FEN, { part: 'back' });
  hut(ctx, -150, 210, { night: dark });
  woodpile(ctx, 190, 260); skis(ctx, -210, 205);
  // figures inside the yard (behind the front fence)
  (o.inside || []).forEach(f => f(ctx));
  let fz = null;
  if (st >= 1) fz = fence(ctx, ...FEN, { part: 'front', gate: true, broken: o.broken });
  if (st >= 1 && o.lamp !== undefined) alarmLamp(ctx, 170, 20, o.lamp);
  [[-700, 120], [-820, 300], [700, 90], [820, 330], [-560, -40]].forEach(([x, z]) => { const p = P(x, 0, z); fir(ctx, p[0], p[1], 190); });
  (o.front || []).forEach(f => f(ctx));
  const s = P(250, 0, 120); if (!o.horde) poly(ctx, [[s[0], s[1]], [s[0] + 70, s[1]], [s[0] + 80, s[1] - 10], [s[0] + 8, s[1] - 10]], C.rust, { lw: 2.5 });
  if (o.horde) horde(ctx, o.horde);
  grade(ctx, W, H, light);
}
export const at = (x, z) => P(x, 0, z);
// zombies coming up the road and through the gate (sorted far → near)
function horde(ctx, mode) {
  const R = rng(21), Z = [];
  if (mode === 'gate') {
    for (let i = 0; i < 4; i++) Z.push([0 + R() * 120, 70 + R() * 90]);             // already through the gate
    for (let i = 0; i < 9; i++) Z.push([-60 + R() * 220, -20 - R() * 110]);           // crowding the gate
    for (let i = 0; i < 6; i++) Z.push([-560 + R() * 360, -10 - R() * 120]);
    for (let i = 0; i < 6; i++) Z.push([360 + R() * 360, -10 - R() * 120]);
  }
  Z.sort((a, b) => b[1] - a[1]).forEach(([x, z], i) => { const p = P(x, 0, z); zombie(ctx, p[0], p[1], 96 - z * 0.05, { dir: x > 60 ? -1 : 1, seed: i + 2 }); });
}

// big heads
export function heads(ctx) {
  LIGHTS.length = 0;
  poly(ctx, rect(0, 0, W, H), C.woodL, { lw: 0 });
  for (let x = 0; x < W; x += 90) line(ctx, [[x, 0], [x, H]], 2, C.woodD);
  const wx = 1380, wy = 120;
  poly(ctx, rect(wx, wy, 380, 300), C.sky, { lw: 5 });
  poly(ctx, [[wx, wy + 210], [wx + 140, wy + 120], [wx + 260, wy + 190], [wx + 380, wy + 140], [wx + 380, wy + 300], [wx, wy + 300]], C.snow, { lw: 3 });
  line(ctx, [[wx + 190, wy], [wx + 190, wy + 300]], 5); line(ctx, [[wx, wy + 150], [wx + 380, wy + 150]], 5);
  poly(ctx, rect(wx - 20, wy + 300, 420, 22), C.wood, { lw: 3 });
  // an old radio on the shelf (the news)
  poly(ctx, rect(150, 300, 360, 26), C.wood, { lw: 3 });
  poly(ctx, rect(200, 190, 230, 110), C.rust, { lw: 3.5, shade: [{ pts: rect(380, 190, 60, 110), color: C.ink, alpha: 0.2 }] });
  poly(ctx, ellipse(270, 245, 38, 38), C.ochre, { lw: 3 }); for (let i = -2; i <= 2; i++) line(ctx, [[250, 245 + i * 12], [290, 245 + i * 12]], 2);
  poly(ctx, rect(330, 215, 75, 30), '#E9DDBE', { lw: 2.5 }); line(ctx, [[315, 190], [280, 120]], 3);
  line(ctx, [[600, 0], [600, 90]], 3); poly(ctx, [[540, 150], [660, 150], [630, 90], [570, 90]], C.ochre, { lw: 3 });
  const T = [[480, 'red', 'worried'], [960, 'green', 'determined'], [1440, 'blue', 'shock']];
  T.forEach(([x, hat, face], i) => {
    line(ctx, [[x, 760], [x, 1100]], 9); line(ctx, [[x, 840], [x - 160, 1000]], 9); line(ctx, [[x, 840], [x + 160, 1000]], 9);
    drawHead(ctx, x, 560 - (i === 1 ? 30 : 0), 200, { hat, face, dir: i === 2 ? -1 : 1, seed: i + 3 });
  });
  poly(ctx, [[-10, 900], [W + 10, 900], [W + 10, H + 10], [-10, H + 10]], C.wood, { lw: 4, shade: [{ pts: rect(0, 960, W, 200), color: C.woodD, alpha: 0.6 }] });
}

// through the binoculars: the valley road at night, the horde coming up
export function bino(ctx) {
  LIGHTS.length = 0;
  sky(ctx, W, H); stars(ctx, 3, 300); moon(ctx, 1240, 150);
  mountains(ctx, W, 470, 12);
  poly(ctx, [[-10, 462], [W + 10, 462], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  for (let i = 0; i < 50; i++) fir(ctx, -20 + i * 40 + (i % 3) * 7, 488 + (i % 2) * 8, 60 + (i % 4) * 8);
  const road = spline([[900, 500], [1010, 600], [860, 720], [1000, 880], [900, 1100]], false, 10);
  const L = road.map(([x, y]) => [x - 14 - (y - 500) * 0.16, y]), Rr = road.map(([x, y]) => [x + 14 + (y - 500) * 0.16, y]).reverse();
  poly(ctx, [...L, ...Rr], '#D3DBDF', { lw: 2.5, color: C.snowD });
  [[300, 640, 170], [520, 700, 190], [1460, 620, 170], [1660, 760, 220], [200, 860, 260], [1500, 950, 260], [700, 900, 240]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  const R = rng(8), Z = [];
  for (let i = 0; i < 70; i++) { const k = R(), p = road[Math.floor(k * (road.length - 1))], w = 20 + (p[1] - 500) * 0.2; Z.push([p[0] + (R() - 0.5) * w * 2.4, p[1] + (R() - 0.5) * 20]); }
  for (let i = 0; i < 26; i++) Z.push([600 + R() * 760, 540 + R() * 360]);
  Z.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => zombie(ctx, x, y, 30 + (y - 480) * 0.28, { dir: x < 950 ? 1 : -1, seed: i, halo: y > 650 }));
  grade(ctx, W, H, 'night');
  binoculars(ctx, W, H);
}

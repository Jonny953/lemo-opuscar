// Folge 3 — the new pictures. Each is a still.
import { C, P, poly, line, shadow, ellipse, rect, sky, mountains, fir, stick, drawHead, rng, spline, grade, LIGHTS, glow, zombie, binoculars, TAU, lerp } from './engine/kit.js';
import { W, H, begin, stars, moon, label, planks, tableTop, tin, snowGround, torchLit, heli } from './scenes.js';

// the strangers' map, found in the truck: the valley, the dam, their camp
export function mapCamp(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), C.olive, { lw: 0 }); for (let y = 0; y < H; y += 140) line(ctx, [[0, y], [W, y]], 2, '#5E622E');
  shadow(ctx, [[360, 140], [1600, 120], [1620, 920], [380, 940]], 0.3);
  poly(ctx, [[340, 110], [1580, 90], [1600, 890], [360, 910]], '#EFE4C8', { lw: 4 });
  line(ctx, spline([[380, 620], [700, 560], [1000, 600], [1300, 520], [1560, 540]], false, 10), 10, '#6F8592');
  poly(ctx, rect(1120, 470, 60, 150), C.grey, { lw: 3 }); label(ctx, 'STAUDAMM', 1150, 450, 26);
  [[520, 300], [760, 240], [1380, 300]].forEach(([x, y]) => { poly(ctx, [[x - 80, y + 60], [x, y - 40], [x + 80, y + 60]], null, { lw: 3 }); });
  line(ctx, spline([[500, 860], [620, 760], [800, 720], [980, 640], [1120, 560]], false, 10), 5, C.brown);
  poly(ctx, rect(470, 820, 70, 50), C.woodL, { lw: 2.5 }); label(ctx, 'HÜTTE', 505, 900, 22);
  line(ctx, [[1180, 640], [1260, 720]], 9, C.alarm); line(ctx, [[1260, 640], [1180, 720]], 9, C.alarm);
  label(ctx, 'LAGER', 1300, 770, 30);
  for (let i = 0; i < 5; i++) poly(ctx, [[1230 + i * 40, 820], [1250 + i * 40, 790], [1270 + i * 40, 820]], C.ochre, { lw: 2 });
  grade(ctx, W, H, 'day');
}
// two of the strangers, close: a woman and a child in grey hats, a white flag
export function strangers(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 560, 21); snowGround(ctx, 552, 3);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 580 + (i % 2) * 10, 80 + (i % 4) * 12);
  line(ctx, [[1380, 1100], [1380, 380]], 10, C.woodD); poly(ctx, [[1385, 390], [1640, 420], [1600, 520], [1385, 500]], C.paper, { lw: 4 });
  line(ctx, [[760, 760], [760, 1100]], 10); line(ctx, [[760, 840], [600, 1010]], 10); line(ctx, [[760, 840], [1000, 900], [1380, 760]], 10);
  drawHead(ctx, 760, 520, 230, { hat: 'grey', face: 'worried', dir: 1, seed: 5 });
  line(ctx, [[1160, 920], [1160, 1100]], 8); line(ctx, [[1160, 960], [1060, 1060]], 8); line(ctx, [[1160, 960], [1260, 1060]], 8);
  drawHead(ctx, 1160, 790, 140, { hat: 'grey', face: 'shock', dir: -1, seed: 8 });
  grade(ctx, W, H, 'day');
}
// the hand-over at the bridge: crates of tins and a sack of seeds
export function trade(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 480, 9); snowGround(ctx, 472, 6);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 500 + (i % 2) * 8, 70 + (i % 4) * 10);
  for (let i = 0; i < 30; i++) { const x = -20 + i * 80; poly(ctx, [[x, 620], [x + 70, 620], [x + 70, 420], [x + 35, 396], [x, 420]], C.wood, { lw: 2.5, shade: [{ pts: rect(x + 40, 396, 40, 230), color: C.woodD, alpha: 0.6 }] }); }
  poly(ctx, [[-10, 640], [W + 10, 640], [W + 10, 700], [-10, 700]], '#8FA3AF', { lw: 2.5 });
  poly(ctx, [[760, 620], [1160, 620], [1200, 720], [720, 720]], C.woodL, { lw: 3 });
  [[840, 900], [960, 920], [1080, 900]].forEach(([x, y], i) => { poly(ctx, rect(x - 60, y - 90, 120, 90), C.woodL, { lw: 3 }); for (let k = 0; k < 3; k++) tin(ctx, x - 34 + k * 34, y - 90, 0.45, [C.olive, C.rust, C.ochre][(k + i) % 3]); });
  poly(ctx, [[1180, 930], ...spline([[1180, 930], [1170, 850], [1220, 810], [1270, 850], [1260, 930]], false, 6)], '#C9A46A', { lw: 3 });
  stick(ctx, 560, 960, 300, { hat: 'green', face: 'happy', pose: 'point', dir: 1 });
  stick(ctx, 360, 960, 280, { hat: 'red', face: 'neutral', pose: 'stand', dir: 1 });
  stick(ctx, 1460, 960, 290, { hat: 'grey', face: 'happy', pose: 'carry', dir: -1 });
  stick(ctx, 1640, 960, 190, { hat: 'grey', face: 'happy', pose: 'wave', dir: -1 });
  grade(ctx, W, H, 'day');
}
// the thaw: the valley slope where the horde was buried; snow melting, the dead coming out
export function thaw(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 360, 6);
  poly(ctx, [[-10, 352], [W + 10, 352], [W + 10, H + 10], [-10, H + 10]], '#8A7B5E', { lw: 0 });
  const R = rng(5);
  for (let i = 0; i < 26; i++) { const x = R() * W, y = 380 + R() * 700, rx = 80 + R() * 200; poly(ctx, ellipse(x, y, rx, rx * 0.3, 18), C.snow, { lw: 2.5, color: '#9AA8B0' }); }
  for (let i = 0; i < 40; i++) { const x = R() * W, y = 420 + R() * 640; line(ctx, [[x, y], [x + 6, y - 14]], 3, C.olive); line(ctx, [[x + 8, y], [x + 2, y - 12]], 3, C.olive); }
  line(ctx, spline([[-10, 900], [500, 820], [900, 880], [1400, 780], [1930, 820]], false, 10), 12, '#6F8592');
  [[300, 640, 220], [1700, 600, 200], [1800, 900, 260]].forEach(([x, y, h]) => fir(ctx, x, y, h, { bare: true }));
  // dead coming out of the snow: heads and arms first
  for (let i = 0; i < 16; i++) { const x = 380 + R() * 1200, y = 560 + R() * 460, s = 0.5 + (y - 500) / 900;
    if (i % 3) { poly(ctx, ellipse(x, y - 20 * s, 34 * s, 34 * s), '#A9B394', { lw: 3 }); [-1, 1].forEach(k => poly(ctx, ellipse(x + k * 11 * s + 6 * s, y - 24 * s, 6 * s, 6 * s), '#EDEBD8', { lw: 1.5 })); }
    else { line(ctx, [[x, y], [x + 20 * s, y - 80 * s], [x + 40 * s, y - 90 * s]], 6 * s); line(ctx, [[x + 30, y], [x + 46 * s, y - 70 * s]], 6 * s); }
    poly(ctx, ellipse(x, y + 4, 70 * s, 18 * s), C.snow, { lw: 2 }); }
  zombie(ctx, 1240, 980, 220, { dir: -1, seed: 3 }); zombie(ctx, 1000, 900, 180, { dir: -1, seed: 7 });
  grade(ctx, W, H, 'day');
}
// through the binoculars at dawn: a helicopter over the ridge
export function binoHeli(ctx) {
  begin(); const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#9FB8CF'); g.addColorStop(1, '#F2D7B0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  LIGHTS.push(c => glow(c, 1300, 520, 300, '#FFE2A0', 0.5));
  mountains(ctx, W, 600, 12);
  poly(ctx, [[-10, 592], [W + 10, 592], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  for (let i = 0; i < 50; i++) fir(ctx, -20 + i * 40 + (i % 3) * 7, 618 + (i % 2) * 8, 60 + (i % 4) * 8);
  heli(ctx, 900, 420, 1.1, { blur: true });
  grade(ctx, W, H, 'day');
  binoculars(ctx, W, H);
}
// a wide over the ridge: the helicopter coming in low, the hut small below
export function heliWide(ctx) {
  begin(); const g = ctx.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, '#9FB8CF'); g.addColorStop(1, '#F2D7B0'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  mountains(ctx, W, 640, 4); snowGround(ctx, 632, 2);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 660 + (i % 2) * 8, 60 + (i % 4) * 8);
  heli(ctx, 1100, 360, 1.5, { blur: true });
  [[700, 980, 'green', 'up'], [860, 990, 'red', 'wave'], [1020, 980, 'blue', 'up']].forEach(([x, y, hat, pose]) => stick(ctx, x, y, 200, { hat, face: 'happy', pose, dir: 1 }));
  grade(ctx, W, H, 'day');
}
// the leader of the strangers at night, torch in hand
export function leader(ctx) {
  begin(); sky(ctx, W, H); stars(ctx, 4, 400); moon(ctx, 1600, 140); mountains(ctx, W, 560, 3); snowGround(ctx, 552, 2);
  for (let i = 0; i < 46; i++) fir(ctx, -20 + i * 44, 580 + (i % 2) * 10, 80 + (i % 4) * 12);
  line(ctx, [[960, 760], [960, 1100]], 10); line(ctx, [[960, 840], [780, 1010]], 10); line(ctx, [[960, 840], [1200, 700]], 10);
  line(ctx, [[1200, 720], [1220, 560]], 12, C.woodD);
  LIGHTS.push(c => { glow(c, 1225, 520, 260, '#FFB040', 0.6); poly(c, [[1200, 560], [1225, 470], [1250, 560]], '#FFB040', { lw: 3 }); });
  drawHead(ctx, 960, 520, 250, { hat: 'grey', face: 'angry', dir: 1, seed: 11 });
  grade(ctx, W, H, 'night');
}

// Folge 2 — the new pictures. Each is a still.
import { C, P, poly, line, shadow, ellipse, rect, sky, mountains, fir, box, stick, drawHead, rng, spline, grade, LIGHTS, glow, zombie, binoculars, TAU, lerp } from './engine/kit.js';
import { W, H, begin, stars, moon, label, planks, tableTop, win, tin, house, snowGround, torchLit } from './scenes.js';

// inside the hut, the door barricaded; red alarm light through the window, hands at the glass
export function barricade(ctx) {
  begin(); planks(ctx);
  poly(ctx, rect(1300, 160, 380, 300), '#3A2030', { lw: 5 }); line(ctx, [[1490, 160], [1490, 460]], 5); line(ctx, [[1300, 310], [1680, 310]], 5);
  LIGHTS.push(c => { glow(c, 1490, 310, 420, '#FF3A2A', 0.4); });
  [[1360, 250], [1430, 380], [1590, 230], [1620, 400]].forEach(([x, y], i) => { poly(ctx, ellipse(x, y, 30, 22), '#A9B394', { lw: 3 }); for (let k = -1; k <= 1; k++) line(ctx, [[x + k * 14, y - 16], [x + k * 18, y - 38]], 5, C.ink); });
  // the door with table and chairs against it
  poly(ctx, rect(260, 180, 340, 690), C.woodD, { lw: 5 }); for (let k = 1; k < 4; k++) line(ctx, [[260 + k * 85, 180], [260 + k * 85, 870]], 2, '#5A3A20');
  poly(ctx, [[200, 620], [700, 600], [720, 640], [220, 662]], C.wood, { lw: 4 }); line(ctx, [[240, 660], [250, 880]], 8); line(ctx, [[680, 640], [690, 880]], 8);
  poly(ctx, rect(330, 470, 200, 130), C.woodL, { lw: 4 });
  poly(ctx, [[-10, 870], [W + 10, 870], [W + 10, H + 10], [-10, H + 10]], C.wood, { lw: 4 });
  stick(ctx, 840, 880, 330, { hat: 'green', face: 'determined', pose: 'carry', dir: -1 });
  stick(ctx, 1110, 880, 330, { hat: 'blue', face: 'shock', pose: 'carry', dir: -1 });
  stick(ctx, 1460, 880, 320, { hat: 'red', face: 'determined', pose: 'point', dir: -1 });
  grade(ctx, W, H, 'danger');
}
// night slope: Rita on skis with the beeping lamp, the horde wading after her through the deep snow
export function lure(ctx) {
  begin(); sky(ctx, W, H); stars(ctx, 5, 300); moon(ctx, 260, 110); mountains(ctx, W, 360, 6);
  snowGround(ctx, 352, 3, '#E4EAEC');
  poly(ctx, [[-10, 1000], [W + 10, 460], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 3, color: '#6F8592' });
  [[300, 700, 230], [1700, 620, 200], [1840, 700, 220]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  const R = rng(4), Z = [];
  for (let i = 0; i < 30; i++) { const x = 900 + R() * 950, y = lerp(1000, 460, x / 1920) + 40 + R() * 200; Z.push([x, y]); }
  Z.sort((a, b) => a[1] - b[1]).forEach(([x, y], i) => { const h = 90 + (y - 500) * 0.25; zombie(ctx, x, y, h, { dir: -1, seed: i, halo: false });
    poly(ctx, [...ellipse(x, y - h * 0.12, h * 0.32, h * 0.14, 16, Math.PI, TAU), [x + h * 0.32, y + 4], [x - h * 0.32, y + 4]], C.snow, { lw: 2 }); });
  // Rita, crouched on skis, the lamp held high
  const x = 640, y = 900;
  for (const d of [0, 16]) { const a = [x - 170, y + 46 + d], b = [x + 170, y - 46 + d]; line(ctx, [a, b], 6, C.greyD); }
  stick(ctx, x, y - 6, 230, { hat: 'red', face: 'determined', pose: 'up', dir: -1, bright: true, prop: (c, a) => { line(c, [a, [a[0], a[1] - 30]], 5, C.greyD); LIGHTS.push(cc => { glow(cc, a[0], a[1] - 44, 300, '#FF3A2A', 0.6); poly(cc, [...ellipse(a[0], a[1] - 40, 18, 20, 20, Math.PI, TAU), [a[0] + 18, a[1] - 30], [a[0] - 18, a[1] - 30]], '#FF5A4A', { lw: 2.5 }); }); } });
  grade(ctx, W, H, 'night');
}
// the storm on the ridge path: three figures leaning into the wind
export function storm(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), '#C9D2D8', { lw: 0 }); mountains(ctx, W, 520, 15);
  poly(ctx, [[-10, 520], [W + 10, 520], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  poly(ctx, [[-10, 760], [W + 10, 640], [W + 10, H + 10], [-10, H + 10]], '#EEF2F3', { lw: 3, color: '#6F8592' });
  [[1200, 600, 'green'], [1000, 650, 'red'], [800, 700, 'blue']].forEach(([x, y, hat], i) => {
    stick(ctx, x, y + 120, 220, { hat, face: 'worried', pose: 'carry', dir: 1, prop: (c, a) => poly(c, rect(a[0] - 26, a[1] - 40, 52, 46), C.brown, { lw: 2.5 }) });
    line(ctx, [[x - 40, y + 120], [x + 40, y - 40]], 4, C.brown); });
  // wind-driven snow (drawn, not moving)
  const R = rng(9); ctx.save(); ctx.globalAlpha = 0.85; for (let i = 0; i < 260; i++) { const x = R() * W, y = R() * H, l = 30 + R() * 60; line(ctx, [[x, y], [x + l, y + l * 0.3]], 2 + R() * 2, '#FFFFFF'); } ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H); ctx.restore();
  grade(ctx, W, H, 'day');
}
// the mountain station: a concrete garage, the groomer inside
export function bergstation(ctx, o = {}) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 420, 17); snowGround(ctx, 412, 7);
  box(ctx, -560, 200, 760, 300, 330, { front: C.grey, side: C.greyD, top: C.snow });
  const g0 = P(-420, 0, 200); poly(ctx, rect(g0[0], g0[1] - 220, 420, 220), '#2A2A2E', { lw: 4 });
  groomer(ctx, g0[0] + 60, g0[1] - 6, 0.55);
  const s = P(-180, 290, 199); poly(ctx, rect(s[0] - 150, s[1] - 28, 300, 56), '#E9DDBE', { lw: 3 }); label(ctx, 'BERGSTATION', s[0], s[1] + 12, 30);
  if (o.zombies) { [[g0[0] + 60, g0[1]], [g0[0] + 350, g0[1] - 4]].forEach(([x, y], i) => zombie(ctx, x, y, 180, { dir: 1, seed: i + 4 })); }
  stick(ctx, ...P(330, 0, -20), 160, { hat: 'green', face: o.zombies ? 'shock' : 'neutral', pose: 'point', dir: -1 });
  stick(ctx, ...P(460, 0, -50), 160, { hat: 'red', face: o.zombies ? 'shock' : 'happy', pose: 'stand', dir: -1 });
  stick(ctx, ...P(560, 0, 10), 165, { hat: 'blue', face: o.zombies ? 'shock' : 'happy', pose: 'wave', dir: -1 });
  ctx.save(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, H); ctx.restore();
  grade(ctx, W, H, 'day');
}
// a snow groomer, side view, facing right; (x,y) = bottom left of the tracks; s = scale
export function groomer(ctx, x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  poly(ctx, [[0, -10], ...ellipse(60, -60, 60, 60, 12, Math.PI / 2, Math.PI * 1.5), [560, -120], ...ellipse(560, -60, 60, 60, 12, -Math.PI / 2, Math.PI / 2), [0, 0]], '#3A3A3A', { lw: 4 });
  for (let i = 0; i < 6; i++) poly(ctx, ellipse(90 + i * 85, -60, 34, 34), C.greyD, { lw: 3 });
  poly(ctx, [[40, -120], [600, -120], [600, -230], [40, -230]], C.ochre, { lw: 5, shade: [{ pts: rect(40, -160, 560, 40), color: C.ink, alpha: 0.2 }] });
  poly(ctx, [[260, -230], [560, -230], [520, -400], [300, -400]], C.ochre, { lw: 5 }); poly(ctx, [[310, -250], [510, -250], [485, -380], [325, -380]], '#9DB8C8', { lw: 4 });
  if (o.driver) drawHead(ctx, 410, -310, 46, { hat: o.driver, face: o.face || 'determined', seed: 3 });
  poly(ctx, [[640, -40], [700, 10], [720, -200], [660, -230]], C.greyL, { lw: 4 }); line(ctx, [[600, -170], [660, -150]], 8);
  poly(ctx, rect(-60, -100, 60, 30), C.greyD, { lw: 3 });
  ctx.restore();
}
export function genFind(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), '#5A5A5E', { lw: 0 }); for (let y = 0; y < H; y += 140) line(ctx, [[0, y], [W, y]], 2, '#3A3A3E');
  poly(ctx, [[-10, 780], [W + 10, 780], [W + 10, H + 10], [-10, H + 10]], '#6E6E70', { lw: 4 });
  poly(ctx, rect(360, 420, 560, 360), C.olive, { lw: 6, shade: [{ pts: rect(780, 420, 160, 360), color: C.ink, alpha: 0.22 }] });
  poly(ctx, rect(420, 480, 220, 140), '#3A3A3A', { lw: 4 }); for (let k = 0; k < 5; k++) line(ctx, [[440, 500 + k * 25], [620, 500 + k * 25]], 3, C.greyD);
  poly(ctx, ellipse(760, 540, 50, 50), C.greyL, { lw: 4 }); line(ctx, [[760, 540], [790, 510]], 4); poly(ctx, rect(700, 640, 160, 50), C.greyD, { lw: 3 });
  line(ctx, [[380, 420], [380, 360], [900, 360], [900, 420]], 10, C.greyD);
  [[1150, 780], [1300, 790], [1450, 780], [1220, 640], [1380, 640]].forEach(([x, y]) => { poly(ctx, [[x - 60, y], [x + 60, y], [x + 60, y - 150], [x + 20, y - 170], [x - 60, y - 170]], C.rust, { lw: 4, shade: [{ pts: rect(x + 20, y - 170, 50, 170), color: C.ink, alpha: 0.2 }] }); poly(ctx, rect(x + 22, y - 196, 30, 26), C.greyD, { lw: 3 }); line(ctx, [[x - 40, y - 110], [x + 40, y - 40]], 4, C.ink); line(ctx, [[x + 40, y - 110], [x - 40, y - 40]], 4, C.ink); });
  grade(ctx, W, H, 'day');
}
// the groomer breaks out downhill through the dead
export function groomerRun(ctx) {
  begin(); sky(ctx, W, H); mountains(ctx, W, 330, 17); snowGround(ctx, 322, 5, '#E4EAEC');
  poly(ctx, [[-10, 420], [W + 10, 860], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 3, color: '#6F8592' });
  for (const d of [-30, 30]) line(ctx, spline([[-10, 520 + d], [400, 610 + d], [700, 680 + d]], false, 8), 6, C.snowD);
  ctx.save(); ctx.translate(820, 780); ctx.rotate(0.22); groomer(ctx, -340, 0, 0.75, { driver: 'blue', face: 'happy' }); ctx.restore();
  [[1420, 840, -1, 0.5], [1540, 900, -1, -0.9]].forEach(([x, y, d, r], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(r); zombie(ctx, 0, 0, 170, { dir: d, seed: i + 6 }); ctx.restore(); });
  zombie(ctx, 1700, 920, 180, { dir: -1, seed: 9 }); zombie(ctx, 300, 560, 150, { dir: 1, seed: 12 });
  [[160, 980, 300], [1800, 1080, 300]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  stick(ctx, 760, 520, 120, { hat: 'green', face: 'happy', pose: 'wave', dir: 1 }); stick(ctx, 640, 500, 120, { hat: 'red', face: 'happy', pose: 'up', dir: 1 });
  grade(ctx, W, H, 'day');
}
// Ben in bed with a fever, his hand bandaged
export function bed(ctx, o = {}) {
  begin(); planks(ctx); win(ctx, 1420, 120, 340, 260, o.night);
  poly(ctx, [[160, 700], [1760, 700], [1760, 1100], [160, 1100]], C.wood, { lw: 5 });
  poly(ctx, [[200, 620], [1720, 620], [1740, 760], [180, 760]], '#E8ECEE', { lw: 4 });
  poly(ctx, [[640, 560], [1740, 560], [1760, 900], [620, 900]], '#9DB8C8', { lw: 5, shade: [{ pts: rect(620, 820, 1200, 100), color: C.ink, alpha: 0.15 }] });
  for (let k = 0; k < 4; k++) line(ctx, [[700 + k * 260, 600], [740 + k * 260, 880]], 2, '#7D98A8');
  poly(ctx, ellipse(420, 560, 220, 90), '#FFFFFF', { lw: 4 });
  drawHead(ctx, 440, 470, 170, { hat: 'blue', face: o.face || 'worried', dir: 1, seed: 4 });
  if (!o.well) { [[300, 360], [600, 380], [620, 440]].forEach(([x, y]) => poly(ctx, [[x, y - 18], [x + 9, y], [x, y + 8], [x - 9, y]], '#BFE0F0', { lw: 2.5 })); }
  line(ctx, [[700, 640], [880, 560]], 12); poly(ctx, ellipse(900, 550, 40, 30), '#FFFFFF', { lw: 4 }); line(ctx, [[880, 540], [920, 560]], 3, C.alarm);
  if (o.pills) { poly(ctx, rect(1300, 480, 120, 80), '#F2F2EE', { lw: 4 }); poly(ctx, rect(1345, 495, 30, 50), C.alarm, { lw: 0 }); poly(ctx, rect(1335, 505, 50, 30), C.alarm, { lw: 0 }); }
  grade(ctx, W, H, o.night ? 'night' : 'day');
}
// the pharmacy finds: boxes of pills on the counter
export function pills(ctx) {
  begin(); poly(ctx, rect(0, 0, W, H), C.wood, { lw: 0 }); for (let y = 0; y < H; y += 130) line(ctx, [[0, y], [W, y]], 2, C.woodD);
  [[520, 700, 260, 170], [820, 640, 220, 150], [1120, 720, 280, 180], [900, 860, 260, 160]].forEach(([x, y, w, h]) => {
    poly(ctx, rect(x - w / 2, y - h / 2, w, h), '#F2F2EE', { lw: 5, shade: [{ pts: rect(x + w * 0.3, y - h / 2, w, h), color: C.ink, alpha: 0.12 }] });
    poly(ctx, rect(x - 14, y - 44, 28, 88), C.alarm, { lw: 0 }); poly(ctx, rect(x - 44, y - 14, 88, 28), C.alarm, { lw: 0 }); });
  [[1450, 560], [1520, 600], [1480, 650]].forEach(([x, y], i) => { ctx.save(); ctx.translate(x, y); ctx.rotate(i * 0.7); poly(ctx, ellipse(0, 0, 34, 14), '#FFFFFF', { lw: 3 }); line(ctx, [[0, -14], [0, 14]], 2); ctx.restore(); });
  grade(ctx, W, H, 'day');
}
// the village street at night, the groomer parked at the pharmacy
export function village(ctx) {
  begin(); sky(ctx, W, H); stars(ctx, 7, 300); moon(ctx, 1500, 120); mountains(ctx, W, 460, 19);
  snowGround(ctx, 452, 4);
  house(ctx, 120, 860, 360, 300, {}); house(ctx, 560, 860, 420, 320, { sign: 'APOTHEKE', door: true }); house(ctx, 1080, 860, 340, 290, {}); house(ctx, 1500, 860, 360, 300, {});
  groomer(ctx, 1000, 990, 0.6, { driver: 'red', face: 'worried' });
  stick(ctx, 740, 990, 170, { hat: 'green', face: 'determined', pose: 'point', dir: -1, bright: true, prop: (c, a) => { poly(c, [[a[0] - 6, a[1] - 4], [a[0] + 26, a[1] - 14], [a[0] + 30, a[1] - 2], [a[0] - 2, a[1] + 8]], C.greyD, { lw: 2 }); } });
  zombie(ctx, 260, 990, 170, { dir: 1, seed: 2 }); zombie(ctx, 1700, 1000, 170, { dir: -1, seed: 8 });
  grade(ctx, W, H, 'night');
}
// through the binoculars: torches and a truck on the road
export function binoTruck(ctx) {
  begin(); sky(ctx, W, H); stars(ctx, 3, 300); moon(ctx, 1240, 150);
  mountains(ctx, W, 470, 12);
  poly(ctx, [[-10, 462], [W + 10, 462], [W + 10, H + 10], [-10, H + 10]], C.snow, { lw: 0 });
  for (let i = 0; i < 50; i++) fir(ctx, -20 + i * 40 + (i % 3) * 7, 488 + (i % 2) * 8, 60 + (i % 4) * 8);
  const road = spline([[900, 500], [1010, 600], [860, 720], [1000, 880], [900, 1100]], false, 10);
  const L = road.map(([x, y]) => [x - 14 - (y - 500) * 0.16, y]), Rr = road.map(([x, y]) => [x + 14 + (y - 500) * 0.16, y]).reverse();
  poly(ctx, [...L, ...Rr], '#D3DBDF', { lw: 2.5, color: C.snowD });
  [[300, 640, 170], [520, 700, 190], [1460, 620, 170], [1660, 760, 220], [200, 860, 260], [1500, 950, 260]].forEach(([x, y, h]) => fir(ctx, x, y, h));
  // the truck, front-on, headlights
  const tx = 880, ty = 760;
  poly(ctx, rect(tx - 120, ty - 200, 240, 200), C.olive, { lw: 4 }); poly(ctx, rect(tx - 90, ty - 180, 180, 70), '#24304E', { lw: 3 }); poly(ctx, rect(tx - 130, ty - 20, 260, 30), C.greyD, { lw: 3 });
  poly(ctx, rect(tx - 160, ty - 300, 320, 110), '#5E622E', { lw: 4 });
  [[tx - 80, ty - 60], [tx + 80, ty - 60]].forEach(([x, y]) => LIGHTS.push(c => { glow(c, x, y, 220, '#FFF0C0', 0.7); poly(c, ellipse(x, y, 22, 18), '#FFF8E0', { lw: 3 }); }));
  [[600, 760], [700, 820], [1080, 820], [1180, 760], [520, 880], [1250, 890]].forEach(([x, y], i) => stick(ctx, x, y, 150, { hat: 'grey', face: 'angry', pose: i % 2 ? 'point' : 'carry', dir: x < 900 ? 1 : -1, prop: torchLit }));
  grade(ctx, W, H, 'night');
  binoculars(ctx, W, H);
}

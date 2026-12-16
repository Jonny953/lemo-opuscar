// Model sheet: Herbert's expressions and arm poses, the mattress states, the zombies, the props.
import { PAL, setClock, text, paperFinish } from './engine/toon.js';
import { drawHerbert, drawZombie, drawZombieTop, drawMatTop, drawCooler, drawCan, COL } from './engine/chars.js';
export function drawSheet(g, t) {
  setClock(t);
  g.fillStyle = PAL.paper; g.fillRect(0, 0, 1920, 1080);
  const faces = ['neutral', 'happy', 'wow', 'sleep', 'puff'];
  const arms = [{ a1: 1.0, a2: 0.2 }, { a1: -0.9, a2: -1.4 }, { a1: 1.4, a2: 1.0 }, { a1: 0.2, a2: 0.1 }, { a1: 0.6, a2: -1.2 }];
  const hands = ['open', 'thumb', 'flat', 'grip', 'grip'];
  const props = [null, { kind: 'can' }, null, null, { kind: 'hose' }];
  faces.forEach((f, i) => {
    const x = 220 + i * 370, y = 420;
    g.fillStyle = COL.water; g.fillRect(x - 180, y, 360, 40);
    drawHerbert(g, { x, y, s: 0.6, face: f, armF: arms[i], handF: hands[i], prop: props[i], inflate: i === 2 ? 0.2 : 1, patch: i === 4 ? 1 : 0 }, t);
    text(g, f, x, y + 90, { font: '600 26px Jost', fill: PAL.ink, align: 'center' });
  });
  ['grr', 'sad', 'grim'].forEach((f, i) => drawZombie(g, 180 + i * 260, 1000, { s: 0.75, dir: 1, face: f, shirt: COL.zshirts[i], reach: i === 0 ? 1 : 0, wings: i === 2 ? 1 : 0 }));
  drawZombieTop(g, 1000, 700, 0, 1.2); drawMatTop(g, 1300, 720, 0, 1.2);
  drawCooler(g, 1620, 900, 1); drawCan(g, 1800, 900, 1.4);
  paperFinish(g, 1920, 1080, 1);
}

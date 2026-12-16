// The demo's one timeline: shots (stills), voice lines, sound words, sound events.
import { stick, subtitle } from './engine/kit.js';
import { base, heads, bino, at } from './scenes.js';
const W = 1920, H = 1080;
const fig = (x, z, h, o) => ctx => { const p = at(x, z); stick(ctx, p[0], p[1], h, o); };

// shots: [start, picture]. Hard cuts only.
export const SHOTS = [
  [0.0, g => base(g, { stage: 0, front: [fig(30, 90, 120, { hat: 'green', face: 'happy', pose: 'wave', dir: -1 })] })],
  [4.2, g => heads(g)],
  [8.6, g => base(g, { stage: 1, front: [fig(110, 60, 130, { hat: 'green', face: 'determined', pose: 'point', dir: -1 })] })],
  [14.2, g => base(g, { stage: 1, light: 'night', lamp: false })],
  [17.3, g => base(g, { stage: 1, light: 'danger', lamp: true, inside: [fig(250, 130, 130, { hat: 'green', face: 'shock', pose: 'up', bright: true })] })],
  [19.7, g => bino(g)],
  [25.7, g => base(g, { stage: 1, light: 'danger', lamp: true, broken: true, horde: 'gate', inside: [fig(250, 130, 130, { hat: 'green', face: 'shock', pose: 'up', dir: -1, bright: true })] })],
  [28.3, g => { g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }],
];
export const DUR = 30.0;

// voice: narrator (deep, dry) and one character line. keys = indices of yellow words.
export const LINES = [
  { id: 'l1', t: 0.6, text: 'Du machst Urlaub auf einer Skihütte in den Bergen.', keys: [5], asr: 'Du machst Urlaub auf einer Schiehütte in den Bergen.' },
  { id: 'l2', t: 4.5, text: 'Leute, wir haben ein Problem!', keys: [4], voice: 'de-DE-KillianNeural', rate: '+4%' },
  { id: 'l3', t: 6.6, text: 'Die Toten stehen auf.', keys: [1] },
  { id: 'l4', t: 8.9, text: 'Tag drei. Du baust einen Zaun aus Holz.', keys: [0, 1, 5], rate: '-12%', say: 'Tag drei. Du baust einen Zaun. Aus Holz.', asr: 'Tag 3. Du baust einen Zaun aus Holz.' },
  { id: 'l5', t: 14.5, text: 'Nacht. Alles ist still.', keys: [0] },
  { id: 'l6', t: 20.2, text: 'Du nimmst das Fernglas.', keys: [3] },
  { id: 'l7', t: 22.3, text: 'Sie kommen. Es sind Hunderte.', keys: [4] },
];
// sound words: shown like subtitles, tied to the effects
export const SOUNDWORDS = [
  { t0: 17.55, t1: 19.65, words: ['PIEP!', 'PIEP!', 'PIEP!'], keys: [0, 1, 2], sound: true },
  { t0: 25.7, t1: 26.15, words: ['RUMMS!'], keys: [0], sound: true },
  { t0: 26.15, t1: 28.3, words: ['ANGRIFF!'], keys: [0] },
];
export function events() {
  const ev = SHOTS.map(([t], i) => ({ id: 'shot' + i, type: 'cut', t }));
  [17.6, 18.25, 18.9].forEach((t, i) => ev.push({ id: 'beep' + i, type: 'beep', t }));
  ev.push({ id: 'rumble', type: 'rumble', t: 19.7, dur: 6.0 });
  ev.push({ id: 'impact', type: 'impact', t: 25.7 });
  return ev;
}

// word-exact subtitle cues from the speech-to-text word timings (voices/words.json)
const split = s => s.split(/\s+/).filter(Boolean);
export function cues(words) {
  const out = [];
  LINES.forEach((L, li) => {
    const sw = split(L.text), ww = (words && words[L.id]) || [];
    let tm;
    if (ww.length === sw.length) tm = ww.map(([, a, b]) => [Math.max(0, a), b]);
    else {
      const a = ww.length ? Math.max(0, ww[0][1]) : 0, b = ww.length ? ww[ww.length - 1][2] : sw.length * 0.35, n = sw.reduce((s, w) => s + w.length, 0); let c = a;
      tm = sw.map(w => { const d = (b - a) * w.length / n, r = [c, c + d]; c += d; return r; });
    }
    // sentences → chunks of ≤ 4 words, evenly
    const sents = []; let cur = [];
    sw.forEach((w, i) => { cur.push(i); if (/[.!?]$/.test(w)) { sents.push(cur); cur = []; } }); if (cur.length) sents.push(cur);
    const ch = [];
    sents.forEach(s => { const n = Math.ceil(s.length / 4), k = Math.ceil(s.length / n); for (let i = 0; i < s.length; i += k) ch.push(s.slice(i, i + k)); });
    const next = LINES[li + 1] ? LINES[li + 1].t : DUR;
    ch.forEach((c, i) => {
      const t0 = L.t + tm[c[0]][0], t1 = i < ch.length - 1 ? L.t + tm[ch[i + 1][0]][0] : Math.min(L.t + tm[c[c.length - 1]][1] + 0.35, next - 0.05);
      out.push({ t0, t1, words: c.map(j => sw[j]), keys: c.map((j, k) => L.keys.includes(j) ? k : -1).filter(k => k >= 0), voice: true, text: c.map(j => sw[j]).join(' ') });
    });
  });
  SOUNDWORDS.forEach(s => out.push({ ...s, text: s.words.join(' ') }));
  return out.sort((a, b) => a.t0 - b.t0);
}

export function shotAt(t) { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i][0]) k = i; return k; }
export function renderFilm(g, t, CUES) {
  const k = shotAt(t);
  SHOTS[k][1](g);
  const c = CUES.find(c => t >= c.t0 && t < c.t1);
  if (c && k < SHOTS.length - 1) subtitle(g, W, H, c.words, c.keys);
}

// Folge 3 — one timeline. Shots are stills; times follow the voice (voices/dur.json): each shot holds its lines,
// 0.4 s apart, plus a short tail, never under 5 s. Effect shots have fixed lengths.
import { subtitle, stick } from './engine/kit.js';
import * as S from './scenes.js';
import * as T from './scenes2.js';
import * as U from './scenes3.js';
const { W, H, fig } = S;
const KAT = 'de-DE-KatjaNeural', KIL = 'de-DE-KillianNeural', JON = 'de-AT-JonasNeural', AMA = 'de-DE-AmalaNeural';
const N = (id, text, keys = [], x = {}) => ({ id, text, keys, ...x });
const R = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: KAT, rate: '+2%', ...x });
const B = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: KIL, rate: '+6%', ...x });
const L = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: JON, rate: '+0%', ...x });
const F = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: AMA, rate: '-2%', ...x });
const hero = (o = {}) => fig(o.x ?? 60, o.z ?? 80, o.h ?? 120, { hat: 'green', face: o.face || 'neutral', pose: o.pose || 'stand', dir: o.dir ?? -1, bright: o.bright });
const team = (light) => [fig(-260, 60, 118, { hat: 'red', face: 'happy', pose: 'carry', dir: 1, bright: light }), hero({ x: 60, z: 70, face: 'happy', pose: 'point', bright: light }), fig(240, 120, 122, { hat: 'blue', face: 'happy', pose: 'wave', bright: light })];
const cheer = [fig(420, 80, 120, { hat: 'red', face: 'happy', pose: 'up', dir: 1 }), fig(480, 40, 120, { hat: 'green', face: 'happy', pose: 'up', dir: 1 }), fig(540, 0, 124, { hat: 'blue', face: 'happy', pose: 'wave', dir: 1 })];
const watch = (ctx, p) => stick(ctx, p[0], p[1], 90, { hat: 'green', face: 'neutral', pose: 'binoc', dir: -1, bright: true });
const onTower = (ctx, p) => [['red', -26], ['green', 0], ['blue', 26]].forEach(([hat, dx]) => stick(ctx, p[0] + dx, p[1], 70, { hat, face: 'shock', pose: 'up', bright: true }));
const guests = [fig(-20, -230, 120, { hat: 'grey', face: 'worried', pose: 'wave', dir: 1 }), fig(80, -250, 90, { hat: 'grey', face: 'worried', pose: 'stand', dir: -1 })];

export const SHOTS = [
  // 1 · night 65
  { pic: g => S.base(g, { stage: 11, light: 'danger', lamp: true, truck: 'gate', watch: (c, p) => stick(c, p[0], p[1], 90, { hat: 'blue', face: 'shock', pose: 'up', bright: true }) }), lines: [N('a01', 'Tag fünfundsechzig, mitten in der Nacht. Der Lastwagen kracht gegen das Tor.', ['Lastwagen'], { asr: 'Tag 65, mitten in der Nacht. Der Lastwagen kracht gegen das Tor.' })] },
  { pic: g => S.base(g, { stage: 11, light: 'danger', lamp: true, truck: 'ditch' }), lines: [N('a02', 'Aber die Steinmauer hält. Der Wagen rutscht in den Graben.', ['Steinmauer', 'Graben.'])] },
  { pic: g => U.leader(g), lines: [L('l01', 'Gebt uns eure Vorräte!', ['Vorräte!'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'determined', bg: 'night', rail: true }), lines: [N('a03', 'Ihr bleibt hinter dem Tor. Das Flutlicht blendet sie.', ['Tor.', 'Flutlicht'])] },
  { pic: g => U.leader(g), lines: [L('l02', 'Wir kommen wieder!', ['wieder!'])] },
  { pic: g => S.base(g, { stage: 11, light: 'night', truck: 'ditch' }), lines: [N('a04', 'Dann ziehen sie ab. Zu Fuß.', ['Fuß.'])] },
  // 2 · the truck
  { pic: g => S.base(g, { stage: 11, truck: 'ditch', front: [hero({ x: 200, z: -120, face: 'neutral', pose: 'point', dir: -1 })] }), lines: [N('a05', 'Tag sechsundsechzig. Der Lastwagen steckt noch im Graben.', ['Tag', 'sechsundsechzig.', 'Graben.'], { asr: 'Tag 66. Der Lastwagen steckt noch im Graben.' })] },
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'happy', bg: 'snow' }), lines: [B('b01', 'Der Tank ist noch halb voll!', ['Tank', 'voll!'])] },
  { pic: g => U.mapCamp(g), lines: [N('a06', 'Und eine Karte. Ihr Lager ist unten am Staudamm.', ['Karte.', 'Staudamm.'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'worried', bg: 'hut' }), lines: [R('r01', 'Da unten sind Familien. Die haben Hunger.', ['Familien.', 'Hunger.'])] },
  { pic: g => S.heads(g, { faces: ['worried', 'neutral', 'worried'] }), lines: [R('r02', 'So wie wir am Anfang.', ['Anfang.'])] },
  // 3 · build
  { pic: g => S.base(g, { stage: 12, towerFig: watch, front: team() }), lines: [N('a07', 'Tag zweiundsiebzig. Ein Turm aus Stein.', ['Tag', 'zweiundsiebzig.', 'Turm'], { asr: 'Tag 72. Ein Turm aus Stein.' }), N('a08', 'Von oben siehst du sehr weit.', ['weit.'])] },
  { pic: g => S.base(g, { stage: 13, front: [fig(-200, 120, 120, { hat: 'blue', face: 'happy', pose: 'point', dir: -1 })] }), lines: [N('a09', 'Tag sechsundsiebzig. Ein Windrad. Strom auch ohne Diesel.', ['Tag', 'sechsundsiebzig.', 'Windrad.'], { asr: 'Tag 76. Ein Windrad. Strom auch ohne Diesel.' })] },
  { pic: g => S.base(g, { stage: 14, front: [fig(500, 80, 120, { hat: 'red', face: 'happy', pose: 'point', dir: 1 })] }), lines: [N('a10', 'Tag achtzig. Ein Landeplatz für die Rettung.', ['Tag', 'achtzig.', 'Landeplatz'], { asr: 'Tag 80. Ein Landeplatz für die Rettung.' })] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'happy', bg: 'snow' }), lines: [N('a11', 'Mit einem großen Kreuz aus rotem Stoff.', ['Kreuz'])] },
  { pic: g => S.radio(g), lines: [N('a12', 'Das Radio bestätigt: Rettung an Tag hundert. Bei Sonnenaufgang.', ['hundert.', 'Sonnenaufgang.'], { asr: 'Das Radio bestätigt, Rettung an Tag 100. Bei Sonnenaufgang.' })] },
  // 4 · the strangers come back
  { pic: g => S.base(g, { stage: 14, front: guests }), lines: [N('a13', 'Tag fünfundachtzig. Vor dem Graben steht jemand.', ['Tag', 'fünfundachtzig.', 'jemand.'], { asr: 'Tag 85. Vor dem Graben steht jemand.' }), N('a14', 'Mit einer weißen Fahne.', ['Fahne.'])] },
  { pic: g => U.strangers(g), lines: [F('f01', 'Bitte. Wir haben seit Tagen nichts gegessen.', ['gegessen.'])] },
  { pic: g => S.heads(g, { faces: ['worried', 'neutral', 'happy'] }), lines: [B('b02', 'Wir haben genug. Für alle.', ['genug.', 'alle.'])] },
  { pic: g => U.trade(g), lines: [N('a15', 'Du teilst. Dosen, Mehl und Samen aus dem Gewächshaus.', ['teilst.', 'Samen'])] },
  { pic: g => U.strangers(g), lines: [F('f02', 'Danke. Das vergessen wir euch nicht.', ['vergessen'])] },
  // 5 · the thaw
  { pic: g => S.base(g, { stage: 14 }), lines: [N('a16', 'Tag zweiundneunzig. Die Sonne kommt. Der Schnee schmilzt.', ['Tag', 'zweiundneunzig.', 'schmilzt.'], { asr: 'Tag 92. Die Sonne kommt. Der Schnee schmilzt.' })] },
  { pic: g => U.thaw(g), lines: [N('a17', 'Und aus dem Schnee kommen die Toten wieder heraus.', ['Toten'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'shock', bg: 'snow' }), lines: [R('r03', 'Die aus dem Tiefschnee. Alle.', ['Tiefschnee.'])] },
  { pic: g => S.heads(g, { faces: ['determined', 'determined', 'determined'] }), lines: [N('a18', 'Noch acht Tage. Ihr bereitet alles vor.', ['acht', 'Tage.'])] },
  // 6 · the last night
  { pic: g => S.base(g, { stage: 14, light: 'night', towerFig: watch }), lines: [N('a19', 'Tag neunundneunzig. Die letzte Nacht.', ['Tag', 'neunundneunzig.', 'letzte'], { asr: 'Tag 99. Die letzte Nacht.' })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'neutral', bg: 'night', rail: true }), lines: [N('a20', 'Alles ist still.', ['still.'])] },
  { pic: g => S.base(g, { stage: 14, light: 'danger', lamp: true, towerFig: watch }), hold: 3.2, fx: [['beep', 0.3], ['beep', 0.95], ['beep', 1.6]], words: [[0.25, 2.9, ['PIEP!', 'PIEP!', 'PIEP!'], 'sound']] },
  { pic: g => S.heads(g, { faces: ['shock', 'shock', 'shock'], light: 'danger' }), lines: [R('r04', 'Sie kommen!', ['kommen!'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'shock', bg: 'night', rail: true, binoc: true, light: 'danger' }), lines: [N('a21', 'Du greifst zum Fernglas.', ['Fernglas.'], { rate: '-2%' })], fx: [['rumbleStart', 0]] },
  { pic: g => S.bino(g), lines: [N('a22', 'Es sind so viele wie noch nie.', ['viele'])] },
  { pic: g => S.base(g, { stage: 14, light: 'danger', lamp: true, horde: 'approach', towerFig: watch }), lines: [N('a23', 'Sie kommen über den Graben.', ['Graben.'])], hold: 5.0 },
  { pic: g => S.base(g, { stage: 14, light: 'danger', lamp: true, horde: 'gate', broken: true, towerFig: onTower }), hold: 2.8, fx: [['impact', 0]], words: [[0, 0.5, ['RUMMS!'], 'sound'], [0.5, 2.8, ['ANGRIFF!']]] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'determined', bg: 'night', rail: true, light: 'danger' }), lines: [N('a24', 'Ihr klettert auf den Turm. Und haltet durch.', ['Turm.', 'durch.'])] },
  { pic: g => S.base(g, { stage: 14, light: 'danger', lamp: true, horde: 'gate', broken: true, truck: 'rescue', towerFig: onTower }), lines: [N('a25', 'Dann: Scheinwerfer auf der Straße.', ['Scheinwerfer'])] },
  { pic: g => U.leader(g), lines: [L('l03', 'Wir halten die Brücke!', ['Brücke!'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'determined', bg: 'night', rail: true }), lines: [N('a26', 'Die Fremden vom Staudamm. Sie kämpfen mit euch. Die ganze Nacht.', ['Staudamm.', 'Nacht.'])] },
  // 7 · day 100
  { pic: g => U.binoHeli(g), lines: [N('a27', 'Tag hundert. Sonnenaufgang. Ein Helikopter!', ['hundert.', 'Helikopter!'], { asr: 'Tag 100. Sonnenaufgang. Ein Helikopter!' })] },
  { pic: g => U.heliWide(g), lines: [B('b03', 'Hier sind wir! Hier!', ['Hier!'])] },
  { pic: g => S.base(g, { stage: 14, heli: true, front: cheer }), lines: [N('a28', 'Er landet genau auf eurem Kreuz.', ['Kreuz.'])] },
  { pic: g => S.heads(g, { faces: ['happy', 'happy', 'happy'] }), lines: [R('r05', 'Wir haben es geschafft.', ['geschafft.'])] },
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'happy', bg: 'snow' }), lines: [B('b04', 'Wir sind gerettet!', ['gerettet!'])] },
  { pic: g => S.base(g, { stage: 14, heli: true, front: [...team(), ...guests] }), lines: [N('a29', 'Ihr habt überlebt. Jeden einzelnen Tag.', ['überlebt.'])], hold: 6.0 },
  { pic: g => S.black(g), hold: 5.0, words: [[1.4, 4.2, ['ENDE'], 'end']] },
];

// ---------------------------------------------------------------- timing
export let DUR = 0, LINES = [];
export function setup(durs) {
  let t = 0; LINES = [];
  SHOTS.forEach((s, i) => {
    s.t = t; let c = t + 0.4;
    (s.lines || []).forEach((L, k) => { if (k) c += 0.4; L.t = c; c += durs[L.id] ?? 2.2; LINES.push(L); });
    const need = (s.lines || []).length ? c - t + 0.8 : 0;
    s.d = Math.max(s.hold ?? 0, need, s.hold ? 0 : 5.0);
    t += s.d;
  });
  // the rumble runs from the binocular close-up to the impact, at least 10 s
  const a = SHOTS.findIndex(s => (s.fx || []).some(f => f[0] === 'rumbleStart')), b = SHOTS.findIndex(s => (s.fx || []).some(f => f[0] === 'impact'));
  const span = SHOTS[b].t - SHOTS[a].t; if (span < 10) { const add = 10 - span; SHOTS[b - 1].d += add; for (let i = b; i < SHOTS.length; i++) SHOTS[i].t += add; t += add; }
  DUR = +t.toFixed(3);
}
export const VOICE_LINES = () => SHOTS.flatMap(s => s.lines || []);
export function events() {
  const ev = SHOTS.map((s, i) => ({ id: 'shot' + i, type: 'cut', t: s.t }));
  const a = SHOTS.find(s => (s.fx || []).some(f => f[0] === 'rumbleStart')), b = SHOTS.find(s => (s.fx || []).some(f => f[0] === 'impact'));
  SHOTS.forEach((s, i) => (s.fx || []).forEach(([type, dt], k) => { if (type === 'beep') ev.push({ id: `beep${i}_${k}`, type, t: s.t + dt }); }));
  ev.push({ id: 'rumble', type: 'rumble', t: a.t, dur: b.t - a.t });
  ev.push({ id: 'impact', type: 'impact', t: b.t });
  return ev;
}

// word-exact subtitle cues from speech-to-text word times (voices/words.json)
const split = s => s.split(/\s+/).filter(Boolean);
const bare = w => w.replace(/[.,!?:;]/g, '').toLowerCase();
export function cues(words) {
  const out = [], LS = LINES;
  LS.forEach((L, li) => {
    const sw = split(L.text), ww = (words && words[L.id]) || [];
    let tm;
    if (ww.length === sw.length) tm = ww.map(([, a, b]) => [Math.max(0, a), b]);
    else { const a = ww.length ? Math.max(0, ww[0][1]) : 0, b = ww.length ? ww[ww.length - 1][2] : sw.length * 0.35, n = sw.reduce((s, w) => s + w.length, 0); let c = a; tm = sw.map(w => { const d = (b - a) * w.length / n, r = [c, c + d]; c += d; return r; }); }
    const sents = []; let cur = [];
    sw.forEach((w, i) => { cur.push(i); if (/[.!?:]$/.test(w)) { sents.push(cur); cur = []; } }); if (cur.length) sents.push(cur);
    const ch = []; sents.forEach(s => { const n = Math.ceil(s.length / 4), k = Math.ceil(s.length / n); for (let i = 0; i < s.length; i += k) ch.push(s.slice(i, i + k)); });
    const shot = SHOTS.find(s => s.t <= L.t && L.t < s.t + s.d), end = shot.t + shot.d - 0.05;
    const next = LS[li + 1] && LS[li + 1].t < end ? LS[li + 1].t : end;
    const keys = L.keys.map(bare);
    ch.forEach((c, i) => {
      const t0 = L.t + tm[c[0]][0], t1 = i < ch.length - 1 ? L.t + tm[ch[i + 1][0]][0] : Math.min(L.t + tm[c[c.length - 1]][1] + 0.35, next - 0.05);
      out.push({ t0, t1, words: c.map(j => sw[j]), keys: c.map((j, k) => keys.includes(bare(sw[j])) ? k : -1).filter(k => k >= 0), voice: true, text: c.map(j => sw[j]).join(' ') });
    });
  });
  SHOTS.forEach(s => (s.words || []).forEach(([a, b, w, kind]) => out.push({ t0: s.t + a, t1: s.t + b, words: w, keys: kind === 'end' ? [w.length - 1] : w.map((_, i) => i), sound: kind === 'sound', end: kind === 'end', text: w.join(' ') })));
  return out.sort((a, b) => a.t0 - b.t0);
}
export function shotAt(t) { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t) k = i; return k; }
export function renderFilm(g, t, CUES) {
  SHOTS[shotAt(t)].pic(g);
  const c = CUES.find(c => t >= c.t0 && t < c.t1);
  if (c) subtitle(g, W, H, c.words, c.keys);
}

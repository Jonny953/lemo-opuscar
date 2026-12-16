// Folge 2 — one timeline. Shots are stills; times follow the voice (voices/dur.json): each shot holds its lines,
// 0.4 s apart, plus a short tail, never under 4.8 s. Effect shots have fixed lengths.
import { subtitle, stick } from './engine/kit.js';
import * as S from './scenes.js';
import * as T from './scenes2.js';
const { W, H, fig } = S;
const KAT = 'de-DE-KatjaNeural', KIL = 'de-DE-KillianNeural';
const N = (id, text, keys = [], x = {}) => ({ id, text, keys, ...x });
const R = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: KAT, rate: '+2%', who: 'rita', ...x });
const B = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: KIL, rate: '+6%', who: 'ben', ...x });
const hero = (o = {}) => fig(o.x ?? 60, o.z ?? 80, o.h ?? 120, { hat: 'green', face: o.face || 'neutral', pose: o.pose || 'stand', dir: o.dir ?? -1, bright: o.bright });
const rita = (o = {}) => fig(o.x ?? -40, o.z ?? -120, o.h ?? 120, { hat: 'red', face: o.face || 'happy', pose: o.pose || 'wave', dir: o.dir ?? 1, bright: o.bright });
const team = (light) => [fig(-260, 60, 118, { hat: 'red', face: 'determined', pose: 'carry', dir: 1, bright: light }), hero({ x: 60, z: 70, face: 'happy', pose: 'point', bright: light }), fig(300, 100, 122, { hat: 'blue', face: 'happy', pose: 'wave', bright: light })];
const watch = (ctx, p) => stick(ctx, p[0], p[1], 90, { hat: 'blue', face: 'neutral', pose: 'binoc', dir: -1, bright: true });
const watchG = (ctx, p) => stick(ctx, p[0], p[1], 90, { hat: 'green', face: 'neutral', pose: 'binoc', dir: -1, bright: true });

export const SHOTS = [
  // 1 · night 30
  { pic: g => S.base(g, { stage: 7, light: 'danger', lamp: true, horde: 'gate', broken: true, watch: watchG }), lines: [N('a01', 'Tag dreißig, mitten in der Nacht. Das Tor ist gebrochen.', ['Tor', 'gebrochen.'], { asr: 'Tag 30, mitten in der Nacht. Das Tor ist gebrochen.' })] },
  { pic: g => T.barricade(g), lines: [N('a02', 'Ihr schiebt den Tisch vor die Tür.', ['Tisch', 'Tür.'])] },
  { pic: g => S.heads(g, { faces: ['determined', 'shock', 'shock'], light: 'danger' }), lines: [B('b01', 'Die drücken die Tür ein!', ['Tür'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'determined', bg: 'hut', light: 'danger' }), lines: [R('r01', 'Sie folgen dem Licht. Und dem Piepen.', ['Licht.', 'Piepen.']), R('r02', 'Ich locke sie weg.', ['weg'])] },
  { pic: g => T.lure(g), lines: [N('a03', 'Rita nimmt die Alarmlampe und fährt los.', ['Alarmlampe']), N('a04', 'Mitten in den Tiefschnee.', ['Tiefschnee'])] },
  { pic: g => S.bino(g), lines: [N('a05', 'Die Horde dreht um. Sie folgt dem roten Licht.', ['Horde', 'Licht'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'worried', bg: 'night', rail: true }), lines: [N('a06', 'Dann ist das Licht verschwunden.', ['verschwunden'])] },
  { pic: g => S.heads(g, { faces: ['worried', 'worried', 'worried'], light: 'night' }), lines: [B('b06', 'Und wenn sie nicht zurückkommt?', ['zurückkommt'])] },
  // 2 · day 31
  { pic: g => S.base(g, { stage: 7, noLamp: true, broken: true, front: [rita({ face: 'happy', pose: 'wave' })] }), lines: [N('a07', 'Tag einunddreißig. Im Morgengrauen kommt Rita zurück.', ['Tag', 'einunddreißig.', 'Rita'], { asr: 'Tag 31. Im Morgengrauen kommt Rita zurück.' })] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'happy', bg: 'snow' }), lines: [R('r03', 'Die stecken unten im Schnee fest. Alle.', ['fest.'])] },
  { pic: g => S.base(g, { stage: 7, noLamp: true, broken: true, front: [hero({ face: 'worried', x: 120, z: -60 })] }), lines: [N('a08', 'Das Tor ist kaputt. Die Alarmlampe ist weg.', ['kaputt.', 'Alarmlampe'])] },
  { pic: g => S.heads(g, { faces: ['worried', 'neutral', 'worried'] }), lines: [B('b02', 'Ohne Strom gibt es keinen Alarm.', ['Strom'])] },
  { pic: g => S.radio(g), lines: [N('a09', 'Und im Radio: Ein Schneesturm zieht auf.', ['Schneesturm'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'determined', bg: 'hut' }), lines: [R('r04', 'Auf der Bergstation steht ein Generator.', ['Generator.'])] },
  // 3 · power
  { pic: g => T.storm(g), lines: [N('a10', 'Tag vierunddreißig. Ihr geht los. Mitten im Sturm.', ['Tag', 'vierunddreißig.', 'Sturm.'], { asr: 'Tag 34. Ihr geht los. Mitten im Sturm.' })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'worried', bg: 'snow' }), lines: [N('c02', 'Der Wind ist eisig. Du siehst fast nichts.', ['eisig.'])] },
  { pic: g => T.bergstation(g), lines: [N('a11', 'Nach vier Stunden erreicht ihr die Bergstation.', ['Bergstation'], { asr: 'Nach 4 Stunden erreicht ihr die Bergstation.' })] },
  { pic: g => T.genFind(g), lines: [N('a12', 'Drinnen: ein Generator. Und zehn Kanister mit Diesel.', ['Generator.', 'Diesel.'], { asr: 'Drinnen ein Generator. Und 10 Kanister mit Diesel.' })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'worried', bg: 'snow' }), lines: [N('c01', 'Der Generator ist zu schwer zum Tragen.', ['schwer'])] },
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'happy', bg: 'snow' }), lines: [B('b03', 'Aber da steht eine Pistenraupe! Die kann ich fahren!', ['Pistenraupe!', 'fahren!'], { asr: 'Aber da steht eine Pistenraube! Die kann ich fahren!' })] },
  { pic: g => T.bergstation(g, { zombies: true }), lines: [N('a13', 'Aber ihr seid nicht allein.', ['allein'])] },
  { pic: g => T.groomerRun(g), lines: [N('a14', 'Ben fährt einfach mitten durch.', ['mitten'])] },
  { pic: g => S.base(g, { stage: 7, noLamp: true, front: [ctx => T.groomer(ctx, 1080, 1000, 0.3, { driver: 'blue', face: 'happy' })] }), lines: [N('a15', 'Den ganzen Weg bis zur Hütte.', ['Hütte'])] },
  { pic: g => S.base(g, { stage: 8, noLamp: true, front: team() }), lines: [N('a16', 'Tag vierzig. Strom. Und Flutlicht an jeder Ecke.', ['Tag', 'vierzig.', 'Flutlicht'], { asr: 'Tag 40. Strom. Und Flutlicht an jeder Ecke.' })] },
  // 4 · build montage
  { pic: g => S.base(g, { stage: 9, front: [hero({ face: 'happy', pose: 'point', x: 110, z: -200 })] }), lines: [N('a17', 'Tag dreiundvierzig. Ihr grabt einen Graben um die Palisade.', ['Tag', 'dreiundvierzig.', 'Graben'], { asr: 'Tag 43. Ihr grabt einen Graben um die Palisade.' })] },
  { pic: g => S.base(g, { stage: 10, front: [fig(-80, -220, 120, { hat: 'blue', face: 'happy', pose: 'carry', dir: 1 })] }), lines: [N('a18', 'Tag siebenundvierzig. Eine Mauer aus Steinen am Tor.', ['Tag', 'siebenundvierzig.', 'Mauer'], { asr: 'Tag 47. Eine Mauer aus Steinen am Tor.' })] },
  { pic: g => S.base(g, { stage: 11, front: [rita({ x: 160, z: -200, face: 'happy', pose: 'point', dir: -1 })] }), lines: [N('a19', 'Tag fünfzig. Und Rita baut ein Gewächshaus aus alten Fenstern.', ['Tag', 'fünfzig.', 'Gewächshaus'], { asr: 'Tag 50. Und Rita baut ein Gewächshaus aus alten Fenstern.' })] },
  { pic: g => S.dollhouse(g, { diesel: true }), lines: [N('a20', 'Im Keller: Wasser, Holz und Diesel für den Winter.', ['Diesel'])] },
  { pic: g => S.heads(g, { faces: ['happy', 'happy', 'happy'] }), lines: [R('r07', 'So halten wir bis zum Frühling durch.', ['Frühling'])] },
  { pic: g => S.base(g, { stage: 11, light: 'night' }), lines: [N('a21', 'Nachts ist euer Lager jetzt hell wie ein Stadion.', ['hell', 'Stadion.'])] },
  // 5 · medicine
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'worried', bg: 'hut' }), lines: [N('a22', 'Tag zweiundfünfzig. Ben schneidet sich an der Hand.', ['Tag', 'zweiundfünfzig.', 'Hand.'], { asr: 'Tag 52. Ben schneidet sich an der Hand.' })] },
  { pic: g => T.bed(g), lines: [N('a23', 'Die Wunde entzündet sich. Er bekommt Fieber.', ['entzündet', 'Fieber.'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'worried', bg: 'hut' }), lines: [R('r05', 'Er braucht Antibiotika. Aus der Apotheke.', ['Antibiotika.', 'Apotheke.'])] },
  { pic: g => T.village(g), lines: [N('a24', 'In der Nacht fahrt ihr mit der Pistenraupe ins Dorf.', ['Nacht', 'Dorf.'], { asr: 'In der Nacht fahrt ihr mit der Pistenraube ins Dorf.' })] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'determined', bg: 'night' }), lines: [R('r08', 'Zehn Minuten. Nicht länger.', ['Zehn', 'Minuten.'], { asr: '10 Minuten. Nicht länger.' })] },
  { pic: g => S.shop(g, { sign: 'APOTHEKE' }), lines: [N('a25', 'Die Apotheke ist dunkel und still.', ['dunkel'])] },
  { pic: g => T.pills(g), lines: [N('a26', 'Du findest die Schachteln. Ganz hinten im Regal.', ['Schachteln.'])] },
  { pic: g => S.shop(g, { sign: 'APOTHEKE', zombies: true }), lines: [N('a27', 'Dann kippt hinter dir ein Regal um.', ['Regal'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'shock', bg: 'night' }), lines: [N('a28', 'Du rennst. Rita hat den Motor schon an.', ['rennst.', 'Motor'])] },
  { pic: g => T.bed(g, { pills: true }), lines: [N('a29', 'Tag achtundfünfzig. Das Fieber sinkt.', ['Tag', 'achtundfünfzig.', 'sinkt.'], { asr: 'Tag 58. Das Fieber sinkt.' })] },
  { pic: g => T.bed(g, { pills: true, well: true, face: 'happy' }), lines: [B('b04', 'Ich habe doch gesagt, wir schaffen das!', ['schaffen'])] },
  // 6 · calm
  { pic: g => S.radio(g), lines: [N('a30', 'Tag sechzig. Das Radio sagt: Die Rettung kommt pünktlich.', ['Tag', 'sechzig.', 'pünktlich.'], { asr: 'Tag 60. Das Radio sagt, die Rettung kommt pünktlich.' })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'happy', bg: 'snow' }), lines: [N('a31', 'Noch vierzig Tage.', ['vierzig', 'Tage.'], { asr: 'Noch 40 Tage.' })] },
  { pic: g => S.base(g, { stage: 11, front: team() }), lines: [N('c03', 'Und im Gewächshaus wächst der erste Salat.', ['Salat'])] },
  { pic: g => S.base(g, { stage: 11, light: 'night', front: team(true) }), lines: [N('a32', 'Die Lichter brennen. Alle drei sind da.', ['Lichter', 'drei'])] },
  // 7 · cliffhanger
  { pic: g => S.base(g, { stage: 11, light: 'night', watch }), lines: [N('a33', 'Tag fünfundsechzig. Nachts hat Ben die Wache.', ['Tag', 'fünfundsechzig.', 'Wache.'], { asr: 'Tag 65. Nachts hat Ben die Wache.' })] },
  { pic: g => S.base(g, { stage: 11, light: 'danger', lamp: true, watch }), hold: 3.2, fx: [['beep', 0.3], ['beep', 0.95], ['beep', 1.6]], words: [[0.25, 2.9, ['PIEP!', 'PIEP!', 'PIEP!'], 'sound']] },
  { pic: g => S.heads(g, { faces: ['shock', 'shock', 'shock'], light: 'danger' }), lines: [R('r06', 'Sind sie zurück?', ['zurück'])] },
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'shock', bg: 'night', rail: true, binoc: true, light: 'danger' }), lines: [B('b05', 'Nein. Das sind keine Toten.', ['keine', 'Toten.'], { rate: '+0%' })], fx: [['rumbleStart', 0]] },
  { pic: g => T.binoTruck(g), lines: [N('a34', 'Brennende Fackeln. Und ein Lastwagen.', ['Fackeln.', 'Lastwagen.'])] },
  { pic: g => S.base(g, { stage: 11, light: 'danger', lamp: true, truck: 'road', watch }), lines: [N('a35', 'Das sind Menschen. Und sie wollen eure Vorräte.', ['Menschen.', 'Vorräte.'])], hold: 5.0 },
  { pic: g => S.base(g, { stage: 11, light: 'danger', lamp: true, truck: 'gate', broken: true, watch }), hold: 2.8, fx: [['impact', 0]], words: [[0, 0.5, ['RUMMS!'], 'sound'], [0.5, 2.8, ['ÜBERFALL!']]] },
  { pic: g => S.black(g), hold: 5.2, words: [[1.6, 4.4, ['FORTSETZUNG', 'FOLGT'], 'end']] },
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
  SHOTS.forEach(s => (s.words || []).forEach(([a, b, w, kind]) => out.push({ t0: s.t + a, t1: s.t + b, words: w, keys: kind === 'end' ? [1] : w.map((_, i) => i), sound: kind === 'sound', end: kind === 'end', text: w.join(' ') })));
  return out.sort((a, b) => a.t0 - b.t0);
}
export function shotAt(t) { let k = 0; for (let i = 0; i < SHOTS.length; i++) if (t >= SHOTS[i].t) k = i; return k; }
export function renderFilm(g, t, CUES) {
  SHOTS[shotAt(t)].pic(g);
  const c = CUES.find(c => t >= c.t0 && t < c.t1);
  if (c) subtitle(g, W, H, c.words, c.keys);
}

// Folge 1 — one timeline. Shots are stills; times follow the voice (voices/dur.json): each shot holds its lines,
// 0.4 s apart, plus a short tail, never under 4 s. Effect shots have fixed lengths.
import { subtitle, stick } from './engine/kit.js';
import * as S from './scenes.js';
const { W, H, fig } = S;
const KAT = 'de-DE-KatjaNeural', KIL = 'de-DE-KillianNeural';
const N = (id, text, keys = [], x = {}) => ({ id, text, keys, ...x });               // narrator
const R = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: KAT, rate: '+2%', who: 'rita', ...x });
const B = (id, text, keys = [], x = {}) => ({ id, text, keys, voice: KIL, rate: '+6%', who: 'bene', ...x });
const hero = (o = {}) => fig(o.x ?? 60, o.z ?? 80, o.h ?? 120, { hat: 'green', face: o.face || 'neutral', pose: o.pose || 'stand', dir: o.dir ?? -1, bright: o.bright });
const team = (light) => [fig(-260, 60, 118, { hat: 'red', face: 'determined', pose: 'carry', dir: 1, bright: light }), hero({ x: 60, z: 70, face: 'happy', pose: 'point', bright: light }), fig(300, 100, 122, { hat: 'blue', face: 'happy', pose: 'wave', bright: light })];
const watch = (ctx, p) => stick(ctx, p[0], p[1], 90, { hat: 'green', face: 'neutral', pose: 'binoc', dir: -1, bright: true });

export const SHOTS = [
  // 1 · hook
  { pic: g => S.base(g, { stage: 0, front: [hero({ face: 'happy', pose: 'wave' })] }), lines: [N('a01', 'Du bist im Skiurlaub. Allein, auf einer Hütte in den Bergen.', ['Skiurlaub', 'Hütte'], { asr: 'Du bist im Ski-Urlaub. Allein, auf einer Hütte in den Bergen.' })] },
  { pic: g => S.radio(g), lines: [N('a02', 'Am ersten Morgen kommt eine Meldung im Radio.', ['Radio'])] },
  { pic: g => S.valley(g, { zombies: true }), lines: [N('a03', 'Die Toten stehen auf. Überall unten im Dorf.', ['Toten'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'shock', bg: 'hut' }), lines: [N('a04', 'Hilfe kommt in hundert Tagen.', ['hundert', 'Tagen'], { asr: 'Hilfe kommt in 100 Tagen.' }), N('a05', 'Du musst nur so lange überleben.', ['überleben'])] },
  // 2 · day 1
  { pic: g => S.valley(g, { avalanche: true, zombies: true, hero: 'worried' }), lines: [N('a06', 'Tag eins. Die Straße ins Tal ist verschüttet.', ['Tag', 'eins', 'verschüttet'], { asr: 'Tag 1. Die Straße ins Tal ist verschüttet.' })] },
  { pic: g => S.phone(g), lines: [N('a07', 'Dein Handy hat kein Netz.', ['Netz'])] },
  { pic: g => S.stores(g), lines: [N('a08', 'In der Küche: drei Dosen und ein halbes Brot.', ['drei', 'Dosen', 'Brot'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'worried', bg: 'hut' }), lines: [N('a09', 'Das reicht für zwei Tage.', ['zwei', 'Tage'])] },
  { pic: g => S.plan(g), lines: [N('a10', 'Du machst einen Plan.', ['Plan']), N('a11', 'Du brauchst Holz, Essen und einen Zaun.', ['Holz,', 'Essen', 'Zaun'])] },
  { pic: g => S.base(g, { stage: 0, front: [hero({ face: 'determined', pose: 'carry', x: 150, z: 40 })] }), lines: [N('c01', 'Zuerst das Holz. Ohne Feuer erfrierst du in einer Nacht.', ['Holz.', 'erfrierst'])] },
  // 3 · wood
  { pic: g => S.forest(g, {}), lines: [N('a12', 'Tag zwei. Du holst Holz aus dem Wald.', ['Tag', 'zwei.', 'Holz'], { asr: 'Tag 2. Du holst Holz aus dem Wald.' })] },
  { pic: g => S.forest(g, { hunter: true, face: 'worried', axe: true }), lines: [N('a13', 'Zwischen den Bäumen steht jemand.', ['jemand'])] },
  { pic: g => S.hunterHead(g), lines: [N('a14', 'Ein Jäger. Aber er atmet nicht mehr.', ['Jäger.', 'atmet'])] },
  { pic: g => S.forest(g, { hunter: true, face: 'shock' }), lines: [N('c02', 'Er hat dich gesehen.', ['gesehen'])] },
  { pic: g => S.skiEscape(g), lines: [N('a15', 'Du springst auf deine Ski und rast den Berg hinunter.', ['Ski'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'happy', bg: 'snow' }), lines: [N('c03', 'Unten bleibst du stehen. Im Tiefschnee sind sie langsam.', ['Tiefschnee', 'langsam']), N('c04', 'Das merkst du dir.', ['merkst'])] },
  { pic: g => S.base(g, { stage: 1, front: [hero({ face: 'happy', pose: 'point', x: 110, z: 60 })] }), lines: [N('a16', 'Tag fünf. Holz für einen Monat.', ['Tag', 'fünf.', 'Holz'], { asr: 'Tag 5. Holz für einen Monat.' }), N('a17', 'Und Bretter vor jedem Fenster.', ['Bretter'])] },
  // 4 · food
  { pic: g => S.stores(g), lines: [N('a18', 'Tag sechs. Die Dosen sind leer.', ['Tag', 'sechs.', 'leer'], { asr: 'Tag 6. Die Dosen sind leer.' })] },
  { pic: g => S.valley(g, { light: 'night', sledge: true }), lines: [N('a19', 'In der Nacht fährst du mit dem Schlitten ins Dorf.', ['Nacht', 'Dorf'])] },
  { pic: g => S.shop(g, {}), lines: [N('a20', 'Der Dorfladen. Die Regale sind noch voll.', ['Dorfladen.', 'voll'])] },
  { pic: g => S.finds(g), lines: [N('a21', 'Du nimmst Dosen, Batterien und eine Brechstange.', ['Batterien', 'Brechstange'])] },
  { pic: g => S.shop(g, { zombies: true }), lines: [N('a22', 'Dann hörst du etwas. Hinter dir.', ['Hinter'])] },
  { pic: g => S.backdoor(g), lines: [N('a23', 'Raus durch die Hintertür. Den ganzen Berg hinauf.', ['Hintertür.'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'shock', bg: 'night' }), lines: [N('c05', 'Sie folgen dir. Aber den Berg hinauf sind sie noch langsamer.', ['langsamer'])] },
  { pic: g => S.base(g, { stage: 1, light: 'night', front: [hero({ face: 'worried', pose: 'carry', x: 0, z: -60, bright: true })] }), lines: [N('a24', 'Du schaffst es. Knapp.', ['Knapp'])] },
  { pic: g => S.base(g, { stage: 2, front: [hero({ face: 'determined', pose: 'point', x: 110, z: -40 })] }), lines: [N('a25', 'Tag elf. Du baust einen Zaun.', ['Tag', 'elf.', 'Zaun'], { asr: 'Tag 11. Du baust einen Zaun.' }), N('a26', 'Mit einem Tor, das man verriegeln kann.', ['Tor'])] },
  { pic: g => S.base(g, { stage: 2, light: 'night' }), lines: [N('c06', 'Abends schließt du das Tor ab. Und alles bleibt ruhig.', ['Tor', 'ruhig'])] },
  // 5 · people
  { pic: g => S.radio(g, { night: true }), lines: [B('b01', 'Hallo? Hört mich jemand? Ich hänge fest. In der Gondel!', ['Gondel'], { radio: true })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'determined', bg: 'hut' }), lines: [N('a27', 'Tag zwölf. Da draußen hat noch jemand überlebt.', ['Tag', 'zwölf.', 'überlebt'], { asr: 'Tag 12. Da draußen hat noch jemand überlebt.' })] },
  { pic: g => S.cablecar(g, {}), lines: [N('a28', 'Du folgst der Seilbahn den Berg hinunter.', ['Seilbahn'])] },
  { pic: g => S.gondola(g), lines: [B('b02', 'Endlich! Ich sitze hier seit einer Woche!', ['Woche'])] },
  { pic: g => S.cablecar(g, { climb: true }), lines: [N('a29', 'Du steigst auf den Mast und holst ihn raus.', ['Mast']), N('a30', 'Er heißt Ben.', ['Ben'])] },
  { pic: g => S.station(g), lines: [N('a31', 'An der Talstation wartet noch jemand.', ['Talstation'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'determined', bg: 'snow' }), lines: [R('r01', 'Ich bin Rita. Die Hütte gehört meinem Vater.', ['Rita.'])] },
  { pic: g => S.oneHead(g, { hat: 'red', face: 'happy', bg: 'snow', seed: 9 }), lines: [R('r04', 'Ich kenne hier oben jeden Weg.', ['Weg'])] },
  { pic: g => S.heads(g, { faces: ['happy', 'happy', 'happy'] }), lines: [N('a32', 'Ihr seid jetzt zu dritt.', ['dritt'])] },
  { pic: g => S.trek(g), lines: [N('a33', 'Und zusammen baut ihr schneller.', ['schneller'])] },
  { pic: g => S.base(g, { stage: 3, front: team() }), lines: [N('a34', 'Tag achtzehn. Eine Palisade aus Baumstämmen.', ['Tag', 'achtzehn.', 'Palisade'], { asr: 'Tag 18. Eine Palisade aus Baumstämmen.' }), N('a35', 'Davor ein Wall aus Schnee.', ['Wall'])] },
  // 6 · build montage
  { pic: g => S.base(g, { stage: 4, watch, front: [fig(300, 60, 120, { hat: 'blue', face: 'happy', pose: 'wave' })] }), lines: [N('a36', 'Tag zwanzig. Ein Ausguck auf dem Dach.', ['Tag', 'zwanzig.', 'Ausguck'], { asr: 'Tag 20. Ein Ausguck auf dem Dach.' })] },
  { pic: g => S.base(g, { stage: 5, front: [fig(300, 60, 120, { hat: 'red', face: 'happy', pose: 'point', dir: 1 })] }), lines: [N('a37', 'Tag dreiundzwanzig. Eine Tonne für Schmelzwasser.', ['Tag', 'dreiundzwanzig.', 'Tonne'], { asr: 'Tag 23. Eine Tonne für Schmelzwasser.' })] },
  { pic: g => S.base(g, { stage: 6, front: [fig(-300, 80, 120, { hat: 'blue', face: 'happy', pose: 'carry', dir: 1 })] }), lines: [N('a38', 'Tag sechsundzwanzig. Ben baut eine Räucherhütte.', ['Tag', 'sechsundzwanzig.', 'Räucherhütte'], { asr: 'Tag 26. Ben baut eine Räucherhütte.' })] },
  { pic: g => S.base(g, { stage: 7, front: [hero({ face: 'determined', pose: 'point', x: 110, z: -60 })] }), lines: [N('a39', 'Tag achtundzwanzig. Eine Alarmlampe an einer Autobatterie.', ['Tag', 'achtundzwanzig.', 'Alarmlampe'], { asr: 'Tag 28. Eine Alarmlampe an einer Autobatterie.' })] },
  { pic: g => S.dollhouse(g), lines: [N('a40', 'Die Vorräte reichen jetzt für zwei Monate.', ['zwei', 'Monate'])] },
  { pic: g => S.base(g, { stage: 7, front: team() }), lines: [N('c07', 'Holz, Wasser, Dosen. Und drei Betten unter dem Dach.', ['Betten'])] },
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'happy', bg: 'hut' }), lines: [B('b03', 'Wir schaffen die hundert Tage!', ['hundert', 'Tage'], { asr: 'Wir schaffen die 100 Tage!' })] },
  // 7 · the next problem
  { pic: g => S.tracks(g), lines: [N('a41', 'Tag neunundzwanzig. Spuren im Schnee. Rund um die Palisade.', ['Tag', 'neunundzwanzig.', 'Spuren'], { asr: 'Tag 29. Spuren im Schnee. Rund um die Palisade.' })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'worried', bg: 'snow' }), lines: [N('c08', 'Keine Tierspuren. Schleifspuren.', ['Schleifspuren'])] },
  { pic: g => S.oneHead(g, { hat: 'blue', face: 'shock', bg: 'snow' }), lines: [B('b04', 'Die waren direkt am Zaun!', ['Zaun!'], { rate: '+0%' })] },
  { pic: g => S.heads(g, { faces: ['determined', 'worried', 'worried'] }), lines: [R('r02', 'Heute Nacht halten wir Wache.', ['Wache'])] },
  { pic: g => S.base(g, { stage: 7, light: 'night', watch }), lines: [N('a42', 'Tag dreißig. Nachts hast du die erste Wache.', ['Tag', 'dreißig.', 'Wache'], { asr: 'Tag 30. Nachts hast du die erste Wache.' })] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'neutral', bg: 'night', rail: true }), lines: [N('a43', 'Alles ist still.', ['still'])] },
  // 8 · cliffhanger (sound only from here)
  { pic: g => S.base(g, { stage: 7, light: 'danger', lamp: true, watch }), hold: 3.2, fx: [['beep', 0.3], ['beep', 0.95], ['beep', 1.6]], words: [[0.25, 2.9, ['PIEP!', 'PIEP!', 'PIEP!'], 'sound']] },
  { pic: g => S.heads(g, { faces: ['shock', 'shock', 'shock'], light: 'danger' }), lines: [R('r03', 'Was ist das?', ['das'])] },
  { pic: g => S.oneHead(g, { hat: 'green', face: 'shock', bg: 'night', rail: true, binoc: true, light: 'danger' }), lines: [N('a44', 'Du greifst zum Fernglas.', ['Fernglas'], { rate: '-2%' })], fx: [['rumbleStart', 0]] },
  { pic: g => S.bino(g), lines: [N('a45', 'Unten auf der Straße. Es sind Hunderte.', ['Hunderte'])] },
  { pic: g => S.base(g, { stage: 7, light: 'danger', lamp: true, horde: 'approach', watch }), lines: [N('a46', 'Sie kommen direkt auf die Hütte zu.', ['Hütte'])], hold: 5.0 },
  { pic: g => S.base(g, { stage: 7, light: 'danger', lamp: true, horde: 'gate', broken: true, watch }), hold: 2.8, fx: [['impact', 0]], words: [[0, 0.5, ['RUMMS!'], 'sound'], [0.5, 2.8, ['ANGRIFF!']]] },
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
    s.d = Math.max(s.hold ?? 0, need, s.hold ? 0 : 4.8);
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

// subtitles (cues.json for srt.py) + voice start times for the mix, and an overlap report
import { LINES, DUR, SHOTS, cues } from './film.js';
import { readFileSync, writeFileSync } from 'fs';
const words = JSON.parse(readFileSync(new URL('./voices/words.json', import.meta.url)));
const durs = JSON.parse(readFileSync(new URL('./voices/dur.json', import.meta.url)));
const c = cues(words);
writeFileSync(new URL('./cues.json', import.meta.url), JSON.stringify(c.map(x => ({ t0: x.t0, t1: x.t1, text: x.text.toUpperCase() })), null, 1));
writeFileSync(new URL('./voice_times.json', import.meta.url), JSON.stringify(LINES.map(L => ({ id: L.id, t: L.t })), null, 1));
LINES.forEach((L, i) => { const e = L.t + durs[L.id], n = LINES[i + 1] ? LINES[i + 1].t : DUR, cut = SHOTS.find(s => s[0] > L.t); console.log(L.id, L.t.toFixed(2), '→', e.toFixed(2), 'next', n.toFixed(2), 'cut', cut ? cut[0] : '-', e > n - 0.3 || (cut && e > cut[0] - 0.15) ? 'TIGHT' : ''); });

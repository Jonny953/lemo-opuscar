// subtitles (cues.json for srt.py), voice start times for the mix, and a timing report
import { setup, cues, LINES, SHOTS, DUR } from './film.js';
import { readFileSync, writeFileSync } from 'fs';
const words = JSON.parse(readFileSync(new URL('./voices/words.json', import.meta.url)));
const durs = JSON.parse(readFileSync(new URL('./voices/dur.json', import.meta.url)));
setup(durs);
const c = cues(words);
writeFileSync(new URL('./cues.json', import.meta.url), JSON.stringify(c.map(x => ({ t0: x.t0, t1: x.t1, text: x.text.toUpperCase() })), null, 1));
writeFileSync(new URL('./voice_times.json', import.meta.url), JSON.stringify(LINES.map(L => ({ id: L.id, t: +L.t.toFixed(4), radio: !!L.radio })), null, 1));
const long = SHOTS.filter(s => s.d > 7).map(s => SHOTS.indexOf(s) + ':' + s.d.toFixed(1));
console.log('DUR', DUR.toFixed(1), 's, shots', SHOTS.length, 'mean', (DUR / SHOTS.length).toFixed(2), 's; over 7 s:', long.join(' ') || 'none');

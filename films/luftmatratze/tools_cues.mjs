// exports subtitles (cues.json → .srt) and prints line timing against the next line
import { setup, srtCues, LINES, DUR } from './film.js';
import { readFileSync, writeFileSync } from 'fs';
const durs = JSON.parse(readFileSync(new URL('./voices/dur.json', import.meta.url)));
setup(durs);
const c = srtCues(); writeFileSync(new URL('./cues.json', import.meta.url), JSON.stringify(c, null, 1));
writeFileSync(new URL('./voice_times.json', import.meta.url), JSON.stringify(LINES.map(L => ({ id: L.id, t: +L.t().toFixed(4) })), null, 1));
LINES.forEach((L, i) => { const t = L.t(), e = t + durs[L.id], n = LINES[i + 1] ? LINES[i + 1].t() : DUR; console.log(L.id, t.toFixed(2), '→', e.toFixed(2), 'next', n.toFixed(2), e > n - 0.3 ? 'OVERLAP' : '', '| sub', c[i].t0.toFixed(2), c[i].t1.toFixed(2)); });

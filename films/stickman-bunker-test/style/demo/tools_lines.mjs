// lines.json for the voice tools, from the demo's single timeline
import { LINES } from './film.js';
import { writeFileSync } from 'fs';
writeFileSync(new URL('./lines.json', import.meta.url), JSON.stringify(LINES.map(L => ({ id: L.id, text: L.text, voice: L.voice || 'de-DE-ConradNeural', rate: L.rate || '-4%', ...(L.say ? { say: L.say } : {}), ...(L.asr ? { asr: L.asr } : {}) })), null, 1));

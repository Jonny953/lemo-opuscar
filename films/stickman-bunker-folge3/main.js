// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['800 74px Mont', '700 28px Mont'].map(f => document.fonts.load(f)));
let durs = {}, words = {};
try { durs = await (await fetch('voices/dur.json')).json(); } catch (e) {}
try { words = await (await fetch('voices/words.json')).json(); } catch (e) {}
const F = await import('./film.js');
F.setup(durs);
const CUES = F.cues(words);
window.DUR = F.DUR; window.EV = F.events(); window.CUES = CUES; window.SHOTS = F.SHOTS.map(s => [s.t, s.d]);
// voice subtitles mirror the spoken words 2–4 at a time (the style's rule) and sound words mirror their effect, so neither is timed for reading;
// ANGRIFF! and FORTSETZUNG FOLGT are read, so they are timed.
window.TEXTS = t => CUES.filter(c => t >= c.t0 && t < c.t1).map(c => {
  g.font = '800 74px Mont'; const w = g.measureText(c.text.toUpperCase()).width + 40;
  return { id: 'sub' + c.t0.toFixed(2), text: c.text, x0: 960 - w / 2, y0: 900, x1: 960 + w / 2, y1: 980, ...(c.voice || c.sound ? { pass: true } : {}) };
});
const shot = Q.get('shot');
window.render = t => {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  if (shot !== null) { F.SHOTS[+shot].pic(g); return; }
  F.renderFilm(g, t, CUES);
};
window.READY = true;

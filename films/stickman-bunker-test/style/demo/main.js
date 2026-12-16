// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
const cv = document.getElementById('c'), g = cv.getContext('2d');
await document.fonts.load('800 74px Mont');
let words = {}; try { words = await (await fetch('voices/words.json')).json(); } catch (e) {}
const F = await import('./film.js');
const CUES = F.cues(words);
window.DUR = F.DUR; window.EV = F.events(); window.CUES = CUES;
// voice subtitles mirror the spoken words 2–4 at a time (the style's rule), so they are not timed for reading; sound words mirror the effect they name; ANGRIFF! is timed.
window.TEXTS = t => CUES.filter(c => t >= c.t0 && t < c.t1).map(c => {
  g.font = '800 74px Mont'; const w = g.measureText(c.text.toUpperCase()).width + 40;
  return { id: 'sub' + c.t0.toFixed(2), text: c.text, x0: 960 - w / 2, y0: 900, x1: 960 + w / 2, y1: 980, ...(c.voice || c.sound ? { pass: true } : {}) };
});
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; F.renderFilm(g, t, CUES); };
window.READY = true;

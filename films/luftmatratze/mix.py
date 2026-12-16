"""Mix for "Die Luftmatratzen-Methode": score + voice + procedural foley + ambience → out/mix.wav.
Reads events.json (same times as the picture), voice_times.json, voices/*.wav, out/score.wav.
Two real silences: bar 21 (everything off, before the hiss) and room tone alone just before the payoff iris."""
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, env_exp, t_, norm, brown, whoosh, creak, clack, pop, thump, click, compress, limit

E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT
N = int((DUR + 0.5) * SR)
rng = np.random.default_rng(11)
sec = {e['id']: e['t'] for e in EV if e['type'] == 'section'}

# ---------------------------------------------------------------- foley palette (procedural)
def shhk(v=1):   # iris
    d = .32; x = whoosh(d) * .7 + hp(noise(d), 4000) * env_exp(d, .06) * .4; return norm(x) * v
def stamp(v=1):  # damped rubber stamp: a low thump plus a short paper slap
    x = thump(1, 110); y = lp(noise(.12), 900) * env_exp(.12, .015); x[:len(y)] += y * .7
    return norm(x) * v
def groan(d=1.3, v=1, f0=95):
    tt = t_(d); f = f0 * (1 + .06 * np.sin(2 * np.pi * 3.1 * tt) - .12 * tt / d)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    x = bp(saw, 300, 900) * 1.0 + bp(saw, 1100, 1700) * .5 + bp(noise(d), 500, 2000) * .25
    e = np.minimum(1, tt / .25) * np.minimum(1, (d - tt) / .4)
    return norm(x * e) * v
def slide(up=True, v=1):
    d = .55; tt = t_(d); f = (500 + 900 * tt / d) if up else (1400 - 900 * tt / d)
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + .01 * np.sin(2 * np.pi * 6 * tt))) / SR) + bp(noise(d), 1500, 4000) * .05
    return x * np.sin(np.pi * tt / d) ** .5 * .5 * v
def splash(v=1, small=False):
    d = .5 if small else .9; tt = t_(d)
    x = bp(noise(d), 600, 6000) * env_exp(d, .08 if small else .16)
    for k in range(10 if not small else 4):
        at = rng.random() * d * .7; dd = .05; f = 900 + rng.random() * 1500
        drop = np.sin(2 * np.pi * np.cumsum(np.linspace(f, f * 1.6, int(dd * SR))) / SR) * env_exp(dd, .012)
        s = int(at * SR); x[s:s + len(drop)] += drop[:len(x) - s] * .5
    return norm(x) * v
def crickets(d, v=1):
    out = np.zeros(int(d * SR)); t = 0.0
    while t < d - .3:
        for k in range(3):
            c = np.sin(2 * np.pi * 4700 * t_(.035)) * np.sin(np.pi * t_(.035) / .035)
            s = int((t + k * .05) * SR); out[s:s + len(c)] += c[:len(out) - s]
        t += .55 + rng.random() * .5
    return out * .25 * v
def gasp(v=1):
    d = .35; tt = t_(d); return norm(bp(noise(d), 700, 3500) * np.sin(np.pi * tt / d) ** 2 * (1 - tt / d)) * v
def hiss(d, v=1):
    tt = t_(d); x = hp(noise(d), 3500) * (1 + .3 * np.sin(2 * np.pi * 11 * tt)) * np.minimum(1, tt / .05) * np.minimum(1, (d - tt) / .08)
    return x * .35 * v
def slap(v=1):
    d = .25; return norm(lp(noise(d), 2500) * env_exp(d, .012) + thump(1, 160)[:int(d * SR)] * .6) * v
def puff(v=1):
    d = .5; tt = t_(d); x = bp(noise(d), 200, 1800) * np.sin(np.pi * tt / d) ** 1.5
    return norm(x) * v
def squeak(v=1, up=True):
    d = .28; tt = t_(d); f = 900 + (700 if up else -400) * tt / d
    x = np.sin(2 * np.pi * np.cumsum(f * (1 + .04 * np.sin(2 * np.pi * 28 * tt))) / SR) * np.sin(np.pi * tt / d)
    return x * .5 * v
def pip(d_i):
    d = .07; f = 1200 + d_i * 18; return np.sin(2 * np.pi * f * t_(d)) * env_exp(d, .02) * .5
def clink(v=1):
    d = .6; tt = t_(d); x = sum(a * np.sin(2 * np.pi * f * tt) * env_exp(d, tau) for f, a, tau in [(2400, 1, .12), (3700, .6, .08), (5600, .3, .05)])
    return norm(x + hp(noise(d), 5000) * env_exp(d, .004)) * v
def snap(v=1):
    x = click(1.4, 1); y = hp(noise(.05), 2000) * env_exp(.05, .006); x[:len(y)] += y; return norm(x) * v

fx = np.zeros((N, 2), np.float32)
def put(x, at, g, pan=0.0): add(fx, np.asarray(x, np.float32), at, g, pan)
for e in EV:
    t, ty = e['t'], e['type']
    if ty == 'iris': put(shhk(), t - .05, .32)
    elif ty == 'swish': put(whoosh(.3), t - .08, .22, .3)
    elif ty == 'pop': put(pop(), t, .22)
    elif ty == 'stamp': put(stamp(), t, .4)
    elif ty == 'groan': put(groan(1.4 if e.get('near') else 1.2, f0=88 if e.get('near') else 100), t, .3 if e.get('near') else .22, e.get('pan', 0))
    elif ty == 'swipe': put(whoosh(.22), t, .3, e.get('pan', 0))
    elif ty == 'slide': put(slide(bool(e.get('up'))), t, .3)
    elif ty == 'splash': put(splash(small=bool(e.get('small'))), t, .35 if e.get('small') else .5)
    elif ty == 'pull': put(creak(), t, .3, .3); put(lp(noise(.2), 2000) * env_exp(.2, .05), t + .05, .1, .4)
    elif ty == 'tok': put(clack(.7), t, .45, .3)
    elif ty == 'crickets': put(crickets(e['dur']), t, .35, .5); put(crickets(e['dur']), t + .3, .25, -.5)
    elif ty == 'gasp': put(gasp(), t, .3)
    elif ty == 'hiss': put(hiss(e['dur']), t, .4, .25)
    elif ty == 'slap': put(slap(), t, .45, .2)
    elif ty == 'puff': put(puff(), t - .1, .45); put(squeak(.6, True), t + .25, .2, .2)
    elif ty == 'squeak': put(squeak(1, True), t, .35 if not e.get('wings') else .45, .3 if e.get('wings') else 0)
    elif ty == 'tick': put(pip(e['d']), t, .22, -.3)
    elif ty == 'clink': put(clink(), t, .35, -.1)
    elif ty == 'snap': put(snap(), t, .4)

# ---------------------------------------------------------------- ambience: room tone + water lapping; crickets in the night (above)
amb = np.zeros((N, 2), np.float32)
d = N / SR
room = lp(brown(d), 350) * .025
lap = lp(noise(d), 900) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.37 * t_(d)) * np.sin(2 * np.pi * 0.11 * t_(d) + 1)) * .03
amb[:, 0] += (room + lap)[:N]; amb[:, 1] += (room + np.roll(lap, 9000))[:N]
# clock tick on half notes in daytime rule sections (very quiet)
for id_, a, b in [('r1', sec['r1'], sec['r2']), ('r2', sec['r2'], sec['r3'])]:
    t = a
    while t < b: put(click(.6, 1), t, .03, -.5); t += 2 * BEAT

# ---------------------------------------------------------------- voice: compressed, placed on the grid
vt = json.load(open(os.path.join(HERE, 'voice_times.json')))
vo = np.zeros((N, 2), np.float32); vact = np.zeros(N, np.float32)
for L in vt:
    x, sr = sf.read(os.path.join(HERE, 'voices', L['id'] + '.wav'), dtype='float32')
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = soxr.resample(x, sr, SR)
    x = x / (np.sqrt((x ** 2).mean()) + 1e-9) * .1
    x = compress(x, thr=.12, ratio=3)
    add(vo, x, L['t'], 1.0, 0.0)
    s = int(L['t'] * SR); vact[s:s + len(x)] = 1
vo = vo * 1.2
for c in range(2): vo[:, c] = limit(vo[:, c], .42)

# ---------------------------------------------------------------- music, ducked ~8 dB under the voice
mus, sr = sf.read(os.path.join(HERE, 'out', 'score.wav'), dtype='float32')
mus = mus[:N] if len(mus) >= N else np.pad(mus, ((0, N - len(mus)), (0, 0)))
k = int(.25 * SR); sm = np.convolve(vact, np.ones(k) / k, mode='same')
duck = 10 ** (-8 * np.clip(sm, 0, 1) / 20)
mus = mus * duck[:, None] * .45

# ---------------------------------------------------------------- silences
def gate(buf, a, b, fade=.06):
    ia, ib, f = int(a * SR), int(b * SR), int(fade * SR)
    g = np.ones(len(buf), np.float32); g[ia:ib] = 0
    g[max(0, ia - f):ia] = np.linspace(1, 0, ia - max(0, ia - f)); g[ib:ib + f] = np.linspace(0, 1, len(g[ib:ib + f]))
    buf *= g[:, None]
tS, tH = sec['turn'], sec['turn'] + BAR                     # silence A: bar 21, everything off (ambience too)
for b in (mus, amb, fx): gate(b, tS, tH - .02, .12)
tP = sec['payoff']                                           # silence B: room tone alone in the last beat before the payoff
gate(mus, tP - BEAT * 1.2, tP, .1)

mix = mus + amb + fx * .7 + vo
for c in range(2): mix[:, c] = limit(mix[:, c], .6)
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR)
for nm, b in [('music', mus), ('voice', vo), ('fx', fx), ('amb', amb)]:
    print(nm, round(20 * np.log10(np.sqrt((b ** 2).mean()) + 1e-9), 1), 'dBFS rms')

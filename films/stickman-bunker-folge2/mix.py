"""Mix for Folge 2: dry voice + three climax effects, nothing else → out/mix.wav.
No music, no room tone: between sentences the file is digital silence.
Reads events.json (same times as the picture), voice_times.json, voices/*.wav."""
import os, sys, json
import numpy as np, soundfile as sf, soxr
HERE = os.path.dirname(os.path.abspath(__file__))
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(HERE, '../..'))
sys.path.insert(0, LIB)
from core.audio.sfx import SR, add, bp, lp, hp, noise, env_exp, t_, norm, brown, thump, crash, limit, radio

E = json.load(open(os.path.join(HERE, 'events.json'))); DUR = E['dur']; EV = E['ev']
N = int((DUR + 0.2) * SR)
rng = np.random.default_rng(5)
voice = np.zeros((N, 2)); fx = np.zeros((N, 2))

# ---------------------------------------------------------------- voice, dry and centred
for v in json.load(open(os.path.join(HERE, 'voice_times.json'))):
    x, sr = sf.read(os.path.join(HERE, 'voices', v['id'] + '.wav'))
    if x.ndim > 1: x = x.mean(1)
    if sr != SR: x = soxr.resample(x, sr, SR)
    x = norm(x)
    if v.get('radio'): x = norm(radio(x)) * .85
    add(voice, x * .5, v['t'])

# ---------------------------------------------------------------- the three climax effects
def beep(v=1):        # a hard electronic alarm tone: two square-ish partials, short and clipped
    d = .42; tt = t_(d); f = 1150
    x = np.sign(np.sin(2 * np.pi * f * tt)) * .5 + np.sin(2 * np.pi * f * 1.5 * tt) * .4
    x = lp(x, 5000) * np.minimum(1, tt / .005) * np.minimum(1, (d - tt) / .02)
    return norm(x) * v
def horde(d, v=1):    # a dark swelling rumble with a groaning crowd inside it
    tt = t_(d); sw = (tt / d) ** 1.6
    low = lp(brown(d), 160) * 1.0 + np.sin(2 * np.pi * 38 * tt) * .35
    crowd = np.zeros(len(tt))
    for k in range(26):
        g0 = rng.random() * d * .85; gd = .9 + rng.random() * 1.4; f0 = 80 + rng.random() * 90
        n = int(min(gd, d - g0) * SR);
        if n < SR * .2: continue
        u = np.arange(n) / SR; f = f0 * (1 + .08 * np.sin(2 * np.pi * (2 + rng.random() * 2) * u) - .15 * u / gd)
        saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
        g = bp(saw, 250, 900) + bp(noise(n / SR)[:n], 400, 1600) * .3
        g = g * np.sin(np.pi * u / (n / SR)) ** 1.5
        s = int(g0 * SR); crowd[s:s + n] += g * (.4 + .6 * (g0 / d))
    x = norm(low) * .9 + norm(crowd) * .55
    return norm(x * (0.04 + .96 * sw) * np.minimum(1, (d - tt) / .03)) * v
def engine(d, v=1):   # a heavy diesel engine coming up the road, swelling, with a low rumble under it
    tt = t_(d); sw = (tt / d) ** 1.4
    f = 32 + 26 * sw + 2 * np.sin(2 * np.pi * 0.7 * tt)
    ph = np.cumsum(f) / SR; saw = 2 * (ph % 1) - 1
    x = lp(saw, 240) * 1.0 + lp(np.sign(np.sin(2 * np.pi * ph * 2)), 400) * .35 + lp(brown(d), 140) * .8
    x = x * (1 + .25 * np.sin(2 * np.pi * f * .5 * tt / 8))
    return norm(x * (0.05 + .95 * sw) * np.minimum(1, (d - tt) / .03)) * v
def impact(v=1):      # the gate gives way: sub thump, splintering wood, then nothing
    d = 2.2; out = np.zeros(int(d * SR))
    th = thump(1, 48); out[:len(th)] += th * 1.0
    th2 = thump(1, 90); out[:len(th2)] += th2 * .6
    cr = crash(1); out[int(.02 * SR):int(.02 * SR) + len(cr)] += lp(cr, 3500) * .55
    sp = bp(noise(.5), 800, 5000) * env_exp(.5, .09); out[:len(sp)] += sp * .45
    tail = lp(brown(d), 120) * env_exp(d, .45); out += tail * .5
    return norm(out) * v

for e in EV:
    if e['type'] == 'beep': add(fx, beep(.55), e['t'])
    elif e['type'] == 'rumble': add(fx, engine(e['dur'], .8), e['t'])
    elif e['type'] == 'impact': add(fx, impact(.95), e['t'])

mix = voice + fx
for c in range(2): mix[:, c] = limit(mix[:, c], .6)
mix[np.abs(mix) < 1e-6] = 0.0      # digital silence where nothing sounds
os.makedirs(os.path.join(HERE, 'out'), exist_ok=True)
sf.write(os.path.join(HERE, 'out', 'mix.wav'), mix.astype(np.float32), SR, subtype='FLOAT')
print('mix', round(N / SR, 2), 's, peak', round(float(np.abs(mix).max()), 3))

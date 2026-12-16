"""Original West-Coast cool-jazz score for "Die Luftmatratzen-Methode" (112 BPM, 4/4, 37 bars).
Vibraphone, flute, jazz pizzicato bass, brushes (synthesised swirl + hi-hat + snare taps), muted trumpet,
congas as bongos, glockenspiel as celesta. Every rule has its own vibraphone chord; the payoff moves up a whole tone.
Writes out/score.wav. Run from the library root:  .venv/bin/python films/luftmatratze/music/score.py
"""
import os, sys, json
import numpy as np, soundfile as sf
LIB = os.environ.get('LIB') or os.path.abspath(os.path.join(os.path.dirname(__file__), '../../..'))
sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR, add, bp, lp, hp, noise, env_exp

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, '..', 'out'); os.makedirs(OUT, exist_ok=True)
BPM = 112; BEAT = 60 / BPM; BAR = 4 * BEAT; NBARS = 37; DUR = (NBARS + 1) * BAR
S.seed(7)
SW = 2 / 3                      # swing: the off-beat eighth lands 2/3 into the beat
# bars are written in the 37-bar layout; one stop-time bar is inserted after bar 3 so the title card holds
def T(bar, beat=0.0): return (bar + (1 if bar >= 4 else 0)) * BAR + beat * BEAT
STOP = 4 * BAR   # absolute start of the inserted bar
def sw(b): f = b - int(b); return int(b) + (SW if abs(f - .5) < 1e-6 else f)
EV = []
def n(bar, beat, inst, pitch, dur_beats, vel, pan=0.0, gain=1.0, swing=True):
    EV.append((T(bar, sw(beat) if swing else beat), inst, pitch, (None if dur_beats is None else dur_beats * BEAT), vel, pan, gain))

# ---------------------------------------------------------------- harmony: one chord symbol per half or whole bar
M = {'C': 0, 'Db': 1, 'D': 2, 'Eb': 3, 'E': 4, 'F': 5, 'Gb': 6, 'G': 7, 'Ab': 8, 'A': 9, 'Bb': 10, 'B': 11}
Q = {'maj7': [0, 4, 7, 11], '6': [0, 4, 7, 9], 'm7': [0, 3, 7, 10], '7': [0, 4, 7, 10], 'm9': [0, 3, 10, 14], 'm7b5': [0, 3, 6, 10], '9': [0, 4, 10, 14], 'maj9': [0, 4, 11, 14]}
def parse(c):
    r = c[:2] if len(c) > 1 and c[1] == 'b' else c[:1]
    return M[r], Q[c[len(r):]]
# bars → chords (lists of (beat, chord)); None = tacet bar
CH = {}
def put(bar, *chs):
    CH[bar] = [(0, chs[0])] if len(chs) == 1 else [(0, chs[0]), (2, chs[1])]
# hook + title
put(0, 'Fmaj7'); put(1, 'Fmaj7'); put(2, 'Fmaj7'); put(3, 'Gm7', 'C7')
# R1 (rule chord Fmaj7)
for b, c in zip(range(4, 10), [('Fmaj7',), ('Dm7', 'G7'), ('Gm7', 'C7'), ('Fmaj7',), ('Am7', 'D7'), ('Gm7', 'C7')]): put(b, *c)
# R2 (rule chord Gm9)
for b, c in zip(range(10, 15), [('Gm9',), ('Gm7', 'C7'), ('Am7', 'D7'), ('Gm7', 'C7'), ('Fmaj7',)]): put(b, *c)
# R3, half feel (rule chord Ebmaj7)
for b, c in zip(range(15, 21), [('Ebmaj7',), ('Ebmaj7',), ('Abmaj7',), ('Dm7b5', 'G7'), ('Cm7',), ('C7',)]): put(b, *c)
# TURN: bar 21 silence; 22–23 tension pedal; 24 patch → Dbmaj7; 25 C7; 26 resolve F6
put(22, 'C7'); put(23, 'C7'); put(24, 'Dbmaj7'); put(25, 'C7'); put(26, 'F6')
# PAYOFF up a whole tone (G): the four rule chords, one per bar, then hold
for b, c in zip(range(27, 32), [('Gmaj7',), ('Am9',), ('Fmaj7',), ('Ebmaj7', 'D7'), ('Gmaj9',)]): put(b, *c)
# END back home in F
for b, c in zip(range(32, 37), [('Fmaj7',), ('Gm7', 'C7'), ('Dbmaj7',), ('C7',), ('F6',)]): put(b, *c)

def chord_at(bar, beat):
    if bar not in CH: return None
    cur = None
    for b0, c in CH[bar]:
        if beat >= b0: cur = c
    return cur
def voicing(c, low=53):
    r, iv = parse(c)
    base = low + ((r - low) % 12)
    return [base + i for i in iv]

# ---------------------------------------------------------------- vibraphone comping + rule chords
RULE_BARS = {4: 'Fmaj7', 10: 'Gm9', 15: 'Ebmaj7', 24: 'Dbmaj7'}
for bar in range(NBARS):
    if bar not in CH or bar in (21,): continue
    for b0, c in CH[bar]:
        v = voicing(c, 57)
        if bar in RULE_BARS and b0 == 0:      # the rule's own chord: struck full, rolled upward
            for i, p in enumerate(v + [v[0] + 12]): n(bar, 0.0 + i * 0.04, 'vibraphone', p, 3.5, .5, -.25 + i * .12, swing=False)
            continue
        if 15 <= bar <= 20:                   # half feel: one soft chord per bar
            if b0 == 0:
                for i, p in enumerate(v): n(bar, 0, 'vibraphone', p, 3.8, .42, -.2 + i * .12, swing=False)
            continue
        if 27 <= bar <= 31:                   # payoff: arpeggios in eighths (celesta = glockenspiel) + vib chord
            for i, p in enumerate(v): n(bar, b0, 'vibraphone', p, 2 if len(CH[bar]) > 1 else 3.8, .5, -.2 + i * .12, swing=False)
            for k in range(8 if len(CH[bar]) == 1 else 4):
                n(bar, b0 + k * .5, 'glockenspiel', v[(k * 2) % len(v)] + 12, .5, .32, .35)
            continue
        hits = [0, 1.5] if len(CH[bar]) == 1 else [0]
        if bar in (0, 1): hits = [0]
        for h in hits:
            for i, p in enumerate(v): n(bar, b0 + h, 'vibraphone', p, 1.2 if h else 1.8, .38, -.2 + i * .1)
# hook: a rising glissando into bar 0, tremolo on the opening chord
for k in range(14): n(0, k * 0.06, 'vibraphone', 65 + k, .4, .35 + k * .02, .3, swing=False)
for k in range(10): n(1, k * 0.4, 'vibraphone', [69, 72, 76, 77][k % 4], .5, .3, -.2 + (k % 4) * .12, swing=False)

# ---------------------------------------------------------------- walking bass (jazz pizz), two-feel in the half-time section
def root(c, low=36):
    r, _ = parse(c); return low + ((r - low) % 12)
for bar in range(2, NBARS):
    if bar not in CH or bar == 21: continue
    if 15 <= bar <= 20 or bar in (22, 23):      # half feel / pedal: two notes a bar
        for b in (0, 2):
            c = chord_at(bar, b); r = root(c)
            n(bar, b, 'jazz_bass', r if b == 0 else r + 7, 1.9, .62, 0, swing=False)
        continue
    if bar in (30, 31):                          # the still frame: a held low root
        n(bar, 0, 'jazz_bass', root(chord_at(bar, 0)), 3.8, .6, 0, swing=False); continue
    if bar == 36:
        n(bar, 0, 'jazz_bass', root('F6'), 3.5, .7, 0, swing=False); continue
    for b in range(4):
        c = chord_at(bar, b); r = root(c); _, iv = parse(c)
        nb = bar + 1 if b == 3 else bar; nxt = chord_at(nb, 0 if b == 3 else b + 1) or c
        tgt = root(nxt)
        if b == 0: p = r
        elif b == 1: p = r + iv[1]
        elif b == 2: p = r + 7
        else: p = tgt + (1 if (bar + b) % 2 else -1)   # chromatic approach to the next root
        n(bar, b, 'jazz_bass', p, .95, .6 + (.08 if b == 0 else 0), 0, swing=False)

# ---------------------------------------------------------------- flute melody (title + end), muted trumpet (rule 2)
FLUTE_MOTIF = [(0, 72, .5), (.5, 69, .5), (1, 72, .5), (1.5, 74, 1), (2.5, 77, 1.5),       # C A C D F
               (4, 76, .5), (4.5, 74, .5), (5, 72, 1), (6, 69, 2)]                          # E D C A
def melody(bar0, notes, inst, vel=.55, pan=.2, tr=0):
    for b, p, d in notes:
        n(bar0 + int(b // 4), b % 4, inst, p + tr, d * .95, vel, pan)
melody(2, FLUTE_MOTIF, 'flute', .52)
melody(7, [(0, 77, .5), (.5, 76, .5), (1, 74, .5), (1.5, 72, 1.5), (3, 69, 1)], 'flute', .4)          # answer under rule 1
melody(11, [(0, 67, 1), (1, 70, .5), (1.5, 74, 1.5), (4, 76, .5), (4.5, 74, .5), (5, 72, 2)], 'trumpet_mute', .5, -.25)
melody(32, FLUTE_MOTIF, 'flute', .5)
melody(34, [(0, 77, .5), (.5, 76, .5), (1, 75, 1), (2, 72, 2)], 'flute', .42)                        # the motif bends (Db) for the gag
melody(36, [(0, 81, 3)], 'flute', .45)
# payoff: the motif a whole tone up, on the trumpet
melody(28, [(0, 74, .5), (.5, 71, .5), (1, 74, .5), (1.5, 76, 1), (2.5, 79, 1.5)], 'trumpet_mute', .45, -.2)

# ---------------------------------------------------------------- comedy colours
# turn: bassoon staccato tiptoes under the tension pedal (bars 22–23), a falling "deflate" line
for k, p in enumerate([48, 47, 46, 45, 44, 43]): n(22, k * .5 + .5, 'bassoon_stac', p, .4, .55, .1, swing=False)
for k, p in enumerate([55, 54, 53]): n(23, 1 + k, 'bassoon_stac', p, .5, .5, .1, swing=False)
# end gag: two low bassoon notes as the second iris opens
n(34, .5, 'bassoon_stac', 41, .6, .7, .3, swing=False); n(34, 1.5, 'bassoon_stac', 40, 1.2, .7, .3, swing=False)
# congas as bongos through the turn (from bar 22 beat 2)
for bar in range(22, 27):
    for b, v, var in [(0, .5, 'quinto'), (1.5, .4, 'quinto'), (2, .45, 'conga'), (3, .4, 'quinto'), (3.5, .35, 'muted')]:
        if bar == 22 and b < 2: continue
        n(bar, b, 'conga', var, None, v, .35)

# the inserted stop-time bar under the title: a C7sus vibraphone tremolo, a bass pedal, a flute trill
for k in range(12): EV.append((STOP + k * BEAT / 3, 'vibraphone', [60, 65, 67, 70][k % 4] + 12, .4, .3, -.2 + (k % 4) * .12, 1.0))
EV.append((STOP, 'jazz_bass', 36, 3.8 * BEAT, .62, 0, 1.0))
for k in range(8): EV.append((STOP + 2 * BEAT + k * BEAT / 4, 'flute', 79 if k % 2 else 77, BEAT / 4, .35, .2, 1.0))

# ---------------------------------------------------------------- render instruments
mus = S.render([dict(t=e[0], inst=e[1], pitch=e[2], dur=e[3], vel=e[4], pan=e[5], gain=e[6]) for e in EV], dur=DUR + 4, master=False)

# ---------------------------------------------------------------- brushes: synthesised swirl + hi-hat pedal on 2 & 4 + snare taps; ride on the payoff
dr = np.zeros_like(mus)
def swirl(at, d, v):
    x = bp(noise(d), 1800, 7000) * np.sin(np.linspace(0, np.pi, int(round(d * SR)))) ** 1.5 * v
    add(dr, x.astype(np.float32), at, 1.0, -.15)
def tap(at, v, f=3500):
    x = bp(noise(.09), f * .5, f * 1.6) * env_exp(.09, .02) * v
    add(dr, x.astype(np.float32), at, 1.0, .1)
for bar in range(2, NBARS):
    if bar == 21 or bar in (30, 31): continue
    half = 15 <= bar <= 20
    for b in range(4):
        if half and b % 2: continue
        swirl(T(bar, b), BEAT * (2 if half else 1) * .95, .05 if half else .07)
    for b in ((2,) if half else (1, 3)):
        EV2 = S.hit('hihat', 'pedal', .45 if not half else .3); add(dr, EV2, T(bar, b), .5, .2)
        tap(T(bar, b), .16)
    if not half and bar not in range(22, 27):
        tap(T(bar, 2 + SW), .07); tap(T(bar, 3 + SW), .05)
    if 27 <= bar <= 29:     # sticks on the ride for the payoff (spang-a-lang)
        for b in (0, 1, 1 + SW, 2, 3, 3 + SW): add(dr, S.hit('sus_cymbal', 'stick', .35), T(bar, b), .3, .3)
# hook swirl from beat 2
swirl(T(0, 2), BEAT * 2, .05); swirl(T(1, 0), BAR, .05)
# final: cymbal swell into the last chord
add(dr, S.hit('sus_cymbal', 'cresc', .4), T(35, 0), .45, .2)

mix = mus + dr
mix = S.room(mix, size=.38, mix=.16)
L = int(DUR * SR) + int(2.5 * SR); mix = mix[:L]
fade = int(2.0 * SR); mix[-fade:] *= np.linspace(1, 0, fade)[:, None]
pk = np.abs(mix).max(); mix = mix * (0.7 / pk)
sf.write(os.path.join(OUT, 'score.wav'), mix.astype(np.float32), SR)
json.dump({'bpm': BPM, 'bars': NBARS, 'dur': DUR, 'instruments': sorted({e[1] for e in EV} | {'hihat', 'sus_cymbal'})}, open(os.path.join(OUT, 'score.json'), 'w'))
print('score.wav', round(len(mix) / SR, 2), 's', sorted({e[1] for e in EV}))

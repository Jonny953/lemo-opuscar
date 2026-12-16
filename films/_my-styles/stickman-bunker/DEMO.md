# Demo — Stickman Bunker Build ("Folge 0": the test reel)

30 s, 1920×1080, 24 fps, German voice. `test.mp4`, poster `test.jpg`, code in `demo/` (`sh demo/build.sh` with `LIB` set to the library folder).

A man on a ski holiday; the dead rise; he fences the hut; at night the alarm goes, the horde comes up the valley road, the gate gives way. Built to show every row of `CHANGES.md` on screen at least once.

| t (s) | Picture (still) | Voice / sound | Shows |
|---|---|---|---|
| 0.0 | base shot, stage 0, day: the hut alone, green hat waving | "Du machst Urlaub auf einer Skihütte in den Bergen." | base shot, stick figure, earthy palette, subtitles with yellow key word |
| 4.2 | big heads (red worried, green determined, blue shock), radio on the shelf | character: "Leute, wir haben ein Problem!" — "Die Toten stehen auf." | close-up of heads, brows carry the expression |
| 8.6 | base shot, stage 1, day: fence and gate added | "Tag drei. Du baust einen Zaun aus Holz." | the growing base shot (same framing) |
| 14.2 | base shot, night: warm windows, moon, lamp off | "Nacht. Alles ist still." then digital silence | night light |
| 17.3 | base shot, danger: red wash, alarm lamp lit, figure arms up | alarm beeps ×3, "PIEP! PIEP! PIEP!" | danger light, sound word, first sound effect |
| 19.7 | binoculars: the horde on the valley road | rumble swelling 6 s under "Du nimmst das Fernglas." — "Sie kommen. Es sind Hunderte." | binocular set-up, second effect |
| 25.7 | base shot, danger: gate broken, zombies in the yard | impact, "RUMMS!" then "ANGRIFF!" | third effect, cliffhanger |
| 28.3 | black | silence | the final cut to black |

Notes
- The rumble is 6 s here (the style says ≈ 10 s) so the reel stays under 30 s.
- Voice subtitles are word-exact from Whisper word times and change every 2–4 words; they mirror the voice, so they are not timed for reading (marked `pass` in `TEXTS`). Sound words mirror their effect; "ANGRIFF!" is timed (2.15 s).
- Checks: speech-to-text 0 mismatches (Whisper small); −13.9 LUFS, peak −1.6 dBFS; pauses are digital zero.

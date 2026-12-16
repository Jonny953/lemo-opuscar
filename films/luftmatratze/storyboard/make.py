# Storyboard sheet: 9 key frames rendered by the film's own code, with shot, framing, time and line.
import sys
from PIL import Image, ImageDraw, ImageFont
D = sys.argv[1]
P = [
 (2.5,  '1 · Hook', 'Totale, Aufsicht · Iris auf, langsamer Push', '0,0–4,3 s', '„Die Zombie-Apokalypse. Sie ist da.“'),
 (6.5,  '2 · Titel', 'Titelkarte · Farbblock-Wipe von unten', '4,3–8,6 s', '„Keine Sorge. Es gibt eine Methode.“'),
 (15.8, '3 · Regel 1', 'Halbtotale, Schnitt durchs Becken · Medaillon, Maßpfeile', '8,6–21,4 s', '„Ein Zombie reicht 80 cm weit. Ihr Pool ist breiter.“'),
 (30.0, '4 · Regel 2', 'Halbnah · Schnur, Kühlbox, Call-out + Tag', '21,4–32,1 s', '„Pfirsiche aus der Dose. Für 40 Tage.“'),
 (41.3, '5 · Regel 3', 'Nacht, Pan mit der Drift · Paddelschlag', '32,1–45,0 s', '„Eine Hand bleibt immer am Wasser.“'),
 (48.6, '6 · Wendepunkt', 'Stille, dann Call-out aufs Ventil · PSSST', '45,0–51,4 s', '„Regel vier. Flicken immer dabei.“'),
 (55.0, '7 · Flicken', 'Halbnah · Flicken klatscht, 3× pusten', '51,4–57,9 s', '(nur Pusten, Bongos)'),
 (67.0, '8 · 40 Tage', 'Aufsicht, Kamera steht · Driftspur wird Ornament', '57,9–68,6 s', '„Tag 40. Alles nach Plan.“'),
 (74.5, '9 · Schluss-Gag', 'Iris schließt auf Herbert · 2. Iris: Schwimmflügel', '68,6–79,3 s', '„Zombies können nicht schwimmen. … Noch nicht.“'),
]
w, h, cols, pad, lab = 760, 428, 3, 24, 128
F1 = ImageFont.truetype(D + '/fonts/AlfaSlabOne-Regular.ttf', 26)
F2 = ImageFont.truetype(D + '/fonts/Jost.ttf', 21)
F2.set_variation_by_axes([500])
rows = (len(P) + cols - 1) // cols
S = Image.new('RGB', (cols * (w + pad) + pad, 110 + rows * (h + lab + pad)), (244, 234, 213)); d = ImageDraw.Draw(S)
d.text((pad, 26), 'Die Luftmatratzen-Methode · Storyboard (ca. 79 s)', font=ImageFont.truetype(D + '/fonts/AlfaSlabOne-Regular.ttf', 40), fill=(43, 36, 32))
for k, (t, a, b, c, l) in enumerate(P):
    im = Image.open(f'{D}/stills/t_{t}.jpg').convert('RGB').resize((w, h), Image.LANCZOS)
    x, y = pad + (k % cols) * (w + pad), 110 + (k // cols) * (h + lab + pad)
    d.rectangle([x - 3, y - 3, x + w + 2, y + h + 2], fill=(43, 36, 32)); S.paste(im, (x, y))
    d.text((x, y + h + 10), a, font=F1, fill=(217, 87, 58)); d.text((x + w, y + h + 14), c, font=F2, fill=(43, 36, 32), anchor='ra')
    d.text((x, y + h + 48), b, font=F2, fill=(43, 36, 32)); d.text((x, y + h + 80), l, font=F2, fill=(91, 75, 66))
S.save(D + '/storyboard/storyboard.jpg', quality=90); print(S.size)

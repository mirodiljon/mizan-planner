"""Kunim Android rasmlari: ilova belgisi (oddiy, dumaloq, moslashuvchan), splash va vidjet ko'rinishlari."""
import sys, math, os
from PIL import Image, ImageDraw, ImageFont
sys.path.insert(0, os.path.dirname(__file__))
RES = sys.argv[1]

def grad(size, c1=(255,165,205), c2=(226,71,159), c3=(139,92,246)):
    img = Image.new('RGB', (size, size)); px = img.load()
    for y in range(size):
        for x in range(size):
            t = (x + y) / (2 * (size - 1))
            if t < 0.5:
                k = t / 0.5; c = tuple(int(c1[i] + (c2[i] - c1[i]) * k) for i in range(3))
            else:
                k = (t - 0.5) / 0.5; c = tuple(int(c2[i] + (c3[i] - c2[i]) * k) for i in range(3))
            px[x, y] = c
    return img

def glyph(big, pad):
    """Oq oy va yulduzcha, shaffof fonda (big x big)."""
    out = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    s = big * (1 - 2 * pad) / 24.0; ox = oy = big * pad
    cm = Image.new('L', (big, big), 0); cd = ImageDraw.Draw(cm)
    cx, cy, r = 11.3, 12.6, 8.2
    cd.ellipse([ox + (cx - r) * s, oy + (cy - r) * s, ox + (cx + r) * s, oy + (cy + r) * s], fill=255)
    cx2, cy2, r2 = 15.2, 9.6, 6.9
    cd.ellipse([ox + (cx2 - r2) * s, oy + (cy2 - r2) * s, ox + (cx2 + r2) * s, oy + (cy2 + r2) * s], fill=0)
    out.paste(Image.new('RGBA', (big, big), (255, 255, 255, 255)), (0, 0), cm)
    d = ImageDraw.Draw(out)
    sx, sy, R, r0 = 18.6, 5.6, 2.3, 0.55
    pts = []
    for i in range(8):
        a = math.pi / 4 * i - math.pi / 2
        rr = R if i % 2 == 0 else r0
        pts.append((ox + (sx + rr * math.cos(a)) * s, oy + (sy + rr * math.sin(a)) * s))
    d.polygon(pts, fill=(255, 255, 255, 255))
    return out

def icon(size, shape):
    big = size * 4
    bg = grad(256).resize((big, big), Image.BICUBIC)
    m = Image.new('L', (big, big), 0); md = ImageDraw.Draw(m)
    if shape == 'round': md.ellipse([0, 0, big - 1, big - 1], fill=255)
    else: md.rounded_rectangle([0, 0, big - 1, big - 1], radius=int(big * 0.23), fill=255)
    out = Image.new('RGBA', (big, big), (0, 0, 0, 0)); out.paste(bg, (0, 0), m)
    g = glyph(big, 0.2 if shape == 'round' else 0.14)
    out.alpha_composite(g)
    return out.resize((size, size), Image.LANCZOS)

dens = {'mdpi': 1, 'hdpi': 1.5, 'xhdpi': 2, 'xxhdpi': 3, 'xxxhdpi': 4}
for dn, k in dens.items():
    d = f'{RES}/mipmap-{dn}'; os.makedirs(d, exist_ok=True)
    n = int(48 * k)
    icon(n, 'square').save(f'{d}/ic_launcher.png')
    icon(n, 'round').save(f'{d}/ic_launcher_round.png')
    f = int(108 * k); big = f * 4
    # moslashuvchan belgi: oldingi qatlam (faqat oy, xavfsiz 66dp ichida), orqa qatlam gradient
    fg = glyph(big, 0.30).resize((f, f), Image.LANCZOS); fg.save(f'{d}/ic_launcher_foreground.png')
    grad(256).resize((f, f), Image.BICUBIC).save(f'{d}/ic_launcher_bg.png')

# splash: to'q pushti fon, o'rtada belgi
for name in os.listdir(RES):
    p = f'{RES}/{name}/splash.png'
    if not os.path.exists(p): continue
    w, h = Image.open(p).size
    img = Image.new('RGB', (w, h), (58, 11, 49))
    glow = Image.new('L', (w, h), 0); gd = ImageDraw.Draw(glow)
    R = int(min(w, h) * 0.55)
    for i in range(40, 0, -1):
        rr = R * i / 40
        gd.ellipse([w * 0.85 - rr, -h * 0.08 - rr, w * 0.85 + rr, -h * 0.08 + rr], fill=int(150 * (1 - i / 40)))
    img.paste(Image.new('RGB', (w, h), (226, 71, 159)), (0, 0), glow)
    n = int(min(w, h) * 0.26)
    ic = icon(n, 'square')
    img.paste(ic, ((w - n) // 2, (h - n) // 2), ic)
    img.save(p)

# vidjet ko'rinishi (Android 11 va eskisi uchun)
def font(sz, bold=False):
    for f in ['/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf' if bold else '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf']:
        if os.path.exists(f): return ImageFont.truetype(f, sz)
    return ImageFont.load_default()

def card(w, h):
    big = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    g = Image.new('RGB', (w, h)); px = g.load()
    a, b = (58, 11, 49), (194, 56, 138)
    for y in range(h):
        for x in range(w):
            t = (x / w * 0.6 + (1 - y / h) * 0.4)
            px[x, y] = tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle([0, 0, w - 1, h - 1], radius=48, fill=255)
    big.paste(g, (0, 0), m)
    return big

os.makedirs(f'{RES}/drawable-nodpi', exist_ok=True)
im = card(720, 330); d = ImageDraw.Draw(im)
d.text((40, 34), 'KEYINGI NAMOZ', font=font(26), fill=(255, 220, 238))
d.text((560, 34), 'Toshkent', font=font(26), fill=(255, 220, 238))
d.text((40, 80), 'Asr', font=font(66, True), fill=(255, 255, 255))
d.text((200, 100), '15:43', font=font(44), fill=(255, 198, 227))
d.text((40, 165), '02:14:33 qoldi', font=font(28), fill=(255, 220, 238))
for i, (n, t) in enumerate([('Bomdod', '06:23'), ('Peshin', '12:46'), ('Asr', '15:43'), ('Shom', '17:28'), ('Xufton', '18:50')]):
    x = 40 + i * 132
    d.text((x, 232), n, font=font(22), fill=(255, 198, 227) if n == 'Asr' else (255, 220, 238))
    d.text((x, 264), t, font=font(30, True), fill=(255, 198, 227) if n == 'Asr' else (255, 255, 255))
im.save(f'{RES}/drawable-nodpi/preview_namoz.png')

im = card(720, 330); d = ImageDraw.Draw(im)
d.text((40, 30), 'Kun duosi \u00b7 Ilm so\u2018rash', font=font(26), fill=(255, 220, 238))
d.text((40, 76), 'Robbim, ilmimni ziyoda qil.', font=font(34, True), fill=(255, 255, 255))
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); ImageDraw.Draw(ov).rounded_rectangle([30, 170, 690, 300], radius=40, fill=(255, 255, 255, 40)); im.alpha_composite(ov); d = ImageDraw.Draw(im)
d.text((60, 190), 'Subhanalloh', font=font(34, True), fill=(255, 255, 255))
d.text((60, 240), 'Bugun: 99', font=font(24), fill=(255, 220, 238))
d.text((420, 210), '12/33', font=font(36, True), fill=(255, 198, 227))
d.ellipse([580, 180, 680, 280], fill=(255, 255, 255))
d.text((612, 196), '+', font=font(56, True), fill=(91, 15, 75))
im.save(f'{RES}/drawable-nodpi/preview_duo.png')
print('ok')

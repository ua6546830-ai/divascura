#!/usr/bin/env python3
"""Builds the DiVascura kinetic films from the motion-studio engine.
Only THEME and SPEC change, plus a small brand addendum (local fonts and DM Serif's single weight).
Usage: python3 build.py  -> reel.html, reel45.html, film.html, demo916.html, demo169.html"""
import json, pathlib, re, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from lines import REEL, FILM

HERE = pathlib.Path(__file__).parent
ENGINE = (HERE.parent / 'skill/motion-studio/assets/kinetic.html').read_text()
SHIFT = 0.15  # voice starts 0.15 s later in the mix, so the first word lands with the first shot

BRAND_CSS = """<style>
@font-face{font-family:'DM Serif Display';src:url(assets/dm.woff2)}
@font-face{font-family:'DM Serif Display';font-style:italic;src:url(assets/dmi.woff2)}
@font-face{font-family:Manrope;font-weight:400;src:url(assets/mr400.woff2)}
@font-face{font-family:Manrope;font-weight:700;src:url(assets/mr700.woff2)}
@font-face{font-family:Manrope;font-weight:800;src:url(assets/mr800.woff2)}
.w.big,.count,.cta h2 b,.w.ser{font-weight:400!important}
.w.big{letter-spacing:0}
.tb{font-weight:800}
.count small{font-size:.11em;color:var(--light);margin-top:.25em;font-weight:700}
.card{border-radius:28px;box-shadow:0 40px 90px #000a,0 0 0 2px #D5B76A55}
.cta .pill{color:#fff}
.brand{font-size:22px;opacity:.85}
.brand b{background:#D5B76A;color:#20352E;font-family:'DM Serif Display',serif;font-weight:400;font-size:24px}
</style>"""

def theme(w, h):
    return f"""const THEME = {{
  w: {w}, h: {h},
  bg: '#20352E', ink: '#F3EFE4', paper: '#F3EFE4',
  acc: '#A76C4B', deep: '#638477', light: '#D5B76A',
  base: 'Manrope', big: 'DM Serif Display', serif: 'DM Serif Display', mono: 'Manrope',
  brand: {{ mark: 'D', name: 'DiVascura · concept MVP, simulated data' }},
  wps: 3.2,
  seed: 11,
}};"""

def make(name, w, h, spec):
    html = ENGINE
    html = re.sub(r'<link href="https://fonts.googleapis.com[^>]+>', BRAND_CSS, html)
    html = html.replace('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js', 'assets/gsap.min.js')
    html = html.replace('<title>Kinetic film</title>', f'<title>DiVascura · {name}</title>')
    html = re.sub(r'const THEME = \{.*?\n\};', lambda m: theme(w, h), html, flags=re.S)
    body = ',\n'.join('  ' + json.dumps(L, ensure_ascii=False) for L in spec)
    html = re.sub(r'const SPEC = \[.*?\n\];', lambda m: 'const SPEC = [\n' + body + '\n];', html, flags=re.S)
    (HERE / f'{name}.html').write_text(html)
    print('wrote', name)

def voiced(texts, words, extra):
    """Attach whisper timings (+SHIFT) and set each line's d so the next shot opens on its first word."""
    words = [[[w, round(a + SHIFT, 3), round(b + SHIFT, 3)] for w, a, b in l] for l in words]
    out, s = [], 0.15
    for i, t in enumerate(texts):
        L = {'t': t, 'words': words[i], **extra[i]}
        nxt = words[i + 1][0][1] - 0.06 if i + 1 < len(texts) else words[i][-1][2] + 0.45
        L['d'] = round(nxt - s, 3); s = nxt
        out.append(L)
    return out

def hook_now(L):
    toks = [x for x in L['t'].split() if x != '/']
    first = next((k for k, x in enumerate(toks) if x.startswith('!')), len(toks))
    L['words'] = [[w, (a if k >= first else 0.15), b] for k, (w, a, b) in enumerate(L['words'])]
    return L

CTA = dict(top='Try the live MVP', big='DiVascura', pill='divascura.vercel.app')
SIGN = 'by Uzair Ahmad / Pharm.D candidate, FUUAST'

# ---------- REEL 9:16 ----------
def reel_spec(w, h):
    tall = h > 1500
    ty = 300 if tall else 220          # text top
    cy = 760 if tall else 560          # card top
    cw = 700 if tall else 520
    fs = 88 if tall else 76
    c = lambda x: dict(pos='c', y=x, fs=fs)
    ex = [
        {**c(700 if tall else 480), 'fs': 120 if tall else 104, 'shot': dict(bg='dark', push=1.08, grid=True)},
        {**c(1050 if tall else 820), 'shot': dict(bg='glow', tr='pixel'), 'fx': dict(type='count', to=34, label='million · IDF Diabetes Atlas 2025', x=110, y=360 if tall else 200, size=330 if tall else 260)},
        {**c(1050 if tall else 820), 'shot': dict(bg='dark', tr='flash'), 'fx': dict(type='count', to=12, label='per cent · WHO hypertension profile 2025', x=110, y=360 if tall else 200, size=330 if tall else 260)},
        {**c(720 if tall else 480), 'fs': 104 if tall else 90, 'shot': dict(bg='black', tr='whip', push=1.1)},
        {**c(560 if tall else 360), 'fs': 110 if tall else 96, 'shot': dict(bg='dark', tr='streak', grid=True), 'fx': dict(type='chat', text='divascura.vercel.app', x=200, y=1000 if tall else 720)},
        {**c(ty), 'shot': dict(bg='glow', tr='zoom'), 'fx': dict(type='card', src='assets/m1.jpg', w=cw, x=(w - cw) // 2, y=cy)},
        {**c(ty), 'shot': dict(bg='dark', tr='pixel'), 'fx': dict(type='card', src='assets/m2.jpg', w=cw, x=(w - cw) // 2, y=cy)},
        {**c(760 if tall else 520), 'fs': 100 if tall else 88, 'shot': dict(bg='black', tr='flash', push=1.06)},
        {**c(ty), 'shot': dict(bg='dark', tr='whip'), 'fx': dict(type='card', src='assets/m5.jpg', w=cw, x=(w - cw) // 2, y=cy)},
        {**c(720 if tall else 480), 'fs': 100 if tall else 88, 'shot': dict(bg='glow', tr='streak', push=1.08)},
    ]
    W = json.load(open(HERE / 'reel.words.json'))
    spec = voiced(REEL, W, ex); hook_now(spec[0])
    spec.append({'t': SIGN, 'pos': 'c', 'y': 1360 if tall else 1010, 'fs': 44 if tall else 38, 'd': 4.2,
                 'shot': dict(bg='dark', tr='zoom', grid=True),
                 'fx': dict(type='cta', **CTA, x=(w - 864) // 2 + 40, y=600 if tall else 380, size=104 if tall else 92)})
    return spec

# ---------- FILM 16:9 ----------
def film_spec():
    L = lambda **k: {**dict(pos='l', x=120, y=330, fs=64), **k}
    card = lambda src: dict(type='card', src=src, w=980, x=860, y=210)
    trs = ['pixel', 'flash', 'whip', 'streak', 'zoom']
    ex = [
        dict(pos='c', y=360, fs=150, shot=dict(bg='dark', push=1.08, grid=True)),
        L(x=780, y=360, fs=70, fx=dict(type='count', to=34, label='million · IDF Diabetes Atlas 2025', x=130, y=300, size=360)),
        L(x=780, y=360, fs=70, fx=dict(type='count', to=12, label='per cent · WHO hypertension profile 2025', x=130, y=300, size=360)),
        dict(pos='c', y=380, fs=110),
        dict(pos='c', y=260, fs=120, fx=dict(type='chat', text='divascura.vercel.app', x=640, y=620)),
        L(fx=card('assets/d1.jpg')),
        L(fx=card('assets/d4.jpg')),
        L(fx=card('assets/d5.jpg')),
        L(fx=card('assets/d6.jpg')),
        L(fx=card('assets/d2.jpg')),
        dict(pos='c', y=400, fs=120),
        dict(pos='c', y=330, fs=96),
        L(x=780, y=360, fs=70, fx=dict(type='count', to=91, label='per cent · StatCounter, Aug 2026', x=130, y=300, size=360)),
        L(x=780, y=360, fs=76, fx=dict(type='count', to=36, label='in the public MVP repo', x=130, y=300, size=360)),
        dict(pos='c', y=360, fs=104),
    ]
    bgs = ['dark', 'glow', 'dark', 'black', 'dark', 'glow', 'dark', 'dark', 'glow', 'dark', 'black', 'glow', 'dark', 'glow', 'hot']
    for i, e in enumerate(ex):
        if i: e['shot'] = dict(bg=bgs[i], tr=trs[(i - 1) % 5], push=1.06 if 'fx' not in e else 1.03)
    W = json.load(open(HERE / 'film.words.json'))
    spec = voiced(FILM, W, ex); hook_now(spec[0])
    spec.append({'t': SIGN, 'pos': 'c', 'y': 800, 'fs': 44, 'd': 5.2,
                 'shot': dict(bg='dark', tr='pixel', grid=True),
                 'fx': dict(type='cta', **CTA, x=560, y=250, size=110)})
    return spec

# ---------- DEMO (music only) ----------
STEPS = [('^1 She logs / BP and sugar', 1), ('^2 Asks in / Roman Urdu', 2), ('^3 Missed readings / are flagged', 3),
         ('^4 Her daughter / is alerted, / with consent', 4), ('^5 184/112 gets / urgent guidance', 5), ('^6 The doctor sees / one trend', 6)]
def demo_spec(w, h):
    tall = h > w
    trs = ['pixel', 'whip', 'streak', 'zoom', 'flash', 'whip']
    spec = [{'t': 'Six steps. / !One record.', 'pos': 'c', 'y': 760 if tall else 380, 'fs': 120 if tall else 140, 'd': 1.9,
             'words': [['Six', .15, .5], ['steps.', .15, .5], ['One', .7, 1.0], ['record.', .9, 1.2]], 'shot': dict(bg='dark', grid=True, push=1.08)}]
    for k, (t, n) in enumerate(STEPS):
        L = {'t': t, 'd': 2.6, 'shot': dict(bg='glow' if k % 2 else 'dark', tr=trs[k], push=1.03)}
        if tall: L.update(pos='c', y=250, fs=80, fx=dict(type='card', src=f'assets/m{n}.jpg', w=640, x=(w - 640) // 2, y=640))
        else: L.update(pos='l', x=130, y=360, fs=76, fx=dict(type='card', src=f'assets/d{n}.jpg', w=1000, x=840, y=200))
        spec.append(L)
    spec.append({'t': 'Concept MVP / Simulated data', 'pos': 'c', 'y': 1380 if tall else 820, 'fs': 40, 'd': 3.6,
                 'shot': dict(bg='dark', tr='pixel', grid=True),
                 'fx': dict(type='cta', top='Try it yourself', big='DiVascura', pill='divascura.vercel.app', x=(w - 864) // 2 + 40 if tall else 560, y=600 if tall else 240, size=104 if tall else 110)})
    return spec

make('reel', 1080, 1920, reel_spec(1080, 1920))
make('reel45', 1080, 1350, reel_spec(1080, 1350))
make('film', 1920, 1080, film_spec())
make('demo916', 1080, 1920, demo_spec(1080, 1920))
make('demo169', 1920, 1080, demo_spec(1920, 1080))

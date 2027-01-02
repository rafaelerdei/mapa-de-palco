# Baterias, percussão, amplificadores, cordas
from base import *
ITENS = {}
def item(id):
    def d(f): ITENS[id] = f; return f
    return d

# ---------- ferragens comuns ----------
def tripe(h, ab=24, x=0, z=0, mat='acoesc', giro=90, r=1.1, sobe=None, topo='acoesc'):
    for k in range(3):
        a = rad(giro + 120 * k); px, pz = x + ab * math.cos(a), z + ab * math.sin(a); haste((x + 1.6 * math.cos(a), ab * .75, z + 1.6 * math.sin(a)), (px, 1.2, pz), .95, mat); haste((x, ab * .22, z), (x + ab * .5 * math.cos(a), ab * .42, z + ab * .5 * math.sin(a)), .5, mat); cil(px, 0, pz, 1.7, 2.6, 'borracha')
    m = h if h < 50 else h * .55
    haste((x, ab * .15, z), (x, m, z), r + .35, mat); cil(x, ab * .7, z, 2.2, 3.2, 'preto')
    if h >= 50: cil(x, m - 3, z, 2.3, 5, 'preto'); haste((x, m, z), (x, h, z), r * .95, topo)
def pele(r, mat='pele'): torno([(.01, .5), (r - 1, .5), (r - .2, .1)], mat)
def tambor(r, h, mat='amarelo', ferr='cromo', afin=8, pm='pele'):
    """Tambor em pé com aros, afinadores e pele; base em y=0."""
    torno([(r - .9, .8), (r, 1.2), (r, h - 1.2), (r - .9, h - .8)], mat, seg=64)
    for y in (0, h - 2.6): torno([(r + .1, y), (r + 1.1, y), (r + 1.1, y + .6), (r + .75, y + .9), (r + .75, y + 2.2), (r + 1, y + 2.6), (r + .1, y + 2.6)], ferr, seg=64, tampa=0)
    with em(y=h - 1): pele(r + .15, pm)
    for k in range(afin):
        a = 2 * pi * (k + .5) / afin; cx, cz = math.cos(a), math.sin(a)
        haste(((r + 1.9) * cx, .6, (r + 1.9) * cz), ((r + 1.9) * cx, h - .2, (r + 1.9) * cz), .28, ferr); cil((r + 1.9) * cx, h - 1, (r + 1.9) * cz, .75, 1.6, ferr, seg=8)
        for y in ([h / 2] if h < 24 else [h * .24, h * .76]):
            with em((r + .9) * cx, y, (r + .9) * cz, ry=-math.degrees(a)): caixa(0, -2.4, 0, 2.2, 4.8, 1.9, ferr, .7)
def pratoS(r, mat='prato', hh=0):
    c = r * .22; torno([(.3, 2.2), (c * .5, 2), (c * .9, 1.1), (c * 1.1, .7), (r * .6, .1), (r, -.9), (r - .05, -1.05), (r * .6, -.1), (c, .4), (.3, 1.9)], mat, seg=72)
def ped_prato(x, y, z, r, rx=0, rz=0, h0=0):
    tripe(y - 2, 23, x, z, giro=x * 7)
    with em(x, y, z, rx=rx, rz=rz): cil(0, -2.4, 0, 1.5, 2, 'borracha'); pratoS(r); cil(0, 2.2, 0, 1.4, 1, 'borracha'); cil(0, 3, 0, .8, 1.8, 'cromo')
def bumbo(r=28, c=42, mat='amarelo', z=20, pedal=1):
    with em(0, r + 1.5, z):
        with em(z=-c / 2, rx=90):
            torno([(r - 1, 1), (r, 1.4), (r, c - 1.4), (r - 1, c - 1)], mat, seg=80)
            for y in (-1.6, c - 2.2): torno([(r - .6, y), (r + 1.5, y + .3), (r + 1.5, y + 3.5), (r - .6, y + 3.8)], 'laca', seg=80, tampa=0)
            with em(y=c - .8): torno([(.01, .5), (r - .6, .5), (r - .3, 0)], 'branco', seg=64); torno([(.01, .55), (r * .84, .55), (r * .84 + .1, .5)], 'laca', seg=64); aro(r * .84, .35, 'amarelof', y=.6, seg=64)
            with em(x=r * .5, y=c - .2, z=-r * .46): torno([(.01, .1), (r * .2, .1), (r * .2, .4), (r * .17, .5)], 'borracha')
            for k in range(10):
                a = 2 * pi * (k + .5) / 10; cx, cz = (r + 2.2) * math.cos(a), (r + 2.2) * math.sin(a); haste((cx, -1.5, cz), (cx, c + 1.5, cz), .35, 'cromo')
                for y in (1.5, c - 1.5):
                    with em(cx, y, cz, ry=-math.degrees(a)): caixa(-1.5, -1.6, 0, 3.2, 3, 1.8, 'cromo', .5)
                for y in (c * .24, c * .76):
                    with em(cx - math.cos(a) * 1.2, y, cz - math.sin(a) * 1.2, ry=-math.degrees(a)): caixa(0, -3, 0, 2.3, 6, 2.2, 'cromo', .7)
    for s in (-1, 1): haste((s * (r - 1), r * .8, z + 9), (s * (r + 9), 1, z + 19), .8, 'cromo'); cil(s * (r + 9), 0, z + 19, 1.5, 2.2, 'borracha')
    if pedal: caixa(0, 1, z - c / 2 - 16, 9, 1.5, 28, 'aco', .5); haste((-5, 2, z - c / 2 - 5), (-5, 24, z - c / 2 - 5), .8, 'cromo'); haste((5, 2, z - c / 2 - 5), (5, 24, z - c / 2 - 5), .8, 'cromo'); haste((-5, 24, z - c / 2 - 5), (5, 24, z - c / 2 - 5), .8, 'cromo')
def caixa_bat(x=-30, z=-20, y=52, mat='prata'):
    tripe(y - 3, 21, x, z)
    with em(x, y, z, rx=-5): [haste((0, -4, 0), (17.5 * math.cos(a), 2, 17.5 * math.sin(a)), .7, 'cromo') for a in (.5, 2.6, 4.7)]; tambor(17.8, 14.5, mat, afin=10, pm='branco')
def chimbal_p(x=-64, z=-14, y=84):
    tripe(y - 4, 22, x, z); caixa(x, 1, z - 14, 9, 1.4, 26, 'aco', .5)
    with em(x, y, z): pratoS(18)
    with em(x, y - 1.5, z, rx=180): pratoS(18)
    haste((x, y, z), (x, y + 17, z), .45, 'cromo'); cil(x, y + 3, z, 1.5, 3.5, 'cromo')
def tom(x, y, z, r, h, rx=10, rz=0, mat='amarelo'):
    with em(x, y, z, rx=rx, rz=rz): tambor(r, h, mat, afin=6)
def surdoB(x=46, z=-18, r=20.5, h=40, mat='amarelo'):
    with em(x, 17, z): tambor(r, h, mat)
    for k in range(3): a = rad(30 + 120 * k); cx, cz = math.cos(a), math.sin(a); tubo([(x + (r + 2.4) * cx, 46, z + (r + 2.4) * cz), (x + (r + 2.4) * cx, 9, z + (r + 2.4) * cz), (x + (r + 5) * cx, 1, z + (r + 5) * cz)], .65, 'cromo'); cil(x + (r + 5) * cx, 0, z + (r + 5) * cz, 1.3, 2.4, 'borracha')
def banco_b(x=4, z=-54, y=50):
    tripe(y - 6, 24, x, z); torno([(.01, 0), (16, 0), (17.5, 1.5), (17.8, 5), (16.5, 7.6), (12, 8.4), (.01, 8.1)], 'couro', x, y - 6, z); aro(17.7, .3, 'preto', x, y - 3.5, z)
def suporte_toms(xs, y=60, z=12):
    for x in xs: haste((x * .2, 52, z), (x * .25, y + 9, z), 1.1, 'cromo'); haste((x * .25, y + 9, z), (x * .62, y + 8, z), .9, 'cromo')
def kit(toms=((-17, 14), (17, 15.5)), pr=((-50, 116, 24, 21, 12, 8), (58, 110, 18, 25, 10, -10)), mat='amarelo', surdos=1, x2=0):
    for x in ((-31, 31) if x2 else (0,)):
        with em(x): bumbo(mat=mat)
    for x, r in toms: tom(x, 64, 14, r, r * 1.35, -12, 0, mat)
    suporte_toms([t[0] for t in toms], 62); caixa_bat(); chimbal_p(-66 if not x2 else -70); surdoB(mat=mat)
    if surdos > 1: surdoB(86, 10, 22.5, 42, mat)
    for p in pr: ped_prato(p[0], p[1], p[2], p[3], p[4], p[5])
    banco_b()
@item('bateria')
def _(): kit()
@item('bateria4')
def _(): kit(((6, 15.5),), ((-50, 112, 22, 21, 12, 8), (54, 106, 14, 25, 10, -10)))
@item('bateria6')
def _(): kit(((-30, 13), (0, 14), (30, 15.5)), ((-54, 118, 26, 21, 12, 8), (22, 122, 40, 20, 14, -4), (82, 106, -22, 25, 6, -10), (62, 118, 30, 22, 12, -10)), surdos=2)
@item('bateria2b')
def _(): kit(((-34, 13), (-4, 14), (28, 15.5)), ((-60, 118, 26, 21, 12, 8), (8, 126, 42, 21, 14, 0), (66, 116, 30, 23, 12, -10), (96, 104, -18, 26, 6, -10)), surdos=2, x2=1, mat='laca')
@item('bateriajazz')
def _():
    bumbo(23, 36, 'clara', 16); tom(-8, 52, 14, 15.5, 20, -12, 0, 'clara'); suporte_toms([-8], 50, 10); caixa_bat(-30, -20, 52, 'clara'); chimbal_p(-62); surdoB(40, -16, 18, 36, 'clara'); ped_prato(46, 98, 20, 26, 8, -6); ped_prato(-46, 102, 22, 23, 8, 6); banco_b()

# ---------- amplificadores ----------
def cantos(w, h, d, y=0):
    for x in (-1, 1):
        for yy in (0, 1):
            for z in (-1, 1): bola(x * (w / 2 - 1.4), y + 1.4 + yy * (h - 2.8), z * (d / 2 - 1.4), 2.1, 'preto')
def botoes(n, x0, x1, y, z, mat='creme', r=1.1):
    for i in range(n): x = x0 + (x1 - x0) * i / max(1, n - 1); deit(x, y, z, r, 1.6, mat, seg=14); caixa(x, y + .1, z + .9, .25, r * .8, .2, 'preto', 0)
def alca(y, w=18): tubo([(-w / 2, y, 0), (-w / 2 + 2, y + 2.6, 0), (0, y + 3.1, 0), (w / 2 - 2, y + 2.6, 0), (w / 2, y, 0)], 1, 'borracha'); [caixa(s * w / 2, y - .2, 0, 3, 1, 3.5, 'cromo', .3) for s in (-1, 1)]
def frente(w, h, z, y, tela='tela', b=2.4):
    """Moldura com tela rebaixada."""
    caixa(0, y, z - .9, w, h, 1.2, tela, .2); aroq(w, h, y, z, b)
def aroq(w, h, y, z, b=1, mat='amarelof', r=.28):
    c = [(-w / 2, y, z), (w / 2, y, z), (w / 2, y + h, z), (-w / 2, y + h, z)]
    for i in range(4): haste(c[i], c[(i + 1) % 4], r, mat)
def falante(x, y, z, r):
    deit(x, y, z, r, .8, 'fosco'); deit(x, y, z + .35, r * .78, .5, 'preto'); bola(x, y, z + .3, r * .3, 'grafite', sz=.5)
def combo(w=66, h=50, d=27, n=8, corpo='couro', tela='tela', y=0, rodas=0):
    with em(y=y + (2 if not rodas else 5)):
        caixa(0, 0, 0, w, h, d, corpo, 1.6); frente(w - 7, h - 17, d / 2 + .7, 3.5, tela); caixa(0, h - 11.5, d / 2 + .1, w - 7, 7.5, 1.4, 'acoesc', .3); botoes(n, -w / 2 + 11, w / 2 - 15, h - 7.8, d / 2 + 1.2); deit(w / 2 - 8, h - 7.8, d / 2 + 1.1, .9, .8, 'led_r', seg=12); deit(-w / 2 + 6.5, h - 7.8, d / 2 + 1, .9, .7, 'cromo', seg=12); cantos(w, h, d); alca(h)
    for x in (-1, 1):
        for z in (-1, 1): cil(x * (w / 2 - 6), y, z * (d / 2 - 5), 2.1, 2.4 if not rodas else 5, 'borracha')
def gabinete(w=76, h=76, d=36, cols=2, lins=2, corpo='couro', y=0, tela='tela', visivel=1):
    with em(y=y + 2):
        caixa(0, 0, 0, w, h, d, corpo, 1.6); frente(w - 7, h - 7, d / 2 + .7, 3.5, tela)
        if visivel:
            r = min((w - 12) / cols, (h - 12) / lins) / 2 - .6
            for i in range(cols):
                for j in range(lins): X = (i - (cols - 1) / 2) * (w - 9) / cols; Y = 3.5 + (h - 7) * (j + .5) / lins; deit(X, Y, d / 2 - .1, r, .9, 'grade', b=.5); aro_f(X, Y, d / 2 + .5, r); bola(X, Y, d / 2 + .2, r * .3, 'grafite', sz=.4)
        cantos(w, h, d)
        for s in (-1, 1): caixa(s * (w / 2), h * .55, 0, .8, 8, 14, 'preto', .3)
    for x in (-1, 1):
        for z in (-1, 1): cil(x * (w / 2 - 7), y, z * (d / 2 - 6), 2.2, 2.4, 'borracha')
def aro_f(x, y, z, r):
    with em(x, y, z, rx=90): aro(r, .45, 'acoesc')
def cabecote(w=70, h=25, d=24, y=0, corpo='couro', n=9):
    with em(y=y + 1): caixa(0, 0, 0, w, h, d, corpo, 1.5); caixa(0, 3.5, d / 2 + .1, w - 7, 7.5, 1.2, 'ouro' if corpo == 'couro' else 'acoesc', .3); frente(w - 7, h - 15, d / 2 + .6, 12.5, 'tela'); botoes(n, -w / 2 + 11, w / 2 - 15, 7.2, d / 2 + 1.1, 'preto'); deit(w / 2 - 8, 7.2, d / 2 + 1, .9, .8, 'led_r', seg=12); cantos(w, h, d); alca(h)
@item('gtramp')
def _(): combo()
@item('gtrstack')
def _(): gabinete(); cabecote(y=78)
@item('bassamp')
def _(): gabinete(66, 120, 40, 2, 4); cabecote(60, 20, 32, 122, 'grafite', 8)
@item('basscombo')
def _(): combo(58, 58, 38, 7); aro_f(0, 24, 20.2, 17)
@item('keyamp')
def _(): combo(58, 45, 32, 9); aro_f(0, 19, 17.2, 12)
@item('acamp')
def _(): combo(42, 34, 26, 6, 'couroc', 'telac')
@item('cab112')
def _(): gabinete(50, 46, 28, 1, 1)
@item('cab212')
def _(): gabinete(72, 48, 30, 2, 1)
@item('cab410')
def _(): gabinete(62, 64, 42, 2, 2)
@item('cabecote')
def _(): cabecote()

# ---------- corda ----------
CORPO = {
  'strato': suave([(0, 0), (9, .8), (15.5, 5), (16.3, 12), (12.8, 19), (12, 25), (14, 31), (11.5, 36.5), (7.5, 36), (5.2, 31.5), (0, 30.5), (-5, 32.5), (-8, 39), (-12, 41.5), (-14.2, 37), (-13, 30), (-11.6, 23), (-13.2, 17), (-16.6, 10), (-14.5, 3.5), (-8, .6)]),
  'sg': suave([(0, 0), (13, 2), (17, 10), (12, 20), (13, 28), (15, 37), (6, 31), (-6, 31), (-15, 37), (-13, 28), (-12, 20), (-17, 10), (-13, 2)]),
  'paul': suave([(0, 0), (13, 2), (17, 11), (11, 21), (12, 28), (15, 34), (5, 32), (-3, 37), (-11, 36), (-13, 29), (-11, 21), (-17, 11), (-13, 2)]),
  'violao': suave(espelha([(0, 0), (13, 1), (19, 11), (12, 25), (15, 37), (8, 46), (0, 47)])), 'redondo': suave(espelha([(0, 0), (12, 3), (17, 15), (12, 27), (5, 33), (0, 34)])),
  'arco': suave(espelha([(0, 0), (12, 2), (15, 9), (9, 15), (9, 21), (12, 30), (6, 36), (0, 37)])), 'resson': suave(espelha([(0, 0), (13, 1), (18, 11), (12, 25), (14, 36), (8, 44), (0, 45)]))}
def suporte_g(h=62, prof=-5):
    haste((0, h * .55, prof - 2), (-15, 1, 11), .85, 'preto'); haste((0, h * .55, prof - 2), (15, 1, 11), .85, 'preto'); haste((0, h * .55, prof - 2), (0, 1, -22), .85, 'preto'); haste((0, h * .5, prof - 2), (0, h, prof - 3), .9, 'preto')
    for s in (-1, 1): haste((0, 20, prof), (s * 9, 11, prof), .8, 'preto'); haste((s * 9, 11, prof), (s * 9, 11, 7), 1.1, 'borracha'); cil(s * 15, 0, 11, 1.5, 2, 'borracha')
    cil(0, 0, -22, 1.5, 2, 'borracha')
def corda(forma, mat, k=1, n=34, cordas=6, ac=0, bz=None, escala='escura', escudo='branco', mao=None, traste=20, y=13, sup=1, baixo=0, f=0, capt=3, borda=None):
    """Instrumento de corda de frente, inclinado no suporte."""
    bz = bz or (9.5 if ac else 4.2); C = CORPO[forma]; top = max(p[1] for p in C); f0 = bz / 2; ini = top - 15 if ac else top - 19 if not baixo else top - 15; fim = top + n
    with em(0, y, 0, rx=-9, s=k):
        chapa(C, bz, mat if not (ac and borda is None and False) else mat, 1.1 if not ac else .5)
        if ac: chapa([(p[0] * .965, .7 + p[1] * .97) for p in C], bz + .25, borda or 'clara', .2)
        lg = (4.3, 5.4) if cordas < 7 else (5, 6.4); lg = (3.9, 5.6) if baixo else lg
        chapa([(-lg[1] / 2, ini), (lg[1] / 2, ini), (lg[0] / 2, fim), (-lg[0] / 2, fim)], 1, escala, .15, z=f0 + .75); chapa([(-lg[1] / 2 + .3, top - 6), (lg[1] / 2 - .3, top - 6), (lg[0] / 2 - .2, fim), (-lg[0] / 2 + .2, fim)], 2.4, 'clara' if not ac else 'mogno', .8, z=f0 - .7)
        L = fim - (top * .24 if not ac else top * .22)
        if not f:
            for i in range(1, traste + 1):
                yy = fim - L * (1 - 2 ** (-i / 12))
                if yy > ini + .4: caixa(0, yy, f0 + 1.28, lg[1] - .7 - (lg[1] - lg[0]) * (yy - ini) / (fim - ini), .22, .2, 'cromo', 0)
                if i in (3, 5, 7, 9, 12, 15, 17) and yy > ini: cil_f(0, yy + L * .012, f0 + 1.27, .42, .12, 'osso')
        caixa(0, fim - .1, f0 + 1, lg[0], .7, 1, 'osso', .1); mao = mao or (mat if not ac else 'mogno')
        with em(0, fim, f0 - .2, rx=-10):
            lado = 0 if ac or forma in ('sg', 'paul') else 1; cp = 15 if cordas <= 6 else 18
            chapa(suave([(-lg[0] / 2, 0), (lg[0] / 2, 0), (3.6, 4), (4, cp - 1), (1.4, cp + 1), (-3, cp + (2 if lado else 0)), (-3.8, cp - 3), (-3.3, 4)], 4), 1.5, mao, .25)
            for i in range(cordas):
                if lado: yy, s, xx = 3 + i * (cp - 4) / max(1, cordas - 1), -1, -2
                else: m = (cordas + 1) // 2; yy, s = 4 + (i % m) * (cp - 6) / max(1, m - 1), (-1 if i < m else 1); xx = s * 1.9
                cil_f(xx, yy, .8, .55, 1, 'cromo'); haste((s * 3.4, yy, -.1), (s * 5.3, yy, -.1), .35, 'cromo'); bola(s * 5.8, yy, -.1, .95, 'osso' if ac else 'cromo', n=8)
        if ac:
            by = top * .6; cil_f(0, by, f0 + .12, 5.2 if forma != 'redondo' else 3.6, .15, 'osso'); cil_f(0, by, f0 + .2, 4.7 if forma != 'redondo' else 3.2, .15, 'laca'); aro_f2(0, by, f0 + .15, 6, 'escura'); caixa(0, top * .2, f0 + .5, 12 if forma != 'redondo' else 8, 2, 1, 'ebano', .3); caixa(0, top * .22 + .6, f0 + 1, 7, .4, .8, 'osso', .1)
        else:
            if escudo: chapa(suave([(-10, 9), (-1, 7), (10, 9), (10.5, 19), (6, 27), (4, 24), (-4, 24), (-8, 29), (-9, 19)]), .35, escudo, .1, z=f0 + .15)
            for i in range(capt): yy = (10.5, 15.5, 20.3)[i] if capt == 3 else (11.5, 19)[i] if capt == 2 else 14; caixa(0, yy - 1, f0 + .6, 8.6, 2.1 if capt == 3 else 3.6, 1, 'osso' if escudo == 'branco' and capt == 3 and not baixo else 'preto', .35)
            caixa(0, 5.4, f0 + .6, 8, 3.6, 1.2, 'cromo', .3)
            for x, yy in ((9.5, 4.5), (11.5, 8), (12.2, 11.8)): cil_f(x, yy, f0 + .2, 1.1, 1.3, 'osso' if escudo == 'branco' else 'ouro')
        esp = lg[0] * .78; pont = top * .22 + .8 if ac else 7
        for i in range(cordas): x = (i / max(1, cordas - 1) - .5); haste((x * esp * 1.35, pont, f0 + 1.7), (x * esp, fim + .4, f0 + 1.55), .07 if not baixo else .12, 'cromo')
    if sup: suporte_g(min(66, (top * .9 + 8) * k + 10))
def cil_f(x, y, z, r, c, mat):
    with em(x, y, z, rx=90): cil(0, 0, 0, r, c, mat, seg=24, b=.05)
def aro_f2(x, y, z, r, mat):
    with em(x, y, z, rx=90): aro(r, .18, mat)
@item('guitarra')
def _(): corda('strato', 'vermelho', escala='clara')
@item('guitarra2')
def _(): corda('sg', 'vinho', escudo='preto', capt=2, mao='laca')
@item('guitarra3')
def _(): corda('paul', 'sunburst', n=32, escudo=None, capt=2, mao='laca', bz=5)
@item('violao')
def _(): corda('violao', 'mogno', ac=1)
@item('baixo')
def _(): corda('strato', 'sunburst', 1.1, 47, 4, baixo=1, capt=2, escudo='preto', escala='clara')

@item('baixo5')
def _(): corda('sg', 'laca', 1.1, 47, 5, baixo=1, capt=2, escudo=None, mao='laca')
@item('guitarra7')
def _(): corda('sg', 'azul', 1, 37, 7, capt=2, escudo=None, mao='laca')
@item('violao7')
def _(): corda('violao', 'escura', 1.02, 34, 7, ac=1)
@item('violao12')
def _(): corda('violao', 'sunburst', 1.02, 34, 12, ac=1)
@item('viola')
def _(): corda('violao', 'escura', .94, 33, 10, ac=1, borda='sunburst')
@item('resson')
def _():
    corda('resson', 'escura', 1, 33, ac=1, borda='mogno')
    with em(0, 13, 0, rx=-9): cil_f(0, 15, 5.2, 11.5, .5, 'prata'); aro_f2(0, 15, 5.8, 11, 'cromo'); [cil_f(7 * math.cos(a * pi / 4), 15 + 7 * math.sin(a * pi / 4), 5.6, 1.7, .2, 'laca') for a in range(8)]; caixa(0, 14, 5.8, 9, 1.6, .8, 'ebano')
@item('cavaco')
def _(): corda('violao', 'mogno', .62, 30, 4, ac=1, traste=17, y=15)
@item('ukulele')
def _(): corda('violao', 'clara', .55, 28, 4, ac=1, traste=15, y=15, borda='clara')
@item('bandolim')
def _(): corda('redondo', 'mogno', .78, 28, 8, ac=1, traste=17, bz=6, y=15, borda='sunburst')
@item('banjo')
def _():
    corda('redondo', 'clara', .01, 1, 5, ac=1, sup=0); limpa(); suporte_g(60)
    with em(0, 15, 0, rx=-9):
        with em(0, 16, 0, rx=90): torno([(.01, -4), (14, -4), (15.5, -2), (15.5, 1), (14.6, 1.6)], 'mogno', seg=64); tambor(14.2, 5, 'prata', afin=12, pm='branco')
        chapa([(-2.3, 29), (2.3, 29), (1.9, 76), (-1.9, 76)], 2.2, 'mogno', .6, z=3.4); chapa([(-2.4, 29), (2.4, 29), (2, 76), (-2, 76)], .6, 'ebano', .1, z=4.9); chapa(suave([(-2, 76), (2, 76), (3.4, 82), (2.4, 90), (0, 88), (-2.4, 90), (-3.4, 82)]), 1.5, 'mogno', .3, z=3.2)
        for i in range(1, 20): caixa(0, 76 - 62 * (1 - 2 ** (-i / 12)), 5.3, 4, .2, .2, 'cromo', 0)
        for i in range(5): haste(((i - 2) * .95, 8, 6.8), ((i - 2) * .7, 76, 5.5), .08, 'cromo')
        caixa(0, 8, 5.6, 6, .7, 1.4, 'clara', .1)
        for s2 in (-1, 1):
            for yy in (80, 85): haste((s2 * 2.8, yy, 3), (s2 * 5, yy, 3), .35, 'cromo'); bola(s2 * 5.4, yy, 3, .9, 'osso', n=8)
def arco(k, n, bz, mat='mogno', cor='osso', espigao=0, y=12, ab=0):
    """Família do violino; k = escala."""
    C = CORPO['arco']; top = 37
    with em(0, y, 0, rx=-11, s=k):
        chapa(C, bz, mat, .5); chapa([(p[0] * .96, .7 + p[1] * .962) for p in C], bz + .7, 'sunburst', .3); f = bz / 2 + .35
        chapa([(-2, 15), (2, 15), (1.2, top + n), (-1.2, top + n)], 1, 'ebano', .2, z=f + 2); chapa([(-1.3, top - 1), (1.3, top - 1), (1.1, top + n), (-1.1, top + n)], 2, mat, .6, z=f + .7)
        chapa([(-1.4, 2), (1.4, 2), (2.2, 10), (-2.2, 10)], .8, 'ebano', .2, z=f + 1); chapa([(-2.6, 13), (2.6, 13), (2, 16.4), (-2, 16.4)], .5, 'clara', .1, z=f + 1.1, y=-1.5)
        for s2 in (-1, 1): tubo([(s2 * 4.8, 10, f), (s2 * 5.4, 11, f), (s2 * 4.7, 14, f), (s2 * 4.2, 17, f), (s2 * 3.4, 18, f)], .3, 'laca')
        tubo([(0, top + n, f + .6), (0, top + n + 5, f + .2), (0, top + n + 8, f - 1), (0, top + n + 7.4, f + 1), (0, top + n + 6, f + .2)], [1.3, 1.1, .9, .8, .7], mat)
        for i in range(4): haste(((i - 1.5) * .9, 9, f + 1.5), ((i - 1.5) * .5, top + n, f + 2.6), .07, 'cromo'); s2 = 1 if i % 2 else -1; haste((0, top + n + 1.5 + i, f + .5), (s2 * 3, top + n + 1.5 + i, f + .5), .35, 'ebano'); bola(s2 * 3.3, top + n + 1.5 + i, f + .5, .7, 'ebano', n=8)
        if espigao: haste((0, 0, 0), (0, -y / k, 1), .3, 'cromo')
        if k < 1.2: chapa(suave([(-5, 0), (-1, -.5), (0, 3), (-3, 6), (-6, 4)]), 1, 'ebano', .3, z=f + .8)
@item('violino')
def _(): arco(.95, 14, 4); suporte_g(36)
@item('violaarco')
def _(): arco(1.12, 14, 4, 'escura'); suporte_g(42)
@item('cello')
def _(): arco(1.95, 19, 11, espigao=1, y=16); haste((-24, 1, -26), (0, 62, -14), .9, 'preto'); haste((24, 1, -26), (0, 62, -14), .9, 'preto')
@item('baixoac')
def _(): arco(2.75, 22, 13, 'escura', espigao=1, y=12); haste((-30, 1, -36), (0, 80, -22), 1, 'preto'); haste((30, 1, -36), (0, 80, -22), 1, 'preto')
@item('harpa')
def _():
    caixa(4, 0, 0, 56, 8, 34, 'ouro', 3); tubo([(-24, 6, 0), (-27, 90, 0), (-26, 168, 0)], [4, 3.2, 3.6], 'ouro'); tubo([(-26, 168, 0), (-16, 176, 0), (0, 164, 0), (14, 150, 0), (30, 150, 0)], [3.6, 3, 2.6, 2.8, 4], 'ouro'); tubo([(30, 152, 0), (20, 90, 0), (-4, 8, 0)], [4, 8, 14], 'clara'); torno([(6, 0), (5, 3), (3.6, 6)], 'ouro', -26, 166, 0)
    for i in range(34): u = i / 33; x = -20 + 46 * u; topy = 172 - 24 * u if u > .25 else 168 + 6 * math.sin(u * 8); bx = -2 + 30 * u; haste((x, topy - 4, 0), (min(x, 27), max(14, (bx - 2) / 30 * 140 * .98), 0), .12, 'vermelho' if i % 7 == 0 else 'laca' if i % 7 == 3 else 'osso')
@item('steel')
def _():
    caixa(0, 66, 0, 84, 7, 24, 'mogno', 1); [caixa(0, 73, z, 80, 1, 9, 'laca', .3) for z in (-5.5, 5.5)]
    for z in (-5.5, 5.5): [haste((-36, 75, z + (i - 4.5) * .7), (36, 75, z + (i - 4.5) * .7), .08, 'cromo') for i in range(10)]; caixa(-38, 73, z, 4, 3, 8, 'cromo'); caixa(38, 73, z, 6, 2.4, 8, 'cromo'); caixa(28, 73.6, z, 3, 1.4, 8, 'preto')
    for x in (-38, 38):
        for z in (-10, 10): haste((x, 67, z), (x, 0, z), 1.1, 'cromo')
    haste((-38, 12, 2), (38, 12, 2), 1.2, 'aluminio'); [caixa(-20 + i * 8, 9, 8, 4, 1.4, 14, 'cromo', .4) for i in range(6)]; [haste((-20 + i * 8, 12, 2), (-20 + i * 8, 66, 0), .25, 'aco') for i in range(6)]
@item('suporteg')
def _(): suporte_g()
@item('racks')
def _():
    for z in (-14, 14): haste((-48, 2, z), (48, 2, z), 1.1, 'preto')
    for x in (-48, 48): haste((x, 2, -14), (x, 2, 14), 1.1, 'preto'); haste((x, 2, -6), (x, 62, -12), 1.1, 'preto')
    haste((-48, 62, -12), (48, 62, -12), 1.1, 'preto'); haste((-48, 2, 8), (48, 2, 8), 2, 'borracha'); haste((-48, 60, -10), (48, 60, -10), 2, 'borracha')
    for i, (f, m) in enumerate((('strato', 'vermelho'), ('paul', 'sunburst'), ('sg', 'laca'), ('strato', 'creme'))):
        with em(-34 + i * 23, -8, 0, ry=62): corda(f, m, .95, sup=0, capt=2, escala='escura', escudo=None if f != 'strato' else 'branco')

# ---------- percussão ----------
@item('eletronica')
def _():
    for s2 in (-1, 1): haste((s2 * 46, 0, -14), (s2 * 46, 96, 0), 1.9, 'preto'); haste((s2 * 46, 66, -3), (s2 * 20, 66, 22), 1.9, 'preto'); haste((s2 * 46, 5, -14), (s2 * 46, 3, 16), 1.9, 'preto')
    haste((-20, 66, 22), (20, 66, 22), 1.9, 'preto')
    def pad(x, y, z, r, rx=-14): 
        with em(x, y, z, rx=rx): cil(0, -3, 0, r, 3.4, 'fosco'); aro(r, .7, 'borracha', y=.5); torno([(.01, .6), (r - .8, .6)], 'branco')
    for x, z, r in ((-17, 18, 12.5), (15, 18, 12.5), (48, -6, 14)): pad(x, 72, z, r)
    pad(-34, 62, -16, 15, -6)
    def pc(x, y, z, r, rx=12): 
        with em(x, y, z, rx=rx): torno([(.3, 2), (4, 1.6), (r, 0), (r, -.8), (.3, .4)], 'borracha', seg=56); aro(r, .3, 'grafite')
        haste((x * .9, 66, z * .4), (x, y - 1, z), 1, 'cromo')
    pc(-54, 98, 16, 18); pc(54, 100, 14, 20); pc(-62, 84, -14, 15, 0)
    caixa(0, 14, 10, 24, 34, 9, 'fosco', 2); cil_f(0, 32, 15, 9.5, 1, 'branco'); haste((-10, 15, 10), (-14, 1, 16), .9, 'preto'); haste((10, 15, 10), (14, 1, 16), .9, 'preto'); caixa(0, 1, -14, 9, 1.5, 28, 'aco', .5); caixa(-32, 1, -40, 9, 1.5, 26, 'aco', .5)
    with em(-60, 72, -6, rx=-30, ry=-30): caixa(0, 0, 0, 24, 5, 16, 'preto', 1); caixa(-4, 5, -2, 9, .3, 6, 'tela_azul', 0); [cil(-8 + i * 4, 5, 4, 1, .8, 'grafite') for i in range(5)]
    banco_b(2, -52)
@item('tomsolo')
def _(): tripe(56, 24); tom(0, 58, 0, 15.5, 22, -8)
@item('caixa')
def _(): caixa_bat(0, 0, 58)
@item('bumbo')
def _(): bumbo(z=6)
@item('prato')
def _(): ped_prato(0, 102, 0, 24, 9, 0)
@item('chimbal')
def _(): chimbal_p(0, 0)
@item('banco')
def _(): banco_b(0, 0)
@item('surdob')
def _(): surdoB(0, 0)
@item('spd')
def _():
    tripe(82, 26)
    with em(0, 84, 0, rx=8):
        caixa(0, 0, 0, 37, 5, 33, 'preto', 1.5)
        for i in range(3):
            for j in range(3): caixa(-11.3 + i * 11.3, 5, -7.5 + j * 9, 10.4, 1, 8, 'grafite', .6); caixa(-11.3 + i * 11.3, 6, -4 + j * 9, 8, .2, .5, ('led_a', 'led_v', 'led_r')[(i + j) % 3], 0)
        caixa(0, 5, -14, 9, .4, 3, 'tela_azul', 0)
def conga(x, z, r, h=72, mat='clara', rz=0):
    with em(x, 4, z, rz=rz):
        torno([(r * .68, 0), (r * .8, h * .2), (r * 1.06, h * .55), (r * 1.08, h * .68), (r * .98, h)], mat, seg=56); torno([(r, h - 1), (r + 1.1, h - 1.4), (r + 1.1, h + .6), (r, h + .8)], 'cromo', seg=56, tampa=0)
        with em(y=h): pele(r, 'pelec')
        for y in (h * .22, h * .6): aro(r * (.82 if y < h / 2 else 1.085), .45, 'cromo', y=y)
        for k in range(6): a = 2 * pi * k / 6 + .3; haste(((r + 1.5) * math.cos(a), h, (r + 1.5) * math.sin(a)), ((r * 1.12) * math.cos(a), h * .72, (r * 1.12) * math.sin(a)), .4, 'cromo'); cil(r * 1.12 * math.cos(a), h * .68, r * 1.12 * math.sin(a), 1, 4, 'cromo', seg=10)
def cesto(x, z, r):
    for k in range(3): a = rad(90 + 120 * k); haste((x + r * .8 * math.cos(a), 8, z + r * .8 * math.sin(a)), (x + (r + 6) * math.cos(a), 1, z + (r + 6) * math.sin(a)), .8, 'cromo'); cil(x + (r + 6) * math.cos(a), 0, z + (r + 6) * math.sin(a), 1.4, 2, 'borracha')
    aro(r * .8, .5, 'cromo', x, 10, z)
@item('congas')
def _(): conga(-18, 0, 13.6); conga(18, 2, 15); cesto(-18, 0, 13.6); cesto(18, 2, 15)
@item('congas3')
def _(): [(conga(x, z, r), cesto(x, z, r)) for x, z, r in ((-32, 4, 13), (0, -4, 14.2), (33, 4, 15.6))]
def bong(y=0):
    for x, r in ((-10.2, 9), (11.2, 10.8)):
        with em(x, y): torno([(r * .82, 0), (r * .98, 15.5)], 'mogno'); torno([(r, 15), (r + .9, 15), (r + .9, 17), (r, 17.2)], 'cromo', tampa=0); aro(r * .86, .5, 'cromo', y=1)
        with em(x, y + 16.5): pele(r, 'pelec')
        for k in range(4): a = pi / 2 * k + .8; haste((x + (r + 1) * math.cos(a), y + 1, (r + 1) * math.sin(a)), (x + (r + 1.2) * math.cos(a), y + 17, (r + 1.2) * math.sin(a)), .35, 'cromo')
    caixa(0, y + 5, 0, 7, 6, 5, 'mogno')
@item('bongo')
def _(): tripe(80, 26); bong(80)
@item('timbales')
def _():
    tripe(74, 28)
    for x, r in ((-19, 17.5), (19.5, 19)):
        with em(x, 74, 0, rx=-4): tambor(r, 17, 'prata', afin=6, pm='branco')
    haste((0, 72, -2), (0, 104, 10), .8, 'cromo'); caixa(-4, 98, 10, 6, 5, 16, 'laca', 1.5); caixa(5, 98, 10, 8, 7, 20, 'vermelho', 2); ped_prato(40, 112, -14, 20, 8, -8)
@item('cajon')
def _(): caixa(0, 1.5, 0, 30, 47, 30, 'mogno', .8); caixa(0, 2.5, 15, 28.6, 45, .8, 'clara', .2); [cil_f(x, y, 15.5, .5, .3, 'aco') for x in (-13, 13) for y in (5, 18, 32, 45)]; [cil(x, 0, z, 1.6, 1.6, 'borracha') for x in (-12, 12) for z in (-12, 12)]
def pe3(r, y, h=28):
    for k in range(3): a = rad(30 + 120 * k); haste((r * math.cos(a), y + h * .5, r * math.sin(a)), ((r + 5) * math.cos(a), 1, (r + 5) * math.sin(a)), .85, 'cromo'); cil((r + 5) * math.cos(a), 0, (r + 5) * math.sin(a), 1.5, 2.2, 'borracha')
@item('surdo')
def _():
    with em(y=20): tambor(26, 52, 'prata', afin=10, pm='branco')
    pe3(28, 20, 40); caixa(27, 60, 8, 2, 1, 1, 'cromo')
@item('repique')
def _():
    tripe(46, 24)
    with em(y=46, rz=8): tambor(13.5, 30, 'prata', afin=8, pm='branco')
@item('repiquemao')
def _():
    tripe(46, 24)
    with em(y=46, rz=8): tambor(13.5, 30, 'laca', afin=8, pm='pelec')
@item('tanta')
def _():
    tripe(52, 24)
    with em(-32, 62, 0, rz=-88): torno([(13, 0), (16, 20), (17.2, 40), (16.6, 62)], 'laca', seg=64); torno([(16.8, 60), (18, 60), (18, 63), (16.8, 63.4)], 'cromo', seg=64, tampa=0); aro(13.2, .6, 'cromo'); [haste((17.8 * math.cos(a), 62, 17.8 * math.sin(a)), (16.6 * math.cos(a), 34, 16.6 * math.sin(a)), .4, 'cromo') for a in (k * pi / 4 for k in range(8))]
    with em(30.8, 64, 0, rz=-88): pele(17, 'pelec')
@item('rebolo')
def _():
    with em(y=18): tambor(17, 42, 'laca', afin=10, pm='pelec')
    pe3(18, 18, 36)
@item('cuica')
def _():
    tripe(50, 24)
    with em(y=52, rx=14): torno([(10.5, 0), (11.5, 26), (12, 30)], 'prata', seg=56); torno([(12, 28.5), (13.2, 28.5), (13.2, 31), (12, 31.2)], 'cromo', seg=56, tampa=0); [haste((12.6 * math.cos(a), 29, 12.6 * math.sin(a)), (11.4 * math.cos(a), 10, 11.4 * math.sin(a)), .35, 'cromo') for a in (k * pi / 3 for k in range(6))]
    with em(y=52, rx=14):
        with em(y=30.5): pele(12, 'pelec'); cil(0, .5, 0, 1.2, 1, 'escura')
@item('tamborim')
def _():
    tripe(92, 22)
    with em(y=94, rx=28): tambor(7.6, 5, 'laca', afin=6, pm='branco')
    haste((6, 92, 6), (22, 99, 12), .35, 'creme')
@item('zabumba')
def _():
    for s2 in (-1, 1): haste((s2 * 18, 1, -14), (s2 * 18, 24, 0), 1, 'preto'); haste((s2 * 18, 1, 14), (s2 * 18, 24, 0), 1, 'preto')
    haste((-18, 20, 0), (18, 20, 0), 1, 'preto')
    with em(0, 44, -11, rx=90):
        torno([(22.6, 1), (22.6, 21)], 'mogno', seg=72)
        for y in (-1, 19): torno([(22.6, y), (24.4, y), (24.4, y + 3.6), (22.6, y + 3.6)], 'escura', seg=72, tampa=0)
        with em(y=21.3): pele(23, 'branco')
        for k in range(12): a = 2 * pi * k / 12; haste((24.8 * math.cos(a), 0, 24.8 * math.sin(a)), (24.8 * math.cos(a + .25), 22, 24.8 * math.sin(a + .25)), .35, 'creme')
@item('djembe')
def _():
    torno([(13, 0), (12, 3), (8.5, 20), (8, 28), (11, 38), (16.5, 52), (17, 60)], 'mogno', seg=56); aro(17.3, .6, 'cromo', y=56); aro(17.8, .6, 'cromo', y=59); aro(9, .6, 'cromo', y=30)
    with em(y=60): pele(17, 'pelec')
    for k in range(20): a = 2 * pi * k / 20; haste((17.6 * math.cos(a), 57, 17.6 * math.sin(a)), (9 * math.cos(a + .15), 30, 9 * math.sin(a + .15)), .3, 'creme')
@item('pandeiro')
def _():
    tripe(88, 22)
    with em(y=92, rx=32):
        torno([(13, 0), (14, 0), (14, 4.6), (13, 4.6)], 'clara', seg=64, tampa=0)
        with em(y=4.4): pele(13.6, 'branco')
        aro(14.2, .4, 'cromo', y=4.4)
        for k in range(5):
            a = 2 * pi * k / 5
            with em(13.8 * math.cos(a), 2.2, 13.8 * math.sin(a)): torno([(.2, .9), (1, .9), (2.9, .3), (2.9, -.3), (1, -.9), (.2, -.9)], 'latao', seg=20)
@item('triangulo')
def _(): tripe(104, 22); haste((0, 104, 0), (9, 108, 0), .6, 'cromo'); haste((9, 108, 0), (9, 98, 0), .1, 'preto'); tubo([(9, 97, 0), (-1, 80, 0), (19, 80, 0), (9.8, 96, 0)], .75, 'prata', suave=False); haste((20, 84, 4), (30, 98, 6), .5, 'prata')
@item('carrilhao')
def _(): tripe(96, 24); haste((0, 96, 0), (0, 104, 0), .8, 'cromo'); caixa(0, 103, 0, 62, 3.4, 3.4, 'escura', .8); [haste((-28 + i * 1.65, 102, 0), (-28 + i * 1.65, 72 + i * .68, 0), .48, 'latao') for i in range(35)]
@item('blocos')
def _():
    tripe(90, 24); haste((-26, 90, 0), (26, 90, 0), .8, 'cromo')
    for x, m, w, d in ((-20, 'laca', 8, 18), (-7, 'vermelho', 7, 15), (6, 'azul', 6, 12)): caixa(x, 91, 2, w, 7, d, m, 2)
    caixa(20, 91, 0, 10, 6, 7, 'clara', 1.5)
@item('percmesa')
def _():
    for x in (-38, 38): haste((x, 1, -18), (x, 84, 14), 1.3, 'preto'); haste((x, 1, 18), (x, 84, -14), 1.3, 'preto')
    caixa(0, 84, 0, 92, 3, 50, 'tecido', 1.2)
    with em(-30, 90, -8, rx=12): torno([(12, 0), (13, 0), (13, 4), (12, 4)], 'clara', tampa=0); aro(13, .3, 'cromo', y=4)
    caixa(-4, 87, -10, 8, 6, 17, 'vermelho', 2); bola(-28, 92, 14, 5, 'laranja'); haste((-28, 90, 14), (-16, 88, 19), 1, 'escura'); bola(-10, 92, 15, 5, 'laranja'); haste((-10, 90, 15), (2, 88, 20), 1, 'escura'); deit(14, 90, 12, 3, 20, 'prata', 'x'); deit(28, 91, -8, 4, 26, 'mogno', 'x'); caixa(36, 87, 12, 12, 5, 6, 'clara', 1.5); cil(14, 87, -12, 6, 9, 'creme', 5)
def laminas(n, w0, c0, c1, y, mats, tubos=None, mesa='mogno', xx=62):
    for i in range(n):
        x = -xx + 2 * xx * i / (n - 1); c = c0 + (c1 - c0) * i / (n - 1); caixa(x, y, c * .32, w0, 1.8, c, mats, .3)
        if i % 7 not in (2, 6) and i < n - 1: caixa(x + xx / (n - 1), y + 3, -c * .62, w0 * .9, 1.8, c * .92, mats, .3)
        if tubos: cil(x, y - 6 - 42 * (1 - i / n), c * .3, w0 * .42, 5 + 42 * (1 - i / n), tubos, seg=16)
    for s2, d in ((-1, c0), (1, c1)):
        caixa(s2 * (xx + 7), y - 4, -d * .1, 5, 6, d * 2.1, mesa, 1)
        for z in (-d, d * .85): haste((s2 * (xx + 7), y - 3, z), (s2 * (xx + 7), 5, z), 1.6, mesa if mesa != 'mogno' else 'preto'); deit(s2 * (xx + 7), 3, z, 3, 2, 'borracha', 'x')
        haste((s2 * (xx + 7), 12, -d), (s2 * (xx + 7), 12, d * .85), 1.3, 'preto')
    haste((-xx - 7, 14, 0), (xx + 7, 14, 0), 1.5, 'preto')
@item('vibra')
def _(): laminas(22, 5, 38, 24, 82, 'prata', 'ouro', 'laca')
@item('marimba')
def _(): laminas(30, 5, 46, 24, 86, 'mogno', 'ouro', xx=88)
@item('xilo')
def _(): laminas(22, 3.8, 26, 15, 84, 'escura', 'aluminio', xx=48)
@item('glock')
def _(): tripe(80, 24); caixa(0, 80, 0, 62, 4, 32, 'preto', 1); [caixa(-27 + i * 3, 84, 5 - i * .1, 2.5, 1, 20 - i * .5, 'prata', .15) for i in range(19)]; [caixa(-25.5 + i * 3, 86, -9, 2.4, 1, 13 - i * .3, 'prata', .15) for i in range(18) if i % 7 not in (2, 6)]
@item('timpano')
def _():
    for x, r in ((-38, 33), (40, 36)):
        with em(x):
            torno([(.01, 24), (r * .4, 26), (r * .8, 40), (r * .98, 62), (r, 78)], 'latao', seg=72); torno([(r, 76), (r + 2, 76), (r + 2, 79), (r, 79.4)], 'cromo', seg=72, tampa=0)
            with em(y=78.6): pele(r, 'branco')
            for k in range(6): a = 2 * pi * k / 6; haste(((r + 2.6) * math.cos(a), 80, (r + 2.6) * math.sin(a)), ((r + 1) * math.cos(a), 56, (r + 1) * math.sin(a)), .6, 'cromo')
            for k in range(4): a = pi / 2 * k + .78; tubo([((r + 1) * math.cos(a), 58, (r + 1) * math.sin(a)), (r * .8 * math.cos(a), 26, r * .8 * math.sin(a)), (r * .75 * math.cos(a), 6, r * .75 * math.sin(a))], 1.3, 'acoesc'); cil(r * .75 * math.cos(a), 0, r * .75 * math.sin(a), 3, 6, 'borracha')
            cil(0, 6, 0, 18, 4, 'acoesc'); caixa(0, 4, r * .7, 9, 2, 22, 'aco', .5)
@item('gongo')
def _():
    for s2 in (-1, 1): haste((s2 * 52, 3, 0), (s2 * 52, 138, 0), 2, 'preto'); haste((s2 * 52, 3, -26), (s2 * 52, 3, 26), 2, 'preto')
    haste((-52, 138, 0), (52, 138, 0), 2, 'preto'); [haste((s2 * 20, 138, 0), (s2 * 20, 112, 0), .25, 'creme') for s2 in (-1, 1)]
    with em(0, 74, 0, rx=90): torno([(.01, 1.6), (9, 1.6), (12, 1), (40, 1), (43, 0), (43, -4), (42, -4), (41, 0)], 'prato', seg=96)
@item('bumboconc')
def _():
    for s2 in (-1, 1): haste((s2 * 40, 3, -28), (s2 * 40, 50, 0), 1.8, 'preto'); haste((s2 * 40, 3, 28), (s2 * 40, 50, 0), 1.8, 'preto')
    haste((-40, 30, 0), (40, 30, 0), 1.6, 'preto')
    with em(0, 66, -20, rx=90):
        torno([(44, 1), (44, 39)], 'mogno', seg=96)
        for y in (-1, 37): torno([(44, y), (46.5, y), (46.5, y + 4), (44, y + 4)], 'escura', seg=96, tampa=0)
        with em(y=40): pele(44.4, 'branco')
        for k in range(12): a = 2 * pi * k / 12; haste((48 * math.cos(a), 0, 48 * math.sin(a)), (48 * math.cos(a), 41, 48 * math.sin(a)), .5, 'cromo')
@item('pedal')
def _():
    caixa(0, 1, 0, 62, 2.6, 32, 'preto', .8); [caixa(0, 3.2, z, 60, .8, 5, 'acoesc', .2) for z in (-11, -3.5, 4, 11.5)]
    def pd(x, z, m, w=7.4, d=12): caixa(x, 4, z, w, 5.2, d, m, .9); cil(x, 9.1, z + d * .28, 1.2, 1.2, 'cromo'); [cil(x + k * w * .25, 9.1, z - d * .3, .95, 1.3, 'preto') for k in (-1, 1)]; bola(x, 9.3, z - .5, .45, 'led_r', n=6)
    for i, m in enumerate(('vermelho', 'amarelo', 'verde', 'branco', 'azul')): pd(-25 + i * 9.4, -7, m)
    for i, m in enumerate(('laranja', 'laca', 'roxo', 'prata')): pd(-24.5 + i * 9.8, 7.5, m, 7.8)
    with em(23.5, 4, 1, rx=8): caixa(0, 0, 0, 10, 4, 26, 'laca', 1); caixa(0, 4, 0, 9, 1, 24, 'borracha', .4)
    for i in range(4): tubo([(-21 + i * 9.4, 7, -7), (-20.3 + i * 9.4, 10, -7.5), (-19.6 + i * 9.4, 7, -7)], .35, 'borracha')
@item('pedalb')
def _(): pedaleira(('verde', 'laca', 'azul', 'amarelo'), 44)
def pedaleira(ms, w=44):
    caixa(0, 1, 0, w, 2.6, 18, 'preto', .8)
    for i, m in enumerate(ms): x = (i - (len(ms) - 1) / 2) * (w - 6) / len(ms); caixa(x, 3.6, 0, 7.6, 5.2, 12, m, .9); cil(x, 8.7, 3.4, 1.2, 1.2, 'cromo'); [cil(x + k * 1.9, 8.7, -3.5, .95, 1.3, 'preto' if m != 'laca' else 'creme') for k in (-1, 1)]
@item('multief')
def _():
    with em(y=1, rx=6):
        caixa(0, 0, 0, 52, 6, 27, 'preto', 1.5); caixa(-6, 6, -7, 16, .4, 8, 'tela_azul', .1); [cil(5 + i * 4.4, 6, -7, 1.5, 1.6, 'grafite') for i in range(4)]
        for i in range(5): cil(-21 + i * 8, 6, 8, 1.5, 1.8, 'cromo'); caixa(-21 + i * 8, 6, 4, 3, .3, .8, ('led_r', 'led_v', 'led_a', 'tela_azul', 'led_v')[i], 0); 
        for i in range(4): cil(-21 + i * 8, 6, 0, 1.5, 1.8, 'cromo')
        with em(20, 6, 0, rx=8): caixa(0, 0, 0, 9, 2, 24, 'borracha', .6)
@item('pedalvoz')
def _():
    with em(y=1, rx=5): caixa(0, 0, 0, 24, 5.5, 14, 'grafite', 1.3); [cil(x, 5.5, 3.6, 1.4, 1.6, 'cromo') for x in (-8, 0, 8)]; [cil(x, 5.5, -3.4, 1.4, 1.4, 'preto') for x in (-8.5, -4.5)]; caixa(4, 5.5, -3.4, 11, .3, 4, 'tela_azul', 0)

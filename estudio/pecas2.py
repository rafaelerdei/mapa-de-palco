# Teclados, sopros, DJ e computador, microfones e DI, monitores e PA
from base import *
from pecas1 import tripe, haste, cil_f, falante, frente, cantos, aroq, aro_f, botoes, cabecote, tambor, suporte_g, chapa
ITENS = {}
def item(id):
    def d(f): ITENS[id] = f; return f
    return d

# ---------- teclados ----------
# O músico fica atrás (-z): as teclas ficam do lado dele e o painel do lado do público.
def teclas(n, w, y, z, c=14.5, ini=0):
    """n teclas brancas em w cm, com a ponta do lado do músico em z."""
    l = w / n
    for i in range(n): caixa(-w / 2 + l * (i + .5), y, z + c / 2, l - .14, 1.5, c, 'osso', .18)
    for i in range(n - 1):
        if (i + ini) % 7 not in (1, 4): caixa(-w / 2 + l * (i + 1), y + 1.4, z + c * .68, l * .56, 1.1, c * .62, 'ebano', .2)
    caixa(0, y, z + c + .2, w, 1.6, .5, 'vinho', 0)
def xis(w, h, z=0):
    for x in (-w, w):
        haste((x, 3, z - 20), (x, h - 2, z + 15), 1.5, 'preto'); haste((x, 3, z + 20), (x, h - 2, z - 15), 1.5, 'preto'); deit(x, h * .5, z, 2, 5, 'acoesc', 'x')
    for zz in (-20, 20): haste((-w - 9, 2, z + zz), (w + 9, 2, z + zz), 1.5, 'preto'); [deit(s * (w + 9), 2, z + zz, 2, 3, 'borracha', 'x') for s in (-1, 1)]
    for zz in (-15, 15): haste((-w - 5, h - 1.6, z + zz), (w + 5, h - 1.6, z + zz), 1.5, 'preto')
def teclado(n, y, z=0, d=32, corpo='preto', visor=1, extra=12, alto=9):
    w = n * 2.35; W = w + extra
    caixa(0, y, z, W, alto, d, corpo, 1.4); teclas(n, w, y + alto - .4, z - d / 2 + .8, min(14.5, d * .5))
    zz = z + d / 2 - (d - 17) / 2; caixa(0, y + alto, zz, W - 3, .5, max(4, d - 19), 'grafite', .2)
    if visor: caixa(0, y + alto + .5, zz, min(24, W * .2), .4, 7, 'tela_azul', .1)
    for k in range(int(W / 11)):
        x = -W / 2 + 8 + k * 11
        if abs(x) > min(24, W * .2) / 2 + 4: [cil(x + j * 3.2, y + alto + .4, zz + 1.8, .95, 1.3, 'creme' if k % 3 == 0 else 'preto') for j in (-1, 0, 1)]; [caixa(x + j * 3.2, y + alto + .4, zz - 2.2, 2.3, .6, 1.5, ('led_a', 'cinza', 'cinza')[j + 1], .1) for j in (-1, 0, 1)]
    return W
@item('teclado')
def _(): xis(42, 74); teclado(52, 74)
@item('teclado2')
def _():
    xis(42, 70); teclado(52, 70, -6)
    for x in (-38, 38): haste((x, 70, 14), (x, 96, 12), 1.3, 'preto'); haste((x, 95, 12), (x, 93, -6), 1.3, 'preto')
    with em(0, 95, 6, rx=-9): teclado(36, 0, 0, 27, 'vermelho')
@item('synth')
def _(): xis(26, 80); teclado(29, 80, 0, 30, 'grafite')
@item('control')
def _():
    xis(22, 80); W = teclado(29, 80, 0, 27, 'branco', 0, 10, 7)
@item('sintmod')
def _():
    xis(26, 80); teclado(26, 80, -2, 24, 'mogno', 0, 10, 8)
    with em(0, 86, 9, rx=38): caixa(0, 0, 0, 70, 4, 26, 'mogno', .6); caixa(0, 4, 0, 66, .5, 23, 'preto', .1); [cil(-30 + i * 5, 4.4, -8 + j * 5.2, 1.3, 1.6, 'creme' if (i + j) % 4 else 'vermelho') for i in range(13) for j in range(4)]
@item('pianod')
def _():
    for x in (-66, 66): caixa(x, 0, 0, 4, 78, 36, 'laca', .8); caixa(x, 0, 2, 5, 4, 48, 'laca', 1)
    caixa(0, 22, 14, 130, 36, 2.5, 'laca', .4); caixa(0, 72, 0, 136, 11, 38, 'laca', 1); teclas(52, 122, 82.6, -18, 15); caixa(0, 83, 8, 128, .6, 16, 'grafite', .2); caixa(0, 83, 15, 70, 20, 2, 'laca', .5); [caixa(x, 5, -2, 2, 1.4, 9, 'ouro', .5) for x in (-5, 0, 5)]; caixa(0, 4, 8, 20, 12, 8, 'laca', 1)
@item('rhodes')
def _():
    for x in (-50, 50):
        for z in (-20, 20): haste((x, 62, z * .8), (x * 1.04, 0, z), 1.4, 'cromo')
    caixa(0, 60, 0, 116, 20, 54, 'couro', 2.5); caixa(0, 80, 9, 112, 3.5, 34, 'laca', 3); teclas(44, 104, 78.5, -25, 15); [cil(-44 + i * 6, 79.6, -7.5, 1.1, 1.6, 'cromo') for i in range(3)]; haste((-50, 30, 0), (50, 30, 0), .8, 'cromo'); cantos(116, 20, 54, 60); caixa(6, 0, -6, 8, 3, 18, 'cromo', .6)
@item('orgao')
def _():
    caixa(0, 0, 12, 124, 84, 40, 'mogno', 1)
    for x in (-59, 59): caixa(x, 0, -14, 6, 96, 30, 'mogno', 1)
    caixa(0, 66, -14, 112, 6, 32, 'mogno', .5); teclas(36, 92, 72, -30, 13); caixa(0, 72, -6, 112, 9, 14, 'mogno', .5); teclas(36, 92, 82, -18, 13); caixa(0, 84, 8, 118, 14, 30, 'mogno', .8); caixa(0, 98, 8, 124, 2, 34, 'mogno', .6)
    for i in range(18): caixa(-36 + i * 4.2, 91, -7.5, 2, 2, 3, ('vinho', 'osso', 'laca')[i % 3], .3)
    caixa(0, 4, -34, 92, 4, 36, 'escura', .5); [caixa(-42 + i * 7, 8, -34, 3.6, 1.6, 34, 'clara', .4) for i in range(13)]; caixa(0, 26, -60, 84, 4, 26, 'mogno', .8); [caixa(x, 0, -60, 4, 27, 24, 'mogno', .5) for x in (-38, 38)]
@item('leslie')
def _():
    caixa(0, 4, 0, 72, 100, 52, 'mogno', 1)
    for y in (14, 44, 74): [caixa(0, y + i * 4, 26, 58, 2, 1.4, 'escura', .3) for i in range(5)]
    [bola(x, 2.4, z, 2.4, 'borracha') for x in (-30, 30) for z in (-20, 20)]
def cauda():
    return [(-75, -62), (75, -62), (75, -18), (68, 4), (54, 22), (38, 46), (28, 76), (14, 96), (-10, 106), (-42, 104), (-66, 92), (-75, 70)]
def deita(pts, y, h, mat, b=.8):
    with em(0, y + h / 2, 0, rx=90): chapa(pts, h, mat, b)
@item('piano')
def _():
    C = suave(cauda(), 4); C = [(max(-75, min(75, x)), max(-62, z)) for x, z in C]; deita(C, 62, 32, 'laca', 1); deita([(x * .94, 2 + z * .93) for x, z in C], 93, 1.3, 'ouro', .1); deita([(x * .9, 6 + z * .88) for x, z in C], 94.2, .3, 'escura', 0)
    for i in range(36): x = -62 + i * 3.1; haste((x, 95.2, -36), (x + 3 - i * .12, 95.2, 88 - i * 2.6), .12, 'latao')
    caixa(0, 66, -72, 150, 10, 30, 'laca', 1.2); teclas(52, 122, 76, -86, 15); caixa(0, 76, -64, 124, 14, 3, 'laca', .8); [caixa(x, 66, -72, 12, 17, 30, 'laca', 2) for x in (-69, 69)]
    with em(-75, 94, 0, rz=38): deita([((x + 75), z) for x, z in C], 0, 2.2, 'laca', .8)
    haste((38, 94, 10), (28, 162, 6), 1, 'laca'); caixa(0, 94, -44, 66, 1.5, 3, 'laca'); 
    with em(0, 96, -46, rx=-18): caixa(0, 0, 0, 66, 24, 1.6, 'laca', .6)
    for x, z in ((-62, -60), (62, -60), (-22, 84)): torno([(5, 0), (4, 8), (4.6, 20), (7, 62)], 'laca', x, 4, z); deit(x, 3, z, 3, 3, 'ouro', 'x')
    haste((-6, 62, -50), (-4, 12, -56), 1.3, 'laca'); haste((6, 62, -50), (4, 12, -56), 1.3, 'laca'); caixa(0, 8, -58, 22, 6, 12, 'laca', 1); [caixa(x, 9, -68, 2.2, 1.4, 11, 'ouro', .5) for x in (-5, 0, 5)]; banquinho(0, -122)
def banquinho(x, z):
    caixa(x, 42, z, 72, 8, 34, 'couro', 3); caixa(x, 38, z, 70, 5, 32, 'laca', .6); [caixa(x + a * 30, 0, z + b * 12, 4.5, 39, 4.5, 'laca', .6) for a in (-1, 1) for b in (-1, 1)]
@item('pianoarm')
def _():
    caixa(0, 6, 16, 148, 112, 32, 'mogno', 1.2); caixa(0, 117, 14, 154, 3.5, 40, 'mogno', 1); caixa(0, 62, -14, 148, 11, 32, 'mogno', 1); teclas(52, 122, 73, -29, 15); [caixa(x, 62, -14, 12, 18, 32, 'mogno', 2) for x in (-68, 68)]; [caixa(x, 4, -26, 6, 60, 6, 'mogno', 1) for x in (-68, 68)]; caixa(0, 0, 8, 148, 7, 46, 'mogno', 1); caixa(0, 84, -2, 90, 24, 2, 'escura', .6); [caixa(x, 6, -6, 2.2, 1.4, 11, 'ouro', .5) for x in (-5, 0, 5)]; caixa(0, 16, 32.3, 136, 92, .6, 'escura', .2); banquinho(0, -58)
@item('bancotec')
def _(): banco_x()
def banco_x():
    for x in (-17, 17): haste((x, 3, -16), (x, 44, 13), 1.3, 'preto'); haste((x, 3, 16), (x, 44, -13), 1.3, 'preto')
    for z in (-16, 16): haste((-24, 2, z), (24, 2, z), 1.4, 'preto')
    caixa(0, 44, 0, 56, 7, 30, 'couro', 3)
@item('keytar')
def _():
    suporte_g(54)
    with em(0, 16, 0, rx=-9): chapa(suave([(-12, 0), (12, 0), (14, 20), (13, 70), (5, 78), (3, 104), (-3, 104), (-4, 80), (-11, 72), (-13, 20)]), 5, 'vermelho', 1); [caixa(3, 8 + i * 2.35, 3, 13, 2.2, 1.2, 'osso', .15) for i in range(25)]; [caixa(-.6, 9.4 + i * 2.35, 4, 7.4, 1.3, 1, 'ebano', .15) for i in range(24) if i % 7 not in (2, 6)]; [cil_f(-8, 12 + i * 5, 2.6, 1.2, 1.2, 'preto') for i in range(9)]; caixa(0, 84, 2.6, 3, 14, .5, 'preto', .2)
def cadeira(m='fosco'):
    caixa(0, 43, 0, 43, 4.5, 42, 'tecido' if m == 'fosco' else m, 2)
    with em(0, 56, -20, rx=-8): caixa(0, 0, 0, 42, 32, 3.5, 'tecido' if m == 'fosco' else m, 2)
    for x in (-20, 20): tubo([(x, 1, 20), (x, 43, 18), (x, 43, -17), (x, 86, -25)], 1.1, 'acoesc', suave=False); haste((x, 43, -16), (x, 1, -23), 1.1, 'acoesc'); [cil(x, 0, z, 1.5, 2, 'borracha') for z in (20, -23)]
@item('cadeira')
def _(): cadeira()
def acordeao():
    with em(0, 50, 6):
        caixa(-17, 0, 0, 9, 38, 20, 'vermelho', 2); [caixa(-12 + i * 2.4, .8, 0, 1.3, 36.4, 19, 'preto' if i % 2 else 'creme', .3) for i in range(9)]; caixa(14, 0, 0, 12, 40, 20, 'vermelho', 2)
        [caixa(20, 3 + i * 1.95, 7, 2, 1.8, 10, 'osso', .2) for i in range(18)]; [caixa(21, 4 + i * 1.95, 5, 1.4, 1.1, 6, 'ebano', .2) for i in range(17) if i % 7 not in (2, 6)]
        caixa(14, 6, 10.2, 8, 28, .8, 'cromo', .3); [caixa(14, 9 + i * 3.6, 10.9, 5.5, .9, .4, 'laca', .1) for i in range(7)]; [cil_f(-19 + j * 1.9, 5 + i * 2.5, 10, .65, .7, 'osso') for i in range(12) for j in range(4)]
@item('sanfona')
def _(): cadeira(); acordeao()
@item('gaita')
def _():
    tripe(104, 22)
    with em(0, 106, 0, rx=12): caixa(0, 0, 0, 13, 3, 3, 'prata', .6); caixa(0, 1, 1.6, 12, .9, .4, 'laca', .1)

# ---------- sopros ----------
def campana(R, r, c, mat='ouro', a=0): torno([(r, 0), (r * 1.15, c * .4), (r * 1.6, c * .68), (R * .55, c * .86), (R * .82, c * .96), (R, c), (R * .98, c + .3), (R * .8, c * .97), (R * .5, c * .86), (r * 1.3, c * .6)], mat, seg=56, tampa=0)
def chaves(pts, m='ouro', r=1.4):
    for x, y, z in pts: cil_f(x, y, z, r, .9, m); cil_f(x, y, z + .7, r * .6, .5, 'osso')
def sax(k=1, y=30, curvo=1, mat='ouro'):
    with em(0, y, 0, s=k, rx=-6):
        tubo([(-4, 66, -3), (-4, 40, 0), (-3, 16, 0), (-1, 5, 1), (4, 0, 3), (9, 3, 5), (11, 9, 6)], [1.5, 2.3, 3.3, 3.9, 4.2, 4.7, 5.2], mat, 24)
        with em(10.6, 8, 6, rz=-10, rx=12): campana(9.5, 5, 21, mat)
        tubo([(-4, 66, -3), (-4, 71, -4), (-7, 74, -8), (-12, 73, -13)], [1.4, 1.2, 1, .8], mat); tubo([(-11, 73.2, -12), (-16, 71, -17)], [1.3, .7], 'ebano', suave=False)
        chaves([(-4 + (i % 2) * .6, 58 - i * 6, 3.2 + i * .15) for i in range(8)], mat); chaves([(-3, 9, 4.5), (4, 3.5, 7)], mat, 2.4); haste((-6.5, 60, 2), (-5.8, 12, 3), .3, mat); haste((-1, 56, 3), (0, 14, 4), .3, mat)
def sup_sopro(h=30): 
    for k in range(3): a = rad(90 + 120 * k); haste((0, 9, 0), (19 * math.cos(a), 1, 19 * math.sin(a)), .9, 'preto'); cil(19 * math.cos(a), 0, 19 * math.sin(a), 1.4, 2, 'borracha')
    haste((0, 8, 0), (0, h, -1), 1, 'preto')
@item('sax')
def _(): sup_sopro(); haste((-8, 32, 2), (9, 32, 2), .9, 'borracha'); haste((0, 30, -1), (-5, 74, -5), .8, 'preto'); sax(1, 32)
@item('saxtenor')
def _(): sup_sopro(); haste((0, 30, -1), (-6, 76, -5), .8, 'preto'); haste((-8, 30, 2), (9, 30, 2), .9, 'borracha'); sax(1.25, 30)
@item('saxbari')
def _(): sup_sopro(); haste((0, 26, -1), (-7, 84, -5), .8, 'preto'); haste((-9, 22, 2), (10, 22, 2), .9, 'borracha'); sax(1.5, 22); tubo([(-14, 120, -16), (-6, 132, -14), (-2, 122, -8), (-6, 114, -5)], 1.4, 'ouro')
@item('saxsop')
def _():
    sup_sopro(22)
    with em(0, 12, 0): torno([(6, 0), (4, 5), (2.8, 14), (1, 58)], 'ouro'); cil(0, 58, 0, .9, 6, 'ebano', .6); chaves([(0, 16 + i * 5, 2.6 - i * .15) for i in range(8)], r=1)
def em_ped(h=92): tripe(h, 23)
@item('trompete')
def _():
    em_ped(84)
    with em(0, 92, 0, rz=-4, ry=-18):
        tubo([(-26, 2, 0), (14, 2, 0), (20, 0, 0), (20, -5, 0), (14, -7, 0), (-10, -7, 0), (-15, -5, 0), (-15, -1, 0), (-10, 0, .2), (16, 0, .2)], .75, 'ouro'); torno([(.4, 0), (.5, 4), (1.3, 6)], 'prata', -26, 2, 0, 20) if False else haste((-31, 2, 0), (-26, 2, 0), 1, 'prata')
        for x in (-3, 0.2, 3.4): cil(x, -9.5, 0, 1.35, 13, 'ouro'); cil(x, 3.5, 0, .5, 2, 'ouro'); cil(x, 5.2, 0, 1, .5, 'osso')
        with em(6, 0, 0, rz=-90): campana(6.4, .9, 24)
@item('flugel')
def _():
    em_ped(84)
    with em(0, 92, 0, rz=-4, ry=-18):
        tubo([(-26, 3, 0), (10, 3, 0), (17, 0, 0), (16, -8, 0), (8, -10, 0), (-12, -9, 0), (-16, -4, 0), (-10, 0, 0), (4, 0, 0)], 1.2, 'ouro'); haste((-30, 3, 0), (-25, 3, 0), 1.1, 'prata')
        for x in (-4, -.6, 2.8): cil(x, -11, 0, 1.5, 15, 'ouro'); cil(x, 4, 0, .5, 2, 'ouro'); cil(x, 5.8, 0, 1, .5, 'osso')
        with em(3, 0, 0, rz=-90): campana(8, 1.6, 27)
@item('trombone')
def _():
    em_ped(84)
    with em(0, 92, 0, rz=5, ry=-14):
        tubo([(-60, -7, 0), (26, -7, 0)], .8, 'ouro'); tubo([(-60, 0, 0), (26, 0, 0)], .8, 'ouro'); tubo([(-60, -7, 0), (-65, -3.5, 0), (-60, 0, 0)], .8, 'ouro'); haste((26, -7, 0), (32, -7, 0), 1.3, 'prata'); [haste((x, -7, 0), (x, 0, 0), .5, 'ouro') for x in (-30, 8, 20)]
        tubo([(24, 0, 0), (32, 2, 0), (33, 8, 0), (26, 11, 0), (-6, 11, 0)], [.9, 1, 1.1, 1.2, 1.5], 'ouro')
        with em(-4, 11, 0, rz=90): campana(10.5, 1.5, 34)
@item('flauta')
def _(): em_ped(90); haste((-33, 94, 0), (33, 94, 0), .95, 'prata'); [cil_f(x, 94, .8, 1, .6, 'prata') for x in range(-8, 30, 4)]; cil_f(-25, 94.6, 0, 1.1, 1.8, 'prata'); haste((-10, 95, .5), (28, 95, .5), .25, 'prata')
def palheta(c, r, mat='ebano', sino=3.4, met='prata', cor='prata'):
    sup_sopro(18)
    with em(0, 11, 0): torno([(sino, 0), (sino * .75, 3), (r * 1.15, 9), (r, 12), (r * .92, c)], mat); [aro(r * 1.08, .3, met, y=y) for y in (10, c * .45, c * .5, c - 2)]; torno([(r * .85, 0), (r * .8, 4), (.4, 9)], 'ebano', 0, c, 0, 20); chaves([(0, 14 + i * (c - 22) / 8, r + .1) for i in range(8)], cor, .9); haste((1.4, 14, r * .9), (1.4, c - 8, r * .9), .22, cor)
@item('clarinete')
def _(): palheta(58, 1.5)
@item('oboe')
def _(): palheta(56, 1.1, sino=2.4); haste((0, 76, 0), (0, 82, 0), .25, 'clara')
@item('clarone')
def _():
    sup_sopro(30)
    with em(0, 22, 0): torno([(1.9, 0), (1.9, 84)], 'ebano'); tubo([(0, 0, 0), (0, -6, 1), (3, -9, 4), (6, -4, 7)], [1.9, 2, 2.4, 3], 'prata'); tubo([(0, 84, 0), (0, 90, -1), (-4, 92, -5), (-9, 88, -9)], [1.4, 1.2, 1, .9], 'prata'); haste((-9, 88, -9), (-13, 85, -12), 1.1, 'ebano'); chaves([(0, 6 + i * 8, 2) for i in range(10)], 'prata', 1.2); haste((1.8, 6, 1.7), (1.8, 76, 1.7), .25, 'prata')
    with em(6, 17, 7, rx=35): campana(5.5, 2.6, 9, 'prata')
@item('fagote')
def _():
    sup_sopro(30)
    with em(0, 8, 0, rz=8): haste((-1.8, 2, 0), (-1.8, 108, 0), 2, 'vinho'); haste((2, 2, 0), (2, 74, 0), 1.7, 'vinho'); caixa(0, 0, 0, 8.4, 9, 5, 'vinho', 1.5); torno([(2, 0), (2.6, 12), (2.8, 14)], 'vinho', -1.8, 106, 0); aro(2.8, .5, 'osso', -1.8, 119, 0); [aro(2.15, .3, 'prata', -1.8, y, 0) for y in (28, 60, 90)]; tubo([(2, 74, 0), (2, 82, 0), (8, 86, 4), (15, 80, 9)], .45, 'prata'); haste((15, 80, 9), (18, 77, 11), .4, 'clara'); chaves([(2, 12 + i * 8, 1.8) for i in range(7)], 'prata', 1); chaves([(-1.8, 16 + i * 10, 2.1) for i in range(8)], 'prata', 1)
@item('trompa')
def _():
    sup_sopro(34)
    with em(0, 52, 0):
        for R, z in ((17, 0), (15, 1.5), (12, 2.5)):
            with em(0, 0, z, rx=90): aro(R, .9, 'ouro', seg=72)
        with em(8, -12, -2, rx=28, rz=150): campana(15, 2, 24)
        for x in (-4, 0, 4): cil_f(x, 3, 1, 1.9, 5, 'ouro')
        tubo([(-16, 6, 0), (-22, 16, 2), (-24, 22, 5)], .6, 'ouro')
def metalgrande(k, mat='ouro'):
    with em(0, 4, 0, s=k):
        tubo([(6, 16, 0), (10, 6, 0), (0, 0, 0), (-11, 7, 0), (-12, 40, 0), (-9, 54, 0)], [3.5, 4.2, 5, 5.6, 6.2, 6.6], mat, 24)
        with em(-9, 52, 0, rz=-4): campana(20, 6.4, 30, mat)
        tubo([(6, 16, 0), (6, 46, 1), (1, 54, 2), (-3, 46, 3), (-3, 18, 4), (2, 12, 4)], 1.7, mat); tubo([(10, 20, 2), (14, 42, 3), (16, 56, 8), (14, 60, 14)], 1.1, mat); bola(14, 60.4, 15, 1.9, 'prata')
        for i in range(4): cil(1 + i * 3.4, 18, 6, 1.45, 17, mat); cil(1 + i * 3.4, 35, 6, .5, 2.6, mat); cil(1 + i * 3.4, 37.4, 6, 1.1, .6, 'osso')
    for k2 in range(3): a = rad(90 + 120 * k2); haste((-4 * k, 12, 0), (26 * math.cos(a), 1, 26 * math.sin(a)), 1.1, 'preto'); cil(26 * math.cos(a), 0, 26 * math.sin(a), 1.5, 2, 'borracha')
@item('tuba')
def _(): metalgrande(1.12)
@item('eufonio')
def _(): metalgrande(.78)
@item('outroinst')
def _():
    caixa(0, 8, 0, 74, 26, 26, 'couro', 4); caixa(0, 20.4, 0, 74.6, 1, 26.6, 'aluminio', .2); tubo([(-9, 22, 13.5), (-9, 24, 16.5), (9, 24, 16.5), (9, 22, 13.5)], 1, 'borracha'); [caixa(x, 17.6, 13.4, 5, 6, 1.4, 'cromo', .5) for x in (-22, 22)]; [caixa(x, 0, 0, 5, 9, 22, 'borracha', 1) for x in (-26, 26)]

# ---------- DJ e computador ----------
def cdj(x=0, y=0, z=0):
    with em(x, y, z, ry=180): # operado pelo lado de trás do palco
        caixa(0, 1, 0, 32, 9, 40, 'preto', 1.2); cil(0, 10, 7, 10.5, 1.6, 'grafite'); aro(10.2, .5, 'aco', 0, 11.6, 7); cil(0, 11.5, 7, 4, .4, 'visor'); aro(3.4, .25, 'led_a', 0, 12, 7)
        with em(0, 10, -11, rx=12): caixa(0, 0, 0, 23, 1.4, 12, 'preto', .5); caixa(0, 1.4, 0, 21, .2, 10, 'tela_azul', 0); [caixa(0, 1.6, -3 + i * 2, 19 - i * 3, .15, .5, ('led_w', 'led_r', 'led_a')[i], 0) for i in range(3)]
        caixa(13, 10, 9, 2.4, 1, 1.2, 'creme', .2); caixa(13, 10, 9, .6, .3, 15, 'laca', 0); cil(-12.6, 10, 13, 1.9, 1, 'led_v'); cil(-12.6, 10, 8, 1.9, 1, 'led_a'); [cil(-13 + i * 3, 10, -2.6, 1, .9, 'led_r' if i % 2 else 'cinza') for i in range(4)]
def mixdj(x=0, y=0, z=0):
    with em(x, y, z, ry=180):
        caixa(0, 1, 0, 32, 9, 40, 'preto', 1.2); [cil(-10.5 + i * 7, 10, -15 + j * 4.6, 1.25, 2, ('creme', 'cinza', 'cinza', 'azul')[j]) for i in range(4) for j in range(4)]; [(caixa(-10.5 + i * 7, 10, 7.5, .5, .3, 10, 'laca', 0), caixa(-10.5 + i * 7, 10, 5 + i * 1.3, 2.6, 1.3, 1.6, 'creme', .3), caixa(-7.4 + i * 7, 10, 6, .8, .4, 11, 'led_v' if i < 3 else 'led_r', 0)) for i in range(4)]; caixa(0, 10, 16.5, 10, .3, .5, 'laca', 0); caixa(1, 10, 16.5, 1.6, 1.3, 2.6, 'creme', .3)
@item('cdj')
def _(): cdj()
@item('mixerdj')
def _(): mixdj()
@item('tocadisco')
def _(): toca()
def toca(x=0, y=0, z=0):
    with em(x, y, z, ry=180):
        [cil(a, 0, b, 2.6, 2.5, 'borracha') for a in (-18, 18) for b in (-14, 14)]; caixa(0, 2.5, 0, 45, 9, 35, 'aluminio', 1); cil(-4, 11.5, 0, 16, 1.6, 'aco', seg=64); cil(-4, 13, 0, 15, .5, 'laca', seg=64); [aro(r, .06, 'grafite', -4, 13.5, 0, 64) for r in (7, 9, 11, 13)]; cil(-4, 13.4, 0, 4.8, .2, 'amarelof'); cil(-4, 13.4, 0, .4, 1.6, 'cromo'); cil(16.5, 11.5, -10, 3.4, 3, 'aco'); tubo([(16.5, 15.4, -10), (16.5, 15.6, 2), (12, 15, 9)], .5, 'cromo'); caixa(11, 13.6, 10.5, 2, 1.4, 4, 'preto', .3); caixa(18.5, 11.5, 9, 2.4, 1, 1.4, 'preto', .2); cil(-19, 11.5, 14, 1.8, 1, 'preto')
@item('ctrldj')
def _(): ctrl()
def ctrl(y=0):
    with em(0, y, 0, ry=180):
        caixa(0, 1, 0, 68, 6, 36, 'preto', 1.2)
        for s in (-1, 1): cil(s * 22, 7, -2, 9, 1.8, 'grafite'); aro(8.8, .35, 'aco', s * 22, 8.8, -2); [caixa(s * 22 - 6.6 + i * 4.4, 7, 11 + j * 3.6, 3.8, .7, 3, ('led_r', 'led_a', 'tela_azul', 'led_v')[i], .3) for i in range(4) for j in range(2)]
        [(cil(-6 + i * 4, 7, -13 + j * 4, 1, 1.5, 'creme')) for i in range(4) for j in range(3)]; [(caixa(-6 + i * 4, 7, 4, .4, .2, 9, 'laca', 0), caixa(-6 + i * 4, 7, 3 + i, 2, 1, 1.4, 'creme', .2)) for i in range(4)]; caixa(1, 7, 13, 1.4, 1, 2.4, 'creme', .2)
@item('dj')
def _():
    caixa(0, 0, 4, 186, 92, 64, 'fosco', .8); caixa(0, 4, 36, 178, 82, 1, 'painel', .2); caixa(0, 92, 0, 190, 3.5, 76, 'laca', .8); cdj(-38, 95.5, -6); mixdj(0, 95.5, -6); cdj(38, 95.5, -6); laptop(74, 95.5, -4, 180)
def laptop(x, y, z, ry=0, s=1):
    with em(x, y, z, ry=ry, s=s):
        caixa(0, 0, 0, 34, 1.6, 23, 'aluminio', .6); caixa(0, 1.6, -2.5, 29, .15, 11, 'preto', .1); caixa(0, 1.6, 7.4, 10, .1, 6, 'aco', 0)
        with em(0, 1.4, -11.5, rx=-16): caixa(0, 0, 0, 34, 22.5, .8, 'aluminio', .4); caixa(0, 1.2, .5, 31.6, 20, .15, 'visor', 0); caixa(0, 3, .65, 30, 16, .1, 'tela_azul', 0); [caixa(-13 + i * 2.2, 5, .8, 1.2, 2 + (i * 7 % 9), .1, 'led_v' if i % 3 else 'led_a', 0) for i in range(12)]
@item('note')
def _(): tripe(82, 28); caixa(0, 82, 0, 46, 2, 34, 'preto', .6); laptop(-3, 84, -2, 180); caixa(0, 84, 0, .1, .1, .1, 'preto')
@item('iface')
def _():
    caixa(0, .8, 0, 44, 5, 24, 'vermelho', .6); caixa(0, 1, 12, 43, 4.6, .6, 'preto', .2); [cil_f(-17 + i * 6, 3.3, 12.2, 1.6, .7, 'laca') for i in range(4)]; [cil_f(7 + i * 3.6, 3.3, 12.2, 1.1, 1.4, 'aluminio') for i in range(4)]; caixa(-20.5, 2.6, 12.4, .8, 1.5, .2, 'led_v', 0)
def rackbox(w, h, d, us, y=0, mat='fosco'):
    """Case com equipamentos de rack na frente; us = lista de funções que desenham cada altura."""
    caixa(0, y, 0, w, h, d, mat, .8); [caixa(s * (w / 2 - .5), y + .5, z * (d / 2 - .5), 2, h - 1, 2, 'aluminio', .3) for s in (-1, 1) for z in (-1, 1)]; [caixa(0, yy, z * (d / 2 - .5), w, 2, 2, 'aluminio', .3) for yy in (y, y + h - 2) for z in (-1, 1)]; caixa(0, y + 2.5, d / 2 - .1, w - 5, h - 5, 1, 'laca', .1)
    for i, f in enumerate(us): f(y + 3.2 + i * (h - 6) / len(us), (h - 6) / len(us) - .5, w - 6.5, d / 2 + .5)
def u_rx(y, h, w, z):
    caixa(0, y, z, w, h, 1, 'grafite', .2)
    for s in (-1, 1): caixa(s * w * .25 - 3, y + h * .2, z + .5, w * .2, h * .6, .2, 'tela_azul', 0); cil_f(s * w * .25 + w * .15, y + h / 2, z + .4, h * .2, 1, 'preto'); caixa(s * w * .25 + w * .08, y + h * .25, z + .5, .6, h * .5, .2, 'led_v', 0)
def u_amp(y, h, w, z): caixa(0, y, z, w, h, 1, 'preto', .2); [caixa(-w * .2, y + h * .2 + k * h * .2, z + .5, w * .45, h * .07, .2, 'grafite', 0) for k in range(4)]; [cil_f(w * (.22 + .13 * k), y + h / 2, z + .4, h * .25, 1.2, 'aluminio') for k in range(2)]; caixa(w * .43, y + h * .4, z + .5, 1.2, 1.2, .2, 'led_a', 0)
def u_di(y, h, w, z): caixa(0, y, z, w, h, 1, 'aco', .2); [(cil_f(-w * .42 + k * w * .12, y + h * .5, z + .4, h * .26, .5, 'laca'), cil_f(-w * .42 + k * w * .12, y + h * .5, z + .7, h * .1, .3, 'ouro')) for k in range(8)]
def u_proc(y, h, w, z): caixa(0, y, z, w, h, 1, 'laca', .2); caixa(-w * .1, y + h * .2, z + .5, w * .36, h * .6, .2, 'tela_azul', 0); [caixa(w * (.16 + .05 * k), y + h * .35, z + .5, w * .03, h * .3, .5, ('led_v', 'led_a', 'led_r', 'cinza')[k % 4], .1) for k in range(6)]; cil_f(-w * .38, y + h / 2, z + .4, h * .28, 1.2, 'aluminio')
def rodas(w, d): [(deit(x * (w / 2 - 6), 4, z * (d / 2 - 7), 4, 3, 'borracha', 'x'), caixa(x * (w / 2 - 6), 7, z * (d / 2 - 7), 8, 1.5, 8, 'aco', .2)) for x in (-1, 1) for z in (-1, 1)]
@item('rackvs')
def _(): rodas(56, 56); rackbox(56, 50, 56, [u_proc, u_rx, u_di, u_proc], 8); laptop(0, 58, 2, 180)

# ---------- microfones e DI ----------
def capsula(x, y, z, rx=0, ry=0, tipo='voz'):
    with em(x, y, z, ry=ry, rx=rx, s=1.45): # um pouco maior que o real, para dar leitura no mapa; aponta para +z local
        if tipo == 'voz': deit(0, 0, -7, 1.3, 15, 'preto', r2=1.9); bola(0, 0, 3.2, 2.7, 'aco', sz=1); aro_z(2.45, .35, 'grafite', 1.4)
        elif tipo == 'fio': deit(0, 0, -9, 1.6, 20, 'preto', r2=2); deit(0, 0, -20, 1.5, 3, 'amarelof'); bola(0, 0, 3.2, 2.8, 'aco'); aro_z(2.5, .35, 'grafite', 1.4)
        elif tipo == 'inst': deit(0, 0, -5, 1.2, 12, 'preto', r2=1.6); deit(0, 0, 2.6, 1.7, 3.4, 'grafite')
        elif tipo == 'lapis': deit(0, 0, -4, 1.1, 15, 'aluminio'); deit(0, 0, 4, 1.15, 2, 'grafite')
        elif tipo == 'bumbo': deit(0, 0, 0, 3.6, 8, 'grafite', r2=4.4); bola(0, 0, 4, 4.3, 'aco', sz=.5)
def aro_z(R, r, m, z):
    with em(0, 0, z, rx=90): aro(R, r, m, seg=24)
def girafa(h=112, y2=147, bx=34, bz=10):
    """Pedestal girafa com a base de lado e o microfone no centro, voltado para o músico (-z olha o fundo do palco)."""
    tripe(h, 27, bx, bz, giro=90); cil(bx, h - 2, bz, 2.2, 5, 'preto'); k = .55; haste((bx * (1 + k), h - (y2 - h) * k, bz * (1 + k) + 10 * k), (3, y2 - 1.5, -9), 1.15, 'preto'); bola(bx * (1 + k), h - (y2 - h) * k, bz * (1 + k) + 10 * k, 2.6, 'borracha')
def cabo(p): tubo(p, .45, 'borracha')
@item('micgirafa')
def _(): girafa(); capsula(0, 148, -14, rx=-22, ry=180); cabo([(1, 146, -6), (12, 133, -1), (30, 108, 9), (36.5, 70, 11), (36.5, 24, 12), (35, 6, 11)])
def reto(h=140, base='acoesc'): torno([(14, 0), (14.5, .6), (14.2, 1.6), (4, 3), (1.4, 5)], base, 0, 0, 3); haste((0, 3, 3), (0, h * .58, 3), 1.25, 'acoesc'); haste((0, h * .58, 3), (0, h, 3), 1.15, 'acoesc'); cil(0, h * .56, 3, 1.9, 5, 'preto')
@item('micreto')
def _(): reto(); capsula(0, 146, -3, rx=-32, ry=180); cabo([(0, 142, 4), (2, 130, 7), (1.8, 80, 5), (2, 6, 6), (14, .5, 18), (22, .5, 16)])
@item('micsf')
def _(): reto(base='amarelof'); capsula(0, 147, -3, rx=-32, ry=180, tipo='fio')
@item('miccurto')
def _(): tripe(34, 18, 0, 8, giro=90); haste((0, 32, 16), (0, 42, -8), 1, 'preto'); capsula(0, 42.5, -10, rx=8, ry=180, tipo='inst')
@item('micbumbo')
def _(): torno([(11, 0), (11.4, .5), (11, 1.6), (3, 3)], 'preto', 0, 0, 6); haste((0, 2, 6), (0, 20, 6), .9, 'acoesc'); haste((0, 20, 6), (0, 24, -4), .9, 'acoesc'); capsula(0, 24, -9, ry=180, tipo='bumbo')
@item('micover')
def _(): tripe(120, 30, 0, 0); haste((26, 112, 0), (-44, 176, 0), 1.1, 'preto'); bola(26, 112, 0, 2.6, 'borracha'); haste((0, 118, 0), (0, 138, 0), .8, 'acoesc'); [em_cap(-46, 174, 0)]
def em_cap(x, y, z):
    with em(x, y, z, rx=90): capsula(0, 0, 0, tipo='lapis')
@item('micamp')
def _(): tripe(30, 16, 0, 12, giro=90); haste((0, 30, 12), (0, 34, -2), 1, 'preto'); capsula(0, 34, -6, ry=180, tipo='inst')
@item('miccoral')
def _(): tripe(150, 30); haste((-26, 168, 0), (26, 168, 0), .9, 'preto'); haste((0, 150, 0), (0, 168, 0), .9, 'acoesc'); [capsula(x, 170, -2, rx=12, ry=180, tipo='lapis') for x in (-24, 24)]
@item('headset')
def _():
    caixa(-7, 0, 0, 7, 10.5, 3, 'preto', .8); haste((-9, 10, 0), (-9, 16, 0), .25, 'preto'); caixa(-7, 6, 1.5, 4, 2.4, .2, 'tela_azul', 0); tubo([(-5, 10, 0), (0, 13, 0), (4, 8, 2), (6, 4, 2)], .22, 'pessoa'); tubo([(6, 4, 0), (13, 8, -3), (15, 15, 0), (9, 18, 3), (2, 15, 6)], .35, 'preto'); tubo([(13, 8, -3), (9, 6, 6), (4, 5, 9)], .25, 'pessoa'); bola(3.6, 5, 9.3, .8, 'preto')
@item('talkback')
def _(): caixa(0, 0, 0, 16, 7, 20, 'grafite', 1); tubo([(-4, 7, -5), (-4, 20, -6), (-3, 30, 0), (-2, 32, 6)], .5, 'preto'); bola(-2, 32, 7.5, 1.7, 'preto'); cil(3, 7, 4, 2.6, 1.4, 'led_r'); cil(3, 7, -4, 1.5, 1.8, 'aluminio')
def dibox(x=0, z=0, m='amarelo'):
    with em(x, 0, z): caixa(0, .6, 0, 11, 6, 14, m, .8); caixa(0, 1, 6.9, 9.6, 5.2, .6, 'preto', .2); cil_f(-2.6, 3.5, 7.1, 1.1, .6, 'cromo'); cil_f(2.3, 3.5, 7.1, 1.1, .6, 'cromo'); caixa(0, 1, -6.9, 9.6, 5.2, .6, 'preto', .2); caixa(0, 6.6, 1, 6, .2, 3, 'laca', 0); caixa(3, 6.6, -4, 2, .8, 1.2, 'creme', .2)
@item('di')
def _(): dibox(); tubo([(-2.6, 3.5, 8), (-3, 3, 14), (-8, .6, 18), (-16, .6, 14)], .4, 'borracha')
@item('dist')
def _(): caixa(0, .6, 0, 20, 6, 14, 'amarelo', .8); caixa(0, 1, 6.9, 18.4, 5.2, .6, 'preto', .2); [cil_f(x, 3.5, 7.1, 1.1, .6, 'cromo') for x in (-7, -2.6, 2.6, 7)]; caixa(-5, 6.6, 1, 6, .2, 3, 'laca', 0); caixa(5, 6.6, 1, 6, .2, 3, 'laca', 0)
@item('direk')
def _(): rackbox(50, 20, 32, [u_di, u_di])
@item('splitter')
def _(): caixa(0, 0, 0, 46, 14, 26, 'preto', 1); caixa(0, 1, 13, 44, 12, .6, 'aco', .2); [cil_f(-19 + i * 5.4, 4 + j * 5.6, 13.4, 1.7, .5, 'laca') for i in range(8) for j in range(2)]; [cil(-16 + i * 11, 14, 0, 3.6, 2, 'grafite') for i in range(4)]
@item('rxsf')
def _(): rodas(54, 50); rackbox(54, 46, 50, [u_rx] * 4, 8); [(haste((s * 20, 54, 14), (s * 24, 74, 14), .5, 'preto')) for s in (-1, 1)]
@item('antena')
def _():
    tripe(150, 30)
    with em(0, 152, 0): chapa([(-11, 0), (11, 0), (11, 5), (4, 26), (-4, 26), (-11, 5)], 1.2, 'preto', .4); [caixa(0, 4 + i * 4, .9, 18 - i * 3, .7, .3, 'ouro', 0) for i in range(5)]

# ---------- monitores e PA ----------
def cunha(w=58, h=36, d=46, x=0):
    """Retorno de chão: a tela olha para o músico (-z)."""
    with em(x):
        with em(0, 0, 0, ry=90): chapa([(d / 2, 2), (d / 2 - 2, 15), (-d / 2 + 11, h), (-d / 2, h - 3), (-d / 2, 2)], w, 'fosco', 1)
        n = math.degrees(math.atan2(h - 15, d - 13)); L = math.hypot(h - 15, d - 13)
        with em(0, (h + 15) / 2, (-d / 2 + 2 + d / 2 - 11) / 2, rx=-n): caixa(0, -.5, 0, w - 7, 1.3, L - 2, 'grade', .4); cil(-w * .14, .8, 1, 13.5, .5, 'grafite'); aro(13.6, .7, 'aco', -w * .14, 1, 1); bola(-w * .14, .8, 1, 4.5, 'aco', sy=.4); caixa(w * .25, .8, -3, 12, .5, 10, 'grafite', .5); caixa(w * .25, 1.2, -3, 9, .3, 5, 'laca', .3); caixa(w / 2 - 9, .9, L / 2 - 4, 6, .4, 2.4, 'amarelof', 0)
        caixa(0, 12, d / 2, 20, 12, .6, 'laca', .3); [cil_f(-5 + i * 5, 18, d / 2 + .2, 1.5, .6, 'aco') for i in range(3)]; [caixa(s * (w / 2), 14, 8, .8, 4, 13, 'laca', .4) for s in (-1, 1)]; [caixa(s * (w / 2 - 6), 0, z, 5, 2.4, 5, 'borracha', .4) for s in (-1, 1) for z in (-d / 2 + 6, d / 2 - 6)]
@item('retorno')
def _(): cunha()
@item('retornod')
def _(): cunha(x=-31); cunha(x=31)
def coluna(w, h, d, y=0, r=None):
    caixa(0, y, 0, w, h, d, 'fosco', 1.4); caixa(0, y + 2.2, d / 2 + .2, w - 4, h - 4.4, 1, 'grade', .6); r = r or w * .36; aro_f(0, y + r + 5, d / 2 + .6, r); caixa(0, y + h * .74, d / 2 + .4, w * .62, h * .17, .6, 'laca', 1.5); caixa(w / 2 - 7, y + 4, d / 2 + .8, 5, 2.2, .4, 'amarelof', 0); [caixa(s * w / 2, y + h * .5, 0, .8, 12, 9, 'laca', .4) for s in (-1, 1)]
def subw(w, h, d, y=0, n=1):
    caixa(0, y + 2, 0, w, h - 2, d, 'fosco', 1.4); caixa(0, y + 4, d / 2 + .2, w - 4, h - 6.4, 1, 'grade', .6); [aro_f((i - (n - 1) / 2) * w * .46, y + h / 2 + 1, d / 2 + .6, min(h * .38, w / n * .4)) for i in range(n)]; caixa(w / 2 - 8, y + 6, d / 2 + .8, 5, 2.2, .4, 'amarelof', 0); [cil(x * (w / 2 - 6), y, z * (d / 2 - 6), 2, 2.4, 'borracha') for x in (-1, 1) for z in (-1, 1)]; [caixa(s * w / 2, y + h * .5, 0, .8, 8, 18, 'laca', .4) for s in (-1, 1)]
@item('sidefill')
def _(): subw(64, 68, 62); coluna(54, 88, 46, 68)
@item('drumfill')
def _(): subw(60, 58, 58); coluna(40, 64, 38, 58)
@item('sub')
def _(): subw(108, 58, 74, n=2)
@item('pa')
def _(): tripe(118, 46, r=1.6); coluna(40, 68, 36, 118)
@item('frontfill')
def _(): caixa(0, 0, 0, 48, 24, 24, 'fosco', 1.2); caixa(0, 2, 12.2, 45, 20, 1, 'grade', .5); [aro_f(s * 14, 12, 12.7, 7.5) for s in (-1, 1)]; caixa(18, 3.4, 12.8, 5, 1.8, .4, 'amarelof', 0)
def lina(w, h, d, y):
    with em(0, y, 0): caixa(0, .4, 0, w, h - .8, d, 'fosco', 1.2); caixa(0, 2, d / 2 + .1, w - 4, h - 4, 1, 'grade', .5); caixa(0, h * .32, d / 2 + .5, w * .24, h * .38, .6, 'laca', .8); [aro_f(s * w * .32, h / 2, d / 2 + .5, h * .36) for s in (-1, 1)]; [caixa(s * (w / 2 + .6), 3, d * .2, 1.6, h - 6, 7, 'aco', .4) for s in (-1, 1)]
@item('linearray')
def _(): subw(110, 56, 74, n=2); [lina(98, 24, 42, 58 + i * 25) for i in range(4)]
@item('inear')
def _():
    caixa(0, 1, 0, 7.5, 11, 3, 'preto', .8); haste((2.5, 12, 0), (2.5, 19, 0), .3, 'preto'); cil(-2, 12, 0, 1.1, 1.2, 'aluminio'); caixa(0, 7, 1.6, 4.6, 3, .2, 'tela_azul', 0); tubo([(-1, 12, 0), (-7, 17, 2), (-12, 8, 5), (-11, 2, 8)], .25, 'preto'); tubo([(-7, 16, 2), (4, 22, 2), (12, 12, 5), (11, 3, 8)], .25, 'preto'); [(bola(s * 11, 2, 9, 1.8, 'amarelof'), bola(s * 11, 2, 11, .9, 'branco')) for s in (-1, 1)]
@item('txiem')
def _(): rodas(54, 50); rackbox(54, 36, 50, [u_proc, u_rx, u_proc], 8); haste((18, 44, 10), (18, 60, 10), .5, 'preto')
@item('mixpess')
def _():
    tripe(98, 24)
    with em(0, 100, 0, rx=-28): caixa(0, 0, 0, 30, 4, 20, 'preto', 1); [cil(-11 + i * 5.5, 4, -4 + j * 7, 1.5, 1.8, 'aluminio') for i in range(5) for j in range(2)]; [caixa(-11 + i * 5.5, 4, 7, 3.4, .4, 1.4, ('led_v', 'led_a')[i % 2], 0) for i in range(5)]
@item('fone')
def _(): tripe(74, 22); caixa(0, 76, 0, 24, 6, 14, 'preto', .8); [cil(-7.5 + i * 5, 82, 0, 1.4, 1.8, 'aluminio') for i in range(4)]; tubo([(-10, 58, 6), (-11, 70, 8), (0, 77, 9), (11, 70, 8), (10, 58, 6)], .9, 'preto'); [(deit(s * 10, 57, 6, 4, 3.4, 'couro', 'x')) for s in (-1, 1)]
def mesa_som(w, d, n, y=80):
    for s in (-1, 1): haste((s * w * .4, 0, -d * .42), (s * w * .4, y, d * .2), 1.7, 'preto'); haste((s * w * .4, 0, d * .42), (s * w * .4, y, -d * .2), 1.7, 'preto')
    for z in (-1, 1): haste((-w * .44, 1.6, z * d * .42), (w * .44, 1.6, z * d * .42), 1.6, 'preto')
    with em(0, y, 0, rx=-6):
        caixa(0, 0, 0, w, 11, d, 'grafite', 1.6); caixa(0, 11, 0, w - 4, .6, d - 4, 'preto', .2); [caixa(s * (w / 2), -.5, 0, 3, 13.5, d + 1, 'amarelof', 1) for s in (-1, 1)]
        for i in range(n):
            x = -w / 2 + 7 + (w - 14) * (i + .5) / n; caixa(x, 11.6, -d * .22, .45, .15, d * .3, 'laca', 0); caixa(x, 11.6, -d * .22 + (i * 5 % 7 - 3) * d * .03, 2, 1.3, 3.4, 'creme' if i % 8 != 7 else 'vermelho', .3); caixa(x, 11.6, -d * .01, 2.2, .5, 1.4, ('led_v', 'cinza', 'led_a')[i % 3], .1); cil(x, 11.6, d * .07, .9, 1.4, 'cinza'); caixa(x, 11.6, d * .13, 2.4, .2, 2, 'tela_azul', 0)
        with em(0, 11, d * .36, rx=-38): [caixa((k - (1 if w > 140 else .5)) * 42, 0, 0, 39, 2, 23, 'preto', .8) for k in range(3 if w > 140 else 2)]; [(caixa((k - (1 if w > 140 else .5)) * 42, 2, 0, 36, .2, 20, 'tela_azul', 0), [caixa((k - (1 if w > 140 else .5)) * 42 - 15 + j * 4.3, 2.2, -5, 2.4, .1, 3 + (j * 5 + k) % 7, ('led_v', 'led_a')[j % 2], 0) for j in range(8)]) for k in range(3 if w > 140 else 2)]
@item('mesamon')
def _(): mesa_som(122, 66, 24)
@item('mesapa')
def _(): mesa_som(160, 74, 32)
@item('mesapeq')
def _():
    with em(y=1, rx=-5): caixa(0, 0, 0, 44, 7, 36, 'grafite', 1); [(caixa(-17 + i * 4.3, 7, -9, .4, .2, 10, 'laca', 0), caixa(-17 + i * 4.3, 7, -10 + i % 4, 2, 1.1, 2, 'creme', .2), [cil(-17 + i * 4.3, 7, 2 + j * 3.6, 1, 1.4, ('azul', 'verde', 'vermelho', 'creme')[j]) for j in range(4)]) for i in range(9)]
@item('ampfx')
def _(): rodas(56, 60); rackbox(56, 64, 60, [u_amp, u_amp, u_amp, u_proc], 8)
'''
'''

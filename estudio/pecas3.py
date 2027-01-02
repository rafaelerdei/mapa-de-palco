# Estrutura, mobiliário, energia, luz, vídeo, cabos e pessoas
from base import *
from pecas1 import tripe
from pecas1 import haste, cil_f, aro_f, corda, CORPO, suporte_g
from pecas2 import capsula, rodas, aro_z, laptop, dibox
ITENS = {}
def item(id):
    def d(f): ITENS[id] = f; return f
    return d

# ---------- estrutura ----------
def praticavel(w=200, h=40, d=100, topo='compensado'):
    for s in (-1, 1): caixa(0, h - 9, s * (d / 2 - 1), w, 8, 2, 'aluminio', .4); caixa(s * (w / 2 - 1), h - 9, 0, 2, 8, d, 'aluminio', .4)
    caixa(0, h - 1.6, 0, w - 1, 1.6, d - 1, topo, .2); [(haste((x * (w / 2 - 7), 0, z * (d / 2 - 7)), (x * (w / 2 - 7), h - 5, z * (d / 2 - 7)), 2.2, 'aluminio'), cil(x * (w / 2 - 7), 0, z * (d / 2 - 7), 3.2, 1.2, 'borracha')) for x in (-1, 1) for z in (-1, 1)]
@item('praticavel')
def _(): praticavel()
@item('coro')
def _():
    for i in range(3): 
        with em(0, 0, 40 - i * 40): praticavel(240, 20 + i * 20, 40)
@item('tapete')
def _():
    caixa(0, 0, 0, 200, 1, 200, 'vinho', .3); caixa(0, 1, 0, 184, .15, 184, 'creme', 0); caixa(0, 1.1, 0, 178, .15, 178, 'vinho', 0); caixa(0, 1.2, 0, 160, .15, 160, 'escura', 0)
    for i in range(5):
        for j in range(5):
            with em(-62 + i * 31, 1.35, -62 + j * 31, ry=45): caixa(0, 0, 0, 15, .1, 15, 'ouro' if (i + j) % 2 else 'vinho', 0); caixa(0, .1, 0, 9, .1, 9, 'vinho' if (i + j) % 2 else 'creme', 0)
@item('escada')
def _():
    for i in range(4): caixa(0, 76 - i * 20, -36 + i * 24, 86, 3.4, 25, 'compensado', .4); caixa(0, 76.4 - i * 20, -24.5 + i * 24, 86, 3, 1, 'aluminio', .2); caixa(0, 79.5 - i * 20, -26 + i * 24, 84, .3, 2.5, 'amarelof', 0)
    for s in (-1, 1): haste((s * 44, 74, -46), (s * 44, 4, 46), 2, 'aluminio'); haste((s * 44, 2, -46), (s * 44, 76, -46), 2, 'aluminio'); tubo([(s * 44, 72, -46), (s * 44, 164, -46), (s * 44, 100, 42), (s * 44, 14, 42)], 1.7, 'aluminio', suave=False); haste((s * 44, 2, -46), (s * 44, 2, 46), 1.5, 'aluminio')
@item('rampa')
def _():
    with em(0, 0, 0, ry=90): chapa([(-100, 0), (100, 0), (100, 3), (-100, 42)], 100, 'compensado', .3)
    for s in (-1, 1): haste((s * 51, 44, 98) if False else (s * 51, 43, -100), (s * 51, 4, 100), 2, 'aluminio')
    for i in range(7): z = -84 + i * 28; caixa(0, 42 - (z + 100) * .195 - .2, z, 96, 1, 3, 'amarelof', .2)
def trelica(w, y=0, z=0, l=29, eixo='x'):
    with em(0, y, z, rz=0 if eixo == 'x' else 90):
        for a in (0, l):
            for b in (-l / 2, l / 2): haste((-w / 2, a + 2.5, b), (w / 2, a + 2.5, b), 2.4, 'aluminio')
        n = max(2, round(w / l / 1.2)); p = w / n
        for i in range(n):
            x = -w / 2 + i * p
            for b in (-l / 2, l / 2): haste((x, 2.5, b), (x + p / 2, l + 2.5, b), 1, 'aluminio'); haste((x + p / 2, l + 2.5, b), (x + p, 2.5, b), 1, 'aluminio')
            for a in (2.5, l + 2.5): haste((x, a, -l / 2), (x + p / 2, a, l / 2), 1, 'aluminio'); haste((x + p / 2, a, l / 2), (x + p, a, -l / 2), 1, 'aluminio')
        for x in (-w / 2, w / 2): haste((x, 2.5, -l / 2), (x, l + 2.5, -l / 2), 1.6, 'aluminio'); haste((x, 2.5, l / 2), (x, l + 2.5, l / 2), 1.6, 'aluminio')
@item('truss')
def _(): trelica(300, 0)
@item('torre')
def _():
    caixa(0, 0, 0, 70, 3, 70, 'aco', .4)
    with em(-14.5, 153, 0): trelica(300, -31 if False else -29 - 2.5, 0, 29, 'y') if False else None
    with em(0, 153, 0, rz=90): trelica(300, -17)
    caixa(0, 303, 0, 34, 3, 34, 'aco', .4)
@item('portico')
def _():
    for s in (-1, 1):
        caixa(s * 185, 0, 0, 70, 3, 70, 'aco', .4)
        with em(s * 185, 143, 0, rz=90): trelica(280, -17)
    trelica(400, 283)
@item('grade')
def _():
    for s in (-1, 1): haste((s * 100, 6, 0), (s * 100, 108, 0), 2.1, 'aluminio'); haste((s * 84, 1.5, -24), (s * 84, 1.5, 24), 2.1, 'aluminio'); haste((s * 84, 1.5, 0), (s * 84, 14, 0), 1.8, 'aluminio')
    haste((-100, 108, 0), (100, 108, 0), 2.1, 'aluminio'); haste((-100, 14, 0), (100, 14, 0), 2.1, 'aluminio'); [haste((-90 + i * 10, 14, 0), (-90 + i * 10, 108, 0), .8, 'aluminio') for i in range(19)]
@item('guarda')
def _():
    for x in (-98, 0, 98): haste((x, 0, 0), (x, 106, 0), 2.1, 'aluminio'); caixa(x, 0, 0, 10, 1.2, 10, 'aco', .2)
    for y in (106, 58): haste((-98, y, 0), (98, y, 0), 2, 'aluminio')
    caixa(0, 1, 0, 196, 12, 2, 'compensado', .2)
@item('banqueta')
def _(): torno([(.01, 0), (16, 0), (17.5, 1.4), (17.5, 4.6), (16, 6.2), (.01, 5.8)], 'couro', 0, 71, 0); [haste((9 * math.cos(a), 72, 9 * math.sin(a)), (19 * math.cos(a), 1, 19 * math.sin(a)), 1.4, 'acoesc') for a in (.785, 2.356, 3.927, 5.498)]; aro(15.8, .9, 'cromo', y=26); [cil(19 * math.cos(a), 0, 19 * math.sin(a), 1.8, 2, 'borracha') for a in (.785, 2.356, 3.927, 5.498)]
@item('sofa')
def _(): caixa(0, 8, 0, 170, 30, 76, 'tecido', 5); [caixa(x, 36, 6, 74, 14, 62, 'grafite', 5) for x in (-37.5, 37.5)]; [caixa(x, 46, -26, 74, 36, 16, 'grafite', 6) for x in (-37.5, 37.5)]; [caixa(x, 8, 0, 16, 54, 78, 'tecido', 6) for x in (-84, 84)]; [cil(x, 0, z, 2, 9, 'escura') for x in (-78, 78) for z in (-30, 30)]
def partitura(h, luz=1, tela=0):
    tripe(h, 25)
    with em(0, h + 1, 0, rx=-62 + 180 - 180): pass
    with em(0, h, 0, ry=180):
        with em(0, 0, 0, rx=-24):
            if tela: caixa(0, 0, 0, 27, 20, 1, 'preto', .8); caixa(0, 1.2, .6, 24.6, 17.6, .15, 'papel', 0); [caixa(-2, 4 + i * 2.6, .8, 17, .5, .1, 'preto', 0) for i in range(5)]
            else: caixa(0, 0, 0, 50, 33, 1, 'preto', .6); caixa(0, 0, 2.4, 50, 1, 5, 'preto', .3); [caixa(x, 1.2, .8, 21, 28, .3, 'papel', 0) for x in (-10.8, 10.8)]; [caixa(x, 5 + i * 3.4, 1, 16, .35, .1, 'cinza', 0) for x in (-10.8, 10.8) for i in range(7)]
@item('estante')
def _(): partitura(100)
@item('estantetab')
def _(): partitura(112, tela=1)
@item('pulpito')
def _(): caixa(0, 0, 0, 60, 4, 46, 'escura', .6); caixa(0, 4, 4, 48, 96, 30, 'mogno', 1); caixa(0, 12, 19.2, 36, 72, .8, 'escura', .4); caixa(0, 52, 19.8, 4, 24, .6, 'ouro', .2); caixa(0, 62, 19.8, 14, 4, .6, 'ouro', .2); [0 for _ in ()]; 
@item('mesa')
def _(): caixa(0, 72, 0, 120, 3.5, 60, 'clara', .6); [tubo([(s * 50, 1, -25), (s * 50, 71, -20), (s * 50, 71, 20), (s * 50, 1, 25)], 1.4, 'acoesc', suave=False) for s in (-1, 1)]; haste((-50, 40, 0), (50, 40, 0), 1, 'acoesc'); [haste((s * 50, 40, -22), (s * 50, 40, 22), 1, 'acoesc') for s in (-1, 1)]
@item('mesatoalha')
def _(): caixa(0, 0, 0, 180, 74, 75, 'cortina', 2); caixa(0, 73.4, 0, 181, 1.2, 76, 'tecido', .5); [caixa(-84 + i * 12, 0, 37.6, 3.4, 73, 1.6, 'cortina', .8) for i in range(15)]
def case(w, h, d, y=9, m='preto'):
    rodas(w, d); caixa(0, y, 0, w, h, d, m, .6)
    for s in (-1, 1):
        for z in (-1, 1): caixa(s * (w / 2 - .8), y, z * (d / 2 - .8), 2.6, h, 2.6, 'aluminio', .4); [bola(s * (w / 2 - 1.5), yy, z * (d / 2 - 1.5), 3, 'aco') for yy in (y + 1.5, y + h - 1.5)]
        for yy in (y - .2, y + h * .68, y + h - 2.2): caixa(0, yy, s * (d / 2 - .8), w, 2.4, 2.6, 'aluminio', .3); caixa(s * (w / 2 - .8), yy, 0, 2.6, 2.4, d, 'aluminio', .3)
    for x in (-w * .27, w * .27): caixa(x, y + h * .6, d / 2 + .3, 9, 10, .9, 'aco', .4); caixa(x, y + h * .6 + 3, d / 2 + .8, 3, 5, .8, 'cromo', .3)
    caixa(0, y + h * .3, d / 2 + .3, 14, 8, .8, 'aco', .4); caixa(0, y + h * .3 + 2, d / 2 + .9, 10, 2, 1.2, 'borracha', .5); caixa(w * .3, y + h * .12, d / 2 + .2, 14, 6, .3, 'amarelof', 0)
@item('rack')
def _(): case(60, 80, 70)
@item('casebau')
def _(): case(120, 62, 60)
@item('caseteclado')
def _(): case(144, 30, 46)
@item('acrilico')
def _():
    for i, (x, z, a) in enumerate(((-126, -22, 48), (-78, 14, 26), (-26, 30, 7), (26, 30, -7), (78, 14, -26), (126, -22, -48))):
        with em(x, 0, z - 14, ry=-a): caixa(0, 1, 0, 51, 150, 1, 'acrilico', .2); [caixa(0, y, 0, 52, 1.6, 1.8, 'aluminio', .2) for y in (0, 150)]; [caixa(s * 25.6, 0, 0, 1.4, 151, 1.8, 'aluminio', .2) for s in (-1, 1)]; [caixa(25.6, y, 0, 3, 5, 2.6, 'aco', .3) for y in (25, 75, 125)]; caixa(0, 0, 0, 4, 1.4, 30, 'acoesc', .3)
@item('biombo')
def _(): [(caixa(-62 + i * 62, 4, -8 if i == 1 else 0, 60, 110, 6, 'tecido', 1.5), [caixa(-62 + i * 62 + x, 0, -8 if i == 1 else 0, 5, 4, 34, 'preto', .5) for x in (-22, 22)]) for i in range(3)]
@item('subsnake')
def _():
    caixa(0, 0, 0, 48, 19, 26, 'preto', 1.2); [(caixa(s * 24, 0, 0, 2.4, 20, 27, 'aco', .5)) for s in (-1, 1)]
    with em(0, 19, 0): caixa(0, 0, 0, 43, .4, 23, 'grafite', .1); [(cil(-18 + i * 5.1, .3, -7.5 + j * 6.4, 1.75, .7, 'laca'), cil(-18 + i * 5.1, 1, -7.5 + j * 6.4, .8, .2, 'ouro')) for i in range(8) for j in range(3)]
    caixa(0, 3, 13, 42, 13, .6, 'grafite', .2); [cil_f(-16 + i * 4.6, 9.5, 13.4, 1.6, .7, 'laca') for i in range(8)]; tubo([(24, 8, 0), (32, 6, 2), (38, 2, 8), (40, 1.6, 20)], 1.5, 'borracha')
@item('sbdig')
def _():
    caixa(0, 0, 0, 50, 27, 24, 'preto', .8); [caixa(s * 24.6, -.4, z, 3, 28, 3, 'aco', .5) for s in (-1, 1) for z in (-11, 11)]; caixa(0, 1.5, 12, 46, 24, .6, 'grafite', .2)
    for i in range(8):
        for j in range(4): cil_f(-18.5 + i * 5.3, 5 + j * 5.6, 12.4, 1.8, .6, 'laca' if j else 'aco'); caixa(-18.5 + i * 5.3 + 2, 7 + j * 5.6, 12.5, .5, .5, .2, 'led_v' if (i + j) % 3 else 'led_r', 0)
    tubo([(-11, 27, 0), (-10, 32, 0), (10, 32, 0), (11, 27, 0)], 1.1, 'borracha')
@item('multicabo')
def _():
    for s in (-1, 1): [haste((s * 17, 30, 0), (s * 17 , 30 + 26 * math.sin(a), 26 * math.cos(a)), 1.1, 'preto') for a in (k * pi / 3 for k in range(6))]
    for s in (-1, 1):
        with em(s * 17, 30, 0, rz=90): aro(26, 1.2, 'preto')
        haste((s * 24, 1, -26), (s * 24, 30, 0), 1.3, 'amarelof'); haste((s * 24, 1, 26), (s * 24, 30, 0), 1.3, 'amarelof'); haste((s * 24, 1, -26), (s * 24, 1, 26), 1.3, 'amarelof')
    for k, R in enumerate((15, 18, 21)):
        for i in range(10):
            with em(-14 + i * 3.1, 30, 0, rz=90): aro(R, 1.5, 'borracha', seg=40)
@item('passacabo')
def _():
    with em(0, 0, 0, ry=90): chapa([(-25, 0), (25, 0), (16, 6), (-16, 6)], 92, 'borracha', .4)
    caixa(0, 5.6, 0, 90, 1, 27, 'amarelof', .3); [caixa(-40 + i * 11.5, 6.4, 0, 2, .5, 22, 'amarelo', .1) for i in range(8)]
@item('cabos')
def _():
    for k in range(7): aro(15 + (k % 3) * 1.6, .7, 'borracha', x=(k % 2) * .8, y=.8 + k * 1.1, z=(k % 3) * .6)
    tubo([(15, 2, 4), (24, 1, 10), (30, 1, 4)], .7, 'borracha'); haste((30, 1, 4), (35, 1, 0), 1.1, 'cromo'); caixa(-15, 2, 0, 5, 7, 2, 'amarelof', .4)
@item('extintor')
def _(): torno([(6.8, 0), (7.6, 1.4), (7.6, 38), (6, 43), (2.6, 46)], 'vermelho'); cil(0, 45, 0, 2.2, 5, 'cromo'); caixa(0, 50, 3, 2, 1.4, 12, 'preto', .4); caixa(0, 52.4, 3, 2, 1.2, 12, 'preto', .4); tubo([(3, 47, 0), (9, 44, 2), (9.4, 24, 3), (8.6, 12, 4)], .9, 'borracha'); caixa(0, 16, 7.4, 9, 13, .6, 'papel', .2)
@item('bebida')
def _(): caixa(0, 0, 0, 40, 3, 30, 'preto', .5) if False else None; [(torno([(3.1, 0), (3.2, 1), (3.2, 14), (1.5, 18.5), (1.3, 20)], 'acrilico', x, 46, z), torno([(3, .5), (3, 12.4)], 'tela_azul' if False else 'acrilico', x, 46, z), cil(x, 66, z, 1.6, 1.8, 'azul'), torno([(3.3, 6), (3.3, 11)], 'papel', x, 46, z, tampa=0)) for x, z in ((-8, -3), (0, 4), (8, -3))]; cil(0, 42, 0, 21, 3, 'preto', .6); cil(0, 3, 0, 2, 40, 'acoesc'); torno([(16, 0), (16, 1.2), (3, 3)], 'preto'); caixa(-9, 45.1, 9, 13, 2.5, 8, 'branco', 1)

# ---------- energia, luz e vídeo ----------
def tomada(x, y, z): cil_f(x, y, z, 2.4, .5, 'branco'); cil_f(x, y, z + .25, 2, .3, 'cinza'); [cil_f(x + k * .95, y - (.35 if k == 0 else 0), z + .5, .33, .2, 'laca') for k in (-1, 0, 1)]
@item('ac')
def _():
    caixa(0, 1, 0, 24, 17, 14, 'amarelo', 1); caixa(0, 2.4, 7, 21, 14, .6, 'preto', .3); [tomada(x, y, 7.6) for x in (-6, 1) for y in (6, 12.6)]; caixa(7.4, 9, 7.5, 3.6, 5, .8, 'cinza', .2); caixa(7.4, 11.4, 8, 1.6, 2, 1, 'led_r', .2); tubo([(-3, 18, 0), (-2, 21.5, 0), (2, 21.5, 0), (3, 18, 0)], .8, 'preto'); tubo([(12, 4, 0), (18, 3, 2), (24, 1, 10)], .7, 'borracha')
    with em(0, 18.2, -1, rx=-90): chapa([(1.2, 4), (-3, -.4), (-.4, -.4), (-1.2, -4), (3, .4), (.4, .4)], .3, 'preto', 0)
@item('regua')
def _(): caixa(0, 1, 0, 58, 5, 9, 'preto', .8); [(cil(-20 + i * 9, 6, 0, 3, .3, 'branco'), cil(-20 + i * 9, 6.2, 0, 2.5, .25, 'cinza'), [cil(-20 + i * 9 + k, 6.4, 0, .4, .15, 'laca', seg=8) for k in (-1.1, 0, 1.1)]) for i in range(5)]; caixa(24, 6, 0, 3, 1.2, 4, 'led_r', .3); tubo([(29, 3, 0), (36, 2, 1), (42, 1, 8)], .6, 'borracha')
@item('mainpower')
def _():
    rodas(60, 46); caixa(0, 8, 0, 60, 84, 46, 'grafite', 1); caixa(0, 13, 23, 54, 74, .8, 'preto', .4)
    for i in range(3): cil_f(-16 + i * 16, 24, 23.6, 5, 2, ('vermelho', 'azul', 'amarelo')[i]); cil_f(-16 + i * 16, 24, 24.8, 3.6, .8, 'preto')
    for i in range(4): cil_f(-19 + i * 12.6, 40, 23.6, 4, 2, 'azul'); cil_f(-19 + i * 12.6, 40, 24.8, 2.8, .8, 'preto')
    caixa(0, 52, 23.6, 46, 12, .8, 'cinza', .3); [caixa(-20 + i * 5.7, 55, 24.2, 3.4, 6, 1, 'preto', .2) for i in range(8)]; [caixa(-14 + i * 14, 72, 23.8, 11, 9, .6, 'visor', .2) for i in range(3)]; [caixa(-14 + i * 14, 75, 24.2, 7, 3, .1, 'led_r', 0) for i in range(3)]; tubo([(-10, 92, 0), (-9, 97, 0), (9, 97, 0), (10, 92, 0)], 1.2, 'borracha')
@item('moving')
def _():
    caixa(0, 1, 0, 34, 12, 30, 'preto', 2); caixa(0, 3, 15, 15, 6, .6, 'tela_azul', .1); [caixa(s * 15.4, 13, 0, 4.6, 32, 15, 'preto', 2) for s in (-1, 1)]; cil(0, 12.6, 0, 13, 1.6, 'grafite')
    with em(0, 35, 0, rx=-28): deit(0, 0, 0, 11.6, 30, 'preto', r2=12.6, b=2); deit(0, 0, 15.3, 10.6, 1.4, 'aco'); deit(0, 0, 15.8, 9.4, 1, 'led_w', b=.4); [deit(0, 0, z, 12.6, 1, 'grafite') for z in (-9, -6, -3)]
@item('parled')
def _():
    with em(0, 18, 0, rx=-25): deit(0, 0, 0, 11, 18, 'preto', r2=12, b=1); deit(0, 0, 9, 11, .8, 'laca'); [deit(r * math.cos(a), r * math.sin(a), 9.6, 1.5, .8, ('led_a', 'led_r', 'tela_azul', 'led_w', 'led_v')[i % 5], b=.3, seg=12) for i, (r, a) in enumerate([(0, 0)] + [(4, k * pi / 3) for k in range(6)] + [(8.2, k * pi / 6) for k in range(12)])]
    for s in (-1, 1): haste((s * 12.6, 19, 0), (s * 12.6, 2, 8), .9, 'acoesc'); haste((s * 12.6, 19, 0), (s * 12.6, 2, -9), .9, 'acoesc'); cil_x(s * 13, 19, 0)
    haste((-12.6, 2, 8), (12.6, 2, 8), .9, 'acoesc'); haste((-12.6, 2, -9), (12.6, 2, -9), .9, 'acoesc')
def cil_x(x, y, z): deit(x, y, z, 2, 2, 'borracha', 'x')
@item('barraled')
def _(): caixa(0, 5, 0, 100, 8, 9, 'preto', 1); [deit(-45 + i * 6, 9.4, 4.6, 2.2, .9, ('led_r', 'led_a', 'led_v', 'tela_azul')[i // 4 % 4], b=.3, seg=16) for i in range(16)]; [caixa(s * 36, 0, 0, 4, 6, 16, 'acoesc', .5) for s in (-1, 1)]
@item('strobo')
def _(): caixa(0, 8, 0, 44, 24, 12, 'preto', 1.4); caixa(0, 11, 6, 38, 18, .8, 'led_w', .4); [caixa(0, 11 + i * 3.6, 6.8, 38, .5, .4, 'aco', 0) for i in range(6)]; [haste((s * 23, 20, 0), (s * 23, 2, 0), 1.2, 'acoesc') for s in (-1, 1)]; haste((-23, 2, 0), (23, 2, 0), 1.2, 'acoesc'); caixa(0, 0, 0, 20, 2, 18, 'acoesc', .4)
@item('blinder')
def _():
    tripe(90, 32)
    with em(0, 92, 0): caixa(0, 0, 0, 40, 40, 14, 'preto', 1.4); [(deit(x, y, 7, 8.4, 2, 'aco', b=.4), deit(x, y, 7.8, 6.8, 1, 'led_a', b=.3)) for x in (-9.6, 9.6) for y in (10.4, 29.6)]
@item('torreluz')
def _():
    tripe(190, 50, r=1.7); haste((-70, 192, 0), (70, 192, 0), 1.8, 'preto')
    for i in range(4):
        with em(-54 + i * 36, 180, 0, rx=28): deit(0, 0, 2, 9, 18, 'preto', r2=10.5, b=1); deit(0, 0, 11, 9.4, .9, ('led_r', 'led_a', 'tela_azul', 'led_w')[i], b=.3); haste((-11, 0, 0), (-11, 11, 0), .6, 'acoesc'); haste((11, 0, 0), (11, 11, 0), .6, 'acoesc'); haste((-11, 11, 0), (11, 11, 0), .6, 'acoesc')
@item('mesaluz')
def _():
    with em(y=1, rx=-6): caixa(0, 0, 0, 64, 8, 38, 'grafite', 1.2); [(caixa(-28 + i * 3.8, 8, 6, .4, .2, 11, 'laca', 0), caixa(-28 + i * 3.8, 8, 3 + i * 3 % 7, 2, 1.2, 2.2, 'creme', .3)) for i in range(10)]; [caixa(-28 + i * 3.8, 8, -5 - j * 4, 2.8, .8, 2.8, ('amarelof', 'led_v', 'led_r')[j], .4) for i in range(10) for j in range(3)]; caixa(19, 8, -4, 21, .5, 15, 'tela_azul', .2); [cil(12 + i * 5, 8, 10, 1.6, 2, 'aluminio') for i in range(4)]
@item('fumaca')
def _(): caixa(0, 3, 0, 26, 20, 42, 'preto', 1.6); cil_f(0, 12, 22, 3, 5, 'aco'); cil_f(0, 12, 24.4, 1.7, .6, 'laca'); tubo([(0, 23, -14), (0, 30, -12), (0, 30, 10), (0, 23, 12)], 1.2, 'aco'); caixa(0, 8, -12, 27, 10, 13, 'acrilico', .5); [caixa(s * 13, 12 + i * 2.4, 6, .5, .9, 14, 'grafite', 0) for s in (-1, 1) for i in range(4)]; [cil(x, 0, z, 1.7, 3, 'borracha') for x in (-9, 9) for z in (-16, 16)]; caixa(8, 6, 21.2, 4, 3, .4, 'led_a', .1)
@item('hazer')
def _(): caixa(0, 3, 0, 42, 32, 30, 'preto', 1.5); caixa(0, 8, 15, 32, 14, .8, 'grade', .4); caixa(-10, 27, 15, 12, 4, .6, 'tela_azul', .1); [cil(x, 0, z, 1.7, 3, 'borracha') for x in (-16, 16) for z in (-11, 11)]; tubo([(-8, 35, 0), (-7, 40, 0), (7, 40, 0), (8, 35, 0)], 1.2, 'borracha')
@item('ventilador')
def _():
    caixa(0, 0, 0, 40, 3, 24, 'preto', 1); [haste((s * 25, 30, 0), (s * 18, 2, 0), 1.2, 'acoesc') for s in (-1, 1)]
    with em(0, 30, 0, rx=-12):
        for z, k in ((6, 6), (-6, 4)): [aro_z(R, .22 if R < 23 else .8, 'aco', z) for R in range(5, 25, 3)]; [haste((0, 0, z), (23.6 * math.cos(a), 23.6 * math.sin(a), z), .22, 'aco') for a in (i * pi / 6 for i in range(12))]
        deit(0, 0, 0, 24.4, 13, 'preto') if False else [aro_z(24, 1, 'preto', z) for z in (-4, 0, 4)]
        for i in range(4):
            with em(0, 0, 0, rz=90 * i): 
                with em(11, 0, 0, rx=28): caixa(0, -5, 0, 19, 10, 1, 'amarelof', .4)
        deit(0, 0, -2, 5, 14, 'preto')
@item('led')
def _():
    caixa(0, 0, -6, 400, 20, 30, 'acoesc', .5); caixa(0, 20, 0, 400, 250, 12, 'preto', .4); caixa(0, 20.5, 6.1, 399, 249, .3, 'painel', 0); [caixa(-150 + i * 50 - 50 + 50, 20, 6.3, .5, 250, .2, 'laca', 0) for i in range(7)]; [caixa(0, 20 + j * 50, 6.3, 400, .5, .2, 'laca', 0) for j in range(1, 5)]
@item('telao')
def _(): [tripe_lado(s) for s in (-1, 1)]; caixa(0, 90, 0, 300, 180, 3, 'preto', .5); caixa(0, 97, 1.6, 286, 166, .3, 'papel', 0)
def tripe_lado(s): haste((s * 146, 1, -34), (s * 146, 1, 34), 2, 'preto'); haste((s * 146, 1, 0), (s * 146, 92, 0), 2, 'preto'); haste((s * 146, 1, -30), (s * 146, 60, 0), 1.3, 'preto')
@item('tv')
def _(): rodas(70, 46); haste((-12, 6, 0), (-12, 130, 0), 2, 'preto'); haste((12, 6, 0), (12, 130, 0), 2, 'preto'); caixa(0, 8, 0, 74, 3, 50, 'preto', .8); caixa(0, 92, 4, 124, 72, 5, 'laca', .8); caixa(0, 93.5, 6.6, 121, 69, .2, 'painel', 0)
@item('tvret')
def _():
    with em(0, 4, 0, ry=180):
        with em(0, 0, 0, rx=-38): caixa(0, 0, 0, 96, 56, 5, 'laca', .8); caixa(0, 1.4, 2.6, 93, 53, .2, 'visor', 0); [caixa(-16 + (i % 2) * 8, 12 + i * 8, 2.8, 50 - (i * 11 % 17), 3.4, .1, 'led_w', 0) for i in range(5)]
    [haste((s * 34, 1, -20), (s * 34, 1, 26), 1.5, 'preto') for s in (-1, 1)]; [haste((s * 34, 1, 24), (s * 34, 30, 16), 1.5, 'preto') for s in (-1, 1)]
@item('projetor')
def _(): caixa(0, 3, 0, 42, 14, 34, 'branco', 2.5); cil_f(-10, 10, 18, 5.4, 6, 'preto'); cil_f(-10, 10, 20.8, 4.2, 1, 'visor'); [caixa(9, 6 + i * 2.2, 17, 16, .8, .6, 'cinza', 0) for i in range(4)]; [cil(x, 0, z, 1.6, 3, 'borracha') for x in (-15, 15) for z in (-12, 12)]
@item('camera')
def _():
    tripe(118, 42, r=1.6); caixa(0, 118, 0, 9, 4, 14, 'preto', .8); haste((0, 121, -4), (12, 110, -40), .9, 'preto')
    with em(0, 122, 0): caixa(0, 0, -4, 13, 17, 30, 'preto', 1.5); deit(0, 9, 20, 6, 18, 'preto', r2=7); deit(0, 9, 29, 6.4, 1, 'visor'); caixa(0, 7, 31, 19, 1, 5, 'preto', .2) if False else None; caixa(0, 19, -2, 4, 3, 22, 'preto', 1); caixa(-12, 8, -6, 10, 8, 2, 'preto', .5); caixa(0, 15.6, 12, 1.6, 1.6, .8, 'led_r', .2)
@item('teleprompter')
def _():
    tripe(128, 30)
    with em(0, 128, 0, ry=180, rx=-24): caixa(0, 0, 0, 40, 27, .6, 'acrilico', .1); [caixa(0, y, 0, 41, 1, 1.2, 'preto', .2) for y in (0, 26.6)]; [caixa(s * 20.2, 0, 0, 1, 27.6, 1.2, 'preto', .2) for s in (-1, 1)]; [caixa(0, 6 + i * 6, .5, 28 - i * 4, 1.6, .1, 'led_w', 0) for i in range(3)]
    caixa(0, 1, -16, 34, 3, 24, 'preto', .8)
@item('intercom')
def _(): caixa(0, .6, 0, 26, 7, 20, 'grafite', 1); [(caixa(-8 + i * 5.4, 7.6, 4, 4, .8, 4, ('led_v', 'led_r', 'led_a', 'cinza')[i], .4), cil(-8 + i * 5.4, 7.6, -2, 1.4, 1.6, 'aluminio')) for i in range(4)]; tubo([(-8, 8, -7), (-8, 20, -8), (-7, 28, -4), (-6, 30, 2)], .5, 'preto'); bola(-6, 30, 3.4, 1.5, 'preto')
@item('radio')
def _(): [(caixa(x, 0, 0, 6.4, 13, 3.6, 'preto', .8), haste((x + 1.8, 13, 0), (x + 1.8, 23, 0), .7, 'preto'), cil(x - 1.6, 13, 0, 1, 1.4, 'preto'), caixa(x, 8, 1.9, 4, 2.6, .2, 'tela_azul', 0), [caixa(x, 2 + i * 1.2, 1.9, 4, .5, .2, 'cinza', 0) for i in range(4)]) for x in (-5, 5)]
@item('backdrop')
def _():
    for s in (-1, 1): haste((s * 300, 0, 0), (s * 300, 352, 0), 2.6, 'aluminio'); caixa(s * 300, 0, 0, 50, 1.4, 50, 'aco', .3)
    haste((-300, 350, 0), (300, 350, 0), 2.6, 'aluminio'); n = 64; P = [(-296 + 592 * i / (n * 4), 5 * math.sin(i / 4 * 2 * pi)) for i in range(n * 4 + 1)]
    V = []; F = []
    for x, z in P: V += [(x, 3, z), (x, 349, z * .6)]
    for i in range(len(P) - 1): F.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
    from base import poe; poe(V, F, 'cortina')
@item('banner')
def _(): caixa(0, 0, 0, 86, 6, 22, 'aluminio', 1.5); caixa(0, 6, 0, 80, 194, .6, 'amarelof', .1); caixa(0, 120, .5, 60, 40, .2, 'preto', 0); [caixa(0, 90 - i * 12, .5, 50 - i * 8, 4, .2, 'preto', 0) for i in range(4)]; caixa(0, 199, 0, 82, 2.4, 2.4, 'aluminio', .5)
@item('texto')
def _(): caixa(0, 0, 0, 10, 1, 10, 'preto')
@item('seta')
def _(): 
    with em(0, 1, 0, rx=90): chapa([(-5, -50), (5, -50), (5, 22), (18, 22), (0, 50), (-18, 22), (-5, 22)], 1.6, 'preto', .3)

# ---------- pessoas ----------
def pessoa(camisa='camisa', calca='jeans', cab='curto', bracos=None, sentado=0, pele='pessoa', h0=0, sapato='preto', giro=0):
    """Figura de pé (1,75 m) ou sentada. bracos = [(cotovelo, mão) esquerdo, direito]."""
    q = 86 if not sentado else 50
    for s in (-1, 1):
        if sentado: tubo([(s * 9, q + 3, -2), (s * 13, q + 2, 20), (s * 15, q - 2, 38)], [9, 8.4, 6.8], calca); tubo([(s * 15, q - 1, 37), (s * 15, 26, 36), (s * 15, 7, 32)], [6.6, 5.6, 4.4], calca); pz = 36; px = 15
        else: tubo([(s * 8.6, 90, 0), (s * 10, 68, 1), (s * 11, 48, .5), (s * 12, 26, -1.5), (s * 12.4, 6, -2)], [9.4, 8.6, 6.8, 6, 4.9], calca); px, pz = 12.6, 2
        with em(s * px, 0, pz, ry=s * 10): torno([(4.4, 0), (5.2, .8), (5.2, 2.4), (4.6, 5.4), (3.4, 8)], sapato, 0, 0, -3, sz=1.5) ; bola(0, 3.4, 5, 4.6, sapato, sy=.72, sz=1.5)
    with em(0, q, 0):
        torno([(8, -12), (14.6, -5), (15.4, 2)], calca, sz=.66, seg=40); torno([(15.9, -2), (16, 2), (15, 12), (14, 20), (16.6, 34), (18.6, 43), (18.4, 50), (13.6, 55.4), (6.4, 59), (5, 60)], camisa, sz=.64, seg=40)
        torno([(5.4, 57), (5, 66)], pele, sz=1); 
        bola(0, 75, 1, 9.3, pele, sy=1.28, sz=1.12, n=20); bola(0, 73.5, 11, 1.5, pele, sy=1.3); [bola(s * 9, 74, 0, 1.9, pele, sy=1.5) for s in (-1, 1)]; [bola(s * 3.4, 76.5, 9.9, 1, 'preto', n=8) for s in (-1, 1)]; [haste((s * 1.9, 79, 10.4), (s * 5.4, 79.2, 9.2), .4, 'cabelo') for s in (-1, 1)]; tubo([(-2.6, 68.4, 9.9), (0, 67.9, 10.5), (2.6, 68.4, 9.9)], .42, 'vinho')
        if cab == 'curto': casca(0, 77, -.6, 10.2, 'cabelo')
        elif cab == 'longo': casca(0, 77, -.8, 10.6, 'cabelo'); tubo([(0, 80, -6), (0, 66, -8.6), (0, 50, -10), (0, 40, -10.5)], [9, 9.6, 8.6, 5], 'cabelo'); [tubo([(s * 9, 80, -2), (s * 10, 68, -1), (s * 10, 54, 2)], [3, 3.4, 1.6], 'cabelo') for s in (-1, 1)]
        elif cab == 'bone': casca(0, 77.4, -.4, 10.6, 'preto'); 
        if cab == 'bone':
            with em(0, 85, 7.4, rx=-8): bola(0, 0, 1, 7.4, 'amarelof', sy=.12, sz=.95)
        bracos = bracos or [((-25, 32, 1), (-24, 10, 7)), ((25, 32, 1), (24, 10, 7))]
        for s, (c, m) in zip((-1, 1), bracos):
            o = (s * 16.6, 50, 0); meio = tuple((a + b) / 2 for a, b in zip(o, c)); tubo([o, meio, tuple(a + (b - a) * .92 for a, b in zip(o, c))], [5.8, 5.4, 4.9], camisa); tubo([meio, c, tuple((a + b) / 2 for a, b in zip(c, m)), m], [4, 4, 3.6, 2.7], pele); bola(*m, 3.9, pele, sy=1.05, n=10)
def aro_cinto(q): torno([(15.5, 0), (16, 0), (16, 3.4), (15.5, 3.4)], 'preto', sz=.64, tampa=0)
def casca(x, y, z, r, mat):
    from base import poe; V = []; F = []; n, k = 28, 12
    for i in range(n):
        a = 2 * pi * i / n; fr = math.sin(a); lim = (.36 if fr > .35 else .36 + .36 * min(1, max(0, .35 - fr) * 2.2)) * pi
        for j in range(k + 1): t = lim * j / k; V.append((x + r * math.sin(t) * math.cos(a), y + r * 1.16 * math.cos(t), z + r * 1.1 * math.sin(t) * math.sin(a)))
    for i in range(n):
        for j in range(k): F.append((i * (k + 1) + j, i * (k + 1) + j + 1, ((i + 1) % n) * (k + 1) + j + 1, ((i + 1) % n) * (k + 1) + j))
    poe(V, F, mat)
CANTA = [((-24, 30, 9), (-4, 58, 19)), ((26, 33, 2), (28, 12, 9))]
def micmao(q=86):
    with em(-2, q + 62, 17.5, rx=28, ry=180): capsula(0, 0, 0, tipo='fio')
@item('musico')
def _(): pessoa()
@item('cantor')
def _(): pessoa('camisab', 'tecido', 'curto', CANTA); micmao()
@item('cantora')
def _(): pessoa('vermelho' if False else 'camisap', 'tecido', 'longo', CANTA); micmao()
@item('backing')
def _(): pessoa('camisap', 'jeans', 'longo')
@item('roadie')
def _(): pessoa('camisap', 'tecido', 'bone'); caixa(17, 78, 2, 5, 11, 4, 'preto', .8); haste((18, 88, 2), (18, 98, 2), .6, 'preto'); caixa(0, 128, 11.6, 12, 4, .6, 'amarelof', .1)
def na_mao(f, mat, k, n, c, **o):
    """Pessoa tocando um instrumento de corda com a correia."""
    with em(2, 107, 15, rz=-66, rx=0):
        with em(0, -13 - 17 * k, 0): 
            with em(0, 0, 0, rx=9): corda(f, mat, k, n, c, sup=0, **o)
@item('guitarrista')
def _(): pessoa('camisap', 'jeans', 'curto', [((-29, 30, 6), (-4, 22, 23)), ((34, 32, 9), (44, 38, 22))]); na_mao('strato', 'vermelho', .95, 34, 6, escala='clara'); tubo([(-16, 110, 12), (-14, 132, 8), (0, 143, 9), (14, 139, 6), (24, 124, 12)], 1.3, 'preto')
@item('baixista')
def _(): pessoa('camisa', 'tecido', 'bone', [((-29, 30, 6), (-4, 22, 23)), ((36, 32, 9), (50, 40, 22))]); na_mao('strato', 'laca', 1.02, 46, 4, baixo=1, capt=2, escudo='branco', escala='clara'); tubo([(-16, 110, 12), (-14, 132, 8), (0, 143, 9), (14, 139, 6), (24, 124, 12)], 1.3, 'preto')
@item('violonista')
def _():
    pessoa('camisab', 'jeans', 'curto', [((-30, 30, 10), (-6, 26, 27)), ((32, 28, 12), (44, 42, 24))], sentado=1)
    with em(2, 73, 18, rz=-64):
        with em(0, -36, 0, rx=9): corda('violao', 'mogno', .95, 34, ac=1, sup=0)
    torno([(.01, 0), (16, 0), (17, 2), (16, 5), (.01, 5)], 'couro', 0, 40, -2); [haste((9 * math.cos(a), 41, 9 * math.sin(a) - 2), (17 * math.cos(a), 1, 17 * math.sin(a) - 2), 1.3, 'acoesc') for a in (.785, 2.356, 3.927, 5.498)]
@item('baterista')
def _(): pessoa('camisap', 'tecido', 'curto', [((-28, 30, 8), (-20, 26, 32)), ((28, 30, 8), (20, 26, 32))], sentado=1); haste((-20, 77, 30), (-8, 90, 62), .8, 'clara'); haste((20, 77, 30), (8, 88, 62), .8, 'clara'); torno([(.01, 0), (17, 0), (17.6, 3), (16, 7), (.01, 7)], 'couro', 0, 38, -2); tripe(38, 24, 0, -2)
@item('tecladista')
def _(): pessoa('camisap', 'jeans', 'curto', [((-26, 32, 8), (-17, 20, 32)), ((26, 32, 8), (17, 20, 32))])
@item('saxofonista')
def _():
    pessoa('camisab', 'tecido', 'curto', [((-27, 32, 8), (-4, 26, 22)), ((27, 34, 8), (2, 38, 20))])
    from pecas2 import sax
    with em(3, 84, 20, ry=-60): sax(.9, 0)
@item('maestro')
def _(): pessoa('laca', 'tecido', 'curto', [((-32, 42, 10), (-30, 62, 26)), ((32, 42, 10), (32, 60, 26))]); haste((32, 147, 26), (26, 172, 44), .4, 'branco'); caixa(0, 128, 11.8, 6, 12, .5, 'branco', .1)
@item('djp')
def _(): pessoa('camisap', 'tecido', 'bone', [((-26, 32, 8), (-20, 18, 32)), ((27, 46, 4), (13, 70, 4))]); tubo([(-10.6, 160, 0), (-9.6, 172, 0), (0, 176.5, 0), (9.6, 172, 0), (10.6, 160, 0)], 1.1, 'grafite'); [deit(s * 10.6, 160, 0, 4.4, 3.4, 'amarelof', 'x') for s in (-1, 1)]
@item('palestrante')
def _(): pessoa('camisab', 'tecido', 'longo', [((-28, 34, 6), (-24, 34, 28)), ((26, 32, 2), (25, 10, 8))]); tubo([(9, 160, 3), (9, 156, 9), (5, 153.6, 12)], .35, 'preto'); bola(4.6, 153.5, 12.2, .8, 'preto')

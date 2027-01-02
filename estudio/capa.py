# Imagem da capa do site: um palco montado, em perspectiva. Uso: python capa.py saida.webp [largura] [amostras]
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base
from base import *
import foto as F
from pecas3 import praticavel
PALCO = [('bateria', 0, 120, 0), ('baterista', 4, 66, 0), ('bassamp', -235, 95, 0), ('gtrstack', -370, 105, 0), ('gtramp', 245, 95, 0), ('teclado', 385, 235, -30), ('tecladista', 365, 178, -30), ('baixista', -235, 300, 0), ('guitarrista', 190, 340, 0), ('cantora', 0, 400, 0), ('micgirafa', -235, 345, 0), ('micgirafa', 190, 385, 0), ('retorno', 0, 545, 0), ('retorno', -235, 530, 0), ('retorno', 200, 545, 0), ('pedal', 330, 470, 0), ('subsnake', -430, 330, 90), ('pa', -445, 560, 0), ('pa', 445, 560, 0)]
if __name__ == '__main__':
    sai = sys.argv[1]; W = int(sys.argv[2]) if len(sys.argv) > 2 else 1800; AM = int(sys.argv[3]) if len(sys.argv) > 3 else 24
    estudio(AM, int(os.environ.get('FIOS', 1))); S = bpy.context.scene; material('piso', '#d2d2ce', .55); material('linha', '#b3b3ae', .6)
    for o in S.objects:
        if o.type == 'LIGHT': o.location *= 3.6; o.data.size *= 3; o.data.energy *= 12
        if o.name == 'chao': o.hide_render = True
    limpa(); LX, LZ = 1000, 640
    with em(0, 0, 0):
        caixa(0, -62, 0, LX, 61.5, LZ, 'preto', .8); caixa(0, -.5, 0, LX, .5, LZ, 'piso', .1); caixa(0, -13, LZ / 2 + .5, LX, 13.4, 2, 'amarelof', .3)
        for x in range(-4, 5): caixa(x * 100, 0, 0, 1, .12, LZ, 'linha', 0)
        for z in range(-2, 3): caixa(0, 0, z * 100 + 20, LX, .12, 1, 'linha', 0)
        with em(0, 0, 120 - LZ / 2): praticavel(300, 40, 220)
        for id, x, y, r in PALCO:
            with em(x, 40 if id in ('bateria', 'baterista') else 0, y - LZ / 2, ry=-r): F.T[id]()
    monta(); c = S.camera; c.data.type = 'PERSP'; c.data.lens = 44; c.location = (-5.6, -13.2, 7.6); c.rotation_euler = (Vector((.05, .1, -.12)) - c.location).to_track_quat('-Z', 'Y').to_euler()
    S.render.resolution_x = W; S.render.resolution_y = round(W * .6); S.render.filepath = sai + '.png'; bpy.ops.render.render(write_still=True)
    from PIL import Image
    i = Image.open(sai + '.png').convert('RGBA'); i = i.crop(i.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()); i.save(sai, 'WEBP', quality=84, method=6); print('capa', i.size); os.remove(sai + '.png')

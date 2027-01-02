# Uso: python foto.py saida [ids...]  (sem ids: todos)
import sys, time, os, importlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base
from base import *
T = {}; LADO = int(os.environ.get('TAM', 420))
for m in ('pecas1', 'pecas2', 'pecas3'):
    if os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), m + '.py')): T.update(importlib.import_module(m).ITENS)
# Câmera mais alta para o que fica no chão ou é operado por cima
ALTO = {**dict.fromkeys('retorno retornod'.split(), 64), **dict.fromkeys('pedal pedalb multief pedalvoz tapete seta mesaluz mesapeq cdj mixerdj ctrldj tocadisco regua passacabo di dist subsnake cabos'.split(), 52)}
if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); estudio(int(os.environ.get('AM', 14)), int(os.environ.get('FIOS', 4)))
    for id in sys.argv[2:] or T:
        t = time.time(); base.ELEV = ALTO.get(id, 38); limpa(); T[id](); monta(); q = quadro(0); ppc = min(3.2, LADO / max(q[2] - q[0], q[3] - q[1]) * 1.0) if max(q[2] - q[0], q[3] - q[1]) > 130 else LADO / max(q[2] - q[0], q[3] - q[1])
        t1 = time.time(); q = foto(float(os.environ.get('ANG', 0)), f'{out}/{id}.t.png', ppc); recorta(f'{out}/{id}.t.png', f'{out}/{id}.webp', q); os.remove(f'{out}/{id}.t.png'); print(id, f'{t1 - t:.1f} {time.time() - t1:.1f}', [round(v) for v in medidas()], flush=True)

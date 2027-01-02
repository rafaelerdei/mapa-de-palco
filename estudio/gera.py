# Gera fotos (todos os ângulos), capas da biblioteca e modelos leves da vista 3D.
# Uso: python gera.py pasta   (vários processos podem rodar juntos: cada um pega o próximo item livre)
import sys, os, json, struct
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import base
from base import *
import foto as F
CAPA = {**dict.fromkeys('retorno retornod'.split(), 155), **dict.fromkeys('orgao pianoarm pianod rhodes'.split(), 205), **dict.fromkeys('note tvret teleprompter estante estantetab mixpess'.split(), 200), **dict.fromkeys('teclado teclado2 synth control sintmod mesamon mesapa dj cdj mixerdj ctrldj tocadisco mesaluz'.split(), 155), **dict.fromkeys('micgirafa miccurto micamp'.split(), 130), **dict.fromkeys('micreto micsf micbumbo'.split(), 120), **dict.fromkeys('gtramp gtrstack bassamp basscombo keyamp acamp cab112 cab212 cab410 cabecote rack casebau caseteclado sidefill drumfill sub frontfill linearray pa fumaca hazer camera projetor subsnake sbdig cajon regua ac di dist sofa passacabo mesa mesatoalha praticavel coro escada rampa torre truss'.split(), 25)}
def simetrico():
    P = {(round(v[0]), round(v[1]), round(v[2])) for V, _ in base._partes.values() for v in V}
    return sum(any((-x + k, y, z) in P for k in (0, 1, -1)) for x, y, z in P) / len(P) > .985
def modelo(id, arq):
    base.DET = .5; limpa(); F.T[id](); monta(); g = []; corpo = b''
    for nome in base._partes:
        me = bpy.data.objects['p_' + nome].data; me.calc_loop_triangles(); cn = me.corner_normals; D = {}; I = []; pos = []; nor = []
        for t in me.loop_triangles:
            for li, vi in zip(t.loops, t.vertices):
                c = me.vertices[vi].co; n = cn[li].vector; k = (round(c.x * 2000), round(c.z * 2000), round(-c.y * 2000), round(n.x * 20), round(n.z * 20), round(-n.y * 20))
                if k not in D: D[k] = len(D); pos += k[:3]; m = max(1e-6, math.sqrt(sum(v * v for v in k[3:]))); nor += [round(v / m * 127) for v in k[3:]] + [0]
                I.append(D[k])
        c, m, r, a = COR[nome]; grande = len(D) > 65535; g.append(dict(c=c, m=m, r=r, a=a, v=len(D), i=len(I), g=int(grande)))
        b = struct.pack(f'<{len(pos)}h', *pos) + struct.pack(f'<{len(nor)}b', *nor); b += b'\0' * (-len(b) % 4); b += struct.pack(f'<{len(I)}{"I" if grande else "H"}', *I); corpo += b + b'\0' * (-len(b) % 4)
    h = json.dumps(g, separators=(',', ':')).encode(); h += b' ' * (-len(h) % 4); open(arq, 'wb').write(struct.pack('<I', len(h)) + h + corpo); base.DET = 1
if __name__ == '__main__':
    out = sys.argv[1]; [os.makedirs(f'{out}/{p}', exist_ok=True) for p in ('f', 'c', 'm', 'meta')]; estudio(8, int(os.environ.get('FIOS', 1)))
    for id in sys.argv[2:] or F.T:
        if id == 'texto': continue
        try: os.close(os.open(f'{out}/meta/{id}.trava', os.O_CREAT | os.O_EXCL))
        except FileExistsError: continue
        modelo(id, f'{out}/m/{id}.bin'); base.ELEV = F.ALTO.get(id, 38); limpa(); F.T[id](); monta(); sim = simetrico(); q = quadro(0); L = max(q[2] - q[0], q[3] - q[1]); ppc = max(150, min(440 if L < 260 else 720, L * 3.2)) / L; tmp = f'{out}/{id}.t.png'; Q = []
        for a in range(0, 181 if sim else 360, 15): r = foto(a, tmp, ppc); Q.append([round(v) for v in recorta(tmp, f'{out}/f/{id}-{a}.webp', r)])
        r = foto(CAPA.get(id, 0), tmp, 190 / max(q[2] - q[0], q[3] - q[1])); recorta(tmp, f'{out}/c/{id}.webp', r); os.remove(tmp)
        json.dump(dict(s=int(sim), m=[round(v) for v in medidas()], q=Q), open(f'{out}/meta/{id}.json', 'w')); print('pronto', id, flush=True)

# Junta o resultado do gera.py no site: python junta.py pasta raiz-do-site
import sys, os, re, json, shutil
ori, site = sys.argv[1:3]; ja = f'{site}/js/fotos.js'
F = {a: json.loads(b) for a, b in re.findall(r'^(\w+):(\{.*\}),?$', open(ja).read(), re.M)} if os.path.exists(ja) else {}  # mantém os que já estão no site
for p in 'fcm': os.makedirs(f'{site}/itens/{p}', exist_ok=True)
for n in sorted(os.listdir(f'{ori}/meta')):
    if not n.endswith('.json'): continue
    id = n[:-5]; d = json.load(open(f'{ori}/meta/{n}')); F[id] = dict(s=d['s'], m=d['m'], q=[v for q in d['q'] for v in q])
    for a in range(0, len(d['q']) * 15, 15): shutil.copyfile(f'{ori}/f/{id}-{a}.webp', f'{site}/itens/f/{id}-{a}.webp')
    shutil.copyfile(f'{ori}/c/{id}.webp', f'{site}/itens/c/{id}.webp'); shutil.copyfile(f'{ori}/m/{id}.bin', f'{site}/itens/m/{id}.bin')
open(f'{site}/js/fotos.js', 'w').write('// Gerado por estudio/junta.py. s: lados iguais (o outro lado é a foto espelhada), m: [x0, z0, x1, z1, altura] em cm,\n// q: x, y, largura e altura de cada foto, de 15 em 15 graus, a partir do centro do item.\nconst FOTOS = {\n' + ',\n'.join(f'{k}:{json.dumps(v, separators=(",", ":"))}' for k, v in F.items()) + '\n};\n'); print(len(F), 'itens')

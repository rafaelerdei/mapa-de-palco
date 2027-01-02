# Estúdio: ferramentas para modelar os equipamentos e fotografá-los com o Blender (pip install bpy pillow).
# Medidas em centímetros. x = lateral, y = altura, z = profundidade (+z aponta para o público).
import bpy, bmesh, math, contextlib, json, os, struct
from mathutils import Matrix, Vector
pi = math.pi; rad = math.radians
ELEV = 38  # inclinação da câmera, em graus acima do horizonte

# ---------- materiais ----------
def _h(c): c = c.lstrip('#'); return tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(c[i:i + 2], 16) / 255 for i in (0, 2, 4)))
MAT = {}; COR = {}
def material(nome, cor, rug=.5, metal=0, verniz=0, textura=None, forca=.3, esc=1, luz=0, cor2=None, alfa=1, vidro=0):
    COR[nome] = (cor, metal, rug, alfa)
    def faz():
        m = bpy.data.materials.new(nome); m.use_nodes = True; N = m.node_tree.nodes; L = m.node_tree.links; p = N['Principled BSDF']
        p.inputs['Base Color'].default_value = (*_h(cor), 1); p.inputs['Roughness'].default_value = rug; p.inputs['Metallic'].default_value = metal; p.inputs['Coat Weight'].default_value = verniz; p.inputs['Coat Roughness'].default_value = .06
        if alfa < 1: p.inputs['Alpha'].default_value = alfa
        if luz: p.inputs['Emission Color'].default_value = (*_h(cor), 1); p.inputs['Emission Strength'].default_value = luz
        if textura:
            co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); L.new(co.outputs['Object'], mp.inputs[0])
            if textura == 'madeira': mp.inputs['Scale'].default_value = (14 * esc, 14 * esc, 1.6 * esc); t = N.new('ShaderNodeTexNoise'); t.inputs['Detail'].default_value = 7; t.inputs['Scale'].default_value = 3
            elif textura == 'couro': mp.inputs['Scale'].default_value = (esc,) * 3; t = N.new('ShaderNodeTexVoronoi'); t.inputs['Scale'].default_value = 260
            elif textura == 'tela': mp.inputs['Scale'].default_value = (esc,) * 3; t = N.new('ShaderNodeTexChecker'); t.inputs['Scale'].default_value = 190
            elif textura == 'sulco':
                t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 4 * esc; t.inputs['Detail'].default_value = 3
            else: t = N.new('ShaderNodeTexNoise'); mp.inputs['Scale'].default_value = (esc,) * 3; t.inputs['Scale'].default_value = 60
            L.new(mp.outputs[0], t.inputs['Vector']); fac = t.outputs[0] if textura in ('couro',) else t.outputs['Fac'] if 'Fac' in t.outputs else t.outputs[0]
            if cor2:
                r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (*_h(cor), 1); r.color_ramp.elements[1].color = (*_h(cor2), 1)
                if textura == 'madeira': r.color_ramp.elements[0].position = .32; r.color_ramp.elements[1].position = .68
                L.new(fac, r.inputs[0]); L.new(r.outputs[0], p.inputs['Base Color'])
            if forca: b = N.new('ShaderNodeBump'); b.inputs['Strength'].default_value = forca; b.inputs['Distance'].default_value = .002; L.new(fac, b.inputs['Height']); L.new(b.outputs[0], p.inputs['Normal'])
        return m
    MAT[nome] = faz
material('preto', '#1b1b1d', .42); material('fosco', '#232325', .8); material('borracha', '#161617', .9); material('laca', '#0c0c0d', .2, verniz=1); material('grafite', '#3a3b3e', .5, .3); material('cinza', '#77787a', .55)
material('couro', '#1d1d1f', .62, textura='couro', forca=.35); material('couroc', '#5a3b22', .6, textura='couro', forca=.35); material('tela', '#17171a', .85, textura='tela', forca=.5, cor2='#34343a'); material('telac', '#8b7f6a', .9, textura='tela', forca=.4, cor2='#5d5546'); material('grade', '#1c1d1f', .5, .6, textura='tela', forca=.8, cor2='#47484c')
material('cromo', '#d4d6d8', .14, 1); material('aco', '#9a9c9f', .32, 1); material('acoesc', '#4b4d50', .38, .9); material('aluminio', '#c3c5c8', .42, .85); material('latao', '#d9a53a', .24, 1); material('prato', '#d7a23e', .27, 1, textura='sulco', forca=.15, cor2='#b98324'); material('prata', '#dfe2e6', .16, 1); material('ouro', '#e5b143', .15, 1)
material('amarelo', '#ffc400', .28, verniz=1); material('amarelof', '#ffca06', .6); material('vermelho', '#a81a16', .25, verniz=1); material('vinho', '#5e0f12', .22, verniz=1); material('azul', '#1d4f9c', .3, verniz=1); material('verde', '#2f7d4a', .4, verniz=.6); material('laranja', '#dd6a16', .3, verniz=1); material('branco', '#f1f0ec', .4, verniz=.4); material('creme', '#e9dfc6', .4, verniz=.3); material('roxo', '#6a45a0', .4, verniz=.5)
material('pele', '#ece8dc', .95); material('pelec', '#e6d6b4', .7); material('osso', '#f7f5ee', .25, verniz=.4); material('ebano', '#15130f', .35, verniz=.3)
material('madeira', '#9a6232', .42, verniz=.5, textura='madeira', forca=.05, cor2='#6b3d1a'); material('clara', '#d9ad6c', .4, verniz=.6, textura='madeira', forca=.04, cor2='#bd8846'); material('escura', '#4e2a15', .38, verniz=.7, textura='madeira', forca=.04, cor2='#2c160a'); material('mogno', '#7c3517', .3, verniz=.9, textura='madeira', forca=.03, cor2='#4f1c0b'); material('compensado', '#b8976a', .65, textura='madeira', forca=.1, cor2='#a1804f', esc=.5); material('sunburst', '#d58a24', .25, verniz=1, textura='madeira', forca=.02, cor2='#a85312', esc=.6)
material('tecido', '#2b2c30', .95, textura='ruido', forca=.3); material('jeans', '#2c3d5c', .95, textura='ruido', forca=.3); material('camisa', '#ffca06', .9, textura='ruido', forca=.2); material('camisab', '#ececea', .9, textura='ruido', forca=.2); material('camisap', '#1e1e20', .9, textura='ruido', forca=.2); material('pessoa', '#b9825c', .6); material('cabelo', '#1f1712', .8, textura='ruido', forca=.6); material('tapete', '#55565a', 1, textura='ruido', forca=.7); material('cortina', '#17171a', 1, textura='ruido', forca=.3)
material('tela_azul', '#2f8fff', .3, luz=1.1); material('led_v', '#36e05a', .3, luz=2); material('led_r', '#ff3a24', .3, luz=2); material('led_a', '#ffd23a', .3, luz=2.2); material('led_w', '#fff3d0', .3, luz=2); material('visor', '#0c1420', .12, verniz=1); material('acrilico', '#cfe6ee', .05, alfa=.22); material('papel', '#f8f7f2', .8); material('painel', '#1b3f8f', .35, luz=.8, textura='ruido', forca=0, cor2='#b02a86', esc=.03)

# ---------- geometria ----------
DET = 1  # 1 = estúdio; menor = versão leve da vista 3D do site
MUNDO = Matrix((( .01, 0, 0, 0), (0, 0, -.01, 0), (0, .01, 0, 0), (0, 0, 0, 1)))
_pilha = [Matrix()]; _partes = {}
@contextlib.contextmanager
def em(x=0, y=0, z=0, rx=0, ry=0, rz=0, s=1, sx=1):
    _pilha.append(_pilha[-1] @ Matrix.Translation((x, y, z)) @ Matrix.Rotation(rad(ry), 4, 'Y') @ Matrix.Rotation(rad(rx), 4, 'X') @ Matrix.Rotation(rad(rz), 4, 'Z') @ Matrix.Diagonal((s * sx, s, s, 1)))
    try: yield
    finally: _pilha.pop()
def poe(vs, fs, mat):
    V, F = _partes.setdefault(mat, ([], [])); n = len(V); M = _pilha[-1]; flip = M.determinant() < 0
    V.extend((M @ Vector(v))[:] for v in vs); F.extend(tuple(n + i for i in (reversed(f) if flip else f)) for f in fs)
def _bm(bm, mat): bm.verts.index_update(); poe([v.co[:] for v in bm.verts], [[v.index for v in f.verts] for f in bm.faces], mat); bm.free()
def caixa(x, y, z, w, h, d, mat='preto', b=.6):
    """Caixa apoiada em y, com cantos arredondados b."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Translation((x, y + h / 2, z)) @ Matrix.Diagonal((w, h, d, 1)))
    b = min(b, w * .45, h * .45, d * .45)
    if b > .05 and (DET == 1 or b > 2): bmesh.ops.bevel(bm, geom=bm.edges[:], offset=b, segments=3 if DET == 1 else 1, profile=.5, affect='EDGES')
    _bm(bm, mat)
def torno(perfil, mat='preto', x=0, y=0, z=0, seg=48, ang=2 * pi, sz=1, tampa=1):
    """Gira o perfil [(raio, altura)] em torno do eixo y."""
    seg = max(8, int(seg * (1 if DET == 1 else .45))); n = len(perfil); V = []; F = []
    for i in range(seg):
        a = ang * i / seg; V += [(x + r * math.cos(a), y + h, z + r * math.sin(a) * sz) for r, h in perfil]
    for i in range(seg):
        for k in range(n - 1): a, b = i * n + k, ((i + 1) % seg) * n + k; F.append((a, a + 1, b + 1, b))
    if tampa and perfil[0][0] > .01: F.append([i * n for i in range(seg)])
    if tampa and perfil[-1][0] > .01: F.append([i * n + n - 1 for i in range(seg)][::-1])
    poe(V, F, mat)
def cil(x, y, z, r, h, mat='preto', r2=None, b=.25, seg=36):
    r2 = r if r2 is None else r2; b = min(b, h * .4, max(r, r2) * .4); torno([(r - b, 0), (r, b), (r2, h - b), (r2 - b, h)] if DET == 1 else [(r, 0), (r2, h)], mat, x, y, z, seg if r > 1.5 else 12)
def deit(x, y, z, r, c, mat='preto', eixo='z', r2=None, b=.25, seg=36):
    """Cilindro deitado, centrado em (x, y, z)."""
    with em(x, y, z, rx=90 if eixo == 'z' else 0, rz=-90 if eixo == 'x' else 0): cil(0, -c / 2, 0, r, c, mat, r2, b, seg)
def bola(x, y, z, r, mat='preto', sy=1, sz=1, n=14): torno([(max(.001, r * math.sin(pi * i / n)), -r * sy * math.cos(pi * i / n)) for i in range(n + 1)], mat, x, y, z, 24, sz=sz)
def aro(R, r, mat='cromo', x=0, y=0, z=0, seg=48, n=10):
    seg = max(12, int(seg * (1 if DET == 1 else .5))); n = n if DET == 1 else 5; V = [((R + r * math.cos(b)) * math.cos(a) + x, y + r * math.sin(b), (R + r * math.cos(b)) * math.sin(a) + z) for a in (2 * pi * i / seg for i in range(seg)) for b in (2 * pi * k / n for k in range(n))]
    poe(V, [(i * n + k, i * n + (k + 1) % n, ((i + 1) % seg) * n + (k + 1) % n, ((i + 1) % seg) * n + k) for i in range(seg) for k in range(n)], mat)
def curva(pts, voltas=6):
    o = []; n = len(pts)
    for i in range(n - 1):
        a, b, c, d = (Vector(pts[max(0, i - 1)]), Vector(pts[i]), Vector(pts[i + 1]), Vector(pts[min(n - 1, i + 2)]))
        for k in range(voltas): t = k / voltas; o.append(.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return [v[:] for v in o] + [tuple(pts[-1])]
def tubo(pts, r, mat='cromo', seg=12, suave=True):
    """Tubo por uma lista de pontos; r pode ser um número ou um raio por ponto."""
    R = r if isinstance(r, (list, tuple)) else [r] * len(pts)
    if suave and len(pts) > 2: q = curva([(*p, R[i]) for i, p in enumerate(pts)], 6 if DET == 1 else 2) if False else None
    if suave and len(pts) > 2:
        vt = 6 if DET == 1 else 3; P = curva(pts, vt); R = [max(.05, v[0]) for v in curva([(a, 0, 0) for a in R], vt)]
    else: P = [tuple(p) for p in pts]
    P = [Vector(p) for p in P]; seg = seg if DET == 1 else 6; n = len(P); T = [(P[min(n - 1, i + 1)] - P[max(0, i - 1)]).normalized() for i in range(n)]
    u = T[0].orthogonal().normalized(); V = []
    for i in range(n):
        u = (u - T[i] * u.dot(T[i])).normalized(); w = T[i].cross(u)
        V += [(P[i] + (u * math.cos(a) + w * math.sin(a)) * R[i])[:] for a in (2 * pi * k / seg for k in range(seg))]
    F = [(i * seg + k, i * seg + (k + 1) % seg, (i + 1) * seg + (k + 1) % seg, (i + 1) * seg + k) for i in range(n - 1) for k in range(seg)]; F += [list(range(seg))[::-1], [(n - 1) * seg + k for k in range(seg)]]
    poe(V, F, mat)
def haste(a, b, r=1, mat='acoesc'): tubo([a, b], r, mat, 12, False)
def chapa(pts, esp, mat='preto', b=.4, x=0, y=0, z=0):
    """Contorno no plano x-y com espessura esp em z (centrada)."""
    bm = bmesh.new(); f = bm.faces.new([bm.verts.new((p[0] + x, p[1] + y, z - esp / 2)) for p in pts]); f.normal_update()
    if f.normal.z > 0: f.normal_flip()
    r = bmesh.ops.extrude_face_region(bm, geom=[f]); vs = [v for v in r['geom'] if isinstance(v, bmesh.types.BMVert)]; bmesh.ops.translate(bm, vec=(0, 0, esp), verts=vs)
    b = min(b, esp * .45)
    if b > .05 and DET == 1:
        bm.edges.ensure_lookup_table(); es = [e for e in bm.edges if abs(e.verts[0].co.z - e.verts[1].co.z) < .001]
        bmesh.ops.bevel(bm, geom=es, offset=b, segments=3, profile=.5, affect='EDGES', clamp_overlap=True)
    bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 4]); _bm(bm, mat)
def suave(a, n=6):
    k = len(a); return [tuple(.5 * (2 * q[j] + (r[j] - o[j]) * t + (2 * o[j] - 5 * q[j] + 4 * r[j] - u[j]) * t * t + (3 * q[j] - o[j] - 3 * r[j] + u[j]) * t ** 3) for j in (0, 1)) for i in range(k) for o, q, r, u in [(a[i - 1], a[i], a[(i + 1) % k], a[(i + 2) % k])] for t in (m / n for m in range(n))]
def espelha(a): return a + [(-q[0], q[1]) for q in reversed(a) if abs(q[0]) > .01]
def elipse(rx, ry, n=32, x=0, y=0): return [(x + rx * math.cos(2 * pi * i / n), y + ry * math.sin(2 * pi * i / n)) for i in range(n)]

# ---------- cena e fotografia ----------
def limpa(): _partes.clear(); _pilha[:] = [Matrix()]
def monta():
    for o in list(bpy.data.objects):
        if o.name.startswith('p_'): bpy.data.meshes.remove(o.data)
    for nome, (V, F) in _partes.items():
        me = bpy.data.meshes.new('p_' + nome); me.from_pydata([(MUNDO @ Vector(v))[:] for v in V], [], [list(f) for f in F]); me.polygons.foreach_set('use_smooth', [True] * len(F)); me.update()
        bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.recalc_face_normals(bm, faces=bm.faces); bm.to_mesh(me); bm.free(); me.set_sharp_from_angle(angle=rad(38))
        if callable(MAT[nome]): MAT[nome] = MAT[nome]()
        me.materials.append(MAT[nome]); o = bpy.data.objects.new('p_' + nome, me); o.parent = GIRO; bpy.context.scene.collection.objects.link(o)
def medidas():
    P = [v for V, _ in _partes.values() for v in V]; return [min(p[0] for p in P), min(p[2] for p in P), max(p[0] for p in P), max(p[2] for p in P), max(p[1] for p in P)]
GIRO = None
def estudio(amostras=14, fios=4):
    global GIRO
    bpy.ops.wm.read_factory_settings(use_empty=True); S = bpy.context.scene; S.render.engine = 'CYCLES'; C = S.cycles; C.device = 'CPU'; C.samples = amostras; C.use_denoising = True; C.denoiser = 'OPENIMAGEDENOISE'; C.max_bounces = 5; C.glossy_bounces = 3; C.transparent_max_bounces = 8; C.caustics_reflective = C.caustics_refractive = False; C.use_adaptive_sampling = True
    S.render.threads_mode = 'FIXED'; S.render.threads = fios; S.render.film_transparent = True; S.render.image_settings.file_format = 'PNG'; S.render.image_settings.color_mode = 'RGBA'; S.view_settings.view_transform = 'AgX'; S.view_settings.look = 'AgX - Medium High Contrast'; S.view_settings.exposure = 0; S.render.use_persistent_data = True
    W = S.world = bpy.data.worlds.new('w'); W.use_nodes = True; N = W.node_tree.nodes; L = W.node_tree.links; bg = N['Background']; g = N.new('ShaderNodeTexGradient'); co = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Rotation'].default_value = (0, rad(90), 0); mp.inputs['Location'].default_value = (.5, 0, 0); mp.inputs['Scale'].default_value = (.5,) * 3
    r = N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].color = (.16, .16, .17, 1); r.color_ramp.elements[1].color = (.95, .97, 1, 1); L.new(co.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], g.inputs[0]); L.new(g.outputs['Fac'], r.inputs[0]); L.new(r.outputs[0], bg.inputs[0]); bg.inputs[1].default_value = .42
    def luz(nome, pos, tam, pot):
        d = bpy.data.lights.new(nome, 'AREA'); d.size = tam; d.energy = pot; o = bpy.data.objects.new(nome, d); o.location = pos; o.rotation_euler = (Vector((0, 0, .5)) - Vector(pos)).to_track_quat('-Z', 'Y').to_euler(); S.collection.objects.link(o)
    luz('chave', (-3.2, -4, 5), 2.4, 250); luz('cheio', (4.5, -3, 2.6), 3.5, 60); luz('contra', (1.5, 5, 4.5), 3, 230)
    GIRO = bpy.data.objects.new('giro', None); S.collection.objects.link(GIRO)
    me = bpy.data.meshes.new('chao'); me.from_pydata([(-20, -20, 0), (20, -20, 0), (20, 20, 0), (-20, 20, 0)], [], [(0, 1, 2, 3)]); ch = bpy.data.objects.new('chao', me); ch.is_shadow_catcher = True; S.collection.objects.link(ch)
    cam = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); cam.data.type = 'ORTHO'; cam.data.clip_end = 100; cam.rotation_euler = (rad(90 - ELEV), 0, 0); S.collection.objects.link(cam); S.camera = cam
def quadro(ang):
    """Retângulo que o item ocupa na foto, em cm, com a origem do item em (0, 0)."""
    a = rad(ang); s, c = math.sin(rad(ELEV)), math.cos(rad(ELEV)); xs = []; ys = []
    for V, _ in _partes.values():
        for x, y, z in V: X = x * math.cos(a) - z * math.sin(a); Z = x * math.sin(a) + z * math.cos(a); xs.append(X); ys.append(Z * s - y * c)
    f = max(7, (max(xs) - min(xs)) * .1); return [min(xs) - f, min(ys) - 3, max(xs) + f, max(ys) + f * .8]
def foto(ang, arq, ppc):
    """Fotografa o item girado ang graus (sentido horário, visto de cima) com ppc pixels por cm."""
    S = bpy.context.scene; q = quadro(ang); w, h = q[2] - q[0], q[3] - q[1]; S.render.resolution_x = max(8, round(w * ppc)); S.render.resolution_y = max(8, round(h * ppc)); S.camera.rotation_euler = (rad(90 - ELEV), 0, 0); GIRO.rotation_euler = (0, 0, rad(-ang))
    cam = S.camera; cam.data.ortho_scale = max(w, h) / 100; e = rad(ELEV); up = Vector((0, math.sin(e), math.cos(e))); vis = Vector((0, math.cos(e), -math.sin(e))); cam.location = Vector(((q[0] + q[2]) / 200, 0, 0)) - up * ((q[1] + q[3]) / 200) - vis * 30
    S.render.filepath = arq; bpy.ops.render.render(write_still=True); return q

def recorta(arq, sai, q):
    """Tira a sombra espalhada, recorta as bordas vazias e salva em WebP. Devolve [x, y, largura, altura] em cm."""
    from PIL import Image
    i = Image.open(arq).convert('RGBA'); a = i.getchannel('A').point(lambda v: 0 if v < 100 else round((v - 100) * 255 / 155)); i.putalpha(a); b = a.getbbox(); k = (q[2] - q[0]) / i.width; i = i.crop(b); i.save(sai, 'WEBP', quality=82, alpha_quality=88, method=6)
    return [round(v, 1) for v in (q[0] + b[0] * k, q[1] + b[1] * k, (b[2] - b[0]) * k, (b[3] - b[1]) * k)]

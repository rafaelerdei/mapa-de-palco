// Biblioteca de itens. Cada item é descrito uma vez, em peças 3D (centímetros),
// e o mesmo desenho gera a vista de cima (SVG) e a vista 3D (three.js).
// Eixos: x = lateral, y = altura, z = profundidade (+z aponta para o público).
const K = '#1f1f1f', G = '#555555', L = '#a9a9a9', W = '#f5f5f5', Y = '#ffca06', M = '#8f5e36', B = '#d6a531';
const b = (x, y, z, w, h, d, c = K) => ({ k: 'b', x, y, z, w, h, d, c });            // caixa
const c = (x, y, z, r, h, col = K) => ({ k: 'c', x, y, z, r, h, c: col });            // cilindro em pé
const t = (x, y, z, r, len, col, ax = 'z') => ({ k: 't', x, y, z, r, len, c: col, ax }); // cilindro deitado
const l = (x1, y1, z1, x2, y2, z2, th = 2, col = K) => ({ k: 'l', a: [x1, y1, z1], e: [x2, y2, z2], th, c: col }); // haste
const s = (x, y, z, r, col = K) => ({ k: 's', x, y, z, r, c: col });                  // esfera
const p = (pts, y, h, col = K) => ({ k: 'p', pts, y, h, c: col });                    // polígono extrudado
const w = (x, y, z, wd, h, d, col = K) => ({ k: 'w', x, y, z, w: wd, h, d, c: col });  // cunha (retorno)

const v = (pts, z, d, col = K) => ({ k: 'v', pts, z, d, c: col });                    // polígono em pé (plano x-y)

const smooth = a => a.flatMap((q, i) => { const n = a.length, o = a[(i + n - 1) % n], r = a[(i + 1) % n], u = a[(i + 2) % n]; return [0, .25, .5, .75].map(t2 => [0, 1].map(j => .5 * (2 * q[j] + (r[j] - o[j]) * t2 + (2 * o[j] - 5 * q[j] + 4 * r[j] - u[j]) * t2 * t2 + (3 * q[j] - o[j] - 3 * r[j] + u[j]) * t2 ** 3))); });
const mirror = a => [...a, ...a.slice().reverse().filter(q => q[0]).map(q => [-q[0], q[1]])];
const BODY = {
  strato: smooth([[0, 0], [13, 1], [17, 9], [12, 19], [12, 27], [16, 37], [11, 37], [5, 31], [-5, 31], [-10, 40], [-16, 40], [-12, 27], [-13, 19], [-18, 9], [-13, 1]]),
  sg: smooth([[0, 0], [13, 2], [17, 10], [12, 20], [13, 28], [15, 37], [6, 31], [-6, 31], [-15, 37], [-13, 28], [-12, 20], [-17, 10], [-13, 2]]),
  paul: smooth([[0, 0], [13, 2], [17, 11], [11, 21], [12, 28], [15, 34], [5, 32], [-3, 37], [-11, 36], [-13, 29], [-11, 21], [-17, 11], [-13, 2]]),
  violao: smooth(mirror([[0, 0], [13, 1], [19, 11], [12, 25], [15, 37], [8, 46], [0, 47]])),
  redondo: smooth(mirror([[0, 0], [12, 3], [17, 15], [12, 27], [5, 33], [0, 34]])),
  arco: smooth(mirror([[0, 0], [12, 2], [15, 9], [9, 17], [9, 22], [12, 31], [6, 37], [0, 37]])),
};
// Instrumento de corda de frente: corpo, braço de `n` cm e mão. Em 2D aparece deitado, como nos mapas de papel.
function str(shape, col, k, n, o = {}) {
  const top = Math.max(...BODY[shape].map(q => q[1])), ac = o.ac, bz = o.bz || (ac ? 10 : 5), f = bz / 2, S = (x, y) => [x * k, y * k + (o.y || 14)], bx = (x, y, z, wd, h, d, col2) => { const q = S(x, y); return b(q[0], q[1], z, wd * k, h * k, d, col2); };
  const main = [v(BODY[shape].map(q => S(...q)), 0, bz, col), bx(0, ac ? top - 14 : 18, f, 5, n + top - (ac ? top - 14 : 18), 3, o.neck || '#5b3a20'),
    v([[-3, top + n], [3, top + n], [5, top + n + 15], [-4, top + n + 17]].map(q => S(...q)), f, 3, o.head || col)];
  if (ac) main.push(v(oval(0, top * .58, 4.6, 4.6).map(q => S(...q)), f, 1, '#2a1a0e'), bx(0, top * .22, f, 11, 2, 2, '#2a1a0e'));
  else main.push(v([[-9, 8], [9, 8], [10, 20], [5, 28], [-7, 29], [-8, 18]].map(q => S(...q)), f, .8, o.pg || W), bx(0, 11, f + 1, 8, 2.4, 1.4, L), bx(0, 17, f + 1, 8, 2.4, 1.4, K), bx(0, 23, f + 1, 8, 2.4, 1.4, K));
  for (let i = -1; i <= 1; i++) main.push(bx(i * 1.3, 11, f + 2.2, .35, top + n - 8, .3, L));
  const H = (top + n + 17) * k + (o.y || 14), stand = o.nostand ? [] : [l(-13, 0, 14, -6, 24, -5, 2, K), l(13, 0, 14, 6, 24, -5, 2, K), l(0, 0, -20, 0, H * .62, -5, 2, K), l(-9, 13, -4, -9, 13, 8, 2.5, K), l(9, 13, -4, 9, 13, 8, 2.5, K)];
  const flat = main.map(q => q.k === 'v' ? p(q.pts.map(a => [a[0], H / 2 - a[1]]), 50 + q.z * 5, q.d, q.c) : b(q.x, 50 + q.z * 5, H / 2 - q.y - q.h / 2, q.w, q.d, q.h, q.c));
  return { parts: [...stand, ...main], top: flat };
}
const oval = (cx, cz, rx, rz, n = 20) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(i / n * 6.2832), cz + rz * Math.sin(i / n * 6.2832)]);
const drum = (x, y, z, r, h, col = Y) => [c(x, y, z, r, h, col), c(x, y + .5, z, r + .8, 2.2, L), c(x, y + h - 2, z, r + .8, 2.6, L), c(x, y + h + .4, z, r - 1.4, .6, W)];
const kick = [t(0, 2, 22, 28, 42, Y), t(0, 1, 42, 29, 3, K), t(0, 4, 43.6, 26, 1, W), t(13, 14, 44.2, 5, .8, K), l(-24, 26, 34, -36, 0, 46, 2, L), l(24, 26, 34, 36, 0, 46, 2, L)];
const cym = (x, y, z, r) => [l(x, 0, z, x, y, z, 2.5, G), c(x, y, z, r, 1.5, B), c(x, y + 1.5, z, r * .22, 2, '#a97a17')];
const tripod = (x, z, h) => [0, 2.1, 4.2].map(a => l(x, 12, z, x + 24 * Math.cos(a), 0, z + 24 * Math.sin(a), 2, G)).concat(l(x, 5, z, x, h, z, 2.5, K));
const mic = (x, y, z) => [s(x, y, z, 5.5, L)];
const person = (col = Y) => [b(-9, 0, 0, 13, 78, 15, K), b(9, 0, 0, 13, 78, 15, K), p(oval(0, 0, 25, 13), 78, 62, col), s(0, 157, 0, 12, '#b98a63')];
const amp = (wd, h, d, y = 0) => [b(0, y, 0, wd, h, d, K), b(0, y + 5, d / 2, wd - 8, h - 20, 3, G), b(0, y + h - 11, d / 2, wd - 8, 7, 4, Y), b(0, y + h, 0, 18, 2, 4, L)];
const box = (wd, h, d) => [b(0, 0, 0, wd, h, d, K), b(0, 4, d / 2, wd - 8, h - 8, 3, G)];
const keys = (wd, y, z = 0, d = 32) => [b(0, y, z, wd, 10, d, K), b(0, y + 10, z - d / 4, wd - 12, 1.5, d / 2 - 3, W),
  ...Array.from({ length: Math.floor((wd - 16) / 9) }, (_, i) => b(-wd / 2 + 12 + i * 9, y + 11, z - d / 4 + 3, 3.5, 1.5, d / 4, K)), b(0, y + 10, z + d / 4, 26, 1.5, 7, Y)];
const xstand = (wd, h) => [l(-wd / 3, 0, -18, -wd / 3, h, 14, 3, G), l(-wd / 3, 0, 18, -wd / 3, h, -14, 3, G), l(wd / 3, 0, -18, wd / 3, h, 14, 3, G), l(wd / 3, 0, 18, wd / 3, h, -14, 3, G)];
const chair = (col = K) => [b(0, 42, 0, 42, 5, 42, col), b(0, 47, -20, 42, 42, 4, col), ...[[-18, -18], [18, -18], [-18, 18], [18, 18]].map(q => b(q[0], 0, q[1], 3, 42, 3, G))];

const ch = (n, m = '', st = '', ph = 0) => ({ n, mic: m, st, ph });
const kitIn = [ch('Bumbo', 'Beta 52A', 'Pedestal curto'), ch('Caixa cima', 'SM57', 'Pedestal curto'), ch('Caixa baixo', 'SM57', 'Pedestal curto'), ch('Chimbal', 'SM81', 'Pedestal girafa', 1),
  ch('Tom 1', 'e604', 'Garra'), ch('Tom 2', 'e604', 'Garra'), ch('Surdo', 'e604', 'Garra'), ch('Over L', 'SM81', 'Pedestal girafa', 1), ch('Over R', 'SM81', 'Pedestal girafa', 1)];
const kit = [...kick, ...drum(-22, 58, 14, 14, 22), ...drum(12, 58, 14, 15, 24), ...drum(48, 18, -18, 20, 42), l(48, 0, -18, 48, 20, -18, 30, G), ...drum(-32, 52, -22, 17, 15, L), l(-32, 0, -22, -32, 52, -22, 4, G),
  ...cym(-66, 84, -14, 18), ...cym(-52, 118, 26, 21), ...cym(62, 108, 22, 25), c(4, 0, -52, 17, 48, K), c(4, 48, -52, 18, 6, G)];

const CATS = ['Bateria', 'Percussão', 'Cordas', 'Amplificadores', 'Teclados', 'Sopros', 'DJ e computador', 'Microfones e DI', 'Monitores e PA', 'Estrutura', 'Energia e luz', 'Pessoas e texto'];
// Cor de cada categoria nas listas
const CATC = ['#ffca06', '#e8743b', '#4fb3a5', '#d9534f', '#6fa8dc', '#c9a227', '#9d7bd0', '#e58ab0', '#7fb069', '#b08968', '#f2a541', '#9a9a92'];
// [id, nome, categoria, peças, {i: canais, o: saídas, bl: entra no backline, sz: redimensionável, f: vai no chão, ac: usa energia, h: altura de topo}]
const ITEMS = {};
const add = (id, n, cat, parts, o = {}) => { ITEMS[id] = { id, n, cat, ...(parts.parts ? parts : { parts: parts.flat(9) }), ...o }; };

add('bateria', 'Bateria 5 peças', 0, kit, { i: kitIn, bl: 1 });
add('bateria4', 'Bateria 4 peças', 0, [kick, drum(-6, 60, 14, 15, 24), drum(46, 18, -16, 20, 42), drum(-32, 52, -22, 17, 15, L), l(-32, 0, -22, -32, 52, -22, 4, G), cym(-64, 84, -14, 18), cym(56, 108, 22, 25), c(4, 0, -52, 17, 48, K)], { i: kitIn.filter(q => q.n !== 'Tom 2').map(q => q.n === 'Tom 1' ? { ...q, n: 'Tom' } : q), bl: 1 });
add('eletronica', 'Bateria eletrônica', 0, [l(-45, 60, 10, 45, 60, 10, 4, G), l(-45, 0, 10, -45, 90, 10, 4, G), l(45, 0, 10, 45, 90, 10, 4, G), [[-20, 14], [14, 14], [42, -10], [-34, -16]].map(q => c(q[0], 68, q[1], 13, 5, G)), c(-50, 95, 18, 17, 3, K), c(50, 95, 18, 17, 3, K), b(0, 0, 14, 20, 40, 12, K), c(2, 0, -46, 17, 50, K), b(-56, 70, -6, 20, 10, 14, Y)], { i: [ch('Bateria L', 'DI'), ch('Bateria R', 'DI')], bl: 1, ac: 1 });
add('congas', 'Congas (par)', 1, [drum(-18, 0, 0, 15, 78, M), drum(18, 0, 0, 16, 78, M)], { i: [ch('Conga', 'SM57', 'Pedestal girafa'), ch('Tumba', 'SM57', 'Pedestal girafa')], bl: 1 });
add('bongo', 'Bongô', 1, [tripod(0, 0, 80), drum(-11, 80, 0, 9, 17, M), drum(11, 80, 0, 11, 17, M)], { i: [ch('Bongô', 'SM57', 'Pedestal girafa')], bl: 1 });
add('timbales', 'Timbales', 1, [tripod(0, 0, 75), drum(-19, 75, 0, 17, 17, L), drum(19, 75, 0, 19, 17, L), cym(0, 110, 26, 15)], { i: [ch('Timbales', 'SM57', 'Pedestal girafa')], bl: 1 });
add('cajon', 'Cajón', 1, [b(0, 0, 0, 30, 48, 30, M), b(0, 3, 15, 26, 42, 1.5, Y)], { i: [ch('Cajón', 'Beta 91A', 'Dentro do cajón', 1)], bl: 1 });
add('surdo', 'Surdo de samba', 1, [drum(0, 25, 0, 26, 55, L), [0, 2.1, 4.2].map(a => l(24 * Math.cos(a), 0, 24 * Math.sin(a), 24 * Math.cos(a), 30, 24 * Math.sin(a), 3, G))], { i: [ch('Surdo', 'Beta 52A', 'Pedestal curto')], bl: 1 });
add('zabumba', 'Zabumba', 1, [t(0, 28, 0, 24, 24, M), t(0, 30, 13, 22, 1, W)], { i: [ch('Zabumba pele', 'Beta 52A', 'Clip'), ch('Zabumba bacalhau', 'SM57', 'Clip')], bl: 1 });
add('repique', 'Repique / tantã', 1, [drum(0, 30, 0, 15, 50, L), tripod(0, 0, 30)], { i: [ch('Repique', 'SM57', 'Pedestal girafa')], bl: 1 });
add('percmesa', 'Mesa de percussão', 1, [b(0, 85, 0, 90, 4, 50, G), xstand(90, 85), c(-28, 89, -8, 9, 3, B), c(-6, 89, 8, 11, 4, W), b(22, 89, -6, 18, 8, 8, Y), t(24, 89, 10, 4, 18, M, 'x')], { i: [ch('Efeitos perc.', 'SM81', 'Pedestal girafa', 1)], bl: 1 });

add('gtramp', 'Combo de guitarra', 3, amp(66, 52, 27), { role: 'G', i: [ch('Guitarra', 'SM57', 'Pedestal curto')], bl: 1, ac: 1 });
add('gtrstack', 'Cabeçote + caixa 4x12', 3, [box(76, 76, 36), amp(70, 25, 24, 76)], { role: 'G', i: [ch('Guitarra', 'SM57', 'Pedestal curto')], bl: 1, ac: 1 });
add('bassamp', 'Amp de baixo 8x10', 3, [box(66, 120, 40), amp(58, 22, 30, 120)], { role: 'B', i: [ch('Baixo DI', 'DI ativa', '', 1), ch('Baixo mic', 'Beta 52A', 'Pedestal curto')], bl: 1, ac: 1 });
add('basscombo', 'Combo de baixo', 3, amp(58, 60, 38), { role: 'B', i: [ch('Baixo', 'DI ativa', '', 1)], bl: 1, ac: 1 });
add('keyamp', 'Amp de teclado', 3, amp(58, 45, 32), { bl: 1, ac: 1 });
add('acamp', 'Amp de violão', 3, [b(0, 0, 0, 40, 36, 26, M), b(0, 4, 13, 34, 24, 2, G)], { i: [ch('Violão amp', 'DI passiva')], bl: 1, ac: 1 });
add('pedal', 'Pedaleira', 3, [b(0, 0, 0, 62, 5, 30, K), ...[-22, -8, 6, 20].flatMap((x, i) => [b(x, 5, 6, 10, 5, 12, [Y, L, W, Y][i]), b(x, 5, -8, 10, 5, 11, [G, Y, L, G][i])])], { ac: 1 });

add('guitarra', 'Guitarra', 2, str('strato', '#c0392b', 1, 34), { i: [ch('Guitarra', 'DI passiva')], role: 'g' });
add('guitarra2', 'Guitarra dois chifres', 2, str('sg', '#7d1f16', 1, 34, { pg: K, head: K }), { i: [ch('Guitarra', 'DI passiva')], role: 'g' });
add('guitarra3', 'Guitarra corte único', 2, str('paul', '#d99a2b', 1, 32, { pg: '#efe3c4', head: K }), { i: [ch('Guitarra', 'DI passiva')], role: 'g' });
add('baixo', 'Baixo elétrico', 2, str('strato', '#e0701c', 1.12, 46), { i: [ch('Baixo', 'DI ativa', '', 1)], role: 'b' });
add('baixo5', 'Baixo 5 cordas', 2, str('sg', '#2b2a27', 1.12, 46, { pg: Y }), { i: [ch('Baixo', 'DI ativa', '', 1)], role: 'b' });
add('baixoac', 'Baixo acústico', 2, str('arco', '#8a4a20', 2.6, 27, { ac: 1, bz: 22, nostand: 1, y: 8, neck: K }), { i: [ch('Baixo acústico', 'Clip', '', 1)] });
add('violao', 'Violão', 2, str('violao', '#d8a35a', 1, 34, { ac: 1, head: '#5b3a20' }), { i: [ch('Violão', 'DI ativa', '', 1)] });
add('violao7', 'Violão 7 cordas', 2, str('violao', '#a8602c', 1.02, 34, { ac: 1, head: K }), { i: [ch('Violão 7 cordas', 'DI ativa', '', 1)] });
add('cavaco', 'Cavaquinho', 2, str('violao', '#c98b45', .62, 30, { ac: 1, bz: 7 }), { i: [ch('Cavaquinho', 'DI ativa', '', 1)] });
add('banjo', 'Banjo', 2, str('redondo', W, .85, 34, { ac: 1, bz: 7, head: '#5b3a20' }), { i: [ch('Banjo', 'DI ativa', '', 1)] });
add('bandolim', 'Bandolim', 2, str('redondo', '#a8602c', .7, 30, { ac: 1, bz: 6 }), { i: [ch('Bandolim', 'DI ativa', '', 1)] });
add('ukulele', 'Ukulele', 2, str('violao', '#e0b06a', .55, 28, { ac: 1, bz: 6 }), { i: [ch('Ukulele', 'DI ativa', '', 1)] });
add('viola', 'Viola caipira', 2, str('violao', '#7a3f1a', .95, 33, { ac: 1 }), { i: [ch('Viola', 'DI ativa', '', 1)] });
add('teclado', 'Teclado 88 teclas', 4, [xstand(132, 74), keys(132, 76)], { i: [ch('Teclado L', 'DI passiva'), ch('Teclado R', 'DI passiva')], bl: 1, ac: 1 });
add('teclado2', 'Teclado duplo', 4, [xstand(120, 70), keys(132, 72, -8), keys(98, 98, 16, 28)], { i: [ch('Teclado 1 L', 'DI passiva'), ch('Teclado 1 R', 'DI passiva'), ch('Teclado 2 L', 'DI passiva'), ch('Teclado 2 R', 'DI passiva')], bl: 1, ac: 1 });
add('synth', 'Sintetizador 49 teclas', 4, [xstand(82, 80), keys(82, 82)], { i: [ch('Synth L', 'DI passiva'), ch('Synth R', 'DI passiva')], bl: 1, ac: 1 });
add('piano', 'Piano de cauda', 4, [p([[-75, -70], [75, -70], [75, -20], [58, 20], [36, 60], [10, 92], [-30, 100], [-62, 88], [-75, 60]], 62, 34, K), b(0, 72, -84, 140, 8, 28, K), b(0, 80, -86, 124, 1.5, 17, W), b(-60, 0, -60, 9, 62, 9, K), b(60, 0, -60, 9, 62, 9, K), b(-20, 0, 78, 9, 62, 9, K), b(0, 42, -128, 70, 8, 32, G)], { i: [ch('Piano grave', 'C414', 'Pedestal girafa', 1), ch('Piano agudo', 'C414', 'Pedestal girafa', 1)], bl: 1 });
add('sanfona', 'Sanfona (cadeira)', 4, [chair(), b(-13, 52, 8, 12, 38, 20, Y), b(0, 52, 8, 16, 36, 18, G), b(13, 52, 8, 12, 38, 20, W)], { i: [ch('Sanfona baixos', 'Clip', '', 1), ch('Sanfona teclado', 'Clip', '', 1)] });
add('dj', 'Mesa de DJ', 6, [b(0, 0, 0, 180, 92, 70, K), b(0, 10, 35, 170, 70, 2, G), b(-55, 92, -5, 36, 10, 42, G), c(-55, 102, -8, 13, 2, L), b(55, 92, -5, 36, 10, 42, G), c(55, 102, -8, 13, 2, L), b(0, 92, -5, 34, 10, 42, K), b(0, 102, -14, 24, 1.5, 14, Y)], { i: [ch('DJ L', 'DI passiva'), ch('DJ R', 'DI passiva')], bl: 1, ac: 1 });
add('note', 'Notebook / playback', 6, [b(0, 78, 0, 50, 3, 36, G), tripod(0, 0, 78), b(0, 81, -4, 34, 2, 22, L), b(0, 83, 8, 34, 20, 2, K)], { i: [ch('VS L', 'DI passiva'), ch('VS R', 'DI passiva'), ch('Click', 'DI passiva')], ac: 1 });
const tube = (pts, col = B) => pts.slice(1).map((q, i) => l(pts[i][0], pts[i][1], 0, q[0], q[1], 0, q[2], col)); // pontos [x, y, espessura]
add('sax', 'Saxofone', 5, [tripod(2, 0, 50), tube([[-16, 108], [-6, 114, 3], [0, 106, 3.5], [0, 62, 6], [5, 50, 8], [13, 49, 9], [18, 62, 11], [21, 78, 15], [22, 84, 20]]), ...[70, 80, 90].map(y => s(3, y, 2, 2.6, W))], { i: [ch('Sax', 'Clip', '', 1)] });
add('trompete', 'Trompete', 5, [tripod(0, 0, 66), tube([[-30, 78], [18, 78, 3], [27, 78, 7], [33, 78, 12], [36, 78, 19]]), tube([[-16, 68], [14, 68, 3], [18, 78, 3]]), tube([[-16, 68], [-18, 78, 3]]), ...[-5, 0, 5].map(x => c(x, 66, 0, 1.9, 19, L))], { i: [ch('Trompete', 'Beta 98H', 'Clip', 1)] });
add('trombone', 'Trombone', 5, [tripod(0, 0, 66), tube([[-62, 70], [40, 70, 2.6]]), tube([[-62, 70], [-62, 80, 2.6], [20, 80, 2.6]]), tube([[-10, 90], [30, 90, 4], [44, 90, 8], [52, 90, 15], [56, 90, 23]]), tube([[-10, 90], [-14, 80, 3]])], { i: [ch('Trombone', 'Beta 98H', 'Clip', 1)] });
add('violino', 'Violino', 2, str('arco', '#9a4a1e', .92, 15, { ac: 1, bz: 5, neck: K }), { i: [ch('Violino', 'Clip', '', 1)] });
add('cello', 'Violoncelo', 2, str('arco', '#9a4a1e', 1.9, 22, { ac: 1, bz: 14, nostand: 1, y: 14, neck: K }), { i: [ch('Cello', 'Clip', '', 1)] });

add('micgirafa', 'Microfone com girafa', 7, [tripod(0, 14, 110), l(0, 108, 26, 0, 146, -18, 2.5, K), mic(0, 147, -22)], { i: [ch('Voz', 'SM58', 'Pedestal girafa')] });
add('micreto', 'Microfone pedestal reto', 7, [c(0, 0, 4, 15, 3, K), l(0, 3, 4, 0, 145, 4, 3, G), mic(0, 150, 0)], { i: [ch('Voz', 'SM58', 'Pedestal reto')] });
add('micsf', 'Microfone sem fio', 7, [c(0, 0, 4, 15, 3, Y), l(0, 3, 4, 0, 145, 4, 3, G), mic(0, 150, 0), l(0, 148, 0, 0, 140, 16, 4, K)], { i: [ch('Voz sem fio', 'Beta 58A s/ fio', 'Pedestal reto')] });
add('miccurto', 'Microfone pedestal curto', 7, [c(0, 0, 8, 12, 3, K), l(0, 3, 8, 0, 34, 8, 3, G), l(0, 34, 8, 0, 40, -12, 2.5, K), mic(0, 40, -14)], { i: [ch('Mic instrumento', 'SM57', 'Pedestal curto')] });
add('headset', 'Headset / lapela', 7, [b(0, 0, 0, 12, 22, 6, K), l(0, 20, 0, 10, 30, 0, 1.5, G), s(12, 31, 0, 4, L), b(0, 14, 3, 7, 4, 1, Y)], { i: [ch('Headset', 'Headset s/ fio')] });
add('di', 'Direct box (DI)', 7, [b(0, 0, 0, 16, 7, 20, Y), b(0, 7, 0, 8, 1, 10, K)], { i: [ch('Linha', 'DI ativa', '', 1)] });
add('dist', 'DI estéreo', 7, [b(0, 0, 0, 26, 7, 20, Y), b(-6, 7, 0, 7, 1, 10, K), b(6, 7, 0, 7, 1, 10, K)], { i: [ch('Linha L', 'DI passiva'), ch('Linha R', 'DI passiva')] });

add('retorno', 'Retorno de chão', 8, [w(0, 0, 0, 60, 36, 42)], { o: ['Retorno de chão'], ac: 1 });
add('retornod', 'Retorno duplo', 8, [w(-32, 0, 0, 58, 36, 42), w(32, 0, 0, 58, 36, 42)], { o: ['Retorno de chão (par)'], ac: 1 });
add('inear', 'In-ear sem fio', 8, [b(0, 0, 0, 12, 18, 6, K), b(0, 12, 3, 8, 4, 1, Y), s(-10, 3, 6, 3.5, L), s(-10, 3, -4, 3.5, L)], { o: ['In-ear estéreo'] });
add('fone', 'Amplificador de fones', 8, [tripod(0, 0, 70), b(0, 70, 0, 26, 8, 16, K), b(0, 78, 0, 18, 1.5, 6, Y)], { o: ['Fone com fio'], ac: 1 });
add('sidefill', 'Side fill', 8, [box(66, 70, 60), b(0, 70, 0, 56, 90, 46, K), b(0, 75, 23, 48, 80, 3, G)], { o: ['Side fill'], ac: 1 });
add('drumfill', 'Drum fill (sub + caixa)', 8, [box(60, 60, 58), b(0, 60, 0, 40, 62, 38, K), b(0, 65, 19, 32, 52, 3, G)], { o: ['Drum fill'], ac: 1 });
add('sub', 'Subwoofer', 8, [box(110, 56, 75), b(0, 56, 0, 30, 2, 4, Y)], { ac: 1 });
add('pa', 'Caixa de PA no tripé', 8, [tripod(0, 0, 130), b(0, 130, 0, 40, 68, 36, K), b(0, 135, 18, 33, 58, 3, G)], { ac: 1 });
add('mesamon', 'Mesa de monitor', 8, [b(0, 0, 0, 130, 80, 70, G), b(0, 80, 0, 124, 12, 64, K), b(0, 92, 18, 110, 1.5, 14, Y), ...Array.from({ length: 10 }, (_, i) => b(-50 + i * 11, 92, -14, 3, 2, 26, L))], { ac: 1 });

add('praticavel', 'Praticável', 9, [b(0, 0, 0, 200, 40, 100, '#c9b27e'), b(0, 40, 0, 194, .5, 94, '#d9c594')], { sz: 1, f: 1, bl: 1, unit: 'praticável' });
add('tapete', 'Tapete', 9, [b(0, 0, 0, 200, 1, 200, '#8d8a80'), b(0, 1, 0, 180, .5, 180, '#9d9a90')], { sz: 1, f: 1 });
add('escada', 'Escada de acesso', 9, [0, 1, 2, 3].map(i => b(0, 0, -36 + i * 24, 90, 80 - i * 20, 24, [L, '#bbb8ae', '#cbc8be', '#dbd8ce'][i])), {});
add('cadeira', 'Cadeira', 9, chair(), { bl: 1 });
add('banqueta', 'Banqueta alta', 9, [c(0, 72, 0, 17, 5, M), [0, 1.57, 3.14, 4.71].map(a => l(9 * Math.cos(a), 72, 9 * Math.sin(a), 20 * Math.cos(a), 0, 20 * Math.sin(a), 3, G))], { bl: 1 });
add('estante', 'Estante de partitura', 9, [tripod(0, 0, 105), b(0, 105, 0, 48, 28, 6, K), b(0, 108, -4, 38, 22, 1, W)], { bl: 1 });
add('mesa', 'Mesa de apoio', 9, [b(0, 72, 0, 120, 4, 60, L), ...[[-54, -24], [54, -24], [-54, 24], [54, 24]].map(q => b(q[0], 0, q[1], 4, 72, 4, G))], { sz: 1, bl: 1 });
add('subsnake', 'Stage box / medusa', 9, [b(0, 0, 0, 48, 18, 26, K), ...Array.from({ length: 8 }, (_, i) => c(-17.5 + i * 5, 18, 0, 1.8, 1, Y)), ...Array.from({ length: 8 }, (_, i) => c(-17.5 + i * 5, 18, 7, 1.8, 1, L))], {});
add('rack', 'Rack / case', 9, [b(0, 0, 0, 60, 90, 70, K), b(0, 90, 0, 60, 1, 5, L), b(0, 90, 0, 5, 1.2, 70, L), b(0, 10, 35, 48, 70, 1, G)], { sz: 1 });
add('led', 'Painel de LED', 9, [b(0, 20, 0, 400, 250, 12, K), b(0, 25, 6, 390, 240, 1, Y)], { sz: 1, ac: 1 });
add('backdrop', 'Backdrop / cortina', 9, [b(0, 0, 0, 600, 350, 10, K)], { sz: 1 });
add('acrilico', 'Aquário de bateria', 9, [b(0, 0, 0, 220, 150, 5, '#b9d3d8'), l(-108, 0, 2, -138, 0, -44, 5, '#b9d3d8'), l(108, 0, 2, 138, 0, -44, 5, '#b9d3d8')], { bl: 1 });

add('ac', 'Ponto de energia', 10, [b(0, 0, 0, 24, 14, 18, Y), p([[2, -7], [-5, 1], [0, 1], [-2, 7], [5, -1], [0, -1]], 14, 1, K)], { pt: 1 });
add('regua', 'Régua de tomadas', 10, [b(0, 0, 0, 58, 6, 10, W), ...[-20, -8, 4, 16].map(x => c(x, 6, 0, 3.4, 1, K)), b(26, 6, 0, 4, 1, 6, Y)], { pt: 1 });
add('moving', 'Moving head', 10, [b(0, 0, 0, 34, 14, 34, K), b(-15, 14, 0, 5, 34, 14, G), b(15, 14, 0, 5, 34, 14, G), t(0, 26, 0, 12, 34, K), t(0, 28, 17, 10, 2, Y)], { ac: 1 });
add('parled', 'Refletor PAR LED', 10, [b(0, 0, 0, 24, 4, 16, G), t(0, 6, 0, 12, 22, K), t(0, 8, 11, 10, 2, Y)], { ac: 1 });
add('fumaca', 'Máquina de fumaça', 10, [b(0, 0, 0, 28, 24, 46, K), b(0, 24, 0, 5, 6, 26, L), b(0, 10, 24, 8, 6, 4, Y)], { ac: 1 });
add('ventilador', 'Ventilador', 10, [b(0, 0, 0, 40, 5, 18, K), t(0, 6, 0, 24, 12, G), t(0, 26, 7, 6, 2, Y)], { ac: 1 });

add('musico', 'Músico', 11, person(Y), {});
add('cantor', 'Vocalista', 11, [person(W), l(18, 118, 8, 6, 140, 16, 4, K), s(5, 142, 16, 5, L)], {});
add('roadie', 'Roadie / técnico', 11, person(K), {});
add('texto', 'Texto livre', 11, [], { txt: 1 });
add('seta', 'Seta', 11, [p([[-5, -50], [5, -50], [5, 22], [18, 22], [0, 50], [-18, 22], [-5, 22]], 1, 1, K)], { f: 1 });

add('tomsolo', 'Tom avulso', 0, [drum(0, 60, 0, 15, 24), tripod(0, 0, 60)], { i: [ch('Tom extra', 'e604', 'Garra')], bl: 1 });
add('caixa', 'Caixa avulsa', 0, [tripod(0, 0, 55), drum(0, 55, 0, 17, 15, L)], { i: [ch('Caixa 2', 'SM57', 'Pedestal curto')], bl: 1 });
add('bumbo', 'Bumbo avulso', 0, kick, { i: [ch('Bumbo 2', 'Beta 52A', 'Pedestal curto')], bl: 1 });
add('prato', 'Prato no pedestal', 0, [tripod(0, 0, 100), c(0, 100, 0, 23, 1.5, B), c(0, 101.5, 0, 5, 2, '#a97a17')], { bl: 1 });
add('chimbal', 'Chimbal', 0, [tripod(0, 0, 95), c(0, 84, 0, 18, 1.5, B), c(0, 88, 0, 18, 1.5, B)], { i: [ch('Chimbal', 'SM81', 'Pedestal girafa', 1)], bl: 1 });
add('banco', 'Banco de bateria', 0, [tripod(0, 0, 48), c(0, 48, 0, 18, 7, K)], { bl: 1 });
add('spd', 'Pad de samples', 0, [tripod(0, 0, 85), b(0, 85, 0, 36, 7, 34, K), ...[-11, 0, 11].flatMap(x => [-10, 0, 10].map(z => b(x, 92, z, 9, 1.5, 8, x === 0 && z === 0 ? Y : G)))], { i: [ch('Samples L', 'DI passiva'), ch('Samples R', 'DI passiva')], bl: 1, ac: 1 });
add('djembe', 'Djembê', 1, [c(0, 0, 0, 10, 32, M), c(0, 32, 0, 17, 28, M), c(0, 58, 0, 17.8, 2, L), c(0, 60, 0, 16, 1, W)], { i: [ch('Djembê', 'SM57', 'Pedestal curto')], bl: 1 });
add('pandeiro', 'Pandeiro', 1, [tripod(0, 0, 85), c(0, 85, 0, 14, 5, M), c(0, 90, 0, 12.5, .8, W), ...[0, 1.26, 2.5, 3.8, 5].map(a => c(13.6 * Math.cos(a), 86, 13.6 * Math.sin(a), 2.4, 2.4, B))], { i: [ch('Pandeiro', 'SM57', 'Pedestal girafa')], bl: 1 });
add('triangulo', 'Triângulo', 1, [tripod(0, 0, 100), l(-11, 78, 0, 11, 78, 0, 2, L), l(-11, 78, 0, 0, 98, 0, 2, L), l(11, 78, 0, 0, 98, 0, 2, L)], { i: [ch('Triângulo', 'SM57', 'Pedestal girafa')], bl: 1 });
add('vibra', 'Marimba / vibrafone', 1, [b(-70, 0, 0, 5, 84, 60, G), b(70, 0, 0, 5, 84, 40, G), ...Array.from({ length: 22 }, (_, i) => b(-68 + i * 6.5, 84, 0, 5, 2.5, 62 - i * 1.3, i % 7 === 1 || i % 7 === 4 ? '#6f3f1f' : M))], { i: [ch('Vibra grave', 'C414', 'Pedestal girafa', 1), ch('Vibra agudo', 'C414', 'Pedestal girafa', 1)], bl: 1 });
add('orgao', 'Órgão', 4, [b(0, 0, 8, 122, 88, 60, '#6b4021'), keys(112, 72, -24, 26), b(0, 88, 8, 122, 2, 60, M), b(0, 12, -26, 90, 3, 26, L)], { i: [ch('Órgão grave', 'Beta 52A', 'Pedestal curto'), ch('Órgão agudo L', 'SM57', 'Pedestal curto'), ch('Órgão agudo R', 'SM57', 'Pedestal curto')], bl: 1, ac: 1 });
add('pianod', 'Piano digital', 4, [b(-62, 0, 0, 5, 74, 34, K), b(62, 0, 0, 5, 74, 34, K), b(0, 20, 14, 124, 30, 3, K), keys(134, 74, 0, 38)], { i: [ch('Piano L', 'DI passiva'), ch('Piano R', 'DI passiva')], bl: 1, ac: 1 });
add('control', 'Controlador MIDI', 4, [xstand(70, 82), keys(72, 84, 0, 26), ...[0, 1, 2, 3].map(i => b(-24 + i * 7, 94, 7, 5, 1.5, 5, Y))], { bl: 1, ac: 1 });
add('flauta', 'Flauta transversal', 5, [tripod(0, 0, 60), l(-33, 62, 0, 33, 62, 0, 2.6, L), ...[-12, -4, 4, 12, 20].map(x => c(x, 63, 0, 1.6, 1, W))], { i: [ch('Flauta', 'SM58', 'Pedestal girafa')] });
add('clarinete', 'Clarinete', 5, [tripod(0, 0, 20), c(0, 20, 0, 4.5, 6, K), l(0, 24, 0, 0, 84, 0, 3.4, K), ...[40, 52, 64].map(y => c(0, y, 0, 2.6, 1.4, L))], { i: [ch('Clarinete', 'Clip', '', 1)] });
add('tuba', 'Tuba', 5, [c(0, 0, 0, 14, 4, K), c(0, 4, 0, 15, 46, B), c(0, 50, 0, 9, 24, B), c(0, 74, 0, 15, 5, B), c(0, 79, 0, 22, 4, '#e2bb58'), l(12, 20, 0, 20, 62, 12, 5, B)], { i: [ch('Tuba', 'Beta 52A', 'Pedestal girafa')] });
add('cdj', 'Player de DJ', 6, [b(0, 0, 0, 33, 11, 41, K), c(0, 11, 3, 11, 2, L), c(0, 13, 3, 4, .6, K), b(0, 11, -14, 24, 1.5, 9, Y)], { bl: 1, ac: 1 });
add('mixerdj', 'Mixer de DJ', 6, [b(0, 0, 0, 33, 10, 41, K), ...[-10, -3.4, 3.4, 10].flatMap(x => [b(x, 10, 9, 2, 1.6, 12, L), c(x, 10, -4, 1.8, 2, Y), c(x, 10, -11, 1.8, 2, W)])], { i: [ch('DJ L', 'DI passiva'), ch('DJ R', 'DI passiva')], bl: 1, ac: 1 });
add('tocadisco', 'Toca-discos', 6, [b(0, 0, 0, 45, 12, 36, G), c(-4, 12, 0, 15.5, 2, K), c(-4, 14, 0, 4.5, .6, Y), l(17, 16, -12, 9, 16, 8, 1.6, L)], { bl: 1, ac: 1 });
add('iface', 'Interface de áudio', 6, [b(0, 0, 0, 44, 5, 22, K), ...[-14, -7, 0, 7].map(x => c(x, 5, 4, 2, 1.4, L)), b(15, 5, 0, 6, .8, 12, Y)], { i: [ch('Playback L', 'DI passiva'), ch('Playback R', 'DI passiva')], ac: 1 });
add('mesapa', 'Mesa de som (PA)', 8, [b(0, 0, 0, 160, 78, 80, G), b(0, 78, 0, 150, 13, 72, K), ...Array.from({ length: 14 }, (_, i) => b(-64 + i * 9.8, 91, -16, 3, 2, 28, L)), b(-30, 91, 20, 44, 2, 20, Y), b(30, 91, 20, 44, 2, 20, W)], { ac: 1 });
add('linearray', 'Line array empilhado', 8, [box(110, 56, 75), ...[0, 1, 2, 3].flatMap(i => [b(0, 57 + i * 25, 2, 100, 23, 46, K), b(0, 60 + i * 25, 25, 92, 17, 2, G)])], { ac: 1 });

// Limites do desenho visto de cima
const bounds = parts => {
  let x0 = 0, x1 = 0, z0 = 0, z1 = 0, h = 0; const g = (a, d, b2, e, y) => { x0 = Math.min(x0, a); x1 = Math.max(x1, b2); z0 = Math.min(z0, d); z1 = Math.max(z1, e); h = Math.max(h, y); };
  for (const q of parts) {
    if (q.k === 'b' || q.k === 'w') g(q.x - q.w / 2, q.z - q.d / 2, q.x + q.w / 2, q.z + q.d / 2, q.y + q.h);
    if (q.k === 'c') g(q.x - q.r, q.z - q.r, q.x + q.r, q.z + q.r, q.y + q.h);
    if (q.k === 's') g(q.x - q.r, q.z - q.r, q.x + q.r, q.z + q.r, q.y + q.r);
    if (q.k === 't') { const a = q.ax === 'x' ? q.len / 2 : q.r, d = q.ax === 'x' ? q.r : q.len / 2; g(q.x - a, q.z - d, q.x + a, q.z + d, q.y + 2 * q.r); }
    if (q.k === 'l') g(Math.min(q.a[0], q.e[0]), Math.min(q.a[2], q.e[2]), Math.max(q.a[0], q.e[0]), Math.max(q.a[2], q.e[2]), Math.max(q.a[1], q.e[1]));
    if (q.k === 'v') q.pts.forEach(a => g(a[0], q.z - q.d / 2, a[0], q.z + q.d / 2, a[1]));
    if (q.k === 'p') q.pts.forEach(v => g(v[0], v[1], v[0], v[1], q.y + q.h));
  }
  return [x0, z0, x1, z1, h];
};
for (const it of Object.values(ITEMS)) {
  const a = bounds(it.parts), q = it.top ? bounds(it.top) : a; // bb: pegada em 2D; b3: pegada em 3D
  it.bb = q.slice(0, 4); it.b3 = a.slice(0, 4); it.w = Math.round(q[2] - q[0]) || 60; it.d = Math.round(q[3] - q[1]) || 24; it.h = Math.round(a[4]);
}

const topOf = q => q.k === 'l' ? Math.max(q.a[1], q.e[1]) : q.k === 's' ? q.y + q.r : q.k === 't' ? q.y + 2 * q.r : q.k === 'v' ? Math.max(...q.pts.map(a => a[1])) : q.y + q.h;
const symCache = {};
// Vista de cima de um item, como marcação SVG
function symbol(id) {
  if (symCache[id]) return symCache[id];
  const r1 = v => Math.round(v * 10) / 10;
  return symCache[id] = [...(ITEMS[id].top || ITEMS[id].parts)].sort((a, d) => topOf(a) - topOf(d)).map(q => {
    const S = `fill="${q.c}" stroke="#111" stroke-width="1.1"`;
    const R = (x, z, wd, d, rx = 1.5, st = S) => `<rect x="${r1(x - wd / 2)}" y="${r1(z - d / 2)}" width="${r1(wd)}" height="${r1(d)}" rx="${rx}" ${st}/>`;
    if (q.k === 'b') return R(q.x, q.z, q.w, q.d);
    if (q.k === 'c' || q.k === 's') return `<circle cx="${r1(q.x)}" cy="${r1(q.z)}" r="${r1(q.r)}" ${S}/>`;
    if (q.k === 't') return q.ax === 'x' ? R(q.x, q.z, q.len, 2 * q.r, 2) : R(q.x, q.z, 2 * q.r, q.len, 3);
    if (q.k === 'l') return `<line x1="${r1(q.a[0])}" y1="${r1(q.a[2])}" x2="${r1(q.e[0])}" y2="${r1(q.e[2])}" stroke="${q.c}" stroke-width="${q.th}" stroke-linecap="round"/>`;
    if (q.k === 'p') return `<polygon points="${q.pts.map(v => v.map(r1).join()).join(' ')}" stroke-linejoin="round" ${S}/>`;
    if (q.k === 'v') { const xs = q.pts.map(a => a[0]), x0 = Math.min(...xs), x1 = Math.max(...xs); return R((x0 + x1) / 2, q.z, x1 - x0, q.d); }
    const f = q.z - q.d / 2; // cunha: tela voltada para o músico (-z)
    return `<polygon points="${q.x - q.w / 2 + 5},${f} ${q.x + q.w / 2 - 5},${f} ${q.x + q.w / 2},${f + q.d} ${q.x - q.w / 2},${f + q.d}" ${S}/>` + R(q.x, q.z - 4, q.w - 16, q.d - 16, 2, `fill="${G}"`) + `<circle cx="${q.x - 11}" cy="${q.z - 4}" r="10" fill="#333333"/><circle cx="${q.x + 15}" cy="${q.z - 4}" r="5" fill="${Y}"/>`;
  }).join('');
}

// Modelos prontos: [item, x, y, rotação, rótulo, tamanho opcional [l, p, a]]  (x a partir do centro, y a partir do fundo)
const TEMPLATES = [
  { n: 'Banda completa', d: 'Bateria, baixo, duas guitarras, teclado e três vozes', w: 10, dp: 7, it: [['praticavel', 0, 130, 0, '', [300, 220, 40]], ['bateria', 0, 135, 0, 'Bateria'], ['bassamp', -205, 95, 0, 'Baixo'], ['gtrstack', -340, 105, 0, 'Guitarra 1'], ['gtramp', 270, 100, 0, 'Guitarra 2'], ['teclado', 385, 260, -30, 'Teclado'], ['micgirafa', 0, 460, 0, 'Voz principal'], ['micgirafa', -290, 450, 0, 'Vocal guitarra'], ['micgirafa', 235, 450, 0, 'Vocal baixo'], ['pedal', -385, 520, 0, 'Pedaleira'], ['retorno', 0, 595, 0, 'Retorno voz'], ['retorno', -290, 595, 0, 'Retorno guitarra'], ['retorno', 240, 595, 0, 'Retorno baixo'], ['drumfill', 190, 215, -90, 'Drum fill'], ['ac', -430, 190, 0, '127 V'], ['ac', 420, 120, 0, '127 V'], ['subsnake', -420, 330, 90, 'Stage box']] },
  { n: 'Power trio', d: 'Guitarra, baixo e bateria', w: 8, dp: 6, it: [['bateria4', 0, 130, 0, 'Bateria'], ['basscombo', 210, 100, 0, 'Baixo'], ['gtrstack', -210, 100, 0, 'Guitarra'], ['micgirafa', -160, 390, 0, 'Voz guitarra'], ['micgirafa', 160, 390, 0, 'Voz baixo'], ['pedal', -265, 440, 0, 'Pedaleira'], ['retorno', -160, 520, 0, 'Retorno 1'], ['retorno', 160, 520, 0, 'Retorno 2'], ['retorno', 125, 190, 60, 'Retorno bateria'], ['ac', -330, 170, 0, '127 V'], ['ac', 330, 170, 0, '127 V']] },
  { n: 'Voz e violão', d: 'Formato barzinho, duas entradas', w: 4, dp: 3, it: [['banqueta', 0, 120, 0, 'Artista'], ['violao', 80, 100, 0, 'Violão'], ['micgirafa', 0, 185, 0, 'Voz'], ['estante', -75, 165, 0, 'Letras'], ['retorno', 0, 255, 0, 'Retorno'], ['ac', 130, 190, 0, '127 V']] },
  { n: 'Sertanejo', d: 'Dupla, sanfona, viola e banda em praticáveis', w: 12, dp: 8, it: [['praticavel', -230, 140, 0, '', [300, 220, 60]], ['praticavel', 230, 140, 0, '', [300, 220, 60]], ['bateria', -230, 145, 0, 'Bateria'], ['congas', 200, 120, 0, 'Percussão'], ['percmesa', 290, 170, 0, 'Efeitos'], ['basscombo', -470, 150, 0, 'Baixo'], ['gtramp', 470, 150, 0, 'Guitarra'], ['teclado2', 480, 340, -35, 'Teclados'], ['sanfona', -470, 340, 20, 'Sanfona'], ['viola', -330, 390, 0, 'Viola'], ['micsf', -80, 600, 0, 'Primeira voz'], ['micsf', 80, 600, 0, 'Segunda voz'], ['retornod', -100, 705, 0, 'Retorno dupla'], ['retornod', 100, 705, 0, 'Retorno dupla'], ['sidefill', -540, 560, -90, 'Side L'], ['sidefill', 540, 560, 90, 'Side R'], ['ac', -550, 220, 0, '220 V'], ['ac', 550, 220, 0, '220 V']] },
  { n: 'Roda de samba', d: 'Surdo, repique, cavaco, violão e vozes', w: 8, dp: 6, it: [['surdo', -230, 160, 0, 'Surdo'], ['repique', -120, 130, 0, 'Repique'], ['pandeiro', 20, 130, 0, 'Pandeiro'], ['cavaco', 150, 170, 0, 'Cavaco'], ['violao7', 260, 200, 0, 'Violão 7 cordas'], ['cadeira', 190, 70, 0, ''], ['cadeira', 310, 80, 0, ''], ['micsf', 0, 400, 0, 'Voz principal'], ['micgirafa', 160, 330, 0, 'Coro 1'], ['micgirafa', -160, 330, 0, 'Coro 2'], ['retorno', -80, 510, 0, 'Retorno 1'], ['retorno', 80, 510, 0, 'Retorno 2'], ['retorno', -280, 330, 0, 'Retorno 3'], ['ac', 360, 160, 0, '127 V']] },
  { n: 'Trio de forró', d: 'Sanfona, zabumba e triângulo', w: 6, dp: 4, it: [['sanfona', 0, 160, 0, 'Sanfona'], ['zabumba', -150, 180, 0, 'Zabumba'], ['triangulo', 150, 190, 0, 'Triângulo'], ['micgirafa', 0, 245, 0, 'Voz'], ['micgirafa', -150, 260, 0, 'Vocal'], ['retorno', 0, 340, 0, 'Retorno 1'], ['retorno', -150, 345, 0, 'Retorno 2'], ['retorno', 150, 340, 0, 'Retorno 3'], ['ac', 240, 90, 0, '127 V']] },
  { n: 'DJ set', d: 'Mesa, LED ao fundo e side fills', w: 8, dp: 5, it: [['led', 0, 40, 0, 'Painel de LED', [500, 13, 270]], ['praticavel', 0, 230, 0, '', [300, 200, 60]], ['dj', 0, 250, 0, 'DJ'], ['micsf', 170, 330, 0, 'MC'], ['sidefill', -300, 260, -90, 'Side L'], ['sidefill', 300, 260, 90, 'Side R'], ['moving', -200, 90, 0, ''], ['moving', 200, 90, 0, ''], ['fumaca', -330, 400, 0, 'Fumaça'], ['ac', 340, 130, 0, '220 V']] },
];

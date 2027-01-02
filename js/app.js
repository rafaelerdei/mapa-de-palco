{
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
const uid = () => Math.random().toString(36).slice(2, 9);
const clone = o => JSON.parse(JSON.stringify(o));
const num = (v, a, z, d) => { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) ? Math.min(z, Math.max(a, v)) : d; };
const m = v => (v / 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 });

/* ---------- projeto ---------- */
const RIDER = [['pa', 'Sistema de som (PA)', 'Sistema compatível com o público e o local, alinhado e testado antes da passagem de som.'], ['mon', 'Monitoração', 'Mesa de monitor ou mixagem de monitor a partir da mesa de PA.'], ['luz', 'Iluminação', ''], ['cam', 'Camarim e hospitalidade', ''], ['equipe', 'Equipe e montagem', 'Montagem: 60 min. Passagem de som: 60 min. Desmontagem: 30 min.'], ['obs', 'Observações', '']];
const INFO = [['artist', 'Artista ou banda'], ['event', 'Evento'], ['venue', 'Local'], ['date', 'Data', 'date'], ['contact', 'Responsável técnico'], ['phone', 'Telefone ou e-mail']];

function newProject(T, name) {
  const P = { id: uid(), name: name || (T ? T.n : 'Mapa sem nome'), stage: { w: (T ? T.w : 8) * 100, d: (T ? T.dp : 6) * 100, shape: 'ret' }, items: [], ch: [], out: [], bl: {}, info: {}, rider: Object.fromEntries(RIDER.map(r => [r[0], r[2]])), at: Date.now() };
  if (T) T.it.forEach(([t, x, y, r, label, sz]) => addTo(P, t, x, y, r, label, sz));
  return P;
}
function addTo(P, t, x, y, r = 0, label, sz) {
  const T = ITEMS[t], i = { id: uid(), t, x, y, r, label: label ?? unique(P, T) };
  if (T.sz) [i.w, i.d, i.h] = sz || [T.w, T.d, T.h];
  P.items.push(i); link(P, i); return i;
}
function unique(P, T) {
  if (T.id === 'ac') return '127 V'; if (T.sz || T.nl) return '';
  const base = T.txt ? 'Texto' : T.i && T.i.length === 1 ? T.i[0].n : T.n.replace(/ \(.*/, ''); let n = 1, s2 = base;
  while (P.items.some(i => i.label === s2)) s2 = base + ' ' + ++n; return s2;
}
// Liga o item às listas: canais de entrada e saídas de monitor
function link(P, i) {
  const T = ITEMS[i.t];
  // Guitarra ou baixo com amplificador usa só os canais do amplificador
  if (T.role) {
    const up = T.role.toUpperCase(), n = r => P.items.filter(q => q !== i && ITEMS[q.t].role === r), ins = n(up.toLowerCase()), amps = n(up);
    if (T.role !== up && amps.length > ins.length) return;
    if (T.role === up && ins.length > amps.length) { const w = ins.find(q => P.ch.some(c2 => c2.item === q.id)); if (w) P.ch = P.ch.filter(c2 => c2.item !== w.id); }
  }
  const one = (T.i || []).length === 1, again = P.items.filter(q => q.t === i.t).length;
  (T.i || []).forEach(q => P.ch.push({ id: uid(), item: i.id, ...q, n: one ? i.label || q.n : q.n + (again > 1 ? ' ' + again : ''), auto: one ? 1 : 0 }));
  (T.o || []).forEach(q => P.out.push({ id: uid(), item: i.id, n: i.label || q, type: q, mix: '', auto: 1 }));
}
function unlink(P, ids) { const no = q => !ids.includes(q.item); P.items = P.items.filter(i => !ids.includes(i.id)); P.ch = P.ch.filter(no); P.out = P.out.filter(no); }

/* ---------- armazenamento ---------- */
const KEY = 'mapa-de-palco-online'; let store = { cur: null, list: {}, meta: {}, dels: [] }, P = null, canStore = true;
const okProject = q => q && Array.isArray(q.items) && q.stage && isFinite(q.stage.w) && isFinite(q.stage.d);
function clean(q) { // aceita apenas dados conhecidos (arquivos importados, versões antigas)
  const base = newProject(null, String(q.name || 'Mapa importado')), str = v => String(v ?? '').slice(0, 2000);
  base.id = /^[a-z0-9]{3,12}$/.test(q.id) ? q.id : uid(); base.at = +q.at || Date.now();
  base.stage = { w: num(q.stage.w, 200, 3000, 800), d: num(q.stage.d, 200, 2000, 600), shape: ['ret', 'pass', 'arco'].includes(q.stage.shape) ? q.stage.shape : 'ret' };
  const id = v => /^[a-z0-9]{3,12}$/.test(v) ? v : uid();
  base.items = q.items.filter(i => i && Object.hasOwn(ITEMS, i.t)).slice(0, 400).map(i => { const o = { id: id(i.id), t: i.t, x: num(i.x, -3000, 3000, 0), y: num(i.y, -2000, 4000, 0), r: num(i.r, -720, 720, 0), label: str(i.label), lock: i.lock ? 1 : 0, fx: i.fx ? 1 : 0 }, T = ITEMS[i.t]; if (T.sz) { o.w = num(i.w, 10, 3000, T.w); o.d = num(i.d, 1, 2000, T.d); o.h = num(i.h, 1, 1000, T.h); } return o; });
  const ref = v => base.items.some(i => i.id === v) ? v : null;
  base.ch = (Array.isArray(q.ch) ? q.ch : []).slice(0, 256).map(c2 => ({ id: id(c2.id), item: ref(c2.item), n: str(c2.n), mic: str(c2.mic), st: str(c2.st), ph: c2.ph ? 1 : 0, note: str(c2.note), auto: c2.auto ? 1 : 0 }));
  base.out = (Array.isArray(q.out) ? q.out : []).slice(0, 128).map(c2 => ({ id: id(c2.id), item: ref(c2.item), n: str(c2.n), type: str(c2.type), mix: str(c2.mix), auto: c2.auto ? 1 : 0 }));
  for (const k in ITEMS) if (q.bl && ['Banda', 'Contratante'].includes(q.bl[k])) base.bl[k] = q.bl[k];
  INFO.forEach(f => base.info[f[0]] = str(q.info && q.info[f[0]])); RIDER.forEach(f => { if (q.rider && q.rider[f[0]] != null) base.rider[f[0]] = str(q.rider[f[0]]); });
  return base;
}
let key = KEY; const novoStore = () => ({ cur: null, list: {}, meta: {}, dels: [] }); // meta: revisão de cada mapa na conta e se há mudança por enviar
function load() {
  try { const q = JSON.parse(localStorage.getItem(key)); if (q && q.list) for (const k in q.list) if (okProject(q.list[k])) { const c2 = clean(q.list[k]); store.list[c2.id] = c2; const w = q.meta && q.meta[c2.id]; if (w) store.meta[c2.id] = { rev: +w.rev || 0, dirty: +w.dirty || 0 }; } if (q) { store.cur = q.cur; if (Array.isArray(q.dels)) store.dels = q.dels.filter(k => typeof k === 'string'); } } catch (e) { }
  P = store.list[store.cur] || recente();
  if (!P) { P = newProject(TEMPLATES[0]); if (!Conta.on) store.list[P.id] = P; }
  store.cur = P.id;
}
const recente = () => Object.values(store.list).sort((a, z) => z.at - a.at)[0];
function grava() { try { localStorage.setItem(key, JSON.stringify(store)); canStore = true; } catch (e) { canStore = false; } $('#saved').textContent = Conta.user ? Conta.estado : canStore ? 'Salvo neste navegador' : 'Não salvo: baixe o arquivo do projeto'; }
function save() { P.at = Date.now(); store.list[P.id] = P; store.cur = P.id; grava(); }

/* ---------- histórico ---------- */
let undo = [], redo = [], snap = '';
const pack = () => JSON.stringify(P);
function commit(skipLists) { const now = pack(); if (strip(now) !== strip(snap)) { undo.push(snap); if (undo.length > 80) undo.shift(); redo = []; save(); snap = pack(); Conta.touch(P.id); } paint(skipLists); }
const strip = q => q.replace(/"at":\d+/, '');
function travel(a, z) { if (!a.length) return; z.push(pack()); P = JSON.parse(a.pop()); save(); snap = pack(); Conta.touch(P.id); sel = sel.filter(i => P.items.some(q => q.id === i)); paint(); }

/* ---------- desenho 2D ---------- */
let sel = [], view = { x: 0, y: 0, k: 1 }, mode = '2d', tab = 'palco', opt = { names: true, tags: true, grid: true, snap: true, fav: ['bateria', 'baixo', 'teclado', 'guitarra', 'micgirafa', 'retorno'] };
window.stagePoly = S => {
  const a = S.w / 2, d = S.d;
  if (S.shape === 'pass') return [[-a, 0], [a, 0], [a, d], [100, d], [100, d + 300], [-100, d + 300], [-100, d], [-a, d]];
  if (S.shape === 'arco') return [[-a, 0], [a, 0], ...Array.from({ length: 25 }, (_, i) => { const u = i / 24; return [a - 2 * a * u, d + Math.sin(u * Math.PI) * Math.min(150, S.w * .15)]; })];
  return [[-a, 0], [a, 0], [a, d], [-a, d]];
};
const extra = S => S.shape === 'pass' ? 300 : S.shape === 'arco' ? Math.min(150, S.w * .15) : 0;
const tam = i => { const T = ITEMS[i.t]; return i.w ? [i.w, i.d, i.h] : [T.w, T.d, T.h]; };
const plano = i => i.t === 'praticavel' || i.t === 'tapete'; // desenhados em vetor, no tamanho exato
const SE = .616, CO = .788; // câmera das fotos a 38 graus: quanto aparece da profundidade e da altura
const gira = (x, y, r) => { const a = r * Math.PI / 180, c2 = Math.cos(a), s2 = Math.sin(a); return [x * c2 - y * s2, x * s2 + y * c2]; };
// Foto do item no giro pedido: endereço, se é espelhada e o retângulo [x, y, largura, altura] em cm
function foto(i) {
  const T = ITEMS[i.t], F = FOTOS[i.t]; if (!F || T.txt) return null; let a = ((Math.round(i.r / 15) * 15) % 360 + 360) % 360, e = 0;
  if (F.s) { if (a > 180) { a = 360 - a; e = 1; } } else if (i.fx) { a = (360 - a) % 360; e = 1; }
  let c2 = F.q.slice(a / 15 * 4, a / 15 * 4 + 4); if (e) c2[0] = -c2[0] - c2[2];
  if (i.w && (i.w !== T.w || i.d !== T.d || i.h !== T.h)) { // esticado: largura, profundidade e altura mudam o retângulo cada uma do seu jeito
    const q = Math.abs(Math.cos(a * Math.PI / 180)), s2 = Math.abs(Math.sin(a * Math.PI / 180)), L = (w, d) => w * q + d * s2, D = (w, d) => (w * s2 + d * q) * SE / 2;
    const kx = L(i.w, i.d) / L(T.w, T.d), kb = D(i.w, i.d) / D(T.w, T.d), kt = (D(i.w, i.d) + i.h * CO) / (D(T.w, T.d) + T.h * CO), y0 = c2[1] * kt, y1 = (c2[1] + c2[3]) * (c2[1] + c2[3] > 0 ? kb : kt); c2 = [c2[0] * kx, y0, c2[2] * kx, Math.max(4, y1 - y0)];
  }
  return { u: `itens/f/${i.t}-${a}.webp`, e, c: c2 };
}
const cantos = i => { const [w, d] = tam(i); return [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]].map(v => gira(...v, i.r)); };
// Retângulo que o item ocupa no mapa, sem girar
function area(i) {
  if (ITEMS[i.t].txt) { const q = larg(i.label || 'Texto', 24) / 2 + 8, a = i.r * Math.PI / 180, x = Math.abs(Math.cos(a)) * q + Math.abs(Math.sin(a)) * 16, y = Math.abs(Math.sin(a)) * q + Math.abs(Math.cos(a)) * 16; return [-x, -y, x, y]; }
  if (plano(i)) { const a = cantos(i), xs = a.map(v => v[0]), ys = a.map(v => v[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys) + (i.t === 'praticavel' ? alt(i) : 0)]; }
  const f = foto(i); if (!f) return [-25, -25, 25, 25]; return [f.c[0], f.c[1], f.c[0] + f.c[2], f.c[1] + f.c[3]];
}
const alt = i => Math.min(90, tam(i)[2] * .6);
let regua = null; const larguras = {}; // largura de um texto em Montserrat seminegrito
function larg(t2, px) { regua ??= document.createElement('canvas').getContext('2d'); const k = t2; if (larguras[k] == null) { regua.font = '600 100px Montserrat, Arial, sans-serif'; larguras[k] = regua.measureText(t2).width / 100; } return larguras[k] * px; }
document.fonts?.ready.then(() => { for (const k in larguras) delete larguras[k]; });
const FONT = 'font-family="Montserrat, Arial, Helvetica, sans-serif"';
// Frente visível de uma plataforma: cada lado virado para o público desce a altura dela
const saia = (pts, h, cor) => pts.map((v, k) => { const z = pts[(k + 1) % pts.length]; return z[0] < v[0] - .5 ? `<polygon points="${v.join()} ${z.join()} ${z[0]},${z[1] + h} ${v[0]},${v[1] + h}" fill="${cor}" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/>` : ''; }).join('');
const topo = Q => Math.min(0, ...Q.items.map(i => i.y + area(i)[1]));
function stageSVG(Q, o) {
  const S = Q.stage, a = S.w / 2, pts = stagePoly(S).map(v => v.join()).join(' '), ink = o.paper ? '#111' : '#ffffff'; let g = '';
  if (o.grid) { for (let x = -Math.floor(a / 100) * 100; x <= a; x += 100) g += `<path d="M${x} 0V${S.d}" stroke="${x ? '#c6c6c4' : '#999999'}" stroke-width="${x ? 1 : 1.6}" ${x ? '' : 'stroke-dasharray="12 8"'}/>`; for (let y = 100; y < S.d; y += 100) g += `<path d="M${-a} ${y}H${a}" stroke="#c6c6c4"/>`; }
  const edge = S.shape === 'arco' ? '' : (S.shape === 'pass' ? [[-a, -100], [100, a]] : [[-a, a]]).map(e => `<rect x="${e[0]}" y="${S.d - 9}" width="${e[1] - e[0]}" height="9" fill="${Y}" stroke="#111"/>`).join('');
  const z = Math.min(1.3, Math.max(.7, S.w / 900)), T = (x, y, s2, sz = 17, an = 'middle', w2 = 600) => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${sz * z}" font-weight="${w2}" fill="${ink}" ${FONT}>${s2}</text>`;
  return saia(stagePoly(S), 26, '#1b1b1b') + `<polygon points="${pts}" fill="#e4e4e2" stroke="#111" stroke-width="3"/>${g}${edge}` + T(0, topo(Q) - 16, `Fundo do palco, ${m(S.w)} m`) + T(0, S.d + extra(S) + (S.w < 520 ? 72 : 66), 'PÚBLICO', 26, 'middle', 700) + T(-a, S.d + 52, 'Direita do palco', 15, 'start', 500) + T(a, S.d + 52, 'Esquerda do palco', 15, 'end', 500) + `<g transform="translate(${-a - 14} ${S.d / 2}) rotate(-90)">${T(0, 0, `${m(S.d)} m`)}</g>`;
}
function chanTag(Q, id) { const n = Q.ch.map((c2, k) => c2.item === id ? k + 1 : 0).filter(Boolean); if (!n.length) return ''; const run = n.every((v, k) => !k || v === n[k - 1] + 1); return n.length === 1 ? '' + n[0] : run ? n[0] + '–' + n[n.length - 1] : n.join(','); }
const TABUA = '<path d="M0 0H200M0 25H200M0 50H200M0 75H200M60 0V25M140 25V50M40 50V75M120 75V100" stroke="#8d6b42" stroke-opacity=".35" fill="none" vector-effect="non-scaling-stroke"/>';
function planoSVG(i) {
  const [w, d] = tam(i), g = (x, c2, st = '') => `<rect x="${-w / 2 + x}" y="${-d / 2 + x}" width="${Math.max(1, w - 2 * x)}" height="${Math.max(1, d - 2 * x)}" fill="${c2}" ${st}/>`;
  if (i.t === 'tapete') { let m2 = ''; const nx = Math.max(1, Math.round((w - 50) / 36)), ny = Math.max(1, Math.round((d - 50) / 36)); for (let x = 0; x < nx; x++) for (let y = 0; y < ny; y++) { const cx = (x - (nx - 1) / 2) * 36, cy = (y - (ny - 1) / 2) * 36, k = (x + y) % 2; m2 += `<path d="M${cx} ${cy - 13}l11 13l-11 13l-11 -13z" fill="${k ? '#c99a3a' : '#8e2f33'}"/><path d="M${cx} ${cy - 6}l5 6l-5 6l-5 -6z" fill="${k ? '#5d1a1f' : '#e8dcc0'}"/>`; } return `<g transform="rotate(${i.r})">${g(0, '#6d1f25', 'stroke="#3c0f13" stroke-width="2"')}${g(7, '#e0d3b4')}${g(10, '#6d1f25')}${g(18, '#3b2320')}${m2}</g>`; }
  return saia(cantos(i), alt(i), '#34302b') + `<g transform="rotate(${i.r})">${g(0, '#c9a87a', 'stroke="#111" stroke-width="1.5"')}<svg x="${-w / 2}" y="${-d / 2}" width="${w}" height="${d}" viewBox="0 0 200 100" preserveAspectRatio="none">${TABUA}</svg>${g(2.5, 'none', 'stroke="#c4c7ca" stroke-width="4"')}</g>`;
}
function itemSVG(Q, i) {
  const T = ITEMS[i.t], e = area(i), wd = e[2] - e[0], ht = e[3] - e[1], px = Math.max(0, 44 - wd) / 2, py = Math.max(0, 44 - ht) / 2, H = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#000" fill-opacity="0"/>`;
  // Itens vazados (pórtico, aquário) só pegam o toque em cima e embaixo, para não esconder o que está atrás
  const hit = T.oco ? H(e[0], e[1], wd, ht * .22) + H(e[0], e[3] - ht * .2, wd, ht * .2) : H(e[0] - px, e[1] - py, wd + 2 * px, ht + 2 * py); let in2;
  if (T.txt) in2 = `<text transform="rotate(${i.r})" text-anchor="middle" y="8" font-size="24" font-weight="700" fill="#111" ${FONT}>${esc(i.label || 'Texto')}</text>`;
  else if (plano(i)) in2 = planoSVG(i);
  else { const f = foto(i), x = f ? f.e ? -f.c[0] - f.c[2] : f.c[0] : 0; in2 = f ? `<image href="${f.u}" x="${x}" y="${f.c[1]}" width="${f.c[2]}" height="${f.c[3]}" preserveAspectRatio="none" ${f.e ? 'transform="scale(-1 1)"' : ''}${T.oco ? ' pointer-events="none"' : ''}/>` : `<rect x="-25" y="-25" width="50" height="50" rx="6" fill="${CATC[T.cat]}"/>`; }
  return `<g data-id="${i.id}" transform="translate(${i.x} ${i.y})">${in2}${hit}</g>`;
}
// Etiquetas em uma camada própria, para nenhum item cobrir o nome de outro
function labelSVG(Q, i, o) {
  const T = ITEMS[i.t]; if (T.txt) return ''; const tag = o.tags ? chanTag(Q, i.id) : '', nome = o.names ? i.label || '' : ''; if (!tag && !nome) return '';
  const a = tag ? larg(tag, 13.5) + 11 : 0, n = nome ? larg(nome, 14) + 12 : 0, e = area(i), z = Math.min(1.3, Math.max(.62, Q.stage.w / 900)), x = -(a + n) / 2, y = T.f ? -24 : 3;
  return `<g data-id="${i.id}" transform="translate(${i.x} ${i.y})"><g transform="translate(${(e[0] + e[2]) / 2} ${e[3]}) scale(${z})"><rect x="${x}" y="${y}" width="${a + n}" height="20" rx="4" fill="#fff" stroke="#111" stroke-width="1"/>${tag ? `<path d="M${x + 4} ${y}H${x + a}V${y + 20}H${x + 4}a4 4 0 0 1 -4 -4V${y + 4}a4 4 0 0 1 4 -4z" fill="#111"${nome ? '' : ' stroke="#111" stroke-width="1" stroke-linejoin="round"'}/><text x="${x + a / 2}" y="${y + 14.8}" text-anchor="middle" font-size="13.5" font-weight="600" fill="${Y}" ${FONT}>${tag}</text>` : ''}${nome ? `<text x="${x + a + n / 2}" y="${y + 14.8}" text-anchor="middle" font-size="14" font-weight="600" fill="#111" ${FONT}>${esc(nome)}</text>` : ''}</g></g>`;
}
// De trás para a frente: o que está mais perto do público cobre o que está no fundo
const camada = i => plano(i) ? i.t === 'praticavel' ? 0 : 1 : 2;
const order = Q => [...Q.items].sort((a, z) => camada(a) - camada(z) || (camada(a) ? a.y - z.y : 0));
const sceneSVG = (Q, o) => stageSVG(Q, o) + order(Q).map(i => itemSVG(Q, i)).join('') + Q.items.map(i => labelSVG(Q, i, o)).join('');
const frame = Q => { let x0 = -Q.stage.w / 2 - 60, x1 = -x0, y1 = Q.stage.d + extra(Q.stage) + 84; for (const i of Q.items) { const e = area(i); x0 = Math.min(x0, i.x + e[0] - 12); x1 = Math.max(x1, i.x + e[2] + 12); y1 = Math.max(y1, i.y + e[3] + 32); } const y0 = topo(Q) - 50; return [x0, y0, x1 - x0, y1 - y0]; };
const thumb = (Q, o = {}) => `<svg viewBox="${frame(Q).join(' ')}" role="img" aria-label="${esc('Mapa de palco: ' + Q.name)}">${sceneSVG(Q, { names: true, tags: false, grid: true, ...o })}</svg>`;

const svg = $('#stage'), layer = $('#layer'), over = $('#over');
function setView() { layer.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`); over.setAttribute('transform', layer.getAttribute('transform')); drawSel(); }
function fit() {
  const r = svg.getBoundingClientRect(); if (!r.width) return; const [x, y, wd, ht] = frame(P), top = 62, bot = 62; // espaço para as barras flutuantes
  view.k = Math.min(r.width / wd, (r.height - top - bot) / ht); view.x = r.width / 2 - (x + wd / 2) * view.k; view.y = top + (r.height - top - bot) / 2 - (y + ht / 2) * view.k; setView(); if (mode === '3d') View3D.fit(P);
}
function zoom(f, cx, cy) { if (mode === '3d') return View3D.zoom(1 / f); const r = svg.getBoundingClientRect(); cx ??= r.width / 2; cy ??= r.height / 2; const k = Math.min(6, Math.max(.15, view.k * f)); view.x = cx - (cx - view.x) * k / view.k; view.y = cy - (cy - view.y) * k / view.k; view.k = k; setView(); }
// Centro e raio da alça de giro, a partir do item
const eixo = i => { const e = area(i); return [(e[0] + e[2]) / 2, (e[1] + e[3]) / 2, Math.max(e[2] - e[0], e[3] - e[1]) / 2 + 5 + 26 / view.k]; };
// Linhas que aparecem enquanto se arrasta quando o item alinha com o centro do palco ou com outro item
function guias() {
  if (!moving || sel.length !== 1) return ''; const i = cur()[0]; if (!i) return ''; const L = (x0, y0, x1, y1) => `<path d="M${x0} ${y0}L${x1} ${y1}" stroke="#7850b3" stroke-width="${1.5 / view.k}" stroke-dasharray="${6 / view.k}" pointer-events="none"/>`, o = P.items.filter(q => q !== i && !plano(q)), ax = o.filter(q => q.x === i.x).map(q => q.y), ay = o.filter(q => q.y === i.y).map(q => q.x);
  return (i.x === 0 ? L(0, 0, 0, P.stage.d) : ax.length ? L(i.x, Math.min(i.y, ...ax), i.x, Math.max(i.y, ...ax)) : '') + (ay.length ? L(Math.min(i.x, ...ay), i.y, Math.max(i.x, ...ay), i.y) : '');
}
function drawSel() {
  const u = 1 / view.k, V = '#7850b3', alca = (x, y, at, cur2) => `<circle cx="${x}" cy="${y}" r="${9 * u}" fill="#fff" stroke="${V}" stroke-width="${2.5 * u}" pointer-events="none"/><circle ${at} cx="${x}" cy="${y}" r="${20 * u}" fill="#000" fill-opacity="0" style="cursor:${cur2}"/>`;
  over.innerHTML = guias() + sel.map(id => { const i = P.items.find(q => q.id === id); if (!i) return ''; const e = area(i), q = 5, one = sel.length === 1 && !i.lock; let g = '';
    if (one) { const [cx, cy, R] = eixo(i), [hx, hy] = gira(0, -R, i.r), [bx, by] = gira(0, -R + 24 * u, i.r); g = `<path d="M${cx + bx} ${cy + by}L${cx + hx} ${cy + hy}" stroke="${V}" stroke-width="${2 * u}"/>` + alca(cx + hx, cy + hy, 'data-rot="1"', 'grab'); if (ITEMS[i.t].sz) { const [w, d] = tam(i), [x, y] = gira(w / 2, plano(i) ? d / 2 : 0, i.r); g += `<rect x="${x - 8 * u}" y="${(plano(i) ? y : y * SE) - 8 * u}" width="${16 * u}" height="${16 * u}" rx="${3 * u}" fill="${Y}" stroke="${V}" stroke-width="${2.5 * u}" pointer-events="none"/><circle data-tam="1" cx="${x}" cy="${plano(i) ? y : y * SE}" r="${20 * u}" fill="#000" fill-opacity="0" style="cursor:nwse-resize"/>`; } }
    return `<g transform="translate(${i.x} ${i.y})"><rect x="${e[0] - q}" y="${e[1] - q}" width="${e[2] - e[0] + 2 * q}" height="${e[3] - e[1] + 2 * q}" rx="${4 * u}" fill="none" stroke="${V}" stroke-width="${2 * u}" ${i.lock ? `stroke-dasharray="${5 * u}"` : ''} pointer-events="none"/>${g}</g>`; }).join('');
  pop();
}
// Troca só o que mudou no desenho: o resto fica como está, sem piscar e sem recarregar fotos
const feito = new Map();
function pinta(lista) {
  const vivos = new Set(); let ant = null;
  for (const [k, h] of lista) { if (!h) continue; vivos.add(k); let q = feito.get(k); if (!q || q.h !== h) { const t2 = document.createElementNS('http://www.w3.org/2000/svg', 'g'); t2.innerHTML = h; const n = t2.childNodes.length === 1 ? t2.firstChild : t2; if (q) q.n.replaceWith(n); q = { h, n }; feito.set(k, q); } const lugar = ant ? ant.nextSibling : layer.firstChild; if (q.n !== lugar) layer.insertBefore(q.n, lugar); ant = q.n; }
  for (const [k, q] of feito) if (!vivos.has(k)) { q.n.remove(); feito.delete(k); }
}
// Deixa prontas as fotos de todos os lados do item escolhido, para o giro sair liso
const pre = new Map();
function adianta(i) { const F = FOTOS[i.t]; if (!F || pre.has(i.t) || plano(i)) return; pre.set(i.t, F.q.map((_, k) => k % 4 ? 0 : k / 4 * 15).filter((a, k) => !(k % 4)).map(a => { const m2 = new Image(); m2.src = `itens/f/${i.t}-${a}.webp`; return m2; })); }
function drawStage() { pinta([['palco', stageSVG(P, opt)], ...order(P).map(i => ['i' + i.id, itemSVG(P, i)]), ...P.items.map(i => ['n' + i.id, labelSVG(P, i, opt)])]); $('#empty').hidden = P.items.length > 0; if (mode === '3d') View3D.build(P, sel, opt.names); drawSel(); }

/* ---------- menu junto do item ---------- */
let moving = false;
function pop() {
  const el = $('#pop'), a = cur(); el.hidden = !a.length || tab !== 'palco' || moving; if (el.hidden) return;
  const i = a[0], T = ITEMS[i.t], n = P.ch.filter(q => sel.includes(q.item)).length, key = [sel.join(), i.label, n, i.lock, opt.fav.includes(i.t)].join('|');
  if (el.dataset.key !== key) { el.dataset.key = key; const ic = (d, lb, act, on = '') => `<button data-do="${act}" aria-label="${lb}" title="${lb}" ${on}><svg viewBox="0 0 24 24"><path d="${d}"/></svg></button>`;
    el.innerHTML = `<div class="who"><i style="background:${CATC[T.cat]}">${a.length > 1 ? a.length : esc((i.label || T.n)[0])}</i><b>${a.length > 1 ? a.length + ' itens' : esc(i.label || T.n)}</b><button data-do="edit" class="wr" aria-label="Ajustes e canais">Ajustes${n ? `<em>${n}</em>` : ''}</button></div><div class="ac">${ic('M8 4 4 8l4 4M4 8h9a7 7 0 1 1-7 7', 'Girar para a esquerda', 'rot-')}${ic('m16 4 4 4-4 4M20 8h-9a7 7 0 1 0 7 7', 'Girar para a direita', 'rot+')}${ic('M12 3v18M9 7 3 17h6zM15 7l6 10h-6z', 'Espelhar', 'flip')}${ic('M8 8h12v12H8zM16 8V4H4v12h4', 'Duplicar', 'dup')}${a.length > 1 ? '' : ic('m12 3 2.7 5.8 6.3.8-4.6 4.4 1.2 6.3L12 17.2l-5.6 3.1 1.2-6.3L3 9.6l6.3-.8z', 'Favorito', 'fav', `aria-pressed="${opt.fav.includes(i.t)}"`)}${ic('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5', 'Excluir', 'del')}</div>`; }
  const box = $('#canvas').getBoundingClientRect(), W2 = box.width, H = box.height, pw = el.offsetWidth, ph = el.offsetHeight; let r = [1e9, 1e9, -1e9, -1e9];
  for (const q of a) { let k; if (mode === '3d') k = View3D.rect(q.id); else { const g = layer.querySelector(`[data-id="${q.id}"]`); if (g) { const z = g.getBoundingClientRect(); k = [z.left - box.left, z.top - box.top, z.right - box.left, z.bottom - box.top]; } } if (k) r = [Math.min(r[0], k[0]), Math.min(r[1], k[1]), Math.max(r[2], k[2]), Math.max(r[3], k[3])]; }
  let x = r[2] + 18, y = (r[1] + r[3]) / 2 - ph / 2; if (x + pw > W2 - 8) x = r[0] - pw - 18; if (x < 8) { x = (W2 - pw) / 2; y = H - ph - (innerWidth <= 980 ? 66 : 12); if (r[3] > y && r[1] > ph + 80) y = 66; } // sem espaço ao lado: vai para a borda
  el.style.transform = `translate(${Math.max(8, Math.min(W2 - pw - 8, x))}px,${Math.max(66, Math.min(H - ph - 8, y))}px)`;
}

/* ---------- pintura geral ---------- */
function paint(skipLists) {
  drawStage(); props(); if (!skipLists) lists();
  $('#undo').disabled = !undo.length; $('#redo').disabled = !redo.length;
  if (document.activeElement !== $('#pname')) $('#pname').value = P.name;
 
}
function select(ids) { sel = ids; if (ids.length === 1) cur().forEach(adianta); if (mode === '3d') View3D.build(P, sel, opt.names); drawSel(); props(); mark(); }
// Destaca nas listas as linhas dos itens escolhidos
function mark(go2 = true) { let f; $$('#side li[data-it]').forEach(q => { const on = sel.includes(q.dataset.it); q.classList.toggle('on', on); if (on && !f) f = q; }); if (f && go2) f.scrollIntoView({ block: 'nearest' }); }
const cur = () => P.items.filter(i => sel.includes(i.id));
const live = () => cur().filter(i => !i.lock);

/* ---------- ações ---------- */
function place(t, x, y) {
  if (x == null) { if (mode === '2d') { const r = svg.getBoundingClientRect(); x = (r.width / 2 - view.x) / view.k; y = (r.height / 2 - view.y) / view.k; } else { x = 0; y = P.stage.d / 2; } x = Math.max(-P.stage.w / 2, Math.min(P.stage.w / 2, x)); y = Math.max(0, Math.min(P.stage.d, y)); while (P.items.some(i => Math.hypot(i.x - x, i.y - y) < 25)) { x += 40; y += 20; } }
  const i = addTo(P, t, Math.round(x / 10) * 10, Math.round(y / 10) * 10); sel = [i.id]; commit(); adianta(i);
  const c2 = P.ch.filter(q => q.item === i.id).length, o = (ITEMS[t].o || []).length; toast(ITEMS[t].n + ' no palco' + (c2 ? `, ${c2} ${c2 > 1 ? 'canais criados' : 'canal criado'}` : o ? ', saída de monitor criada' : ITEMS[t].role ? ', com os canais do amplificador' : ''));
}
function rot(d) { live().forEach(i => i.r = norm(i.r + d)); commit(); }
const norm = v => ((Math.round(v) + 180) % 360 + 360) % 360 - 180;
function del() { const ids = live().map(i => i.id); if (!ids.length) return cur().length && toast('Item travado. Destrave para excluir.'); unlink(P, ids); sel = []; commit(); }
function dup() { const n = cur().map(i => { const c2 = addTo(P, i.t, i.x + 40, i.y + 40, i.r, undefined, i.w && [i.w, i.d, i.h]); c2.fx = i.fx; return c2.id; }); if (n.length) { sel = n; commit(); } }
let tt; function toast(s2) { const e = $('#toast'); e.textContent = s2; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); }

/* ---------- biblioteca ---------- */
const openCat = new Set();
const tile = i => `<button class="tile" data-add="${i.id}" title="Adicionar ${i.n}">${i.txt ? `<svg viewBox="-40 -40 80 80" aria-hidden="true"><text text-anchor="middle" y="12" font-size="36" font-weight="700" ${FONT}>Aa</text></svg>` : `<img src="itens/c/${i.id}.webp" width="96" height="96" alt="" loading="lazy" decoding="async" draggable="false">`}<span>${i.n}</span></button>`;
function lib() {
  const fold = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = fold($('#find').value.trim()), all = Object.values(ITEMS), el = $('#lib');
  if (q) { const ps = q.split(/\s+/), a = all.filter(i => { const t2 = fold(i.n + ' ' + CATS[i.cat] + ' ' + (i.k || '')); return ps.every(w => t2.includes(w)); }).sort((a2, z) => fold(z.n).startsWith(q) - fold(a2.n).startsWith(q)); el.innerHTML = a.length ? `<div class="tiles">${a.map(tile).join('')}</div>` : '<p class="none">Nenhum item com esse nome. Use “Texto livre” para marcar algo que não está na biblioteca.</p>'; return; }
  const fav = opt.fav.filter(t => Object.hasOwn(ITEMS, t)).map(t => ITEMS[t]);
  el.innerHTML = `<h3>Favoritos</h3>${fav.length ? `<div class="tiles">${fav.map(tile).join('')}</div>` : '<p class="none">Escolha um item no palco e toque na estrela para guardar aqui.</p>'}<div class="cats">` + CATS.map((cat, k) => { const a = all.filter(i => i.cat === k), on = openCat.has(k); return `<button class="cat" data-cat="${k}" aria-expanded="${on}"><i style="background:${CATC[k]}"></i><span>${cat}</span><small>${a.length}</small><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>${on ? `<div class="tiles">${a.map(tile).join('')}</div>` : ''}`; }).join('') + '</div>';
}
$('#lib').addEventListener('click', e => { const q = e.target.closest('[data-cat]'); if (!q) return; const k = +q.dataset.cat; openCat.has(k) ? openCat.delete(k) : openCat.add(k); lib(); $(`[data-cat="${k}"]`).focus({ preventScroll: true }); });
const saveOpt = () => { try { localStorage.setItem(KEY + '-opt', JSON.stringify(opt)); } catch (e) { } };

/* ---------- painel de ajustes ---------- */
const fld = (id, lb, v, x = '') => `<label for="${id}">${lb}<input id="${id}" value="${esc(v)}" ${x}></label>`;
function props() {
  const a = cur(), el = $('#props'); if (el.contains(document.activeElement) && document.activeElement.dataset.live) return;
  if (!a.length) {
    const S = P.stage; el.innerHTML = `<h2>Palco</h2><div class="two">${fld('sw', 'Largura (m)', m(S.w), 'inputmode="decimal"')}${fld('sd', 'Profundidade (m)', m(S.d), 'inputmode="decimal"')}</div>
    <label for="ss">Formato<select id="ss">${[['ret', 'Retangular'], ['pass', 'Com passarela'], ['arco', 'Frente curva']].map(q => `<option value="${q[0]}" ${q[0] === S.shape ? 'selected' : ''}>${q[1]}</option>`).join('')}</select></label>
    <fieldset><legend>Mostrar</legend>${[['names', 'Nomes dos itens'], ['tags', 'Números dos canais'], ['grid', 'Grade de 1 metro'], ['snap', 'Encaixe a cada 10 cm']].map(q => `<label class="ck" for="o-${q[0]}"><input type="checkbox" id="o-${q[0]}" data-opt="${q[0]}" ${opt[q[0]] ? 'checked' : ''}>${q[1]}</label>`).join('')}</fieldset>
    <p class="tip">Clique em um item do palco para editar nome, posição e tamanho. Segure Shift para escolher vários.</p>`; return;
  }
  if (a.length > 1) { el.innerHTML = `<h2>${a.length} itens</h2><div class="btns"><button data-do="al-x">Alinhar em linha</button><button data-do="al-y">Alinhar em coluna</button><button data-do="dist">Distribuir na largura</button></div>${acts(a)}`; return; }
  const i = a[0], T = ITEMS[i.t], cs = P.ch.map((c2, k) => ({ ...c2, k })).filter(c2 => c2.item === i.id);
  el.innerHTML = `<h2>${T.n}</h2>${fld('ilabel', T.txt ? 'Texto' : 'Nome no mapa', i.label)}
  <div class="two">${fld('ix', 'Do centro (m)', m(i.x), 'inputmode="decimal"')}${fld('iy', 'Do fundo (m)', m(i.y), 'inputmode="decimal"')}</div>
  ${T.sz ? `<div class="three">${fld('iw', 'Larg. (m)', m(i.w), 'inputmode="decimal"')}${fld('id', 'Prof. (m)', m(i.d), 'inputmode="decimal"')}${fld('ih', 'Alt. (m)', m(i.h), 'inputmode="decimal"')}</div>` : ''}
  <label for="ir"><span>Rotação: <b id="irv">${i.r}°</b></span><input type="range" id="ir" data-live="1" min="-180" max="180" step="15" value="${i.r}"></label>
  ${cs.length ? `<h3>Canais deste item</h3><ol class="chs">${cs.map(c2 => `<li><b>${c2.k + 1}</b><span>${esc(c2.n)}</span><small>${esc(c2.mic)}</small></li>`).join('')}</ol>` : ''}${acts(a)}`;
}
const acts = a => `<div class="btns"><button data-do="dup">Duplicar</button><button data-do="lock">${a.every(i => i.lock) ? 'Destravar' : 'Travar'}</button><button data-do="del" class="bad">Excluir</button></div>`;
$('#props').addEventListener('input', e => { if (e.target.id === 'ir') { live().forEach(i => i.r = +e.target.value); $('#irv').textContent = e.target.value + '°'; drawStage(); } });
$('#props').addEventListener('change', e => {
  const q = e.target, v = q.value, i = cur()[0], S = P.stage; if (q.closest('#side ul')) return;
  if (q.dataset.opt) { opt[q.dataset.opt] = q.checked; saveOpt(); return drawStage(); }
  if (q.id === 'sw') S.w = Math.round(num(v, 2, 30, S.w / 100) * 100); if (q.id === 'sd') S.d = Math.round(num(v, 2, 20, S.d / 100) * 100); if (q.id === 'ss') S.shape = v;
  if (i) {
    if (q.id === 'ilabel') { P.ch.forEach(c2 => { if (c2.item === i.id && c2.auto && v) c2.n = v; }); P.out.forEach(c2 => { if (c2.item === i.id && c2.auto && v) c2.n = v; }); i.label = v; }
    if (q.id === 'ix') i.x = Math.round(num(v, -30, 30, i.x / 100) * 100); if (q.id === 'iy') i.y = Math.round(num(v, -10, 40, i.y / 100) * 100);
    if (q.id === 'iw') i.w = num(v, .1, 30, i.w / 100) * 100; if (q.id === 'id') i.d = num(v, .01, 20, i.d / 100) * 100; if (q.id === 'ih') i.h = num(v, .01, 10, i.h / 100) * 100;
  }
  commit(); if (['sw', 'sd', 'ss'].includes(q.id)) fit();
});
const DO = {
  edit() { setSide('props'); if (innerWidth <= 980) sheet('side'); }, flip() { live().forEach(i => i.fx = i.fx ? 0 : 1); commit(true); },
  fav() { const t = cur()[0].t, on = opt.fav.includes(t); opt.fav = on ? opt.fav.filter(q => q !== t) : [...opt.fav, t]; saveOpt(); lib(); pop(); toast(ITEMS[t].n + (on ? ' saiu dos favoritos' : ' entrou nos favoritos')); },
  dup, del, 'rot-': () => rot(-15), 'rot+': () => rot(15),
  lock() { const on = !cur().every(i => i.lock); cur().forEach(i => i.lock = on ? 1 : 0); commit(); },
  'al-x'() { const a = live(); if (!a.length) return; const y = Math.round(a.reduce((q, i) => q + i.y, 0) / a.length); a.forEach(i => i.y = y); commit(); },
  'al-y'() { const a = live(); if (!a.length) return; const x = Math.round(a.reduce((q, i) => q + i.x, 0) / a.length); a.forEach(i => i.x = x); commit(); },
  dist() { const a = live().sort((q, z) => q.x - z.x), n = a.length - 1; if (n < 2) return toast('Escolha três itens ou mais para distribuir.'); const x0 = a[0].x, x1 = a[n].x; a.forEach((i, k) => i.x = Math.round(x0 + (x1 - x0) * k / n)); commit(); },
};
document.addEventListener('click', e => { const q = e.target.closest('[data-do]'); if (q) DO[q.dataset.do](); });

/* ---------- interação no palco ---------- */
{
  const pt = new Map(); let g = null; const loc = e => { const r = svg.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  svg.addEventListener('pointerdown', e => {
    if (document.activeElement && document.activeElement !== document.body) document.activeElement.blur();
    svg.setPointerCapture(e.pointerId); pt.set(e.pointerId, loc(e)); sheet('');
    if (pt.size === 2) { if (g && g.moved && g.k === 'move') { commit(); } const [a, z] = [...pt.values()]; g = { k: 'pinch', d: Math.hypot(a[0] - z[0], a[1] - z[1]), c: [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2] }; return; }
    const [x, y] = loc(e);
    if (e.target.dataset.rot) { const i = live()[0]; g = { k: 'rot', i, c: i && eixo(i) }; return; }
    if (e.target.dataset.tam) { g = { k: 'tam', i: live()[0] }; return; }
    const id = e.target.closest('[data-id]')?.dataset.id;
    if (id && e.button === 0) {
      if (e.shiftKey) { select(sel.includes(id) ? sel.filter(q => q !== id) : [...sel, id]); } else if (!sel.includes(id)) select([id]);
      g = { k: 'move', x, y, o: live().map(i => ({ i, x: i.x, y: i.y })) };
    } else if (e.shiftKey) g = { k: 'box', x, y }; else g = { k: 'pan', x, y, vx: view.x, vy: view.y };
  });
  svg.addEventListener('pointermove', e => {
    if (!pt.has(e.pointerId) || !g) return; const [x, y] = loc(e); pt.set(e.pointerId, [x, y]);
    if (g.k === 'pinch') { if (pt.size < 2) return; const [a, z] = [...pt.values()], d = Math.hypot(a[0] - z[0], a[1] - z[1]), c2 = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]; view.x += c2[0] - g.c[0]; view.y += c2[1] - g.c[1]; zoom(d / g.d, ...c2); g.d = d; g.c = c2; return; }
    if (g.k === 'rot') { const i = g.i; if (!i) return; const a = Math.atan2((y - view.y) / view.k - i.y - g.c[1], (x - view.x) / view.k - i.x - g.c[0]) * 180 / Math.PI + 90, r2 = norm(Math.round(a / 15) * 15); if (r2 === i.r && g.moved) return; i.r = r2; g.moved = 1; moving = true; return drawStage(); }
    if (g.k === 'tam') { const i = g.i; if (!i) return; const p2 = plano(i), v = gira((x - view.x) / view.k - i.x, ((y - view.y) / view.k - i.y) / (p2 ? 1 : SE), -i.r), st = opt.snap ? 10 : 1, z = q => Math.max(20, Math.min(3000, Math.round(Math.abs(q) * 2 / st) * st)); i.w = z(v[0]); if (p2) i.d = Math.min(2000, z(v[1])); g.moved = 1; moving = true; return drawStage(); }
    const dx = x - g.x, dy = y - g.y; if (!g.moved && Math.hypot(dx, dy) < 4) return; g.moved = 1;
    if (g.k === 'pan') { view.x = g.vx + dx; view.y = g.vy + dy; setView(); }
    if (g.k === 'move') { moving = true; shift(g.o, dx / view.k, dy / view.k); }
    if (g.k === 'box') { drawSel(); const c2 = [[g.x, g.y], [x, y]].map(q => [(q[0] - view.x) / view.k, (q[1] - view.y) / view.k]), x0 = Math.min(c2[0][0], c2[1][0]), y0 = Math.min(c2[0][1], c2[1][1]); g.b = [x0, y0, x0 + Math.abs(c2[0][0] - c2[1][0]), y0 + Math.abs(c2[0][1] - c2[1][1])]; over.innerHTML += `<rect x="${x0}" y="${y0}" width="${g.b[2] - x0}" height="${g.b[3] - y0}" fill="${Y}" fill-opacity=".25" stroke="#7850b3" stroke-width="${1.5 / view.k}"/>`; }
  });
  const up = e => { pt.delete(e.pointerId); if (!g) return; const q = g; moving = false; if (q.k === 'pinch') { if (!pt.size) g = null; return; } g = null;
    if (q.k === 'pan' && !q.moved) select([]); if (['move', 'rot', 'tam'].includes(q.k) && q.moved) { commit(true); adiantaSel(); }
    if (q.k === 'box') select(q.b ? P.items.filter(i => i.x >= q.b[0] && i.x <= q.b[2] && i.y >= q.b[1] && i.y <= q.b[3]).map(i => i.id) : []); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, ...loc(e)); }, { passive: false });
  svg.addEventListener('dblclick', e => { if (e.target.closest('[data-id]')) { DO.edit(); const q = $('#ilabel'); if (q) { q.focus(); q.select(); } } });
}
const adiantaSel = () => { if (sel.length === 1) cur().forEach(adianta); };
function shift(o, dx, dy) { const st = opt.snap ? 10 : 1, r = v => Math.round(v / st) * st; o.forEach(q => { q.i.x = r(q.x + dx); q.i.y = r(q.y + dy); layer.querySelectorAll(`[data-id="${q.i.id}"]`).forEach(n => n.setAttribute('transform', `translate(${q.i.x} ${q.i.y})`)); }); drawSel(); }

// Arrastar da biblioteca para o palco. No toque, puxar para o lado arrasta, deslizar na vertical rola a lista e um toque adiciona.
{
  let d = null, drop = 0; const L2 = $('#lib'), gh = $('#ghost');
  L2.addEventListener('click', e => { const q = e.target.closest('[data-add]'); if (q && !drop) { place(q.dataset.add); sheet(''); } drop = 0; });
  L2.addEventListener('pointerdown', e => { const q = e.target.closest('[data-add]'); drop = 0; if (q && e.isPrimary && e.button === 0) d = { t: q.dataset.add, id: e.pointerId, touch: e.pointerType !== 'mouse', x: e.clientX, y: e.clientY, h: q.firstElementChild.outerHTML }; });
  addEventListener('pointermove', e => { if (!d || e.pointerId !== d.id) return; const dx = Math.abs(e.clientX - d.x), dy = Math.abs(e.clientY - d.y); if (!d.on && Math.hypot(dx, dy) > 8) { if (d.touch && dy > dx) { d = null; return; } d.on = 1; gh.innerHTML = d.h; gh.hidden = false; } if (d.on) gh.style.transform = `translate(${e.clientX - 40}px,${e.clientY - (d.touch ? 70 : 40)}px)`; });
  addEventListener('pointerup', e => { if (!d || e.pointerId !== d.id) return; const q = d; d = null; gh.hidden = true; if (!q.on) return; drop = 1; setTimeout(() => drop = 0, 60); const r = $('#canvas').getBoundingClientRect(), y = e.clientY - (q.touch ? 30 : 0); if (e.clientX < r.left || e.clientX > r.right || y < r.top || y > r.bottom) return; if (mode === '2d') place(q.t, (e.clientX - r.left - view.x) / view.k, (y - r.top - view.y) / view.k); else { const f = View3D.at(e.clientX, y); if (f) place(q.t, f.x, f.z + P.stage.d / 2); } });
  addEventListener('pointercancel', () => { d = null; gh.hidden = true; });
}
addEventListener('keydown', e => {
  if (document.body.dataset.view !== 'editor' || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName) || $('dialog[open]')) return; const c2 = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
  if (c2 && k === 'z') { e.preventDefault(); e.shiftKey ? travel(redo, undo) : travel(undo, redo); } else if (c2 && k === 'y') { e.preventDefault(); travel(redo, undo); }
  if (tab !== 'palco') return;
  if (c2 && k === 'd') { e.preventDefault(); dup(); } else if (c2 && k === 'a') { e.preventDefault(); select(P.items.map(i => i.id)); }
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); del(); } else if (k === 'escape') select([]); else if (k === 'r' && !c2) rot(e.shiftKey ? -15 : 15);
  else if (k.startsWith('arrow') && sel.length && !/BUTTON/.test(e.target.tagName)) { e.preventDefault(); const s2 = e.shiftKey ? 50 : 10; live().forEach(i => { i.x += k === 'arrowright' ? s2 : k === 'arrowleft' ? -s2 : 0; i.y += k === 'arrowdown' ? s2 : k === 'arrowup' ? -s2 : 0; }); commit(true); }
});

/* ---------- listas ---------- */
const MICS = ['SM58', 'Beta 58A', 'SM57', 'Beta 52A', 'Beta 91A', 'D112', 'e604', 'e609', 'e906', 'MD421', 'SM81', 'KM184', 'C414', 'Clip', 'DI ativa', 'DI passiva', 'Beta 58A s/ fio', 'Headset s/ fio'];
const STS = ['Pedestal girafa', 'Pedestal reto', 'Pedestal curto', 'Garra', 'Clip'];
const cell = (kind, k, f, v, lb, x = '') => `<input id="${kind}-${k}-${f}" data-k="${kind}" data-n="${k}" data-f="${f}" value="${esc(v)}" aria-label="${lb} ${k + 1}" ${x}>`;
const moves = (kind, k, n) => `<button data-mv="${kind},${k},-1" aria-label="Subir linha ${k + 1}" ${k ? '' : 'disabled'}>↑</button><button data-mv="${kind},${k},1" aria-label="Descer linha ${k + 1}" ${k < n - 1 ? '' : 'disabled'}>↓</button><button data-rm="${kind},${k}" aria-label="Excluir linha ${k + 1}">×</button>`;
function backline(Q) { const n = {}; Q.items.forEach(i => { if (ITEMS[i.t].bl) n[i.t] = (n[i.t] || 0) + 1; }); return Object.keys(n).map(t => ({ t, n: ITEMS[t].n, q: n[t], who: Q.bl[t] || 'Contratante' })); }
function power(Q) { return Q.items.filter(i => ITEMS[i.t].ac).length; }
let sideTab = 'ch';
function lists() { tab === 'palco' ? sideLists() : pageLists(); }
function sideLists() {
  const bar = q => { const i = q.item && P.items.find(z => z.id === q.item); return `<i style="background:${i ? CATC[ITEMS[i.t].cat] : '#7c7c7c'}"></i>`; };
  const sec = (kind, a, one, lb, none) => `<button class="exp-t" data-tab="${kind === 'ch' ? 'canais' : 'saidas'}">Abrir tabela completa</button><ul class="mini-l">${a.map((q, k) => `<li data-it="${q.item || ''}"><button data-pick="${q.item || ''}" aria-label="${lb} ${k + 1}, mostrar no palco" ${q.item ? '' : 'disabled'}>${k + 1}</button>${bar(q)}<input id="s-${kind}-${k}" data-k="${kind}" data-n="${k}" data-f="n" value="${esc(q.n)}" aria-label="Nome: ${lb} ${k + 1}"></li>`).join('')}</ul>${a.length ? '' : `<p class="none">${none}</p>`}<div class="addn"><button data-addn="${kind}">Adicionar</button><input id="n-${kind}" type="number" min="1" max="32" value="1" aria-label="Quantidade"><span>${one}</span></div>`;
  $('#sch').innerHTML = sec('ch', P.ch, 'canais', 'Canal', 'Nenhum canal ainda. Coloque itens no palco ou adicione um canal aqui.');
  $('#sout').innerHTML = sec('out', P.out, 'saídas', 'Mix', 'Nenhuma saída ainda. Coloque retornos ou in-ears no palco.');
  const bl = backline(P); $('#sbl').innerHTML = `<button class="exp-t" data-tab="backline">Abrir tabela completa</button>${bl.length ? `<ul class="mini-l">${bl.map(q => `<li><b>${q.q}</b><i style="background:${CATC[ITEMS[q.t].cat]}"></i><span>${q.n}</span></li>`).join('')}</ul>` : '<p class="none">Nenhum equipamento de backline no palco.</p>'}`; mark(false);
}
function setSide(k) { sideTab = k; $('#side').dataset.on = k; $$('[data-side]').forEach(q => q.setAttribute('aria-selected', q.dataset.side === k)); }
$('#side').addEventListener('click', e => {
  const q = e.target.closest('button'); if (!q) return; const D = q.dataset; if (D.side) setSide(D.side); if (D.pick) select([D.pick]);
  if (D.addn) { const n = Math.round(num($('#n-' + D.addn).value, 1, 32, 1)); for (let k = 0; k < n; k++) P[D.addn].push(blank(D.addn)); commit(); $(`#s-${D.addn}-${P[D.addn].length - n}`).focus(); }
});
$('#side').addEventListener('focusin', e => { const it = e.target.dataset.k && e.target.closest('li').dataset.it; if (it && !sel.includes(it)) select([it]); });
$('#side').addEventListener('change', e => { const D = e.target.dataset; if (D.k) { const r = P[D.k][D.n]; r.n = e.target.value; r.auto = 0; commit(true); } });
const blank = k => k === 'ch' ? { id: uid(), item: null, n: '', mic: '', st: '', ph: 0 } : { id: uid(), item: null, n: '', type: '', mix: '' };
function pageLists() {
  $('#canais').innerHTML = `<header><h2>Lista de canais</h2><p>${P.ch.length} entradas, ${P.ch.filter(c2 => c2.ph).length} com phantom. Os números aparecem no mapa.</p><div class="btns"><button data-row="ch">Adicionar canal</button><button data-copy="ch">Copiar para planilha</button></div></header>
  ${P.ch.length ? `<table class="ed"><thead><tr><th>Canal</th><th>Fonte</th><th>Microfone ou DI</th><th>Suporte</th><th>48 V</th><th>Observação</th><th><span class="sr">Ações</span></th></tr></thead><tbody>${P.ch.map((c2, k) => `<tr><td class="no">${k + 1}</td><td>${cell('ch', k, 'n', c2.n, 'Fonte do canal')}</td><td>${cell('ch', k, 'mic', c2.mic, 'Microfone do canal', 'list="mics" placeholder="Microfone"')}</td><td>${cell('ch', k, 'st', c2.st, 'Suporte do canal', 'list="sts" placeholder="Suporte"')}</td><td class="c48"><label><input type="checkbox" id="ch-${k}-ph" data-k="ch" data-n="${k}" data-f="ph" ${c2.ph ? 'checked' : ''} aria-label="Phantom no canal ${k + 1}"><span>48 V</span></label></td><td>${cell('ch', k, 'note', c2.note || '', 'Observação do canal', 'placeholder="Observação"')}</td><td class="mv">${moves('ch', k, P.ch.length)}</td></tr>`).join('')}</tbody></table>` : '<p class="none">Coloque instrumentos ou microfones no palco e os canais aparecem aqui.</p>'}`;
  $('#saidas').innerHTML = `<header><h2>Saídas de monitor</h2><p>Cada retorno, fill ou in-ear do palco vira uma mandada.</p><div class="btns"><button data-row="out">Adicionar saída</button><button data-copy="out">Copiar para planilha</button></div></header>
  ${P.out.length ? `<table class="ed o"><thead><tr><th>Mix</th><th>Nome</th><th>Equipamento</th><th>O que vai na mixagem</th><th><span class="sr">Ações</span></th></tr></thead><tbody>${P.out.map((c2, k) => `<tr><td class="no">${k + 1}</td><td>${cell('out', k, 'n', c2.n, 'Nome da saída')}</td><td>${cell('out', k, 'type', c2.type, 'Equipamento da saída', 'placeholder="Equipamento"')}</td><td>${cell('out', k, 'mix', c2.mix, 'Mixagem da saída', 'placeholder="Ex.: voz alta, bumbo, baixo"')}</td><td class="mv">${moves('out', k, P.out.length)}</td></tr>`).join('')}</tbody></table>` : '<p class="none">Coloque retornos ou in-ears no palco e as saídas aparecem aqui.</p>'}`;
  const bl = backline(P); $('#backline').innerHTML = `<header><h2>Backline</h2><p>Contado a partir do palco. Diga quem leva cada equipamento.</p><div class="btns"><button data-copy="bl">Copiar para planilha</button></div></header>
  ${bl.length ? `<table class="bk"><thead><tr><th>Qtd.</th><th>Equipamento</th><th>Quem fornece</th></tr></thead><tbody>${bl.map(q => `<tr><td class="no">${q.q}</td><td>${q.n}</td><td><select id="bl-${q.t}" data-bl="${q.t}" aria-label="Quem fornece ${q.n}">${['Contratante', 'Banda'].map(z => `<option ${z === q.who ? 'selected' : ''}>${z}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table>` : '<p class="none">Nenhum equipamento de backline no palco ainda.</p>'}
  <p class="tip">${power(P)} equipamentos deste palco precisam de energia e há ${P.items.filter(i => ITEMS[i.t].pt).length} pontos marcados no mapa.</p>`;
  $('#rider').innerHTML = `<header><h2>Rider técnico</h2><p>Estes dados saem no PDF junto com o mapa e as listas.</p></header><div class="form">${INFO.map(f => `<label for="f-${f[0]}">${f[1]}<input id="f-${f[0]}" data-info="${f[0]}" type="${f[2] || 'text'}" value="${esc(P.info[f[0]] || '')}"></label>`).join('')}</div><div class="form big">${RIDER.map(f => `<label for="r-${f[0]}">${f[1]}<textarea id="r-${f[0]}" data-rider="${f[0]}" rows="4">${esc(P.rider[f[0]] || '')}</textarea></label>`).join('')}</div>`;
}
$('#pages').addEventListener('change', e => {
  const q = e.target, D = q.dataset;
  if (D.k) { const r = P[D.k][D.n]; r[D.f] = q.type === 'checkbox' ? +q.checked : q.value; if (D.f === 'n') r.auto = 0; commit(true); if (D.f === 'ph') $('#canais header p').textContent = `${P.ch.length} entradas, ${P.ch.filter(c2 => c2.ph).length} com phantom. Os números aparecem no mapa.`; }
  if (D.bl) { P.bl[D.bl] = q.value; commit(true); } if (D.info) { P.info[D.info] = q.value; commit(true); } if (D.rider) { P.rider[D.rider] = q.value; commit(true); }
});
$('#pages').addEventListener('click', e => {
  const q = e.target.closest('button'); if (!q) return; const D = q.dataset;
  if (D.mv) { const [k, n, d] = D.mv.split(','), a = P[k], z = +n + +d; [a[n], a[z]] = [a[z], a[n]]; commit(); const f = $(`[data-mv="${k},${z},${d}"]`); f && !f.disabled && f.focus(); }
  if (D.rm) { const [k, n] = D.rm.split(','); P[k].splice(n, 1); commit(); toast('Linha excluída. Use Desfazer para voltar.'); }
  if (D.row) { P[D.row].push(blank(D.row)); commit(); $(`#${D.row}-${P[D.row].length - 1}-n`).focus(); }
  if (D.copy) { const rows = { ch: () => [['Canal', 'Fonte', 'Microfone ou DI', 'Suporte', '48 V', 'Observação'], ...P.ch.map((c2, k) => [k + 1, c2.n, c2.mic, c2.st, c2.ph ? 'Sim' : '', c2.note || ''])], out: () => [['Mix', 'Nome', 'Equipamento', 'Mixagem'], ...P.out.map((c2, k) => [k + 1, c2.n, c2.type, c2.mix])], bl: () => [['Qtd.', 'Equipamento', 'Quem fornece'], ...backline(P).map(r => [r.q, r.n, r.who])] }[D.copy]();
    Promise.resolve().then(() => navigator.clipboard.writeText(rows.map(r => r.map(v => String(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n'))).then(() => toast('Lista copiada. Cole no Excel ou no Google Planilhas.'), () => toast('O navegador não deixou copiar. Use o PDF.')); }
});

/* ---------- exportação ---------- */
const slug = () => (P.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'mapa').toLowerCase();
async function saveFile(name, blob) {
  if (window.claude?.use) { const d = await window.claude.use('downloads').catch(() => null); if (!d) return toast('Este visualizador não permite baixar arquivos.'); try { await d.save({ filename: name, data: blob }); toast('Arquivo pronto: ' + name); } catch (e) { toast('O arquivo não foi baixado.'); } return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); toast('Arquivo baixado: ' + name);
}
// Bibliotecas pesadas só chegam quando alguém usa (vista 3D e exportação)
const vindo = {};
const traz = u => vindo[u] ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = u; e.onload = ok; e.onerror = () => { delete vindo[u]; e.remove(); no(Error('Sem acesso a ' + u)); }; document.head.append(e); });
const imagem = u => new Promise((ok, no) => { const m2 = new Image(); m2.onload = () => ok(m2); m2.onerror = () => no(Error('Imagem ' + u.slice(0, 60))); m2.src = u; });
async function mapCanvas(wpx) {
  await traz('js/brand.js'); const f = frame(P), k = wpx / f[2], W2 = wpx, H = Math.round(f[3] * k), c2 = document.createElement('canvas'), x = c2.getContext('2d'); c2.width = W2; c2.height = H; x.fillStyle = '#fff'; x.fillRect(0, 0, W2, H); x.imageSmoothingQuality = 'high';
  const o = { ...opt, paper: 1 }, folha = async corpo => { const m2 = await imagem('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.join(' ')}" width="${W2}" height="${H}"><style>@font-face{font-family:Montserrat;font-weight:400;src:url(data:font/ttf;base64,${BRAND.mont})}@font-face{font-family:Montserrat;font-weight:600 700;src:url(data:font/ttf;base64,${BRAND.montb})}</style>${corpo}</svg>`)); await new Promise(r => setTimeout(r, 150)); x.drawImage(m2, 0, 0, W2, H); };
  const it = order(P), chao = it.filter(plano), soltos = it.filter(i => !plano(i) && !ITEMS[i.t].txt), txt = it.filter(i => ITEMS[i.t].txt), fs = await Promise.all(soltos.map(async i => { const q = foto(i); return q && { ...q, i, m: await imagem(q.u) }; }));
  await folha(stageSVG(P, o) + chao.map(i => itemSVG(P, i)).join(''));
  for (const q of fs) if (q) { x.save(); x.setTransform(k, 0, 0, k, (q.i.x - f[0]) * k, (q.i.y - f[1]) * k); if (q.e) x.scale(-1, 1); x.drawImage(q.m, q.e ? -q.c[0] - q.c[2] : q.c[0], q.c[1], q.c[2], q.c[3]); x.restore(); }
  await folha(txt.map(i => itemSVG(P, i)).join('') + P.items.map(i => labelSVG(P, i, o)).join('')); return c2;
}
const dateBR = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v.split('-').reverse().join('/') : v || '';
async function pdf() {
  await Promise.all([traz('vendor/jspdf.umd.min.js'), traz('js/brand.js')]);
  const doc = new jspdf.jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4', compress: true }), PW = () => doc.internal.pageSize.getWidth(), PH = () => doc.internal.pageSize.getHeight(); let y;
  [['bebas', 'Bebas', 'normal'], ['mont', 'Mont', 'normal'], ['montb', 'Mont', 'bold']].forEach(f => { doc.addFileToVFS(f[0] + '.ttf', BRAND[f[0]]); doc.addFont(f[0] + '.ttf', f[1], f[2]); });
  // Logo no tamanho mínimo do manual da marca: 4,9 cm de largura
  const LW = 49, LH = LW * 379 / 1057;
  // As fontes embutidas cobrem o português (Latin-1); o resto é trocado
  const lat = v => String(v ?? '').replace(/[–—]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...').replace(/[^\n\x20-\xff]/g, '?');
  const head = s2 => { doc.setFillColor(255, 202, 6); doc.rect(0, 0, PW(), 25, 'F'); doc.addImage(BRAND.logo, 'PNG', PW() - LW - 12, (25 - LH) / 2, LW, LH, 'logo', 'FAST'); doc.setTextColor(0); doc.setFont('Bebas', 'normal').setFontSize(24).text(doc.splitTextToSize(lat(P.info.artist || P.name), PW() - LW - 34)[0] || '', 12, 13); doc.setFont('Mont', 'bold').setFontSize(10).text(lat(s2), 12, 19.5); y = 36; };
  head('Mapa de palco'); const info = [P.info.event, P.info.venue, dateBR(P.info.date), [P.info.contact, P.info.phone].filter(Boolean).join(', ')].filter(Boolean).join('  |  ');
  let top = 28; if (info) { doc.setFont('Mont', 'normal').setFontSize(10).text(doc.splitTextToSize(lat(info), PW() - 24), 12, 31); top = 34; }
  const cv = await mapCanvas(2600), r = cv.width / cv.height, bw = PW() - 24, bh = PH() - top - 12, wd = Math.min(bw, bh * r); doc.addImage(cv.toDataURL('image/jpeg', .92), 'JPEG', (PW() - wd) / 2, top, wd, wd / r);
  let title; const page = t2 => { doc.addPage('a4', 'portrait'); title = t2; head(t2); };
  const need = h => { if (y + h > PH() - 16) page(title); };
  const table = (h2, cols, rows) => {
    const est = 14 + rows.length * 6.9; need(est < PH() - 52 ? est : 40); doc.setFont('Bebas', 'normal').setFontSize(18).setTextColor(17).text(lat(h2), 12, y); y += 4; const sum = cols.reduce((a, c2) => a + c2[1], 0), full = PW() - 24, ws = cols.map(c2 => c2[1] / sum * full);
    const hd = () => { doc.setFillColor(0); doc.rect(12, y, full, 7, 'F'); doc.setTextColor(255, 202, 6).setFont('Mont', 'bold').setFontSize(9); let x = 12; cols.forEach((c2, k) => { doc.text(lat(c2[0]), x + 2, y + 4.8); x += ws[k]; }); y += 7; doc.setTextColor(17); }; hd();
    rows.forEach((row, n) => { doc.setFont('Mont', 'normal').setFontSize(8.8); const t2 = row.map((v, k) => doc.splitTextToSize(lat(v), ws[k] - 4)), h = Math.max(...t2.map(v => v.length)) * 4.2 + 2.6; if (y + h > PH() - 16) { page(title); hd(); doc.setFont('Mont', 'normal').setFontSize(8.8); } if (n % 2) { doc.setFillColor(243, 243, 243); doc.rect(12, y, full, h, 'F'); } let x = 12; t2.forEach((v, k) => { doc.text(v, x + 2, y + 4.6); x += ws[k]; }); y += h; }); y += 11;
  };
  page('Listas técnicas');
  if (P.ch.length) table('Lista de canais', [['Canal', 13], ['Fonte', 42], ['Microfone ou DI', 38], ['Suporte', 34], ['48 V', 12], ['Observação', 45]], P.ch.map((c2, k) => [k + 1, c2.n, c2.mic, c2.st, c2.ph ? 'Sim' : '', c2.note || '']));
  if (P.out.length) table('Saídas de monitor', [['Mix', 13], ['Nome', 45], ['Equipamento', 45], ['Mixagem', 75]], P.out.map((c2, k) => [k + 1, c2.n, c2.type, c2.mix]));
  const bl = backline(P); if (bl.length) table('Backline', [['Qtd.', 13], ['Equipamento', 90], ['Quem fornece', 60]], bl.map(q => [q.q, q.n, q.who]));
  const rd = RIDER.filter(f => (P.rider[f[0]] || '').trim()); if (rd.length) { page('Rider técnico'); rd.forEach(f => { need(18); doc.setFont('Bebas', 'normal').setFontSize(16).text(lat(f[1]), 12, y); y += 6; doc.setFont('Mont', 'normal').setFontSize(10); doc.splitTextToSize(lat(P.rider[f[0]]), PW() - 24).forEach(q => { need(6); doc.setFont('Mont', 'normal').setFontSize(10); doc.text(q, 12, y); y += 5; }); y += 6; }); }
  const n = doc.getNumberOfPages(); for (let k = 1; k <= n; k++) { doc.setPage(k); doc.setFont('Mont', 'normal').setFontSize(8).setTextColor(90).text(lat(`Mapa de Palco Online  |  Casa do Roadie  |  ${P.name}`), 12, PH() - 6); doc.text(`${k} de ${n}`, PW() - 12, PH() - 6, { align: 'right' }); }
  return doc;
}
const EXP = {
  async pdf() { await saveFile(slug() + '-rider.pdf', (await pdf()).output('blob')); },
  async png() { const c2 = await mapCanvas(3000); await saveFile(slug() + '-mapa.png', await new Promise(r => c2.toBlob(r))); },
  async png3() { if (!await start3d()) return; await View3D.pronto(P); View3D.build(P, [], opt.names); if (mode !== '3d') View3D.fit(P); const u = View3D.png(); View3D.build(P, mode === '3d' ? sel : [], opt.names); await saveFile(slug() + '-3d.png', new Blob([Uint8Array.from(atob(u.split(',')[1]), c2 => c2.charCodeAt(0))], { type: 'image/png' })); },
  async json() { await saveFile(slug() + '-projeto.json', new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' })); },
};
$('#dexp').addEventListener('click', async e => { const q = e.target.closest('[data-exp]'); if (!q) return; $('#dexp').close(); toast('Preparando arquivo…'); try { await EXP[q.dataset.exp](); } catch (x) { console.error(x); toast('Não foi possível gerar o arquivo. Tente de novo.'); } });

/* ---------- projetos ---------- */
function open(Q, isNew, imp) { P = Q; undo = []; redo = []; sel = []; save(); snap = pack(); if (isNew || imp) Conta.touch(P.id); paint(); go('editor'); setTab('palco'); fit(); if (isNew) toast('Mapa criado: ' + P.name); }
let arm = null;
function projects() {
  $('#plist').innerHTML = Object.values(store.list).sort((a, z) => z.at - a.at).map(q => `<li><button data-open="${q.id}"><span class="th">${thumb(q, { names: false })}</span><b>${esc(q.name)}</b><small>${q.id === P.id ? 'Aberto agora' : new Date(q.at).toLocaleDateString('pt-BR')}</small></button><button data-pdel="${q.id}" class="bad">${arm === q.id ? 'Confirmar exclusão' : 'Excluir'}</button></li>`).join('');
}
$('#dproj').addEventListener('click', e => {
  const q = e.target.closest('button'); if (!q) return; const D = q.dataset;
  if (D.open) { $('#dproj').close(); open(store.list[D.open]); }
  if (D.pdel) { if (arm !== D.pdel) { arm = D.pdel; projects(); $(`[data-pdel="${arm}"]`).focus(); return; } arm = null; delete store.list[D.pdel]; Conta.apagou(D.pdel); if (D.pdel === P.id) { P = recente() || newProject(null); store.cur = P.id; sel = []; undo = []; redo = []; } grava(); snap = pack(); paint(); fit(); projects(); }
});
// Na página da conta: um cartão para cada mapa, do mais novo para o mais antigo
const cartoes = () => Object.values(store.list).sort((a, z) => z.at - a.at).map(q => `<button type="button" class="tpl" data-abre="${q.id}"><span class="mini">${thumb(q, { names: false })}</span><b>${esc(q.name)}</b><span>Mudou em ${new Date(q.at).toLocaleDateString('pt-BR')}</span></button>`).join('');
$('#cbox').addEventListener('click', e => { const q = e.target.closest('[data-abre]'); if (q && store.list[q.dataset.abre]) { const M = store.list[q.dataset.abre]; M === P ? go('editor') : abre(M); } });
// Abre um mapa sem marcar como alterado
function abre(Q) { P = Q; store.cur = Q.id; undo = []; redo = []; sel = []; grava(); snap = pack(); paint(); go('editor'); setTab('palco'); fit(); }
// Capa do site para quem já entrou
function capa() { const u = Conta.user && recente(), a = $('#continua'); a.textContent = u ? 'Continuar: ' + u.name : Conta.user ? 'Criar meu primeiro mapa' : 'Abrir meus mapas'; a.href = Conta.user && !u ? '#modelos' : '#editor'; }
// Desenho dos modelos só quando aparece na tela
const mini = k => { const S = k === '' ? { w: 8, dp: 6 } : TEMPLATES[k]; return `<span class="mini" data-mini="${k}" style="aspect-ratio:${S.w * 100 + 120}/${S.dp * 100 + 180}"></span>`; };
const desenhaMini = e => { const k = e.dataset.mini; if (k == null) return; delete e.dataset.mini; e.innerHTML = k === 'demo' ? thumb(newProject(TEMPLATES[1]), { tags: true }) : thumb(newProject(k === '' ? null : TEMPLATES[k]), { names: false }); e.style.aspectRatio = ''; };
const olho = window.IntersectionObserver ? new IntersectionObserver(a => a.forEach(q => { if (q.isIntersecting) { olho.unobserve(q.target); desenhaMini(q.target); } }), { rootMargin: '300px' }) : null;
const minis = () => $$('[data-mini]').forEach(e => olho ? olho.observe(e) : desenhaMini(e));
const tplCards = () => TEMPLATES.map((T, k) => `<button class="tpl" data-tpl="${k}">${mini(k)}<b>${T.n}</b><span>${T.d}</span></button>`).join('') + `<button class="tpl" data-tpl="">${mini('')}<b>Palco vazio</b><span>8 por 6 metros, para montar do zero</span></button>`;
document.addEventListener('click', e => {
  const q = e.target.closest('[data-tpl],[data-dlg],[data-close],[data-tab],[data-sheet]'); if (!q) return; const D = q.dataset;
  if (D.tpl != null && Conta.on && !Conta.user) { quer = { tpl: D.tpl }; go('editor'); return; }
  if (D.tpl != null) { $$('dialog[open]').forEach(d => d.close()); open(newProject(D.tpl === '' ? null : TEMPLATES[D.tpl]), 1); }
  if (D.dlg) { if (D.dlg === 'dproj') { arm = null; projects(); } $(D.dlg === 'dnew' ? '#dnew' : '#' + D.dlg).showModal(); }
  if (D.close != null) q.closest('dialog').close(); if (D.tab) setTab(D.tab); if (D.sheet) sheet(document.body.dataset.sheet === D.sheet ? '' : D.sheet);
});
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d) d.close(); }));
$('#imp').addEventListener('change', async e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; try { const q = JSON.parse(await f.text()); if (!okProject(q)) throw 0; const c2 = clean(q); if (store.list[c2.id]) c2.id = uid(); $$('dialog[open]').forEach(d => d.close()); open(c2, 0, 1); toast('Projeto aberto: ' + c2.name); } catch (x) { toast('Este arquivo não é um projeto do Mapa de Palco Online.'); $('#dproj').close(); } });
$('#pname').addEventListener('change', e => { P.name = e.target.value.trim() || 'Mapa sem nome'; e.target.value = P.name; commit(true); });
$('#undo').onclick = () => travel(undo, redo); $('#redo').onclick = () => travel(redo, undo);
$('#zin').onclick = () => zoom(1.2); $('#zout').onclick = () => zoom(1 / 1.2); $('#zfit').onclick = fit; $('#find').addEventListener('input', lib);

/* ---------- vistas ---------- */
const CUBE = { topo: [0, .05], frente: [0, 1.42], direita: [Math.PI / 2, 1.42], esquerda: [-Math.PI / 2, 1.42], fundo: [Math.PI, 1.42] };
$('#cube').addEventListener('click', e => { const q = e.target.closest('[data-face]'); if (q) View3D.look(...CUBE[q.dataset.face]); });
$('#persp').onclick = () => View3D.fit(P);
function sheet(v) { document.body.dataset.sheet = v; }
function setTab(v) { tab = v; document.body.dataset.tab = v; $('#sw-p').setAttribute('aria-pressed', v === 'palco'); $('#sw-r').setAttribute('aria-pressed', v !== 'palco'); lists(); $$('#tabs [data-tab]').forEach(q => q.setAttribute('aria-selected', q.dataset.tab === v)); if (v === 'palco') { drawStage(); if (!view.set) { fit(); view.set = 1; } } }
let o3 = null;
async function start3d() { try { await traz('vendor/three.min.js'); } catch (e) { toast('Sem internet para abrir a vista 3D.'); return false; } const r = View3D.init($('#v3d'), { view(th, ph) { $('#cube .cu').style.transform = `rotateX(${ph * 180 / Math.PI - 90}deg) rotateY(${-th * 180 / Math.PI}deg)`; pop(); }, select(id, sh) { o3 = null; select(!id ? [] : sh ? (sel.includes(id) ? sel : [...sel, id]) : sel.includes(id) ? sel : [id]); }, drag(dx, dy) { moving = true; o3 ??= live().map(i => ({ i, x: i.x, y: i.y })); const st = opt.snap ? 10 : 1; o3.forEach(q => { q.i.x = Math.round((q.x + dx) / st) * st; q.i.y = Math.round((q.y + dy) / st) * st; }); View3D.move(P, o3.map(q => q.i)); }, drop() { moving = false; if (o3) { o3 = null; commit(true); } } }); if (!r) toast('Este navegador não abre a vista 3D. O mapa 2D funciona normalmente.'); return r; }
async function setMode(v) { if (v === '3d' && !await start3d()) return; mode = v; document.body.dataset.mode = v; $('#m2').setAttribute('aria-pressed', v === '2d'); $('#m3').setAttribute('aria-pressed', v === '3d'); drawStage(); if (v === '3d') { View3D.size(); View3D.fit(P); } }
$('#m2').onclick = () => setMode('2d'); $('#m3').onclick = () => setMode('3d');
let quer = null; // o que a pessoa ia fazer quando pedimos para entrar na conta
function route() {
  const h = location.hash.slice(1), was = document.body.dataset.view; let v = null, ed = h === 'editor';
  if (ed && Conta.on && !Conta.user) { quer ??= {}; if (Conta.known) { history.replaceState(null, '', Conta.jaEntrou() ? '#entrar' : '#cadastro'); return route(); } v = 'espera'; } else if (!ed) v = Conta.tela(h);
  capa(); document.body.dataset.view = v ? 'conta' : ed ? 'editor' : 'site'; if (v || !ed) $$('dialog[open]').forEach(d => d.close()); if (v) return Conta.desenha(v);
  if (ed && was !== 'editor') { scrollTo(0, 0); fit(); if (mode === '3d') View3D.size(); } else if (!ed && was !== 'site') { const el = document.getElementById(h); el && $('#site').contains(el) ? el.scrollIntoView() : scrollTo(0, 0); }
}
function go(h) { if (location.hash !== '#' + h) location.hash = h; route(); }

/* ---------- ligação com a conta ---------- */
function troca(Q) { P = Q; store.cur = P.id; undo = []; redo = []; sel = []; snap = pack(); paint(); }
const ganchos = {
  quantos: () => Object.keys(store.list).length, cartoes, store: () => store, grava, toast, go, rota: route, status(t) { $('#saved').textContent = t; },
  // Abre o armazenamento da pessoa. Mapas feitos antes do login neste navegador passam para a conta.
  carrega(id) {
    let antes = {}; try { antes = (JSON.parse(localStorage.getItem(KEY)) || {}).list || {}; } catch (e) { }
    store = novoStore(); key = KEY + '-' + id; load(); const vazio = !Object.keys(store.list).length;
    for (const k in antes) if (okProject(antes[k])) { const c2 = clean(antes[k]); if (!store.list[c2.id]) { store.list[c2.id] = c2; store.meta[c2.id] = { rev: 0, dirty: 1 }; } }
    if (!store.list[P.id] && recente()) P = recente(); grava(); if (canStore) try { localStorage.removeItem(KEY); } catch (e) { }
    troca(P); return vazio;
  },
  entrou() {
    const q = quer, h = location.hash.slice(1); quer = null; if (q && q.tpl != null) return open(newProject(q.tpl === '' ? null : TEMPLATES[q.tpl]), 1);
    const tem = Object.keys(store.list).length;
    if (!q && tem && ['entrar', 'cadastro', 'recuperar', 'codigo', 'nova-senha'].includes(h)) go('conta');
    else if (q || ['entrar', 'cadastro', 'recuperar', 'codigo', 'nova-senha', 'editor'].includes(h)) { go('editor'); if (!tem) $('#dnew').showModal(); } else route();
  },
  recebe(id, d) { if (!okProject(d)) return false; const c2 = clean(d); c2.id = id; store.list[id] = c2; return true; },
  mudou(ids) { if (ids.includes(P.id) || !store.list[P.id]) troca(store.list[P.id] || recente() || newProject(TEMPLATES[0])); if ($('#dproj').open) projects(); capa(); if (Conta.shown === 'conta') Conta.desenha('conta', 1); },
  conflito(id, d) { const c2 = clone(store.list[id]); c2.id = uid(); c2.name += ' (cópia deste aparelho)'; store.list[c2.id] = c2; store.meta[c2.id] = { rev: 0, dirty: 1 }; this.recebe(id, d); if (P.id === id) troca(c2); toast('Este mapa mudou em outro aparelho. Guardamos as duas versões.'); },
  limpar(id) { try { localStorage.removeItem(KEY + '-' + id); } catch (e) { } },
  saiu() { $$('dialog[open]').forEach(d => d.close()); store = novoStore(); key = KEY; quer = null; troca(newProject(TEMPLATES[0])); go('inicio'); },
};
addEventListener('hashchange', route);
const ro = new ResizeObserver(() => { if (document.body.dataset.view === 'editor' && tab === 'palco') fit(); }); ro.observe(svg);

/* ---------- partida ---------- */
function start(D) {
  try { Object.assign(opt, JSON.parse(localStorage.getItem(KEY + '-opt')) || {}); } catch (e) { }
  load(); if (D && okProject(D.P)) { P = clean(D.P); store.list[P.id] = P; }
  if (!Array.isArray(opt.fav)) opt.fav = []; snap = pack(); setSide('ch'); lib(); $('#tpls').innerHTML = $('#dtpls').innerHTML = tplCards();
  $('#mics').innerHTML = MICS.map(v => `<option value="${v}">`).join(''); $('#sts').innerHTML = STS.map(v => `<option value="${v}">`).join('');
  const X = newProject(TEMPLATES[1]); $('#demo').dataset.mini = 'demo'; minis(); $('#demol').innerHTML = X.ch.map((c2, k) => `<tr><td class="no">${k + 1}</td><td>${esc(c2.n)}</td><td>${esc(c2.mic)}</td></tr>`).join('');
  $('#count').textContent = Object.keys(ITEMS).length; setTab('palco'); route(); paint(); document.body.classList.toggle('com-conta', Conta.on); $('#saved').textContent = Conta.on ? '' : 'Salvo neste navegador'; Conta.init(ganchos);
}
window.claude?.hot?.snapshot?.(() => ({ P }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
window.MPO = { get P() { return P; }, pdf, newProject, start3d };
}

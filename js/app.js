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
  if (T.sz) [i.w, i.d, i.h] = sz || [T.w, T.d, t === 'praticavel' ? 40 : T.h];
  P.items.push(i); link(P, i); return i;
}
function unique(P, T) {
  if (T.id === 'ac') return '127 V'; if (T.sz || ['cadeira', 'banqueta', 'seta', 'escada', 'moving', 'parled'].includes(T.id)) return '';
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
const ext = i => { const T = ITEMS[i.t], fx = i.w ? i.w / T.w : 1, fy = i.w ? i.d / T.d : 1; if (T.txt) { const q = (i.label || 'Texto').length * 8 + 8; return [-q, -16, q, 16]; } const a = T.bb[0] * fx, z = T.bb[2] * fx; return [i.fx ? -z : a, T.bb[1] * fy, i.fx ? -a : z, T.bb[3] * fy]; };
function floorY(i) { const [x0, y0, x1, y1] = ext(i), a = i.r * Math.PI / 180; return Math.max(...[[x0, y0], [x1, y0], [x0, y1], [x1, y1]].map(v => v[0] * Math.sin(a) + v[1] * Math.cos(a))); }
const FONT = 'font-family="Montserrat, Arial, Helvetica, sans-serif"';
function stageSVG(Q, o) {
  const S = Q.stage, a = S.w / 2, pts = stagePoly(S).map(v => v.join()).join(' '), ink = o.paper ? '#111' : '#ffffff'; let g = '';
  if (o.grid) { for (let x = -Math.floor(a / 100) * 100; x <= a; x += 100) g += `<path d="M${x} 0V${S.d}" stroke="${x ? '#c6c6c4' : '#999999'}" stroke-width="${x ? 1 : 1.6}" ${x ? '' : 'stroke-dasharray="12 8"'}/>`; for (let y = 100; y < S.d; y += 100) g += `<path d="M${-a} ${y}H${a}" stroke="#c6c6c4"/>`; }
  const edge = S.shape === 'arco' ? '' : (S.shape === 'pass' ? [[-a, -100], [100, a]] : [[-a, a]]).map(e => `<rect x="${e[0]}" y="${S.d - 9}" width="${e[1] - e[0]}" height="9" fill="${Y}" stroke="#111"/>`).join('');
  const T = (x, y, s2, sz = 17, an = 'middle', w2 = 600) => `<text x="${x}" y="${y}" text-anchor="${an}" font-size="${sz}" font-weight="${w2}" fill="${ink}" ${FONT}>${s2}</text>`;
  return `<polygon points="${pts}" fill="#e4e4e2" stroke="#111" stroke-width="3"/>${g}${edge}` + T(0, -16, `Fundo do palco, ${m(S.w)} m`) + T(0, S.d + extra(S) + (S.w < 520 ? 52 : 40), 'PÚBLICO', S.w < 520 ? 20 : 26, 'middle', 700) + T(-a, S.d + 28, 'Direita do palco', 15, 'start', 500) + T(a, S.d + 28, 'Esquerda do palco', 15, 'end', 500) + `<g transform="translate(${-a - 14} ${S.d / 2}) rotate(-90)">${T(0, 0, `${m(S.d)} m`)}</g>`;
}
function chanTag(Q, id) { const n = Q.ch.map((c2, k) => c2.item === id ? k + 1 : 0).filter(Boolean); if (!n.length) return ''; const run = n.every((v, k) => !k || v === n[k - 1] + 1); return n.length === 1 ? '' + n[0] : run ? n[0] + '–' + n[n.length - 1] : n.join(','); }
function itemSVG(Q, i, o) {
  const T = ITEMS[i.t], fx = i.w ? i.w / T.w : 1, fy = i.w ? i.d / T.d : 1, e = ext(i), wd = e[2] - e[0], ht = e[3] - e[1], px = Math.max(0, 44 - wd) / 2, py = Math.max(0, 44 - ht) / 2;
  const hit = `<rect x="${e[0] - px}" y="${e[1] - py}" width="${wd + 2 * px}" height="${ht + 2 * py}" fill="#000" fill-opacity="0"/>`;
  if (T.txt) return `<g data-id="${i.id}" transform="translate(${i.x} ${i.y})"><g transform="rotate(${i.r})">${hit}<text text-anchor="middle" y="8" font-size="24" font-weight="700" fill="#111" ${FONT}>${esc(i.label || 'Texto')}</text></g></g>`;
  const sym = T.f && T.sz ? symbol(i.t).replace(/<rect /g, '<rect vector-effect="non-scaling-stroke" ') : symbol(i.t);
  return `<g data-id="${i.id}" transform="translate(${i.x} ${i.y})"><g transform="rotate(${i.r}) scale(${i.fx ? -fx : fx} ${fy})">${sym}</g><g transform="rotate(${i.r})">${hit}</g></g>`;
}
// Rótulos em uma camada própria, para nenhum item cobrir o nome de outro
function labelSVG(Q, i, o) {
  const T = ITEMS[i.t]; if (T.txt) return ''; const fy2 = floorY(i), tag = o.tags && chanTag(Q, i.id), above = T.f && T.id !== 'seta'; let tx = '';
  if (o.names && i.label) tx += `<text y="${above ? fy2 - 6 : fy2 + 17}" text-anchor="middle" font-size="15" font-weight="600" fill="#111" stroke="#e4e4e2" stroke-width="4" paint-order="stroke" stroke-linejoin="round" ${FONT}>${esc(i.label)}</text>`;
  if (tag) { const tw = tag.length * 8.6 + 11, ty = (o.names && i.label ? 24 : 6) + fy2; tx += `<rect x="${-tw / 2}" y="${ty}" width="${tw}" height="17" rx="3" fill="#111"/><text y="${ty + 13}" text-anchor="middle" font-size="13" font-weight="700" fill="${Y}" ${FONT}>${tag}</text>`; }
  return tx && `<g data-id="${i.id}" transform="translate(${i.x} ${i.y})">${tx}</g>`;
}
const order = Q => [...Q.items].sort((a, z) => (ITEMS[z.t].f && ITEMS[z.t].sz ? 1 : 0) - (ITEMS[a.t].f && ITEMS[a.t].sz ? 1 : 0));
const sceneSVG = (Q, o) => stageSVG(Q, o) + order(Q).map(i => itemSVG(Q, i, o)).join('') + Q.items.map(i => labelSVG(Q, i, o)).join('');
const frame = Q => [-Q.stage.w / 2 - 60, -50, Q.stage.w + 120, Q.stage.d + extra(Q.stage) + 110];
const thumb = (Q, o = {}) => `<svg viewBox="${frame(Q).join(' ')}" role="img" aria-label="${esc('Mapa de palco: ' + Q.name)}">${sceneSVG(Q, { names: true, tags: false, grid: true, ...o })}</svg>`;

const svg = $('#stage'), layer = $('#layer'), over = $('#over');
function setView() { layer.setAttribute('transform', `translate(${view.x} ${view.y}) scale(${view.k})`); over.setAttribute('transform', layer.getAttribute('transform')); drawSel(); }
function fit() {
  const r = svg.getBoundingClientRect(); if (!r.width) return; const [x, y, wd, ht] = frame(P), top = 62, bot = 62; // espaço para as barras flutuantes
  view.k = Math.min(r.width / wd, (r.height - top - bot) / ht); view.x = r.width / 2 - (x + wd / 2) * view.k; view.y = top + (r.height - top - bot) / 2 - (y + ht / 2) * view.k; setView(); if (mode === '3d') View3D.fit(P);
}
function zoom(f, cx, cy) { if (mode === '3d') return View3D.zoom(1 / f); const r = svg.getBoundingClientRect(); cx ??= r.width / 2; cy ??= r.height / 2; const k = Math.min(6, Math.max(.15, view.k * f)); view.x = cx - (cx - view.x) * k / view.k; view.y = cy - (cy - view.y) * k / view.k; view.k = k; setView(); }
function drawSel() {
  over.innerHTML = sel.map(id => { const i = P.items.find(q => q.id === id); if (!i) return ''; const e = ext(i), q = 6, u = 1 / view.k; const one = sel.length === 1 && !i.lock;
    return `<g transform="translate(${i.x} ${i.y}) rotate(${i.r})"><rect x="${e[0] - q}" y="${e[1] - q}" width="${e[2] - e[0] + 2 * q}" height="${e[3] - e[1] + 2 * q}" fill="none" stroke="#7850b3" stroke-width="${2 * u}" ${i.lock ? `stroke-dasharray="${5 * u}"` : ''} pointer-events="none"/>${one ? `<path d="M${(e[0] + e[2]) / 2} ${e[1] - q}v${-20 * u}" stroke="#7850b3" stroke-width="${2 * u}"/><circle data-rot="1" cx="${(e[0] + e[2]) / 2}" cy="${e[1] - q - 26 * u}" r="${9 * u}" fill="#fff" stroke="#7850b3" stroke-width="${2.5 * u}" style="cursor:grab"/><circle data-rot="1" cx="${(e[0] + e[2]) / 2}" cy="${e[1] - q - 26 * u}" r="${20 * u}" fill="#000" fill-opacity="0" style="cursor:grab"/>` : ''}</g>`; }).join('');
  pop();
}
function drawStage() { layer.innerHTML = sceneSVG(P, opt); $('#empty').hidden = P.items.length > 0; if (mode === '3d') View3D.build(P, sel, opt.names); drawSel(); }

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
function select(ids) { sel = ids; if (mode === '3d') View3D.build(P, sel, opt.names); drawSel(); props(); mark(); }
// Destaca nas listas as linhas dos itens escolhidos
function mark(go2 = true) { let f; $$('#side li[data-it]').forEach(q => { const on = sel.includes(q.dataset.it); q.classList.toggle('on', on); if (on && !f) f = q; }); if (f && go2) f.scrollIntoView({ block: 'nearest' }); }
const cur = () => P.items.filter(i => sel.includes(i.id));
const live = () => cur().filter(i => !i.lock);

/* ---------- ações ---------- */
function place(t, x, y) {
  if (x == null) { if (mode === '2d') { const r = svg.getBoundingClientRect(); x = (r.width / 2 - view.x) / view.k; y = (r.height / 2 - view.y) / view.k; } else { x = 0; y = P.stage.d / 2; } x = Math.max(-P.stage.w / 2, Math.min(P.stage.w / 2, x)); y = Math.max(0, Math.min(P.stage.d, y)); while (P.items.some(i => Math.hypot(i.x - x, i.y - y) < 25)) { x += 40; y += 20; } }
  const i = addTo(P, t, Math.round(x / 10) * 10, Math.round(y / 10) * 10); sel = [i.id]; commit();
  const c2 = P.ch.filter(q => q.item === i.id).length, o = (ITEMS[t].o || []).length; toast(ITEMS[t].n + ' no palco' + (c2 ? `, ${c2} ${c2 > 1 ? 'canais criados' : 'canal criado'}` : o ? ', saída de monitor criada' : ITEMS[t].role ? ', com os canais do amplificador' : ''));
}
function rot(d) { live().forEach(i => i.r = norm(i.r + d)); commit(); }
const norm = v => ((Math.round(v) + 180) % 360 + 360) % 360 - 180;
function del() { const ids = live().map(i => i.id); if (!ids.length) return cur().length && toast('Item travado. Destrave para excluir.'); unlink(P, ids); sel = []; commit(); }
function dup() { const n = cur().map(i => { const c2 = addTo(P, i.t, i.x + 40, i.y + 40, i.r, undefined, i.w && [i.w, i.d, i.h]); c2.fx = i.fx; return c2.id; }); if (n.length) { sel = n; commit(); } }
let tt; function toast(s2) { const e = $('#toast'); e.textContent = s2; e.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('on'), 2600); }

/* ---------- biblioteca ---------- */
const openCat = new Set();
const tile = i => { const u = i.txt ? null : View3D.thumb(i.id), [x0, y0, x1, y1] = i.bb, s2 = Math.max(x1 - x0, y1 - y0, 46) * 1.12; return `<button class="tile" data-add="${i.id}" title="Adicionar ${i.n}">${u ? `<img src="${u}" alt="" draggable="false">` : `<svg viewBox="${(x0 + x1) / 2 - s2 / 2} ${(y0 + y1) / 2 - s2 / 2} ${s2} ${s2}" aria-hidden="true">${i.txt ? `<text text-anchor="middle" y="12" font-size="36" font-weight="700" ${FONT}>Aa</text>` : symbol(i.id)}</svg>`}<span>${i.n}</span></button>`; };
function lib() {
  const fold = x => x.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), q = fold($('#find').value.trim()), all = Object.values(ITEMS), el = $('#lib');
  if (q) { const a = all.filter(i => fold(i.n + ' ' + CATS[i.cat]).includes(q)); el.innerHTML = a.length ? `<div class="tiles">${a.map(tile).join('')}</div>` : '<p class="none">Nenhum item com esse nome. Use “Texto livre” para marcar algo que não está na biblioteca.</p>'; return; }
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
  <label for="ir"><span>Rotação: <b id="irv">${i.r}°</b></span><input type="range" id="ir" data-live="1" min="-180" max="180" step="5" value="${i.r}"></label>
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
    if (e.target.dataset.rot) { g = { k: 'rot', i: live()[0] }; return; }
    const id = e.target.closest('[data-id]')?.dataset.id;
    if (id && e.button === 0) {
      if (e.shiftKey) { select(sel.includes(id) ? sel.filter(q => q !== id) : [...sel, id]); } else if (!sel.includes(id)) select([id]);
      g = { k: 'move', x, y, o: live().map(i => ({ i, x: i.x, y: i.y })) };
    } else if (e.shiftKey) g = { k: 'box', x, y }; else g = { k: 'pan', x, y, vx: view.x, vy: view.y };
  });
  svg.addEventListener('pointermove', e => {
    if (!pt.has(e.pointerId) || !g) return; const [x, y] = loc(e); pt.set(e.pointerId, [x, y]);
    if (g.k === 'pinch') { if (pt.size < 2) return; const [a, z] = [...pt.values()], d = Math.hypot(a[0] - z[0], a[1] - z[1]), c2 = [(a[0] + z[0]) / 2, (a[1] + z[1]) / 2]; view.x += c2[0] - g.c[0]; view.y += c2[1] - g.c[1]; zoom(d / g.d, ...c2); g.d = d; g.c = c2; return; }
    if (g.k === 'rot') { const i = g.i; if (!i) return; const a = Math.atan2((y - view.y) / view.k - i.y, (x - view.x) / view.k - i.x) * 180 / Math.PI + 90; i.r = norm(e.shiftKey ? a : Math.round(a / 15) * 15); g.moved = 1; moving = true; return drawStage(); }
    const dx = x - g.x, dy = y - g.y; if (!g.moved && Math.hypot(dx, dy) < 4) return; g.moved = 1;
    if (g.k === 'pan') { view.x = g.vx + dx; view.y = g.vy + dy; setView(); }
    if (g.k === 'move') { moving = true; shift(g.o, dx / view.k, dy / view.k); }
    if (g.k === 'box') { drawSel(); const c2 = [[g.x, g.y], [x, y]].map(q => [(q[0] - view.x) / view.k, (q[1] - view.y) / view.k]), x0 = Math.min(c2[0][0], c2[1][0]), y0 = Math.min(c2[0][1], c2[1][1]); g.b = [x0, y0, x0 + Math.abs(c2[0][0] - c2[1][0]), y0 + Math.abs(c2[0][1] - c2[1][1])]; over.innerHTML += `<rect x="${x0}" y="${y0}" width="${g.b[2] - x0}" height="${g.b[3] - y0}" fill="${Y}" fill-opacity=".25" stroke="#7850b3" stroke-width="${1.5 / view.k}"/>`; }
  });
  const up = e => { pt.delete(e.pointerId); if (!g) return; const q = g; moving = false; if (q.k === 'pinch') { if (!pt.size) g = null; return; } g = null;
    if (q.k === 'pan' && !q.moved) select([]); if ((q.k === 'move' || q.k === 'rot') && q.moved) commit(true);
    if (q.k === 'box') select(q.b ? P.items.filter(i => i.x >= q.b[0] && i.x <= q.b[2] && i.y >= q.b[1] && i.y <= q.b[3]).map(i => i.id) : []); };
  svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? 1.12 : 1 / 1.12, ...loc(e)); }, { passive: false });
  svg.addEventListener('dblclick', e => { if (e.target.closest('[data-id]')) { DO.edit(); const q = $('#ilabel'); if (q) { q.focus(); q.select(); } } });
}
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
function mapCanvas(wpx) {
  const f = frame(P), W2 = wpx, H = Math.round(wpx * f[3] / f[2]), src = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${f.join(' ')}" width="${W2}" height="${H}"><rect x="${f[0]}" y="${f[1]}" width="${f[2]}" height="${f[3]}" fill="#fff"/><style>@font-face{font-family:Montserrat;font-weight:400;src:url(data:font/ttf;base64,${BRAND.mont})}@font-face{font-family:Montserrat;font-weight:700;src:url(data:font/ttf;base64,${BRAND.montb})}</style>${sceneSVG(P, { ...opt, paper: 1 })}</svg>`;
  return new Promise((ok, no) => { const im = new Image(); im.onload = async () => { await new Promise(r => setTimeout(r, 150)); const c2 = document.createElement('canvas'); c2.width = W2; c2.height = H; c2.getContext('2d').drawImage(im, 0, 0, W2, H); ok(c2); }; im.onerror = no; im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); });
}
const dateBR = v => /^\d{4}-\d\d-\d\d$/.test(v || '') ? v.split('-').reverse().join('/') : v || '';
async function pdf() {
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
  async png3() { if (!start3d()) return; View3D.build(P, [], opt.names); if (mode !== '3d') View3D.fit(P); const u = View3D.png(); View3D.build(P, mode === '3d' ? sel : [], opt.names); await saveFile(slug() + '-3d.png', new Blob([Uint8Array.from(atob(u.split(',')[1]), c2 => c2.charCodeAt(0))], { type: 'image/png' })); },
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
const tplCards = () => TEMPLATES.map((T, k) => `<button class="tpl" data-tpl="${k}">${thumb(newProject(T), { names: false })}<b>${T.n}</b><span>${T.d}</span></button>`).join('') + `<button class="tpl" data-tpl="">${thumb(newProject(null))}<b>Palco vazio</b><span>8 por 6 metros, para montar do zero</span></button>`;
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
function start3d() { const r = View3D.init($('#v3d'), { view(th, ph) { $('#cube .cu').style.transform = `rotateX(${ph * 180 / Math.PI - 90}deg) rotateY(${-th * 180 / Math.PI}deg)`; pop(); }, select(id, sh) { o3 = null; select(!id ? [] : sh ? (sel.includes(id) ? sel : [...sel, id]) : sel.includes(id) ? sel : [id]); }, drag(dx, dy) { moving = true; o3 ??= live().map(i => ({ i, x: i.x, y: i.y })); const st = opt.snap ? 10 : 1; o3.forEach(q => { q.i.x = Math.round((q.x + dx) / st) * st; q.i.y = Math.round((q.y + dy) / st) * st; }); View3D.build(P, sel, opt.names); }, drop() { moving = false; if (o3) { o3 = null; commit(true); } } }); if (!r) toast('Este navegador não abre a vista 3D. O mapa 2D funciona normalmente.'); return r; }
function setMode(v) { if (v === '3d' && !start3d()) return; mode = v; document.body.dataset.mode = v; $('#m2').setAttribute('aria-pressed', v === '2d'); $('#m3').setAttribute('aria-pressed', v === '3d'); drawStage(); if (v === '3d') { View3D.size(); View3D.fit(P); } }
$('#m2').onclick = () => setMode('2d'); $('#m3').onclick = () => setMode('3d');
let quer = null; // o que a pessoa ia fazer quando pedimos para entrar na conta
function route() {
  const h = location.hash.slice(1), was = document.body.dataset.view; let v = null, ed = h === 'editor';
  if (ed && Conta.on && !Conta.user) { quer ??= {}; if (Conta.known) { history.replaceState(null, '', Conta.jaEntrou() ? '#entrar' : '#cadastro'); return route(); } v = 'espera'; } else if (!ed) v = Conta.tela(h);
  document.body.dataset.view = v ? 'conta' : ed ? 'editor' : 'site'; if (v || !ed) $$('dialog[open]').forEach(d => d.close()); if (v) return Conta.desenha(v);
  if (ed && was !== 'editor') { scrollTo(0, 0); fit(); if (mode === '3d') View3D.size(); } else if (!ed && was !== 'site') { const el = document.getElementById(h); el && $('#site').contains(el) ? el.scrollIntoView() : scrollTo(0, 0); }
}
function go(h) { if (location.hash !== '#' + h) location.hash = h; route(); }

/* ---------- ligação com a conta ---------- */
function troca(Q) { P = Q; store.cur = P.id; undo = []; redo = []; sel = []; snap = pack(); paint(); }
const ganchos = {
  store: () => store, grava, toast, go, rota: route, status(t) { $('#saved').textContent = t; },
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
    if (q || ['entrar', 'cadastro', 'recuperar', 'codigo', 'nova-senha', 'editor'].includes(h)) { go('editor'); if (!Object.keys(store.list).length) $('#dnew').showModal(); } else route();
  },
  recebe(id, d) { if (!okProject(d)) return false; const c2 = clean(d); c2.id = id; store.list[id] = c2; return true; },
  mudou(ids) { if (ids.includes(P.id) || !store.list[P.id]) troca(store.list[P.id] || recente() || newProject(TEMPLATES[0])); if ($('#dproj').open) projects(); },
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
  const X = newProject(TEMPLATES[1]); $('#demo').innerHTML = thumb(X, { tags: true }); $('#demol').innerHTML = X.ch.map((c2, k) => `<tr><td class="no">${k + 1}</td><td>${esc(c2.n)}</td><td>${esc(c2.mic)}</td></tr>`).join('');
  $('#count').textContent = Object.keys(ITEMS).length; setTab('palco'); route(); paint(); document.body.classList.toggle('com-conta', Conta.on); $('#saved').textContent = Conta.on ? '' : 'Salvo neste navegador'; Conta.init(ganchos);
}
window.claude?.hot?.snapshot?.(() => ({ P }));
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
window.MPO = { get P() { return P; }, pdf, newProject, start3d };
}

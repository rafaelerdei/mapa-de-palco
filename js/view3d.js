// Vista 3D: monta a cena com os modelos de itens/m, os mesmos que geraram as fotos do mapa.
const View3D = (() => {
  let R, scene, cam, root, host, cb = {}, tgt, th = .5, ph = .95, dist = 1100, ok = null, last = '';
  const mats = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: .8, metalness: 0, envMapIntensity: .3 }));
  const box = new Map();
  const geo = (k, f) => { if (!box.has(k)) box.set(k, f()); return box.get(k); };
  const caixa = (x, y, z, w, h, d, c) => { const m = new THREE.Mesh(geo('b', () => new THREE.BoxGeometry(1, 1, 1)), mat(c)); m.scale.set(w, h, d); m.position.set(x, y + h / 2, z); return m; };

  /* ---------- modelos ---------- */
  // Arquivo: tamanho do cabeçalho, cabeçalho JSON com os materiais e, para cada um, posições, normais e índices
  const mod = new Map(); let refaz = 0;
  const pinturas = {}, pintura = g => pinturas[[g.c, g.m, g.r, g.a]] ??= new THREE.MeshStandardMaterial({ color: new THREE.Color(g.c).convertSRGBToLinear(), metalness: g.m * .9, roughness: Math.max(.16, g.r), transparent: g.a < 1, opacity: g.a < 1 ? Math.max(.22, g.a) : 1, depthWrite: g.a >= 1, side: THREE.DoubleSide, envMapIntensity: g.m > .5 ? 1.15 : .55 });
  function modelo(id) {
    let q = mod.get(id); if (q) return q; q = { g: null }; mod.set(id, q);
    q.p = fetch(`itens/m/${id}.bin`).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(buf => {
      const n = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))); let o = 4 + n; const ate4 = v => v + (4 - v % 4) % 4;
      q.g = H.map(h => { const g = new THREE.BufferGeometry(), P = new Int16Array(buf, o, h.v * 3), N = new Int8Array(buf, o + h.v * 6, h.v * 4); o = ate4(o + h.v * 10); const I = h.g ? new Uint32Array(buf, o, h.i) : new Uint16Array(buf, o, h.i); o = ate4(o + h.i * (h.g ? 4 : 2));
        const pos = new Float32Array(P.length); for (let k = 0; k < P.length; k++) pos[k] = P[k] / ESC; g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(N, 4), 3, 0, true)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return { g, m: pintura(h) }; });
    }).catch(() => { mod.delete(id); });
    q.p.then(() => { clearTimeout(refaz); refaz = setTimeout(() => ult && build(...ult), 30); }); return q;
  }
  const ESC = 20; // unidades por cm no arquivo
  const pronto = P => Promise.all([...new Set(P.items.map(i => i.t))].filter(t => !ITEMS[t].txt).map(t => modelo(t).p));
  function label(txt) {
    const cv = document.createElement('canvas'), x = cv.getContext('2d'); x.font = '700 40px Montserrat, Arial';
    const wd = Math.ceil(x.measureText(txt).width) + 36; cv.width = wd; cv.height = 68; x.font = '700 40px Montserrat, Arial';
    x.fillStyle = '#000000'; x.fillRect(0, 0, wd, 68); x.fillStyle = '#ffca06'; x.fillText(txt, 18, 50);
    const tx = new THREE.CanvasTexture(cv); tx.minFilter = THREE.LinearFilter; tx.encoding = THREE.sRGBEncoding;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false })); sp.scale.set(wd * .3, 20, 1); sp.renderOrder = 9; return sp;
  }
  function init(el, callbacks) {
    if (ok !== null) return ok;
    host = el; cb = callbacks;
    try {
      R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) { return ok = false; }
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputEncoding = THREE.sRGBEncoding;
    host.append(R.domElement); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, 10, 9000); tgt = new THREE.Vector3(0, 40, 0);
    { // ambiente de estúdio para os metais terem o que refletir
      const sc = new THREE.Scene(), L = (x, y, z, w, h, v) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(v, v, v), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); sc.add(m); };
      sc.background = new THREE.Color(.2, .2, .21); L(0, 9, 0, 10, 10, 2.2); L(-9, 4, 5, 6, 8, 1.8); L(9, 3, 4, 4, 8, 1.1); L(0, 3, -10, 12, 3, .8); L(0, -9, 0, 20, 20, .12);
      const pm = new THREE.PMREMGenerator(R); scene.environment = pm.fromScene(sc, .03).texture; pm.dispose();
    }
    scene.add(new THREE.HemisphereLight('#ffffff', '#6a6a6a', .3));
    const sun = new THREE.DirectionalLight('#fff', .62); sun.position.set(-600, 1300, 800); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -1300, right: 1300, top: 1300, bottom: -1300, far: 4000 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.5; scene.add(sun);
    root = new THREE.Group(); scene.add(root);
    const ro = new ResizeObserver(size); ro.observe(host); events(); return ok = true;
  }
  function size() { const r = host.getBoundingClientRect(); if (!r.width) return; R.setSize(r.width, r.height); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); draw(); }
  function draw() {
    cam.position.set(tgt.x + dist * Math.sin(ph) * Math.sin(th), tgt.y + dist * Math.cos(ph), tgt.z + dist * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); R.render(scene, cam); cb.view && cb.view(th, ph);
  }
  function fit(P) { th = -.42; ph = .98; tgt.set(0, 30, 0); dist = Math.max(P.stage.w * 2.25 / Math.min(1.5, cam.aspect || 1), P.stage.d * 2.8, 700); draw(); }
  let ult = null;
  function build(P, sel = [], names = true) {
    ult = [P, sel, names];
    root.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } else if (o.geometry && o.geometry.type === 'ExtrudeGeometry') o.geometry.dispose(); });
    root.clear(); const { w: SW, d: SD } = P.stage;
    const sh = new THREE.Shape(stagePoly(P.stage).map(v => new THREE.Vector2(v[0], -(v[1] - SD / 2))));
    const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 90, bevelEnabled: false }), [mat('#e2e2e0'), mat('#161616')]);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -90; floor.receiveShadow = true; root.add(floor);
    // faixa amarela na borda da frente
    if (P.stage.shape !== 'arco') (P.stage.shape === 'pass' ? [[-SW / 2, -100], [100, SW / 2]] : [[-SW / 2, SW / 2]]).forEach(q => root.add(caixa((q[0] + q[1]) / 2, -14, SD / 2 + 1, q[1] - q[0], 14, 3, Y)));
    const line = new THREE.Group(); for (let x = -SW / 2 + 100; x < SW / 2; x += 100) line.add(caixa(x, 0, 0, 1, .3, SD, '#c4c4c2')); for (let z = 100; z < SD; z += 100) line.add(caixa(0, 0, z - SD / 2, SW, .3, 1, '#c4c4c2')); root.add(line);
    for (const i of P.items) {
      const T = ITEMS[i.t], g = new THREE.Group(), inn = new THREE.Group(); q0 = T.txt ? null : modelo(i.t); if (q0 && q0.g) q0.g.forEach(q => inn.add(new THREE.Mesh(q.g, q.m))); else if (!T.txt) inn.add(caixa((T.bb[0] + T.bb[2]) / 2, 0, (T.bb[1] + T.bb[3]) / 2, T.w, T.h, T.d, '#8c8c8a'));
      if (i.w) inn.scale.set(i.w / T.w, i.h / T.h, i.d / T.d); if (i.fx) inn.scale.x *= -1;
      g.add(inn); g.rotation.y = -i.r * Math.PI / 180; g.position.set(i.x, i.t === 'praticavel' || T.f ? 0 : baseY(P, i), i.y - SD / 2);
      if (T.txt || (names && i.label && !T.pt)) { const q = label(i.label || 'Texto'); q.position.y = (i.h || T.h) + 24; g.add(q); }
      if (sel.includes(i.id)) { const [x0, z0, x1, z1] = T.bb, f = (i.fx ? -1 : 1) * (i.w ? i.w / T.w : 1), f2 = i.w ? i.d / T.d : 1, e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(Math.abs((x1 - x0) * f) + 10, 3, (z1 - z0) * f2 + 10)), new THREE.LineBasicMaterial({ color: '#7850b3' })); e.position.set((x0 + x1) / 2 * f, 3, (z0 + z1) / 2 * f2); g.add(e); }
      g.userData.id = i.id; root.add(g);
    }
    root.traverse(o => { if (o.isMesh) { o.castShadow = o !== floor; o.receiveShadow = true; } });
    draw();
  }
  // Durante o arraste só a posição muda, sem montar a cena de novo
  function move(P, its) { for (const i of its) { const g = root.children.find(q => q.userData.id === i.id); if (g) g.position.set(i.x, i.t === 'praticavel' || ITEMS[i.t].f ? 0 : baseY(P, i), i.y - P.stage.d / 2); } draw(); }
  function baseY(P, i) {
    let y = 0;
    for (const q of P.items) if (q.t === 'praticavel' && q.id !== i.id) {
      const a = -q.r * Math.PI / 180, dx = i.x - q.x, dy = i.y - q.y, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a), T = ITEMS.praticavel;
      if (Math.abs(lx) <= (q.w || T.w) / 2 && Math.abs(ly) <= (q.d || T.d) / 2) y = Math.max(y, q.h || T.h);
    } return y;
  }
  function raio(e) { const r = host.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), rc = new THREE.Raycaster(); rc.setFromCamera(v, cam); return rc; }
  const chao = rc => rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), new THREE.Vector3());
  function pick(e) {
    const rc = raio(e);
    const hit = rc.intersectObjects(root.children, true).filter(h => h.object.isMesh)[0]; let o = hit && hit.object; while (o && !o.userData.id) o = o.parent;
    return { id: o && o.userData.id, f: chao(rc) };
  }
  function events() {
    const el = R.domElement, pt = new Map(); let g = null, pd = 0; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, c2] = [...pt.values()]; pd = Math.hypot(a[0] - c2[0], a[1] - c2[1]); g = null; return; } const q = pick(e); cb.select(q.id, e.shiftKey); g = { id: q.id, f: q.f, x: e.clientX, y: e.clientY, pan: e.button === 2 }; });
    el.addEventListener('pointermove', e => {
      if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]);
      if (pt.size === 2) { const [a, c2] = [...pt.values()], d = Math.hypot(a[0] - c2[0], a[1] - c2[1]); dist = Math.min(4500, Math.max(250, dist * pd / d)); pd = d; return draw(); }
      if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (g.id && g.f) { const f = chao(raio(e)); if (f && Math.abs(dx) + Math.abs(dy) > 3) { cb.drag(f.x - g.f.x, f.z - g.f.z); } return; }
      g.x = e.clientX; g.y = e.clientY;
      if (g.pan) { const k = dist / 900; tgt.x -= (dx * Math.cos(th) + dy * Math.sin(th)) * k; tgt.z -= (dy * Math.cos(th) - dx * Math.sin(th)) * k; } else { th -= dx * .007; ph = Math.min(1.5, Math.max(.05, ph - dy * .006)); } draw();
    });
    const up = e => { pt.delete(e.pointerId); if (g && g.id) cb.drop(); g = null; }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY > 0 ? 1.1 : 1 / 1.1); }, { passive: false });
  }
  function zoom(f) { dist = Math.min(4500, Math.max(250, dist * f)); draw(); }
  function png(wd = 2400, ht = 1500, bg = '#ffffff') {
    const r = host.getBoundingClientRect(), pr = R.getPixelRatio(); R.setPixelRatio(1); R.setSize(wd, ht, false); cam.aspect = wd / ht; cam.updateProjectionMatrix();
    scene.background = bg ? new THREE.Color(bg) : null; draw(); const u = R.domElement.toDataURL('image/png'); scene.background = null; R.setPixelRatio(pr); R.setSize(r.width || 1, r.height || 1); cam.aspect = (r.width || 1) / (r.height || 1); cam.updateProjectionMatrix(); draw(); return u;
  }
  // Retângulo que o item ocupa na tela (para posicionar o menu)
  function rect(id) {
    const g = root && root.children.find(q => q.userData.id === id); if (!g) return null; const bx = new THREE.Box3(); g.updateMatrixWorld(true); g.traverse(o => o.isMesh && bx.expandByObject(o)); if (bx.isEmpty()) return null; const r = host.getBoundingClientRect(), a = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) { const q = new THREE.Vector3(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z).project(cam), x = (q.x + 1) / 2 * r.width, y = (1 - q.y) / 2 * r.height; a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); } return a;
  }
  const at = (x, y) => chao(raio({ clientX: x, clientY: y }));
  function look(a, e) { th = a; ph = e; draw(); }
  return { pronto, move, rect, at, look, init, build, fit, zoom, png, size, view(a, e, d, x = 0, z = 0) { th = a; ph = e; dist = d; tgt.set(x, 30, z); draw(); } };
})();

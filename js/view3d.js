// Vista 3D: monta a cena a partir das mesmas peças da biblioteca.
const View3D = (() => {
  let R, scene, cam, root, host, cb = {}, tgt, th = .5, ph = .95, dist = 1100, ok = null, last = '';
  const mats = {}, ray = {};
  const mat = c => mats[c] || (mats[c] = new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: .72, metalness: c === B ? .45 : .08 }));
  const box = new Map();
  const geo = (k, f) => { if (!box.has(k)) box.set(k, f()); return box.get(k); };

  const prep = () => { geo('b', () => new THREE.BoxGeometry(1, 1, 1)); geo('c', () => new THREE.CylinderGeometry(1, 1, 1, 28)); };
  function part(q) {
    let m;
    if (q.k === 'b') { m = new THREE.Mesh(geo('b', () => new THREE.BoxGeometry(1, 1, 1)), mat(q.c)); m.scale.set(q.w, q.h, q.d); m.position.set(q.x, q.y + q.h / 2, q.z); }
    if (q.k === 'c') { m = new THREE.Mesh(geo('c', () => new THREE.CylinderGeometry(1, 1, 1, 28)), mat(q.c)); m.scale.set(q.r, q.h, q.r); m.position.set(q.x, q.y + q.h / 2, q.z); }
    if (q.k === 't') { m = new THREE.Mesh(geo('c', () => new THREE.CylinderGeometry(1, 1, 1, 28)), mat(q.c)); m.scale.set(q.r, q.len, q.r); m.position.set(q.x, q.y + q.r, q.z); q.ax === 'x' ? m.rotation.z = Math.PI / 2 : m.rotation.x = Math.PI / 2; }
    if (q.k === 's') { m = new THREE.Mesh(geo('s', () => new THREE.SphereGeometry(1, 18, 14)), mat(q.c)); m.scale.setScalar(q.r); m.position.set(q.x, q.y, q.z); }
    if (q.k === 'l') {
      const a = new THREE.Vector3(...q.a), e = new THREE.Vector3(...q.e), v = e.clone().sub(a);
      m = new THREE.Mesh(geo('c', () => 0), mat(q.c)); m.scale.set(q.th / 2 + .3, v.length(), q.th / 2 + .3);
      m.position.copy(a).add(e).multiplyScalar(.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize());
    }
    if (q.k === 'p') {
      const sh = new THREE.Shape(q.pts.map(v => new THREE.Vector2(v[0], -v[1])));
      m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: q.h, bevelEnabled: false }), mat(q.c)); m.rotation.x = -Math.PI / 2; m.position.y = q.y;
    }
    if (q.k === 'v') { m = new THREE.Mesh(new THREE.ExtrudeGeometry(new THREE.Shape(q.pts.map(a => new THREE.Vector2(...a))), { depth: q.d, bevelEnabled: false }), mat(q.c)); m.position.z = q.z - q.d / 2; }
    if (q.k === 'w') {
      const sh = new THREE.Shape([[-q.d / 2, 0], [q.d / 2, 0], [q.d / 2, q.h], [q.d / 2 - 12, q.h], [-q.d / 2, 9]].map(v => new THREE.Vector2(...v)));
      m = new THREE.Group(); const e = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: q.w, bevelEnabled: false }), mat(q.c));
      e.rotation.y = -Math.PI / 2; e.position.set(q.x + q.w / 2, 0, q.z); m.add(e);
      const g = new THREE.Mesh(geo('b', () => 0), mat(G)), run = q.d - 12, a = Math.atan2(q.h - 9, run);
      g.scale.set(q.w - 10, 1.5, Math.hypot(run, q.h - 9) - 6); g.position.set(q.x, 9 + (q.h - 9) / 2 + .5, q.z - 6); g.rotation.x = -a; m.add(g);
    }
    return m;
  }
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
      prep();
      R = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch (e) { return ok = false; }
    R.setPixelRatio(Math.min(devicePixelRatio, 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.outputEncoding = THREE.sRGBEncoding;
    host.append(R.domElement); scene = new THREE.Scene(); cam = new THREE.PerspectiveCamera(34, 1, 10, 9000); tgt = new THREE.Vector3(0, 40, 0);
    scene.add(new THREE.HemisphereLight('#ffffff', '#6a6a6a', .75));
    const sun = new THREE.DirectionalLight('#fff', .85); sun.position.set(-600, 1300, 800); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
    Object.assign(sun.shadow.camera, { left: -1300, right: 1300, top: 1300, bottom: -1300, far: 4000 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = 1.5; scene.add(sun);
    root = new THREE.Group(); scene.add(root);
    const ro = new ResizeObserver(size); ro.observe(host); events(); return ok = true;
  }
  function size() { const r = host.getBoundingClientRect(); if (!r.width) return; R.setSize(r.width, r.height); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); draw(); }
  function draw() {
    cam.position.set(tgt.x + dist * Math.sin(ph) * Math.sin(th), tgt.y + dist * Math.cos(ph), tgt.z + dist * Math.sin(ph) * Math.cos(th)); cam.lookAt(tgt); R.render(scene, cam); cb.view && cb.view(th, ph);
  }
  function fit(P) { th = -.42; ph = .98; tgt.set(0, 30, 0); dist = Math.max(P.stage.w * 2.25 / Math.min(1.5, cam.aspect || 1), P.stage.d * 2.8, 700); draw(); }
  function build(P, sel = [], names = true) {
    root.traverse(o => { if (o.isSprite) { o.material.map.dispose(); o.material.dispose(); } else if (o.geometry && o.geometry.type === 'ExtrudeGeometry') o.geometry.dispose(); });
    root.clear(); const { w: SW, d: SD } = P.stage;
    const sh = new THREE.Shape(stagePoly(P.stage).map(v => new THREE.Vector2(v[0], -(v[1] - SD / 2))));
    const floor = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 90, bevelEnabled: false }), [mat('#e2e2e0'), mat('#161616')]);
    floor.rotation.x = -Math.PI / 2; floor.position.y = -90; floor.receiveShadow = true; root.add(floor);
    // faixa amarela na borda da frente
    if (P.stage.shape !== 'arco') (P.stage.shape === 'pass' ? [[-SW / 2, -100], [100, SW / 2]] : [[-SW / 2, SW / 2]]).forEach(q => root.add(part(b((q[0] + q[1]) / 2, -14, SD / 2 + 1, q[1] - q[0], 14, 3, Y))));
    const line = new THREE.Group(); for (let x = -SW / 2 + 100; x < SW / 2; x += 100) line.add(part(b(x, 0, 0, 1, .3, SD, '#c4c4c2'))); for (let z = 100; z < SD; z += 100) line.add(part(b(0, 0, z - SD / 2, SW, .3, 1, '#c4c4c2'))); root.add(line);
    for (const i of P.items) {
      const T = ITEMS[i.t], g = new THREE.Group(), inn = new THREE.Group(); T.parts.forEach(q => inn.add(part(q)));
      if (i.w) inn.scale.set(i.w / T.w, i.h / T.h, i.d / T.d); if (i.fx) inn.scale.x *= -1;
      g.add(inn); g.rotation.y = -i.r * Math.PI / 180; g.position.set(i.x, i.t === 'praticavel' || T.f ? 0 : baseY(P, i), i.y - SD / 2);
      if (T.txt || (names && i.label && !['ac', 'regua'].includes(i.t))) { const q = label(i.label || 'Texto'); q.position.y = (i.h || T.h) + 24; g.add(q); }
      if (sel.includes(i.id)) { const [x0, z0, x1, z1] = T.b3, f = (i.fx ? -1 : 1) * (i.w ? i.w / T.w : 1), f2 = i.w ? i.d / T.d : 1, e = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(Math.abs((x1 - x0) * f) + 10, 3, (z1 - z0) * f2 + 10)), new THREE.LineBasicMaterial({ color: '#7850b3' })); e.position.set((x0 + x1) / 2 * f, 3, (z0 + z1) / 2 * f2); g.add(e); }
      g.userData.id = i.id; root.add(g);
    }
    root.traverse(o => { if (o.isMesh) { o.castShadow = o !== floor; o.receiveShadow = true; } });
    draw();
  }
  function baseY(P, i) {
    let y = 0;
    for (const q of P.items) if (q.t === 'praticavel' && q.id !== i.id) {
      const a = -q.r * Math.PI / 180, dx = i.x - q.x, dy = i.y - q.y, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a), T = ITEMS.praticavel;
      if (Math.abs(lx) <= (q.w || T.w) / 2 && Math.abs(ly) <= (q.d || T.d) / 2) y = Math.max(y, q.h || T.h);
    } return y;
  }
  function pick(e) {
    const r = host.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2), rc = new THREE.Raycaster(); rc.setFromCamera(v, cam);
    const f = new THREE.Vector3(); const hitFloor = rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), f);
    const hit = rc.intersectObjects(root.children, true).filter(h => h.object.isMesh)[0]; let o = hit && hit.object; while (o && !o.userData.id) o = o.parent;
    return { id: o && o.userData.id, f: hitFloor ? f : null };
  }
  function events() {
    const el = R.domElement, pt = new Map(); let g = null, pd = 0; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', e => { el.setPointerCapture(e.pointerId); pt.set(e.pointerId, [e.clientX, e.clientY]); if (pt.size === 2) { const [a, c2] = [...pt.values()]; pd = Math.hypot(a[0] - c2[0], a[1] - c2[1]); g = null; return; } const q = pick(e); cb.select(q.id, e.shiftKey); g = { id: q.id, f: q.f, x: e.clientX, y: e.clientY, pan: e.button === 2 }; });
    el.addEventListener('pointermove', e => {
      if (!pt.has(e.pointerId)) return; pt.set(e.pointerId, [e.clientX, e.clientY]);
      if (pt.size === 2) { const [a, c2] = [...pt.values()], d = Math.hypot(a[0] - c2[0], a[1] - c2[1]); dist = Math.min(4500, Math.max(250, dist * pd / d)); pd = d; return draw(); }
      if (!g) return; const dx = e.clientX - g.x, dy = e.clientY - g.y;
      if (g.id && g.f) { const f = pick(e).f; if (f && Math.abs(dx) + Math.abs(dy) > 3) { cb.drag(f.x - g.f.x, f.z - g.f.z); } return; }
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
  // Miniaturas da biblioteca, com um renderizador próprio
  let TR = null; const cache = {};
  function thumb(id) {
    if (cache[id] !== undefined) return cache[id]; if (TR === false) return null;
    try {
      if (!TR) {
        prep(); const r = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); r.setSize(180, 180); r.outputEncoding = THREE.sRGBEncoding;
        const sc = new THREE.Scene(); sc.add(new THREE.HemisphereLight('#ffffff', '#777777', .95)); const d = new THREE.DirectionalLight('#fff', .9); d.position.set(-3, 5, 6); sc.add(d); TR = { r, sc, cam: new THREE.PerspectiveCamera(24, 1, 1, 9000) };
      }
      const T = ITEMS[id], g = new THREE.Group(); T.parts.forEach(q => g.add(part(q))); TR.sc.add(g);
      // de costas para o público não dá para ver as teclas e a tela do retorno: esses giram
      g.rotation.y = ['retorno', 'retornod', 'teclado', 'teclado2', 'synth', 'pianod', 'orgao', 'control', 'piano', 'dj'].includes(id) ? Math.PI : 0; g.updateMatrixWorld(true);
      const bx = new THREE.Box3().setFromObject(g), ce = bx.getCenter(new THREE.Vector3()), dir = new THREE.Vector3(T.top ? .25 : .55, T.top ? .12 : .62, 1).normalize(); TR.cam.position.copy(ce).add(dir.clone().multiplyScalar(1000)); TR.cam.lookAt(ce); TR.cam.updateMatrixWorld();
      let ext = 0; for (let i = 0; i < 8; i++) { const q = new THREE.Vector3(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z).applyMatrix4(TR.cam.matrixWorldInverse); ext = Math.max(ext, Math.abs(q.x), Math.abs(q.y)); }
      TR.cam.position.copy(ce).add(dir.multiplyScalar(ext * 1.04 / Math.tan(12 * Math.PI / 180) + bx.getSize(new THREE.Vector3()).z / 2)); TR.r.render(TR.sc, TR.cam); cache[id] = TR.r.domElement.toDataURL();
      TR.sc.remove(g); g.traverse(o => o.geometry && o.geometry.type === 'ExtrudeGeometry' && o.geometry.dispose()); return cache[id];
    } catch (e) { TR = false; return null; }
  }
  // Retângulo que o item ocupa na tela (para posicionar o menu)
  function rect(id) {
    const g = root && root.children.find(q => q.userData.id === id); if (!g) return null; const bx = new THREE.Box3(); g.updateMatrixWorld(true); g.traverse(o => o.isMesh && bx.expandByObject(o)); if (bx.isEmpty()) return null; const r = host.getBoundingClientRect(), a = [1e9, 1e9, -1e9, -1e9];
    for (let i = 0; i < 8; i++) { const q = new THREE.Vector3(i & 1 ? bx.max.x : bx.min.x, i & 2 ? bx.max.y : bx.min.y, i & 4 ? bx.max.z : bx.min.z).project(cam), x = (q.x + 1) / 2 * r.width, y = (1 - q.y) / 2 * r.height; a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); } return a;
  }
  const at = (x, y) => pick({ clientX: x, clientY: y }).f;
  function look(a, e) { th = a; ph = e; draw(); }
  return { thumb, rect, at, look, init, build, fit, zoom, png, size, view(a, e, d, x = 0, z = 0) { th = a; ph = e; dist = d; tgt.set(x, 30, z); draw(); } };
})();

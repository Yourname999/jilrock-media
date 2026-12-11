/* JILROCK OS · GALLERY.EXE · winter courtyard gallery with a rigged character (three r128 global build) */
window.JLGame = function (o) {
  const T = THREE, box = o.box, W = o.W, CDN = o.CDN, q = s => box.querySelector(s);
  const cv = q('canvas'), hint = q('.gh'), btn = q('.go2'), jb = q('.gj'), joy = q('.joy'), knob = joy.firstElementChild;
  let alive = true, gv = null; const offs = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); offs.push(() => el.removeEventListener(ev, fn, opt)); };
  const INK = 0x10110E, IVORY = 0xEEEEE4, LIME = 0xC8FF16, SNOW = 0xF6F7FA;
  const rd = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  rd.setPixelRatio(Math.min(2, devicePixelRatio || 1)); rd.outputEncoding = T.sRGBEncoding;
  const ANI = Math.min(8, rd.capabilities.getMaxAnisotropy());
  const sc = new T.Scene(), sky = new T.Color(o.blue || '#182BFF'); sc.background = sky; sc.fog = new T.Fog(sky, 22, 105);
  const cam = new T.PerspectiveCamera(60, 1, .1, 200);
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; rd.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 56; cam.updateProjectionMatrix(); };
  size(); on(window, 'resize', size); on(window, 'orientationchange', () => setTimeout(size, 250));
  sc.add(new T.HemisphereLight(0xffffff, 0x8d99dd, .95)); { const d = new T.DirectionalLight(0xffffff, .6); d.position.set(8, 14, 6); sc.add(d); }
  const lam = c => new T.MeshLambertMaterial({ color: c }), bas = c => new T.MeshBasicMaterial({ color: c });
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = ANI; return t; };

  /* ---------- world ---------- */
  const HX = 16, HZ = 22, WH = 6.2, COL = [], SOLID = [];
  { const gr = new T.Mesh(new T.PlaneGeometry(600, 600), new T.MeshBasicMaterial({ color: sky, fog: false })); gr.rotation.x = -Math.PI / 2; sc.add(gr);
    const g1 = new T.GridHelper(240, 120, IVORY, IVORY); g1.material.transparent = true; g1.material.opacity = .16; g1.position.y = .01; sc.add(g1);
    const g2 = new T.GridHelper(240, 12, IVORY, IVORY); g2.material.transparent = true; g2.material.opacity = .4; g2.position.y = .012; sc.add(g2);
    const ax = (c, a, b) => { const l = new T.Mesh(new T.BoxGeometry(a ? 240 : .035, .02, b ? 240 : .035), bas(c)); l.position.y = .02; sc.add(l); }; ax(0xFF3352, 1, 0); ax(0x8BDC00, 0, 1); }
  const block = (x, z, w, d, h, c, solid, cap) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, h / 2, z); sc.add(m);
    if (cap) { const s = new T.Mesh(new T.BoxGeometry(w + .16, .16, d + .16), lam(0xffffff)); s.position.set(x, h + .08, z); sc.add(s); }
    if (solid) { COL.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2]); SOLID.push(m); } return m; };
  const wall = (x, z, w, d) => { block(x, z, w, d, WH, IVORY, 1, 0); const b = new T.Mesh(new T.BoxGeometry(w + .04, .5, d + .04), lam(INK)); b.position.set(x, .25, z); sc.add(b); };
  wall(0, -HZ - .3, HX * 2 + 1.2, .6); wall(0, HZ + .3, HX * 2 + 1.2, .6); wall(-HX - .3, 0, .6, HZ * 2); wall(HX + .3, 0, .6, HZ * 2);
  wall(0, 7, 9, .5); wall(0, -7, 9, .5);
  /* primitives on plinths, like a default scene */
  const SPIN = [], edge = new T.LineBasicMaterial({ color: INK });
  [[-9.5, -14, new T.ConeGeometry(.6, 1.2, 16)], [9.5, -14, new T.TorusGeometry(.5, .2, 10, 24)], [-9.5, 0, new T.IcosahedronGeometry(.7, 1)], [9.5, 0, new T.CylinderGeometry(.5, .5, 1.1, 16)], [-9.5, 14, new T.TorusKnotGeometry(.42, .14, 64, 8)], [9.5, 14, new T.OctahedronGeometry(.75)]].forEach(p => {
    block(p[0], p[1], 1, 1, .9, IVORY, 1, 0); const m = new T.Mesh(p[2], new T.MeshLambertMaterial({ color: 0xb9b9b9, flatShading: true })); m.position.set(p[0], 2, p[1]); m.add(new T.LineSegments(new T.WireframeGeometry(p[2]), edge)); sc.add(m); SPIN.push(m); });
  /* benches */
  [[-9.5, 7, 0], [9.5, 7, 0], [-9.5, -7, 0], [9.5, -7, 0]].forEach(p => { block(p[0], p[1], .9, 2.6, .5, 0x2a2c33, 1, 0); });
  /* plinth with the GALLERY.exe cube */
  block(0, 0, 1.3, 1.3, 1, IVORY, 1, 0); { const b = new T.Mesh(new T.BoxGeometry(1.34, .12, 1.34), lam(INK)); b.position.set(0, .06, 0); sc.add(b); }
  const cube = new T.Mesh(new T.BoxGeometry(.8, .8, .8), bas(LIME)); cube.position.set(0, 1.85, 0); cube.add(new T.LineSegments(new T.EdgesGeometry(cube.geometry), new T.LineBasicMaterial({ color: 0xFF8A00 }))); sc.add(cube);
  /* ---------- film windows on the walls ---------- */
  const PW = 2.6, PH = 5.06, PY = 3.05, SL = [];
  [[7.26, 0], [6.74, Math.PI], [-6.74, 0], [-7.26, Math.PI]].forEach(a => [-2.2, 2.2].forEach(x => SL.push([a[1] ? -x : x, a[0], a[1]])));
  [14, 7, 0, -7, -14].forEach(z => SL.push([-HX + .01, z, Math.PI / 2])); [14, 7, 0, -7, -14].forEach(z => SL.push([HX - .01, z, -Math.PI / 2]));
  const P = W.slice(0, SL.length).map((w, k) => { const c = document.createElement('canvas'); c.width = 360; c.height = 700; const x = c.getContext('2d'), tex = new T.CanvasTexture(c), img = new Image(); img.crossOrigin = 'anonymous'; tex.encoding = T.sRGBEncoding; tex.anisotropy = ANI;
    const paint = src => { x.fillStyle = '#10110E'; x.fillRect(0, 0, 360, 700); x.fillStyle = '#EEEEE4'; x.fillRect(4, 4, 352, 692); x.fillStyle = '#d6d6cb'; x.fillRect(8, 8, 344, 44); x.fillStyle = '#10110E'; x.fillRect(8, 52, 344, 3);
      x.font = '900 26px Archivo, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('▶ ' + w.t, 18, 31); x.font = '700 18px JetBrains Mono, monospace'; x.textAlign = 'right'; x.fillText(w.n || '', 342, 31);
      if (src) { const sw = src.videoWidth || src.width, sh = src.videoHeight || src.height; if (sw) { const r = Math.max(344 / sw, 637 / sh), dw = sw * r, dh = sh * r; x.save(); x.beginPath(); x.rect(8, 55, 344, 637); x.clip(); x.drawImage(src, 8 + (344 - dw) / 2, 55 + (637 - dh) / 2, dw, dh); x.restore(); } }
      tex.needsUpdate = true; };
    paint(); img.onload = () => paint(img); img.src = CDN + w.k + '.jpg';
    const s = SL[k], nx = Math.sin(s[2]), nz = Math.cos(s[2]), m = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ map: tex }));
    m.position.set(s[0] + nx * .03, PY, s[1] + nz * .03); m.rotation.y = s[2]; sc.add(m);
    return { w, m, paint, img, fx: s[0] + nx * 2.4, fz: s[1] + nz * 2.4 }; });
  const sign = (txt, sub, w, h, x, y, z, ry, bg) => { const t = ctex(1024, Math.round(1024 * h / w), (c, cvs) => { const H = cvs.height; c.fillStyle = '#10110E'; c.fillRect(0, 0, 1024, H); c.fillStyle = bg; c.fillRect(8, 8, 1008, H - 16); c.fillStyle = '#d6d6cb'; c.fillRect(8, 8, 1008, 70); c.fillStyle = '#10110E'; c.fillRect(8, 78, 1008, 5);
      c.font = '900 40px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(sub, 30, 45); c.font = '900 ' + Math.round(H * .34) + 'px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText(txt, 512, 83 + (H - 91) / 2, 940); });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; sc.add(m); return m; };
  const contact = sign('CONTACT ↗', '✉ CONTACT', 8, 4, 0, 3.2, -HZ + .03, 0, '#C8FF16');
  sign('JILROCK', '▣ GALLERY.EXE', 10, 4, 0, 3.2, HZ - .03, Math.PI, '#EEEEE4');

  /* ---------- snow, footprints, shadow ---------- */
  const SN = 1300, sp = new Float32Array(SN * 3), sv = new Float32Array(SN); for (let k = 0; k < SN; k++) { sp[k * 3] = (Math.random() - .5) * 44; sp[k * 3 + 1] = Math.random() * 20; sp[k * 3 + 2] = (Math.random() - .5) * 44; sv[k] = .9 + Math.random() * 1.3; }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const flake = ctex(32, 32, x => { x.fillStyle = '#fff'; x.beginPath(); x.arc(16, 16, 13, 0, 7); x.fill(); });
  const snow = new T.Points(sg, new T.PointsMaterial({ map: flake, size: .16, sizeAttenuation: true, transparent: true, alphaTest: .4, color: 0xffffff, fog: false })); snow.frustumCulled = false; sc.add(snow);
  const fpm = new T.PlaneGeometry(.2, .36), FP = []; for (let k = 0; k < 36; k++) { const m = new T.Mesh(fpm, new T.MeshBasicMaterial({ color: 0x8f9bd0, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .025; m.visible = false; sc.add(m); FP.push(m); }
  let fpi = 0, fpd = 0, fps = 1;
  const shadow = new T.Mesh(new T.PlaneGeometry(1.5, 1.5), new T.MeshBasicMaterial({ map: ctex(64, 64, x => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(20,26,80,.55)'); g.addColorStop(1, 'rgba(20,26,80,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }), transparent: true, depthWrite: false })); shadow.rotation.x = -Math.PI / 2; shadow.position.y = .03; sc.add(shadow);

  /* ---------- character ---------- */
  const me = new T.Group(); me.position.set(0, 0, 17); me.rotation.y = Math.PI; sc.add(me);
  let mixer = null, A = {}, ready = false, emote = null, eW = 0;
  const WALK = 1.6, RUN = 5.6, RUNCLIP = 6.46, WALKCLIP = 1.5;
  Promise.all([new Promise((ok, no) => new T.GLTFLoader().load(o.base + 'xbot.glb', ok, e => { if (e.total) hint.textContent = 'LOADING ' + Math.round(e.loaded / e.total * 100) + '%'; }, no)), fetch(o.base + 'anims.json').then(r => r.json())]).then(r => { if (!alive) return;
    const g = r[0].scene, body = new T.MeshLambertMaterial({ color: 0x7d7d7d, skinning: true }), joints = body;
    g.traverse(m => { if (m.isMesh) { m.frustumCulled = false; m.material = /joint/i.test(m.material.name || m.name) ? joints : body; } }); me.add(g);
    { const B = {}; g.traverse(b => { if (b.isBone) B[b.name.replace('mixamorig', '')] = b; });
      const cm = c => new T.MeshBasicMaterial({ color: c, depthTest: false, transparent: true }), Y = cm(0xFFD400), Lc = cm(0xFF3352), Rc = cm(0x2F7BFF);
      const ring = (bn, r, y, mat, sq, tilt) => { const b = B[bn]; if (!b) return; const m = new T.Mesh(new T.TorusGeometry(r, sq ? 1.1 : .9, 4, sq ? 4 : 28), mat); m.rotation.x = Math.PI / 2 + (tilt || 0); if (sq) m.rotation.z = Math.PI / 4; m.position.y = y; m.renderOrder = 9; m.frustumCulled = false; b.add(m); };
      ring('Hips', 30, 0, Y); ring('Spine1', 24, 0, Y); ring('Spine2', 27, 4, Y); ring('Neck', 10, 2, Y); ring('Head', 17, 24, Y);
      [['Left', Lc], ['Right', Rc]].forEach(a => { const n = a[0], c = a[1]; ring(n + 'Shoulder', 8, 6, c); ring(n + 'Arm', 10, 13, c); ring(n + 'ForeArm', 8, 13, c); ring(n + 'Hand', 11, 5, c, 1); ring(n + 'UpLeg', 14, 20, c); ring(n + 'Leg', 10, 20, c); ring(n + 'Foot', 15, 8, c, 1, -.9); });
      const root = new T.Mesh(new T.TorusGeometry(.78, .012, 4, 48), cm(0xFFD400)); root.rotation.x = Math.PI / 2; root.position.y = .04; root.renderOrder = 9; me.add(root);
      [0, 1, 2, 3].forEach(k => { const t = new T.Mesh(new T.ConeGeometry(.09, .2, 3), Y); t.rotation.x = Math.PI / 2; t.scale.z = .15; const a = k * Math.PI / 2; t.position.set(Math.sin(a) * .95, .04, Math.cos(a) * .95); t.rotation.z = -a; t.renderOrder = 9; me.add(t); }); }
    mixer = new T.AnimationMixer(g);
    Object.keys(r[1]).forEach(k => { const c = r[1][k], clip = new T.AnimationClip(k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); A[k] = mixer.clipAction(clip); });
    ['idle', 'walk', 'run'].forEach(k => { A[k].play(); A[k].setEffectiveWeight(k === 'idle' ? 1 : 0); });
    ['jump', 'wave'].forEach(k => { if (A[k]) { A[k].setLoop(T.LoopOnce, 1); A[k].clampWhenFinished = true; } }); A.jump.timeScale = 1.5;
    mixer.addEventListener('finished', () => { emote = null; });
    ready = true; hint.textContent = 'LEFT THUMB: MOVE  ·  RIGHT THUMB: LOOK'; hint.classList.add('tip'); jb.hidden = false; play('wave');
  }).catch(() => { hint.textContent = 'COULD NOT LOAD'; });
  const play = k => { if (!ready || emote || !A[k]) return; emote = A[k]; emote.reset().setEffectiveWeight(1).play(); };

  /* ---------- input ---------- */
  let jx = 0, jy = 0, yaw = 0, pitch = .2, mvId = null, lkId = null, mo = null, lk = null, moved = false; const keys = {};
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  const tap = e => { const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); ray.far = 30;
    const h = ray.intersectObjects(P.map(p => p.m).concat(contact, SOLID))[0]; if (!h) return; if (h.object === contact) return o.onContact(); };
  on(cv, 'pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} const r = cv.getBoundingClientRect(), left = e.pointerType !== 'mouse' && e.clientX - r.left < r.width * .5;
    const d = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 };
    if (left && mvId === null) { mvId = e.pointerId; mo = d; joy.hidden = false; joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; knob.style.transform = ''; }
    else if (lkId === null) { lkId = e.pointerId; lk = d; lk.px = e.clientX; lk.py = e.clientY; } });
  on(cv, 'pointermove', e => { if (e.pointerId === mvId) { let dx = (e.clientX - mo.x) / 48, dy = (e.clientY - mo.y) / 48; const m = Math.hypot(dx, dy); mo.far = Math.max(mo.far, m * 48); if (m > 1) { dx /= m; dy /= m; } jx = dx; jy = dy; knob.style.transform = `translate(${dx * 30}px,${dy * 30}px)`; }
    else if (e.pointerId === lkId) { yaw -= (e.clientX - lk.px) * .0062; pitch = Math.max(-.12, Math.min(1.05, pitch + (e.clientY - lk.py) * .0045)); lk.px = e.clientX; lk.py = e.clientY; lk.far = Math.max(lk.far, Math.hypot(e.clientX - lk.x, e.clientY - lk.y)); } });
  const up = e => { let d = null; if (e.pointerId === mvId) { d = mo; mvId = null; jx = jy = 0; joy.hidden = true; } else if (e.pointerId === lkId) { d = lk; lkId = null; } if (d && e.type === 'pointerup' && d.far < 9 && performance.now() - d.t < 350) tap(e); };
  on(cv, 'pointerup', up); on(cv, 'pointercancel', up);
  on(window, 'keydown', e => { const k = e.key.toLowerCase(); keys[k] = 1; if (k === ' ') { e.preventDefault(); play('jump'); } if ((k === 'e' || k === 'enter') && near === 'contact') btn.click(); });
  on(window, 'keyup', e => { keys[e.key.toLowerCase()] = 0; });
  jb.onclick = () => play('jump');

  /* ---------- loop ---------- */
  let near = null, last = performance.now(), spd = 0, dist = 5.8, tm = 0, w = { idle: 1, walk: 0, run: 0 };
  btn.onclick = () => { if (near === 'contact') o.onContact(); };
  const tgt = new T.Vector3(), dir = new T.Vector3(), lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  const loop = now => { if (!alive) return; requestAnimationFrame(loop); const dt = Math.min(.05, (now - last) / 1000); last = now; tm += dt; if (document.hidden) return;
    let ix = jx + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0), iy = jy + ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
    let mag = Math.min(1, Math.hypot(ix, iy)); if (mag < .12) mag = 0;
    if (mag && hint.classList.contains('tip') && !hint._t) hint._t = setTimeout(() => { hint.hidden = true; }, 1600);
    const want = !mag ? 0 : mag < .55 ? WALK : WALK + (RUN - WALK) * Math.min(1, (mag - .55) / .35); spd += (want - spd) * Math.min(1, dt * 9);
    if (mag) { if (lkId === null) yaw -= ix / Math.max(mag, .3) * mag * 1.25 * dt;
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), mx = (rx * ix - fx * iy), mz = (rz * ix - fz * iy), l = Math.hypot(mx, mz) || 1;
      me.rotation.y = lerpA(me.rotation.y, Math.atan2(mx, mz), Math.min(1, dt * 11)); }
    if (spd > .02) { const px = me.position.x, pz = me.position.z; let x = px + Math.sin(me.rotation.y) * spd * dt, z = pz + Math.cos(me.rotation.y) * spd * dt; const R = .42;
      for (let k = 0; k < COL.length; k++) { const c = COL[k], cx = Math.max(c[0], Math.min(c[1], x)), cz = Math.max(c[2], Math.min(c[3], z)), dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if (d2 < R * R) { if (d2 > 1e-6) { const d = Math.sqrt(d2); x = cx + dx / d * R; z = cz + dz / d * R; } else { x = px; z = pz; } } }
      x = Math.max(-HX + R, Math.min(HX - R, x)); z = Math.max(-HZ + R, Math.min(HZ - R, z)); const st = Math.hypot(x - px, z - pz); me.position.x = x; me.position.z = z;
      fpd += st; if (fpd > (spd > 3 ? 1.05 : .6)) { fpd = 0; fps = -fps; const f = FP[fpi++ % FP.length], a = me.rotation.y; f.position.x = x + Math.cos(a) * .14 * fps; f.position.z = z - Math.sin(a) * .14 * fps; f.rotation.z = a;  } }
    for (let k = 0; k < FP.length; k++) { const f = FP[k]; if (f.visible) { f.material.opacity -= dt * .07; if (f.material.opacity <= 0) f.visible = false; } }
    shadow.position.x = me.position.x; shadow.position.z = me.position.z;
    if (mixer) { const tw = { idle: Math.max(0, 1 - spd / 1.2), run: Math.max(0, Math.min(1, (spd - WALK) / (RUN - WALK - 1.2))) }; tw.walk = Math.max(0, 1 - tw.idle - tw.run);
      eW += ((emote ? 1 : 0) - eW) * Math.min(1, dt * 10); if (emote && spd > 1 && emote !== A.jump) { emote = null; }
      for (const k in w) { w[k] += (tw[k] - w[k]) * Math.min(1, dt * 10); A[k].setEffectiveWeight(w[k] * (1 - eW * .92)); }
      ['jump', 'wave'].forEach(k => { if (A[k]) A[k].setEffectiveWeight(emote === A[k] ? eW : Math.min(A[k].getEffectiveWeight(), eW)); });
      A.walk.setEffectiveTimeScale(Math.max(.6, spd / WALKCLIP)); A.run.setEffectiveTimeScale(Math.max(.7, spd / RUNCLIP)); mixer.update(dt); }
    /* camera */
    tgt.set(me.position.x, 1.55, me.position.z); const cp = Math.cos(pitch); dir.set(Math.sin(yaw) * cp, Math.sin(pitch), Math.cos(yaw) * cp);
    let dd = cam.aspect < 1 ? 5.6 : 6.4; ray.set(tgt, dir); ray.far = dd + .3; const hit = ray.intersectObjects(SOLID)[0]; if (hit) dd = Math.max(.9, hit.distance - .3);
    dist = dd < dist ? dd : dist + (dd - dist) * Math.min(1, dt * 5); cam.position.copy(tgt).addScaledVector(dir, dist); if (cam.position.y < .35) cam.position.y = .35; cam.lookAt(tgt.x, 1.75, tgt.z); me.visible = dist > 1.5;
    /* snow */
    for (let k = 0; k < SN; k++) { const i = k * 3; sp[i + 1] -= sv[k] * dt; sp[i] += Math.sin(tm * .7 + k) * dt * .25; if (sp[i + 1] < 0) sp[i + 1] += 20;
      let dx = sp[i] - cam.position.x, dz = sp[i + 2] - cam.position.z; if (dx > 22) sp[i] -= 44; else if (dx < -22) sp[i] += 44; if (dz > 22) sp[i + 2] -= 44; else if (dz < -22) sp[i + 2] += 44; }
    sg.attributes.position.needsUpdate = true; cube.rotation.y = tm * .7; for (let k = 0; k < SPIN.length; k++) { SPIN[k].rotation.y = tm * .5 + k; SPIN[k].rotation.x = tm * .3; } cube.position.y = 1.85 + Math.sin(tm * 1.6) * .08;
    /* nearest window */
    let best = null, bd = 9; for (let k = 0; k < P.length; k++) { const d = Math.hypot(P[k].fx - me.position.x, P[k].fz - me.position.z); if (d < bd) { bd = d; best = P[k]; } }
    const nn = best || (me.position.z < -HZ + 5.5 && Math.abs(me.position.x) < 5 ? 'contact' : null);
    if (nn !== near) { if (near && near !== 'contact') near.paint(near.img); if (gv) { gv.pause(); gv.removeAttribute('src'); gv.load(); gv = null; } near = nn;
      if (near && near !== 'contact') { gv = document.createElement('video'); gv.muted = true; gv.loop = true; gv.playsInline = true; gv.setAttribute('playsinline', ''); gv.crossOrigin = 'anonymous'; gv.src = CDN + 'prev/' + near.w.k + '.mp4'; gv.play().catch(() => {}); }
      btn.hidden = near !== 'contact'; btn.textContent = 'OPEN CONTACT ↗'; }
    if (gv && near && near !== 'contact' && gv.readyState > 1) near.paint(gv);
    rd.render(sc, cam); };
  requestAnimationFrame(loop);
  if (o.debug) o.debug({ me, cam, P, state: () => ({ x: me.position.x, z: me.position.z, spd, yaw, ready, near: near && (near.w ? near.w.t : near), w }), set: (a, b) => { jx = a; jy = b; }, look: (a, b) => { yaw = a; if (b != null) pitch = b; } });
  return () => { alive = false; offs.forEach(f => f()); if (gv) gv.pause(); sc.traverse(m => { if (m.geometry) m.geometry.dispose(); if (m.material) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); } }); rd.dispose(); try { rd.forceContextLoss(); } catch (e) {} };
};

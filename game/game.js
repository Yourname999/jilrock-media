/* JILROCK OS · GALLERY.EXE · winter courtyard gallery with a rigged character (three r128 global build) */
window.JLGame = function (o) {
  const T = THREE, box = o.box, W = o.W, CDN = o.CDN, q = s => box.querySelector(s);
  const cv = q('canvas'), hint = q('.gh'), btn = q('.go2'), jb = q('.gj'), joy = q('.joy'), knob = joy.firstElementChild;
  let alive = true, gv = null; const offs = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); offs.push(() => el.removeEventListener(ev, fn, opt)); };
  const INK = 0x10110E, IVORY = 0xEEEEE4, LIME = 0xC8FF16;
  const isMob = innerWidth < 760 || 'ontouchstart' in window, DESK = !isMob && matchMedia('(pointer:fine)').matches, KE = DESK ? '[E] ' : '';
  let locked = false, noLock = true /* no pointer lock: taking and freeing the mouse on every press made the page hitch */, lookAt = 0, FLF = ''; const LS = DESK ? .72 : 1, BS = DESK ? .6 : 1;
  const JT = window.JL_T || {};
  const rd = new T.WebGLRenderer({ canvas: cv, antialias: !isMob && !JT.noaa, powerPreference: isMob ? 'low-power' : 'high-performance' });
  rd.setPixelRatio(Math.min(isMob ? 2 : 1.5, devicePixelRatio || 1)); rd.outputEncoding = T.sRGBEncoding;
  let GPUN = ''; try { const g = rd.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); GPUN = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)) : ''; } catch (e) {}
  const WEAK = (!isMob && (/Intel|UHD|Iris|SwiftShader|Basic Render|llvmpipe/i.test(GPUN) || (/Radeon/i.test(GPUN) && /\(TM\) Graphics|Vega/i.test(GPUN))) || !!window.JL_WEAK) && JT.light !== 0; if (WEAK) rd.setPixelRatio(1); if (JT.pr) rd.setPixelRatio(JT.pr);
  const ANI = Math.min(isMob || WEAK ? 4 : 8, rd.capabilities.getMaxAnisotropy());
  const sc = new T.Scene(), sky = new T.Color(o.blue || '#182BFF'); sc.background = sky; sc.fog = new T.Fog(sky, 22, 105);
  const cam = new T.PerspectiveCamera(60, 1, .2, 200);
  const size = () => { const w = cv.clientWidth, h = cv.clientHeight; if (!w || !h) return; rd.setSize(w, h, false); cam.aspect = w / h; cam.fov = w < h ? 74 : 56; cam.updateProjectionMatrix(); };
  size(); on(window, 'resize', size); on(window, 'orientationchange', () => setTimeout(size, 250));
  sc.add(new T.HemisphereLight(0xffffff, 0x9a9a94, .62)); { const d = new T.DirectionalLight(0xffffff, .3); d.position.set(8, 14, 6); sc.add(d); }
  const _LAM = new Map(), _BAS = new Map();
  const lam = c => { let m = _LAM.get(c); if (!m) { m = new T.MeshLambertMaterial({ color: c }); _LAM.set(c, m); } return m; };
  const bas = c => { let m = _BAS.get(c); if (!m) { m = new T.MeshBasicMaterial({ color: c }); _BAS.set(c, m); } return m; };
  const mergeGeos = (geos, isLine) => {
    let n = 0, hasUv = !isLine;
    const list = geos.map(([g0, mat]) => { const g = g0.index ? g0.toNonIndexed() : g0.clone(); g.applyMatrix4(mat); if (!isLine && !g.attributes.normal) g.computeVertexNormals(); if (!g.attributes.uv) hasUv = false; n += g.attributes.position.count; return g; });
    const pos = new Float32Array(n * 3), nor = isLine ? null : new Float32Array(n * 3), uv = hasUv ? new Float32Array(n * 2) : null;
    let o = 0; for (const g of list) { const p = g.attributes.position; pos.set(p.array, o * 3); if (nor) nor.set(g.attributes.normal.array, o * 3); if (uv) uv.set(g.attributes.uv.array, o * 2); o += p.count; g.dispose(); }
    const out = new T.BufferGeometry(); out.setAttribute('position', new T.BufferAttribute(pos, 3)); if (nor) out.setAttribute('normal', new T.BufferAttribute(nor, 3)); if (uv) out.setAttribute('uv', new T.BufferAttribute(uv, 2)); return out;
  };
  const batchGroup = (grp, keep) => {
    grp.updateMatrixWorld(true); const inv = new T.Matrix4().copy(grp.matrixWorld).invert(), rm = [], byM = new Map(), byL = new Map();
    grp.traverse(o => { if (o === grp || (keep && keep(o)) || (!o.isMesh && !o.isLineSegments) || Array.isArray(o.material) || !o.geometry) return;
      const m = new T.Matrix4().multiplyMatrices(inv, o.matrixWorld), mp = o.isLineSegments ? byL : byM;
      let a = mp.get(o.material); if (!a) { a = []; mp.set(o.material, a); } a.push([o.geometry, m]); rm.push(o); });
    const added = [];
    byM.forEach((a, mt) => { if (a.length < 2) return; const m = new T.Mesh(mergeGeos(a, false), mt); grp.add(m); added.push(m); a.merged = 1; });
    byL.forEach((a, mt) => { if (a.length < 2) return; const l = new T.LineSegments(mergeGeos(a, true), mt); grp.add(l); added.push(l); a.merged = 1; });
    rm.forEach(o => { const mp = o.isLineSegments ? byL : byM; if (mp.get(o.material).merged && o.parent) { o.parent.remove(o); o.geometry.dispose(); } });
    return added;
  };
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = ANI; return t; };

  const rbox = (w, h, d, r, c) => { const sh = new T.Shape(), x = w / 2 - r, y = h / 2 - r; sh.moveTo(-x, -y); sh.lineTo(x, -y); sh.lineTo(x, y); sh.lineTo(-x, y); sh.lineTo(-x, -y); const g = new T.ExtrudeGeometry(sh, { depth: d - 2 * r, bevelEnabled: true, bevelSize: r, bevelThickness: r, bevelSegments: 2, curveSegments: 2 }); g.translate(0, 0, -(d - 2 * r) / 2); return new T.Mesh(g, typeof c === 'number' ? lam(c) : c); };
  /* ---------- UI: Wireframe button (#8) + Error modal (#1) ---------- */
  let wireOn = false, clogTop = () => {};
  const gt = q('.gt'), gx = q('.gx');
  const wbtn = document.createElement('button');
  wbtn.textContent = 'WIRE';
  wbtn.setAttribute('aria-label', 'Toggle wireframe');
  Object.assign(wbtn.style, { height: '34px', padding: '0 10px', marginRight: '6px', border: '1.5px solid #10110E', background: '#EEEEE4', boxShadow: 'inset -1.5px -1.5px 0 #b5b5aa', font: '700 11px "JetBrains Mono",monospace', color: '#10110E', cursor: 'pointer' });
  const setWire = v => {
    wireOn = !!v;
    wbtn.style.background = wireOn ? '#C8FF16' : '#EEEEE4';
    sc.background = wireOn ? new T.Color(0x0B0E18) : sky;
    sc.fog.color.copy(sc.background);
    sc.traverse(m => { if (m.isMesh && m.material && !(m.userData && m.userData.art)) { const mats = Array.isArray(m.material) ? m.material : [m.material]; mats.forEach(mt => { if ('wireframe' in mt) mt.wireframe = wireOn; }); } });
  };
  wbtn.onclick = () => setWire(!wireOn);

  /* full screen: real one where the browser allows it, otherwise the game takes the whole page and hides its title bar */
  const fsb = document.createElement('button'); fsb.textContent = '⛶'; fsb.setAttribute('aria-label', 'Full screen'); Object.assign(fsb.style, { width: '40px', height: '34px', marginRight: '6px', border: '1.5px solid #10110E', background: '#EEEEE4', boxShadow: 'inset -1.5px -1.5px 0 #b5b5aa', font: '700 17px/1 Archivo,sans-serif', color: '#10110E', padding: 0 }); if (gt && gx) gt.insertBefore(fsb, gx);
  const fsx = document.createElement('button'); fsx.textContent = '×'; fsx.setAttribute('aria-label', 'Exit full screen'); Object.assign(fsx.style, { position: 'absolute', right: 'calc(10px + env(safe-area-inset-right))', top: 'calc(10px + env(safe-area-inset-top))', width: '32px', height: '32px', borderRadius: '50%', border: '1.5px solid rgba(238,238,228,.6)', background: 'rgba(16,17,14,.3)', color: '#fff', font: '700 18px/1 Archivo,sans-serif', zIndex: 5, display: 'none', padding: 0 }); box.appendChild(fsx);
  let fsOn = false; const setFs = v => { fsOn = v; if (gt) gt.style.display = v ? 'none' : ''; fsx.style.display = v ? 'block' : 'none'; clogTop(); const rq = box.requestFullscreen || box.webkitRequestFullscreen, ex = document.exitFullscreen || document.webkitExitFullscreen, cur = document.fullscreenElement || document.webkitFullscreenElement;
    try { if (v && rq && !cur) { const pr = rq.call(box); if (pr && pr.catch) pr.catch(() => {}); } else if (!v && ex && cur) ex.call(document); } catch (e) {} setTimeout(size, 60); setTimeout(size, 400); };
  fsb.onclick = () => setFs(true); fsx.onclick = () => setFs(false); on(document, 'fullscreenchange', () => { if (!document.fullscreenElement && fsOn) setFs(false); });
  const errBox = document.createElement('div');
  Object.assign(errBox.style, { position: 'absolute', inset: 0, zIndex: 25, display: 'none', alignItems: 'center', justifyContent: 'center', padding: '20px' });
  errBox.innerHTML = '<div style="width:100%;max-width:270px;background:#C0C0C0;color:#000;border:2px solid;border-color:#fff #404040 #404040 #fff;box-shadow:1px 1px 0 #000;font:400 13px/1.35 Tahoma,Arial,sans-serif">'
    + '<div style="background:#000080;color:#fff;margin:2px;padding:3px 3px 3px 6px;font:700 13px Tahoma,Arial,sans-serif;display:flex;justify-content:space-between;align-items:center"><span>Error</span><span style="width:16px;height:14px;background:#C0C0C0;color:#000;border:1px solid;border-color:#fff #404040 #404040 #fff;font:700 10px/12px Arial;text-align:center">✕</span></div>'
    + '<div style="display:flex;gap:14px;align-items:center;padding:16px 14px 12px"><b style="width:30px;height:30px;flex:none;border-radius:50%;background:#E00000;color:#fff;display:flex;align-items:center;justify-content:center;font:700 20px Arial">✕</b><span>floor.dll was not found.<br>You fell out of the map.</span></div>'
    + '<div style="text-align:center;padding:0 0 12px"><button class="gresp" style="min-width:84px;height:26px;background:#C0C0C0;color:#000;border:2px solid;border-color:#fff #404040 #404040 #fff;outline:1px solid #000;font:400 13px Tahoma,Arial,sans-serif;cursor:pointer">OK</button></div></div>';
  box.appendChild(errBox);

  /* ---------- world ---------- */
  const HX = 16, HZ = 22, WH = 7, COL = [], SOLID = [];
  {
    const g1 = new T.GridHelper(240, 120, IVORY, IVORY); g1.material.transparent = true; g1.material.opacity = .16; g1.position.y = .01; sc.add(g1);
    const g2 = new T.GridHelper(240, 12, IVORY, IVORY); g2.material.transparent = true; g2.material.opacity = .4; g2.position.y = .012; sc.add(g2);
    const ax = (c, a, b) => { const l = new T.Mesh(new T.BoxGeometry(a ? 240 : .035, .02, b ? 240 : .035), bas(c)); l.position.y = .02; sc.add(l); }; ax(0xFF3352, 1, 0); ax(0x8BDC00, 0, 1); }
  const staticW = new T.Group(); sc.add(staticW);
  const block = (x, z, w, d, h, c, solid, cap, par) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), lam(c)); m.position.set(x, h / 2, z); (par || sc).add(m);
    if (cap) { const s = new T.Mesh(new T.BoxGeometry(w + .16, .16, d + .16), lam(0xffffff)); s.position.set(x, h + .08, z); (par || sc).add(s); }
    if (solid) { COL.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, h]); SOLID.push(m); } return m; };
  /* top bands: the exact navy of the window title bars (#000660 as seen on screen) */
  const NAVY = new T.MeshBasicMaterial({ color: new T.Color(0x000660).convertSRGBToLinear() });
  let wallN = 0;
  const wall = (x, z, w, d, solid = 1, par) => { const m = block(x, z, w, d, WH, 0xD6D6CB, solid, 0, par); const u = (wallN++) * .001, b = new T.Mesh(new T.BoxGeometry(w + .06 + u, .7, d + .06 + u), NAVY); b.position.set(x, WH - .33 + u / 2, z); (par || sc).add(b); const e = new T.Mesh(new T.BoxGeometry(w + .04 + u, .12 + u, d + .04 + u), bas(INK)); e.position.set(x, .06 + u / 2, z); (par || sc).add(e); return [m, b, e]; };
  wall(0, -HZ - .3, HX * 2 + 1.2, .6, 1, staticW); wall(0, HZ + .3, HX * 2 + 1.2, .6, 1, staticW); wall(-HX - .3, 0, .6, HZ * 2, 1, staticW);
  /* #2: right wall split — middle section (z in -3..3) has NO collider and leads to secret room */
  /* opening to the PRESS room in the east wall, centred at z = -10.5. Variant (JL_T.portal): 1 = Windows window, 2 = wide passage under the band, 3 = folder.
     hw = half width, h = height, tab = folder tab [z from, z to (relative), extra height] */
  const PV = JT.portal || 2, PZ = -13, PG = { hw: PV === 2 ? 4 : 6.5, h: 6.3, z: PZ, cols: PV === 3 ? [-2.2, 2.2] : [] };
  PG.cols.forEach(c => { const g = new T.BoxGeometry(.7, PG.h, .7), m = new T.Mesh(g, lam(0xD6D6CB)); m.position.set(HX + .3, PG.h / 2, PZ + c); m.add(new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: INK }))); sc.add(m); COL.push([HX - .05, HX + .65, PZ + c - .35, PZ + c + .35, PG.h]); });
  wall(HX + .3, (-22 + PZ - PG.hw) / 2, .6, 22 + PZ - PG.hw, 1, staticW); wall(HX + .3, (-3 + PZ + PG.hw) / 2, .6, -3 - PZ - PG.hw, 1, staticW);
  { const lin = (z0, z1, y0) => { if (y0 >= WH - .01) return; const l = new T.Mesh(new T.BoxGeometry(.6, WH - y0, z1 - z0), lam(0xD6D6CB)); l.position.set(HX + .3, y0 + (WH - y0) / 2, PZ + (z0 + z1) / 2); sc.add(l); };
    const t = PG.tab; if (t) { lin(-PG.hw, t[0], PG.h); lin(t[0], t[1], PG.h + t[2]); lin(t[1], PG.hw, PG.h); } else if (PG.h < WH - .75) lin(-PG.hw, PG.hw, PG.h);
    const b = new T.Mesh(new T.BoxGeometry(.67, .7, PG.hw * 2), NAVY); b.position.set(HX + .3, WH - .33, PZ); sc.add(b); }
  const FAKE = wall(HX + .3, 0, .6, 6, 0); // fake wall: looks identical, zero collision!
  const SECW = [HX, HX + .6, -3, 3, WH]; COL.push(SECW); let secIn = false;
  FAKE.forEach(m => { m.material = m.material.clone(); m.material.transparent = true; m.material.opacity = 1; });
  wall(HX + .3, 12.5, .6, 19, 1, staticW);
  /* secret room behind fake wall (x: 16.6..25, z: -5..5) */
  wall(25.3, 0, .6, 10.6, 1, staticW); wall(20.8, -5.3, 9.4, .6, 1, staticW); wall(20.8, 5.3, 9.4, .6, 1, staticW);
  batchGroup(staticW).forEach(m => { if (m.isMesh) SOLID.push(m); });
  { const sf = new T.Mesh(new T.PlaneGeometry(8.6, 9.8), bas(0x0E1859)); sf.rotation.x = -Math.PI / 2; sf.position.set(20.8, .025, 0); sc.add(sf);
    const sg = new T.GridHelper(9, 9, LIME, LIME); sg.position.set(20.8, .035, 0); sg.material.transparent = true; sg.material.opacity = .55; sc.add(sg); }
  wall(0, 7, 9, .5); wall(0, -7, 9, .5);

  /* window chrome on the walls, taskbar, pixel clouds, a pile of error windows */
  const ttl = (txt, x, z, ry, w) => { const m = new T.Mesh(new T.PlaneGeometry(w, .58), new T.MeshBasicMaterial({ map: ctex(2048, Math.round(2048 * .58 / w), (c, cv2) => { const H = cv2.height, k = H / 64; c.fillStyle = '#000660'; c.fillRect(0, 0, 2048, H); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(38 * k) + 'px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('▣ ' + txt, 20 * k, H / 2 + 2);
      ['_', '□', '×'].forEach((b, q) => { const bx = 2048 - (3 - q) * 62 * k - 8 * k, bw = 54 * k, by = 8 * k, bh = H - 16 * k; c.fillStyle = '#D6D6CB'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#fff'; c.fillRect(bx, by, bw, 3 * k); c.fillRect(bx, by, 3 * k, bh); c.fillStyle = '#77776e'; c.fillRect(bx, by + bh - 3 * k, bw, 3 * k); c.fillRect(bx + bw - 3 * k, by, 3 * k, bh); c.fillStyle = '#10110E'; c.textAlign = 'center'; c.font = '900 ' + Math.round(34 * k) + 'px Archivo, sans-serif'; c.fillText(b, bx + bw / 2, H / 2 + 2); c.textAlign = 'left'; }); }) }));
    m.position.set(x + Math.sin(ry) * .05, WH - .35, z + Math.cos(ry) * .05); m.rotation.y = ry; sc.add(m); };
  ttl('C:\\JILROCK\\GALLERY\\NORTH', 0, -HZ, 0, 14); ttl('C:\\JILROCK\\GALLERY\\SOUTH', 0, HZ, Math.PI, 14); ttl('C:\\JILROCK\\WORKS\\2019-2026', -HX, 9, Math.PI / 2, 14); ttl('C:\\JILROCK\\WORKS\\CLIENTS', -HX, -9, Math.PI / 2, 14); ttl('C:\\JILROCK\\PRESS', HX, PZ, -Math.PI / 2, PG.hw * 2 + (PV === 2 ? 1 : 0)); ttl('C:\\JILROCK\\WORKS\\CGI', HX, 7, -Math.PI / 2, 14);
  [[7.25, 0], [6.75, Math.PI], [-6.75, 0], [-7.25, Math.PI]].forEach((a, k) => ttl(['FEATURED_01.DIR', 'FEATURED_02.DIR', 'FEATURED_03.DIR', 'FEATURED_04.DIR'][k], 0, a[0], a[1], 8.6));
  const SBT = []; { const st = ctex(64, 512, c => { c.fillStyle = '#c4c4b9'; c.fillRect(0, 0, 64, 512); for (let y = 0; y < 512; y += 4) { c.fillStyle = (y / 4) % 2 ? '#d6d6cb' : '#b9b9ae'; c.fillRect(0, y, 64, 2); } [[0, '▲'], [448, '▼']].forEach(b => { c.fillStyle = '#D6D6CB'; c.fillRect(2, b[0] + 2, 60, 60); c.strokeStyle = '#10110E'; c.lineWidth = 3; c.strokeRect(2, b[0] + 2, 60, 60); c.fillStyle = '#10110E'; c.font = '700 34px Archivo'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(b[1], 32, b[0] + 34); }); }), tt = ctex(64, 128, c => { c.fillStyle = '#D6D6CB'; c.fillRect(0, 0, 64, 128); c.fillStyle = '#fff'; c.fillRect(0, 0, 64, 4); c.fillRect(0, 0, 4, 128); c.fillStyle = '#77776e'; c.fillRect(0, 124, 64, 4); c.fillRect(60, 0, 4, 128); c.strokeStyle = '#10110E'; c.lineWidth = 2; c.strokeRect(1, 1, 62, 126); });
    const SH = WH - .9, sm = lam(0xD6D6CB), fm = new T.MeshBasicMaterial({ map: st }), tm2 = new T.MeshBasicMaterial({ map: tt });
    [7, -7].forEach(z => [-1, 1].forEach(sg => { const g = new T.BoxGeometry(.16, SH, .5), sb = new T.Mesh(g, [sg > 0 ? fm : sm, sg > 0 ? sm : fm, sm, sm, sm, sm]); sb.position.set(sg * 4.56, SH / 2 + .1, z); sb.add(new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: INK }))); sc.add(sb);
      const th = new T.Mesh(new T.PlaneGeometry(.42, 1.1), tm2); th.rotation.y = sg * Math.PI / 2; th.position.set(sg * 4.655, 3, z); sc.add(th); SBT.push({ m: th, y: 3, to: 1.5 + Math.random() * 3.6, w: Math.random() * 3, v: 0 }); })); }
  const sbTick = dt => { for (let k = 0; k < SBT.length; k++) { const q = SBT[k]; if (q.w > 0) { q.w -= dt; continue; } const d = q.to - q.y, stp = Math.sign(d) * Math.min(Math.abs(d), q.v * dt); q.y += stp; q.m.position.y = q.y; if (Math.abs(q.to - q.y) < .01) { q.to = 1.5 + Math.random() * 3.6; q.w = Math.random() < .5 ? .15 + Math.random() * .5 : 1.2 + Math.random() * 4; q.v = Math.random() < .4 ? 9 : 1.2 + Math.random() * 3; } else if (!q.v) q.v = 2; } };
  block(0, HZ - .22, 27, .44, .9, 0xD6D6CB, 1, 0); { const now2 = new Date(), tb = new T.Mesh(new T.PlaneGeometry(27, .9), new T.MeshBasicMaterial({ map: ctex(2048, 68, c => { c.fillStyle = '#D6D6CB'; c.fillRect(0, 0, 2048, 68); c.fillStyle = '#fff'; c.fillRect(0, 0, 2048, 4); const b2 = (x, w, t, on2) => { c.fillStyle = on2 ? '#e9e9df' : '#D6D6CB'; c.fillRect(x, 10, w, 48); c.fillStyle = on2 ? '#77776e' : '#fff'; c.fillRect(x, 10, w, 3); c.fillRect(x, 10, 3, 48); c.fillStyle = on2 ? '#fff' : '#77776e'; c.fillRect(x, 55, w, 3); c.fillRect(x + w - 3, 10, 3, 48); c.fillStyle = '#10110E'; c.font = '900 28px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(t, x + 12, 36); };
      { let bx = 10; c.font = '900 28px Archivo, sans-serif'; [['▣ START', 0], ['▣ GALLERY.EXE', 1], ['♪ J-PLAYER.EXE', 0], ['▣ TEXTURE_JUMP.EXE', 0], ['▣ JILROCK.EXE', 0]].forEach(q => { c.font = '900 28px Archivo, sans-serif'; const w = Math.ceil(c.measureText(q[0]).width) + 30; b2(bx, w, q[0], q[1]); bx += w + 14; }); } b2(1880, 158, String(now2.getHours()).padStart(2, '0') + ':' + String(now2.getMinutes()).padStart(2, '0'), 1); }) })); tb.position.set(0, .45, HZ - .445); tb.rotation.y = Math.PI; sc.add(tb); }
  const mkErr = (l1, l2) => ctex(512, 360, c => { c.fillStyle = '#D6D6CB'; c.fillRect(0, 0, 512, 360); c.fillStyle = '#000660'; c.fillRect(6, 6, 500, 50); c.fillStyle = '#fff'; c.font = '900 28px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('⚠ ERROR', 18, 32); c.fillStyle = '#FF4D1F'; c.beginPath(); c.arc(80, 170, 42, 0, 7); c.fill(); c.fillStyle = '#fff'; c.font = '900 60px Archivo'; c.textAlign = 'center'; c.fillText('×', 80, 172); c.fillStyle = '#10110E'; c.textAlign = 'left'; c.font = '700 26px Archivo, sans-serif'; c.fillText(l1, 150, 150); c.fillText(l2, 150, 190); c.fillStyle = '#D6D6CB'; c.fillRect(186, 270, 140, 56); c.strokeStyle = '#10110E'; c.lineWidth = 3; c.strokeRect(186, 270, 140, 56); c.fillStyle = '#10110E'; c.textAlign = 'center'; c.fillText('OK', 256, 299); c.strokeRect(2, 2, 508, 356); });
  const GL = { t: 5, n: 0, life: 0, m: [], tex: [['floor.dll not found.', 'Keep walking.'], ['gravity.sys is not', 'responding.'], ['Out of memory.', 'Again.'], ['snow.exe has stopped', 'working.'], ['Unknown error.', 'Very unknown.']].map(q => mkErr(q[0], q[1])) };
  for (let k = 0; k < 6; k++) { const m = new T.Mesh(new T.PlaneGeometry(2.1, 1.48), new T.MeshBasicMaterial({ map: GL.tex[0], side: T.DoubleSide })); m.visible = false; m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry), new T.LineBasicMaterial({ color: INK }))); sc.add(m); GL.m.push(m); }
  /* glitches are driven by the wall clock, so everybody in the room sees the same one in the same place */
  const glitchTick = () => { if (JT.noglitch) return; const now = Date.now(), slot = Math.floor(now / 8000), t = (now % 8000) / 1000; let h = (slot * 2654435761) >>> 0; const R = () => { h ^= h << 13; h >>>= 0; h ^= h >>> 17; h ^= h << 5; h >>>= 0; return h / 4294967296; };
    const on2 = R() < .75, dur = 2.4 + R() * 2; if (!on2 || t > dur) { if (GL.n) { GL.n = 0; GL.m.forEach(m => { m.visible = false; }); } return; }
    if (GL.slot !== slot) { GL.slot = slot; mark('error window'); const x = -14 + R() * 28, z = -20 + R() * 40, y = 1.4 + (R() < .55 ? R() * 3.5 : R() * 11), ry = R() * 6.283, tx = GL.tex[Math.floor(R() * GL.tex.length)], cx = Math.cos(ry), sx = Math.sin(ry); GL.n = 3 + Math.floor(R() * 4);
      for (let k = 0; k < GL.n; k++) { const m = GL.m[k]; m.material.map = tx; m.position.set(x + cx * k * .24 + sx * k * .03, y - k * .2, z - sx * k * .24 + cx * k * .03); m.rotation.y = ry; } }
    const sh = Math.floor(t / .09); for (let k = 0; k < GL.m.length; k++) GL.m[k].visible = k < GL.n && k <= sh && dur - t > (GL.n - 1 - k) * .05; };
  { const et = mkErr('Too many windows.', 'Close some? No.');
    for (let k = 0; k < 7; k++) { const g = new T.BoxGeometry(2.4, 1.7, .06), m = new T.Mesh(g, [lam(0xD6D6CB), lam(0xD6D6CB), lam(0xD6D6CB), lam(0xD6D6CB), new T.MeshBasicMaterial({ map: et }), lam(0xD6D6CB)]); m.position.set(10.2 + k * .42, 1.2 + k * .36, -20.6 + k * .16); m.add(new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: INK }))); sc.add(m); } }

  /* #1: unloaded floor hole in back-left corner (x: -15..-10.5, z: -20.5..-16) */
  const HOLE = { x0: -15, x1: -10.5, z0: -20.5, z1: -16 };
  {
    const cx = (HOLE.x0 + HOLE.x1) / 2, cz = (HOLE.z0 + HOLE.z1) / 2, hw = HOLE.x1 - HOLE.x0, hd = HOLE.z1 - HOLE.z0;
    const htex = ctex(256, 256, c => {
      c.fillStyle = '#070B2B'; c.fillRect(0, 0, 256, 256);
      c.strokeStyle = '#FF00FF'; c.lineWidth = 10; c.setLineDash([18, 12]); c.strokeRect(8, 8, 240, 240);
      c.fillStyle = '#C8FF16'; c.font = '700 22px JetBrains Mono, monospace'; c.textAlign = 'center';
      c.fillText('FLOOR_CHUNK_04', 128, 118); c.fillStyle = '#FF00FF'; c.fillText('NOT LOADED', 128, 150);
    });
    const hm = new T.Mesh(new T.PlaneGeometry(hw, hd), new T.MeshBasicMaterial({ map: htex }));
    hm.rotation.x = -Math.PI / 2; hm.position.set(cx, .03, cz); sc.add(hm);
  }

  /* #6: missing-texture pink/black checkerboard texture */
  const missTex = ctex(256, 256, c => {
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) { c.fillStyle = (x + y) % 2 ? '#10110E' : '#FF00FF'; c.fillRect(x * 32, y * 32, 32, 32); }
  });
  const missMat = new T.MeshBasicMaterial({ map: missTex });

  /* desktop icons as pushable objects (#5) on grey plinths + floating sky exhibits (#4) */
  const SPIN = [], PUSH = [], FLOAT = [], edge = new T.LineBasicMaterial({ color: INK });
  const part = (g, geo, c, x, y, z) => { const m = new T.Mesh(geo, c === 'miss' ? missMat : lam(c)); m.position.set(x || 0, y || 0, z || 0); m.add(new T.LineSegments(new T.EdgesGeometry(geo, 30), edge)); g.add(m); return m; };
  const ICON = [
    g => { part(g, new T.BoxGeometry(1.3, .9, .3), 0xFFD84A); part(g, new T.BoxGeometry(.5, .16, .3), 0xFFD84A, -.4, .53); },
    g => { part(g, new T.CylinderGeometry(.5, .38, 1.1, 12, 1, true), 0xC9CCD2); part(g, new T.CylinderGeometry(.56, .56, .1, 12), 0xC9CCD2, 0, .6); },
    g => { part(g, new T.BoxGeometry(1.1, 1.1, .1), 0x2B3A8F); part(g, new T.BoxGeometry(.8, .5, .12), 0xffffff, 0, .22); part(g, new T.BoxGeometry(.5, .3, .12), 0xC9CCD2, 0, -.36); },
    g => { part(g, new T.BoxGeometry(1.3, 1, .9), 0xD6D6CB); part(g, new T.BoxGeometry(1.05, .75, .04), 0x008080, 0, .02, .46); part(g, new T.BoxGeometry(.7, .14, .6), 0xD6D6CB, 0, -.6); },
    g => { const sh = new T.Shape(); [[0, 0], [0, -1.3], [.3, -1.02], [.52, -1.5], [.7, -1.42], [.48, -.95], [.9, -.92]].forEach((p, k) => k ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1])); part(g, new T.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }), 0xffffff, -.4, .75, -.07); },
    g => { part(g, new T.ConeGeometry(.42, .6, 4), 0xFFD84A, 0, .3).rotation.z = Math.PI; part(g, new T.ConeGeometry(.42, .6, 4), 0xC9CCD2, 0, -.3); part(g, new T.BoxGeometry(.9, .1, .9), 0x2a2c33, 0, .65); part(g, new T.BoxGeometry(.9, .1, .9), 0x2a2c33, 0, -.65); },
    /* #6: missing-texture pink/black checkerboard CRT monitor */
    g => { part(g, new T.BoxGeometry(1.35, 1.05, .95), 'miss'); part(g, new T.BoxGeometry(.72, .16, .62), 'miss', 0, -.62); }
  ];
  [[-9.5, -14, 0], [9.5, -14, 1], [-9.5, 0, 2], [9.5, 0, 3], [-9.5, 14, 6], [9.5, 14, 5]].forEach(p => {
    block(p[0], p[1], 1.1, 1.1, .8, 0xD6D6CB, 1, 0); { const nm = ['MY_FILES', 'RECYCLE_BIN', 'FLOPPY_A', 'MY_COMPUTER', 'CURSOR.CUR', 'WAIT.ANI', 'MISSING.TEX'][p[2]], sg2 = p[0] > 0 ? -1 : 1, pl = new T.Mesh(new T.PlaneGeometry(.96, .26), new T.MeshBasicMaterial({ map: ctex(384, 104, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 384, 104); c.fillStyle = '#fff'; c.fillRect(5, 5, 374, 94); c.fillStyle = '#10110E'; c.font = '900 44px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, 192, 54, 356); }) })); pl.position.set(p[0] + sg2 * .56, .52, p[1]); pl.rotation.y = sg2 * Math.PI / 2; sc.add(pl); }
    const g = new T.Group(); ICON[p[2]](g); batchGroup(g); g.position.set(p[0], 2.1, p[1]); sc.add(g);
    SPIN.push(g); PUSH.push({ g, bx: p[0], by: 2.1, bz: p[1], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0 });
  });
  /* plinth with the GALLERY.exe cube (also pushable!) */
  block(0, 0, 1.3, 1.3, 1, 0xD6D6CB, 1, 0); { const b = new T.Mesh(new T.BoxGeometry(1.34, .12, 1.34), lam(INK)); b.position.set(0, .06, 0); sc.add(b); }
  const cube = new T.Mesh(new T.BoxGeometry(.8, .8, .8), bas(LIME)); cube.position.set(0, 1.85, 0); cube.add(new T.LineSegments(new T.EdgesGeometry(cube.geometry), new T.LineBasicMaterial({ color: 0xFF8A00 }))); sc.add(cube);
  PUSH.push({ g: cube, bx: 0, by: 1.85, bz: 0, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0, isCube: true });

  /* #2: secret room golden/lime monolith exhibit */
  block(21.2, 0, 1.5, 1.5, 1, 0x10110E, 1, 0);
  const secObj = new T.Group();
  part(secObj, new T.OctahedronGeometry(.95, 0), LIME);
  part(secObj, new T.TorusGeometry(1.35, .1, 8, 24), 0xFFD84A);
  secObj.position.set(21.2, 2.7, 0); sc.add(secObj); SPIN.push(secObj);
  PUSH.push({ g: secObj, bx: 21.2, by: 2.7, bz: 0, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0 });

  /* #4: floating desktop icons of varied sizes and heights across the whole courtyard */
  [
    [-7, 5.8, 12, 0, 1.6], [8.5, 7.6, 10, 4, 2.3], [-11, 9.2, 3, 3, 2.6], [11.5, 5.2, -4, 2, 1.5],
    [0, 10.5, 2, 4, 3.2], [-6.5, 8.0, -11, 5, 2.1], [7.5, 11.2, -13, 0, 3.0], [0, 6.4, -15, 2, 1.8],
    [-12, 5.4, -5, 1, 1.4], [12, 9.5, 15, 3, 2.5], [-3, 12.0, 15, 5, 2.2], [5, 5.0, 4, 1, 1.2],
    [-12, 11.4, -15, 6, 2.4], [4, 8.8, -3, 0, 1.9]
  ].forEach((f, idx) => {
    const g = new T.Group(); ICON[f[3]](g); batchGroup(g); g.scale.setScalar(f[4]); g.position.set(f[0], f[1], f[2]); sc.add(g);
    FLOAT.push({ g, by: f[1], ph: idx * 1.1, rs: .22 + (idx % 4) * .08 });
  });

  /* #3: giant Windows-style music player with live 3D equalizer + Web Audio synth */
  const PLX = -10.2, PLZ = 7.6, PLRY = .68;
  const mpGroup = new T.Group(); mpGroup.position.set(PLX, 0, PLZ); mpGroup.rotation.y = PLRY; sc.add(mpGroup);
  for (let k = -5; k <= 5; k++) { const u = k * .5, cx = PLX + Math.cos(PLRY) * u, cz = PLZ - Math.sin(PLRY) * u; COL.push([cx - .46, cx + .46, cz - .46, cz + .46]); }
  const mpBody = new T.Mesh(new T.BoxGeometry(3.4, 2.4, .8), lam(0xD6D6CB)); mpBody.position.set(0, 1.7, 0); mpBody.add(new T.LineSegments(new T.EdgesGeometry(mpBody.geometry), edge)); mpGroup.add(mpBody); SOLID.push(mpBody);
  const mpStand = new T.Mesh(new T.BoxGeometry(2.6, .5, .6), lam(0x8a8a80)); mpStand.position.set(0, .25, 0); mpGroup.add(mpStand);
  /* face of the player: one drawn panel plus live parts in front of it */
  const bev = (c, x, y, w, h, up) => { c.fillStyle = '#D6D6CB'; c.fillRect(x, y, w, h); c.fillStyle = up ? '#fff' : '#77776e'; c.fillRect(x, y, w, 4); c.fillRect(x, y, 4, h); c.fillStyle = up ? '#77776e' : '#fff'; c.fillRect(x, y + h - 4, w, 4); c.fillRect(x + w - 4, y, 4, h); c.strokeStyle = '#10110E'; c.lineWidth = 2; c.strokeRect(x - 1, y - 1, w + 2, h + 2); };
  const mpFace = new T.Mesh(new T.PlaneGeometry(3.36, 2.36), new T.MeshBasicMaterial({ map: ctex(1024, 720, c => { c.fillStyle = '#D6D6CB'; c.fillRect(0, 0, 1024, 720); c.fillStyle = '#fff'; c.fillRect(0, 0, 1024, 5); c.fillRect(0, 0, 5, 720); c.fillStyle = '#77776e'; c.fillRect(0, 715, 1024, 5); c.fillRect(1019, 0, 5, 720);
    c.fillStyle = '#000660'; c.fillRect(10, 10, 1004, 58); c.fillStyle = '#fff'; c.font = '900 34px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('♪ J-PLAYER.EXE', 26, 41); [['_', 852], ['□', 906], ['×', 960]].forEach(b => { bev(c, b[1], 18, 44, 42, 1); c.fillStyle = '#10110E'; c.font = '900 28px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText(b[0], b[1] + 22, 38); c.textAlign = 'left'; });
    c.fillStyle = '#10110E'; c.font = '700 24px Archivo, sans-serif'; ['File', 'Play', 'View', 'Help'].forEach((t, k) => c.fillText(t, 26 + k * 92, 92)); c.fillStyle = '#77776e'; c.fillRect(10, 110, 1004, 2); c.fillStyle = '#fff'; c.fillRect(10, 112, 1004, 2);
    bev(c, 20, 124, 984, 116, 0); c.fillStyle = '#0B1408'; c.fillRect(26, 130, 972, 104); bev(c, 20, 252, 984, 232, 0); c.fillStyle = '#0B0C0A'; c.fillRect(26, 258, 972, 220); c.strokeStyle = 'rgba(200,255,22,.16)'; c.lineWidth = 1; for (let y = 280; y < 478; y += 22) { c.beginPath(); c.moveTo(26, y); c.lineTo(998, y); c.stroke(); }
    bev(c, 20, 500, 984, 26, 0); c.fillStyle = '#10110E'; c.font = '700 20px JetBrains Mono, monospace'; c.fillText('00:00', 22, 548); c.textAlign = 'right'; c.fillText('LOOP', 1002, 548); c.textAlign = 'left';
    ['⏮', '▶', '⏸', '⏹', '⏭'].forEach((t, k) => { bev(c, 20 + k * 112, 566, 100, 84, 1); c.fillStyle = k === 1 ? '#0a7a12' : '#10110E'; c.font = '900 40px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText(t, 70 + k * 112, 610); c.textAlign = 'left'; });
    c.fillStyle = '#10110E'; c.font = '700 20px Archivo, sans-serif'; c.fillText('VOL', 612, 588); bev(c, 612, 606, 392, 18, 0); bev(c, 880, 596, 26, 38, 1); bev(c, 10, 664, 700, 44, 0); bev(c, 716, 664, 298, 44, 0); c.fillStyle = '#10110E'; c.font = '700 22px Archivo, sans-serif'; c.fillText('Walk up and press PLAY', 22, 687); c.fillText('44 kHz · STEREO', 728, 687); }) }));
  mpFace.position.set(0, 1.7, .41); mpGroup.add(mpFace);
  const lcdC = document.createElement('canvas'); lcdC.width = 512; lcdC.height = 56; const lcdT = new T.CanvasTexture(lcdC); lcdT.encoding = T.sRGBEncoding; let lcdN = -1;
  const lcd = sec => { if (sec === lcdN) return; lcdN = sec; const c = lcdC.getContext('2d'); c.fillStyle = '#0B1408'; c.fillRect(0, 0, 512, 56); c.fillStyle = '#C8FF16'; c.font = '700 30px JetBrains Mono, monospace'; c.textBaseline = 'middle'; const name = '  ' + TRK[trk].n + '  ***  NOW PLAYING  ***', o2 = musicOn ? sec % name.length : 0; c.fillText(musicOn ? (name + name).slice(o2, o2 + 19) : 'STOPPED', 12, 30); c.textAlign = 'right'; c.fillText((musicOn ? '▶ ' : '■ ') + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'), 500, 30); c.textAlign = 'left'; lcdT.needsUpdate = true; };
  const mpLcd = new T.Mesh(new T.PlaneGeometry(3.16, .33), new T.MeshBasicMaterial({ map: lcdT })); mpLcd.position.set(0, 2.283, .415); mpGroup.add(mpLcd);
  const EQ = []; for (let k = 0; k < 14; k++) { const b = new T.Mesh(new T.BoxGeometry(.17, .68, .05), bas(k > 10 ? 0xFF4D1F : LIME)); b.position.set(-1.43 + k * .22, 1.38, .44); b.scale.y = .15; mpGroup.add(b); EQ.push(b); }
  const mpKnob = new T.Mesh(new T.BoxGeometry(.1, .16, .06), lam(0xD6D6CB)); mpKnob.add(new T.LineSegments(new T.EdgesGeometry(mpKnob.geometry), edge)); mpKnob.position.set(-1.55, 1.2, .44); mpGroup.add(mpKnob);
  const CONE = []; [-2.2, 2.2].forEach(x => { const cab = rbox(.92, 2.6, .8, .07, 0xD6D6CB); cab.position.set(x, 1.3, 0); mpGroup.add(cab); SOLID.push(cab);
    const gr = rbox(.78, 2.44, .04, .015, 0x23262e); gr.position.set(x, 1.3, .4); mpGroup.add(gr);
    [[2.02, .3], [1.2, .3], [.5, .15]].forEach(q => { const r = q[1], sur = new T.Mesh(new T.TorusGeometry(r, .035, 8, 20), lam(0x15161a)); sur.position.set(x, q[0], .43); mpGroup.add(sur); const rim = new T.Mesh(new T.TorusGeometry(r + .05, .02, 6, 20), lam(0xb9b9ae)); rim.position.set(x, q[0], .425); mpGroup.add(rim);
      const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(new T.Vector2(.05 + (r - .05) * t, -.12 * Math.pow(1 - t, 1.6))); } const cn = new T.Mesh(new T.LatheGeometry(pts, 16), new T.MeshLambertMaterial({ color: 0x3a3d46, side: T.DoubleSide })); cn.rotation.x = Math.PI / 2; cn.position.set(x, q[0], .44); mpGroup.add(cn); CONE.push(cn);
      const cap = new T.Mesh(new T.SphereGeometry(.07 + r * .12, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), lam(0x101114)); cap.rotation.x = Math.PI / 2; cap.position.set(x, q[0], .33); mpGroup.add(cap);
      for (let k = 0; k < 4; k++) { const s2 = new T.Mesh(new T.CylinderGeometry(.018, .018, .02, 6), lam(0x8a8a80)); s2.rotation.x = Math.PI / 2; const a = k * Math.PI / 2 + Math.PI / 4; s2.position.set(x + Math.cos(a) * (r + .09), q[0] + Math.sin(a) * (r + .09), .425); mpGroup.add(s2); } });
    const port = new T.Mesh(new T.CylinderGeometry(.09, .09, .1, 12, 1, true), new T.MeshLambertMaterial({ color: 0x101114, side: T.DoubleSide })); port.rotation.x = Math.PI / 2; port.position.set(x, .16, .38); mpGroup.add(port);
    [-.3, .3].forEach(fx => { const ft = new T.Mesh(new T.CylinderGeometry(.07, .09, .06, 8), lam(INK)); ft.position.set(x + fx, .0, .2); mpGroup.add(ft); }); });
  batchGroup(mpGroup, o => CONE.indexOf(o) >= 0 || EQ.indexOf(o) >= 0 || o === mpKnob || o === mpBody || o === mpLcd || o === mpFace);
  let mpTime = 0;

  /* built-in Web Audio retro synth loop (works without external mp3; easily swappable) */
  let actx = null, musicOn = false, musicTimer = 0, step = 0;
  /* the same generative tracks as the desktop site's player (same seeds, scales and drum rules) */
  const TRK = [{ t: 'TRACK 01', bpm: 96, root: 45, sc: [0, 3, 5, 7, 10], seed: 3 }, { t: 'TRACK 02', bpm: 122, root: 40, sc: [0, 2, 3, 7, 8], seed: 9 },
  { t: 'TRACK 03', bpm: 84, root: 48, sc: [0, 4, 7, 9, 11], seed: 21 }, { t: 'TRACK 04', bpm: 136, root: 38, sc: [0, 3, 6, 7, 10], seed: 5 },
  { t: 'TRACK 05', bpm: 104, root: 43, sc: [0, 2, 5, 7, 9], seed: 14 }, { t: 'TRACK 06', bpm: 70, root: 50, sc: [0, 3, 7, 10, 14], seed: 33 }].map(t => ({ ...t, n: String(t.t).toUpperCase().replace(/[^A-Z0-9]+/g, '_') + '.MID' }));
  let trk = 0, mNext = 0, mPat = null, mIn = null, mNoise = null; const BARS = 16;
  const mkPat = tr => { let sd = tr.seed * 7919 + 1; const r = () => (sd = sd * 16807 % 2147483647) / 2147483647, P = { k: [], s: [], h: [], b: [], l: [] };
    for (let i = 0; i < 16; i++) { P.k[i] = i % 4 === 0 || r() < .12; P.s[i] = i % 8 === 4 || (i % 8 === 7 && r() < .3); P.h[i] = i % 2 === 1 || r() < .3; P.b[i] = r() < .45 ? tr.sc[Math.floor(r() * tr.sc.length)] : null; P.l[i] = r() < .35 ? tr.sc[Math.floor(r() * tr.sc.length)] + 12 * (1 + (r() < .3)) : null; } return P; };
  const mtof = m => 440 * Math.pow(2, (m - 69) / 12), menv = (g, t, a, peak, dec) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); };
  const mKick = t => { const o2 = actx.createOscillator(), g = actx.createGain(); o2.frequency.setValueAtTime(130, t); o2.frequency.exponentialRampToValueAtTime(42, t + .14); menv(g, t, .003, .9, .32); o2.connect(g); g.connect(mIn); o2.start(t); o2.stop(t + .35); };
  const mNz = (t, f, type, peak, dec) => { const sr = actx.createBufferSource(), fl = actx.createBiquadFilter(), g = actx.createGain(); sr.buffer = mNoise; fl.type = type; fl.frequency.value = f; menv(g, t, .002, peak, dec); sr.connect(fl); fl.connect(g); g.connect(mIn); sr.start(t); sr.stop(t + dec + .02); };
  const mTone = (t, m, type, peak, dec, cut) => { const o2 = actx.createOscillator(), fl = actx.createBiquadFilter(), g = actx.createGain(); o2.type = type; o2.frequency.value = mtof(m); fl.type = 'lowpass'; fl.frequency.setValueAtTime(cut, t); fl.frequency.exponentialRampToValueAtTime(cut / 4, t + dec); menv(g, t, .005, peak, dec); o2.connect(fl); fl.connect(g); g.connect(mIn); o2.start(t); o2.stop(t + dec + .05); };
  const tickMusic = () => { if (!musicOn || !actx || actx.state !== 'running') return; if (!mIn) { mIn = actx.createGain(); mIn.gain.value = .55; mIn.connect(actx.destination); const len = actx.sampleRate * .5, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; mNoise = buf; }
    const tr = TRK[trk], sd = 60 / tr.bpm / 4; if (!mPat) mPat = mkPat(tr); if (mNext < actx.currentTime) mNext = actx.currentTime + .05;
    while (mNext < actx.currentTime + .15) { const i = step % 16, t = mNext, P = mPat;
      if (P.k[i]) mKick(t); if (P.s[i]) mNz(t, 1800, 'bandpass', .45, .16); if (P.h[i]) mNz(t, 8000, 'highpass', .12, i % 4 === 2 ? .12 : .04);
      if (P.b[i] != null) mTone(t, tr.root + P.b[i], 'sawtooth', .22, sd * 1.8, 900); if (P.l[i] != null && (step >> 4) % 4 > 0) mTone(t, tr.root + 12 + P.l[i], 'square', .06, sd * 2.5, 3200);
      step++; mNext += sd; if (step >= BARS * 16) { nextTrack(); return; } } };
  const nextTrack = () => { trk = (trk + 1) % TRK.length; step = 0; mPat = null; mNext = 0; mpTime = 0; lcdN = -1; };
  const setMusic = on => {
    musicOn = !!on;
    if (musicOn) {
      try {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended') actx.resume().catch(() => {});
        if (!musicTimer) musicTimer = setInterval(tickMusic, 25);
      } catch (e) {}
    } else { if (musicTimer) { clearInterval(musicTimer); musicTimer = 0; } mNext = 0; }
  };

  /* ---------- texture jump route, wall of fame, sofa ---------- */
  const BLINK = [], BOOST = [];
  const PLM = [], staticP = new T.Group(); sc.add(staticP);
  const boostMat = new T.MeshBasicMaterial({ map: ctex(128, 128, c => { c.fillStyle = '#C8FF16'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#10110E'; c.lineWidth = 10; c.strokeRect(5, 5, 118, 118); c.fillStyle = '#10110E'; c.font = '900 44px Archivo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('▲▲', 64, 68); }) });
  const wireMat = new T.MeshBasicMaterial({ color: LIME, wireframe: true }), wireEdge = new T.LineBasicMaterial({ color: LIME });
  const plat = (x, y, z, w, d, kind, isStat) => { const geo = new T.BoxGeometry(w, .3, d), m = new T.Mesh(geo, kind === 'miss' ? missMat : kind === 'wire' ? wireMat : kind === 'boost' ? boostMat : lam(0xD6D6CB)); m.position.set(x, y - .15, z);
    m.add(new T.LineSegments(new T.EdgesGeometry(geo), kind === 'wire' ? wireEdge : edge)); (isStat ? staticP : sc).add(m); const c = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y - .3]; COL.push(c); if (kind === 'blink') BLINK.push(m); if (kind === 'boost') BOOST.push(c); if (!isStat && kind !== 'wire') PLM.push(m); return m; };
  /* hand-crafted parkour route: beams, jump boosts, vertical elevators, sliders, zig-zags & sky bridges (all yard crossings > y=6.2) */
  const INVIS = [], MOVE = [], WPAD = [6.5, -13]; let ROUTE_N = 0;
  const RS = { x: -10, y: .8, z: -18.3 };
  { /* [x, y, z, w, d, kind, moveSpec?] */
    const COURSE = [
      /* Act 1: corner launch — beam, boost pad, checkerboard balcony, balance beam, vertical elevator */
      [-10.0, .8, -18.3, 1.7, 1.7, 'ok'],
      [-12.2, 1.5, -17.3, 2.3, .65, 'ok'],
      [-14.2, 2.0, -18.5, 1.5, 1.5, 'boost'],
      [-13.8, 4.4, -20.5, 1.8, 1.5, 'miss'],
      [-10.8, 5.1, -20.5, 3.0, .55, 'ok'],
      [-8.0, 6.2, -20.2, 1.5, 1.5, 'move', ['y', 1.15, 1.05]],
      /* Act 2a: north wall sprint — beams, slider, blink, boost arch */
      [-5.2, 7.4, -20.1, 2.8, .55, 'ok'],
      [-2.0, 7.7, -20.1, 1.3, 1.3, 'move', ['z', 1.25, 1.0]],
      [1.0, 8.0, -20.1, 1.3, 1.3, 'blink'],
      [3.7, 8.1, -20.1, 1.5, 1.5, 'boost'],
      [6.8, 10.2, -20.1, 2.8, .55, 'ok'],
      [10.2, 9.4, -20.1, 1.4, 1.4, 'miss'],
      [13.4, 8.9, -19.5, 1.8, 1.8, 'ok'],
      /* Act 2b: east wall gauntlet — narrow beam, zig-zag pillars, slider, invis, boost, beams */
      [14.0, 9.1, -16.0, .55, 3.4, 'ok'],
      [12.7, 9.4, -12.6, 1.2, 1.2, 'miss'],
      [14.7, 9.6, -9.8, 1.2, 1.2, 'ok'],
      [13.8, 9.8, -6.7, 1.3, 1.3, 'move', ['x', 1.2, 1.0]],
      [14.0, 10.0, -3.5, 1.3, 1.3, 'inv'],
      [14.0, 10.1, -.3, .55, 3.2, 'ok'],
      [14.0, 10.3, 3.2, 1.25, 1.25, 'blink'],
      [14.0, 10.4, 6.3, 1.5, 1.5, 'boost'],
      [14.0, 12.4, 9.8, 1.7, 1.6, 'miss'],
      [14.0, 11.8, 13.4, .55, 3.4, 'ok'],
      [14.0, 11.3, 16.9, 1.3, 1.3, 'inv'],
      [13.6, 11.0, 19.4, 1.8, 1.8, 'ok'],
      /* Act 2c: south wall balance — beams, vertical lift, zig-zag, slider */
      [10.2, 11.2, 19.5, 3.2, .55, 'ok'],
      [6.8, 11.4, 19.5, 1.25, 1.25, 'blink'],
      [3.7, 11.6, 18.6, 1.2, 1.2, 'miss'],
      [.7, 11.8, 20.1, 1.2, 1.2, 'ok'],
      [-2.5, 12.0, 19.5, 3.2, .55, 'ok'],
      [-5.9, 12.2, 19.5, 1.3, 1.3, 'move', ['z', 1.25, 1.05]],
      [-9.1, 12.4, 19.5, 1.3, 1.3, 'inv'],
      [-12.8, 12.6, 19.3, 1.8, 1.8, 'ok'],
      /* Act 2d: west wall climb — beams, slider, boost up to sky-deck */
      [-14.0, 12.8, 15.8, .55, 3.4, 'ok'],
      [-14.0, 13.0, 12.2, 1.25, 1.25, 'blink'],
      [-14.0, 13.1, 8.8, .55, 3.2, 'ok'],
      [-14.0, 13.2, 5.2, 1.3, 1.3, 'move', ['x', 1.2, 1.0]],
      [-14.0, 13.3, 1.8, 1.25, 1.25, 'miss'],
      [-14.0, 13.4, -1.5, 1.5, 1.5, 'boost'],
      [-13.8, 14.3, -5.2, 1.6, 1.6, 'ok'],
      [-13.8, 14.3, -8.5, 1.6, 1.6, 'ok'],
      /* Act 3: sky bridges over the courtyard straight to Wall of Fame */
      [-10.3, 14.4, -8.5, 3.6, .5, 'ok'],
      [-6.8, 14.4, -8.5, 1.3, 1.3, 'ok'],
      [-4.2, 14.5, -6.5, 1.3, 1.3, 'move', ['x', 1.2, 1.05]],
      [-4.2, 14.6, -2.7, .5, 3.6, 'ok'],
      [-1.7, 14.6, -.3, 1.2, 1.2, 'miss'],
      [1.2, 14.7, -2.1, 1.2, 1.2, 'inv'],
      [4.0, 14.7, -4.0, 1.3, 1.3, 'blink'],
      [4.2, 14.8, -7.6, .5, 3.4, 'ok'],
      [4.2, 14.8, -11.2, 1.25, 1.25, 'ok'],
      [2.1, 14.9, -14.0, 1.25, 1.25, 'miss'],
      [0.0, 14.9, -16.8, 1.5, 1.5, 'ok'],
      [0.0, 15.0, -20.5, .48, 3.6, 'ok'],
      [0.0, 15.0, -24.2, 1.25, 1.25, 'move', ['x', 1.2, 1.0]],
      [0.0, 15.0, -27.7, .45, 3.2, 'ok']
    ];
    COURSE.forEach(p => {
      const [x, y, z, w, d, kind, mv] = p;
      if (kind === 'move' && mv) {
        const m = plat(x, y, z, w, d, 'ok', false); m.material = lam(0xFFD84A);
        MOVE.push({ m, c: COL[COL.length - 1], ax: mv[0], b: mv[0] === 'x' ? x : mv[0] === 'y' ? y : z, amp: mv[1], sp: mv[2] });
      } else {
        const isStat = kind === 'ok' || kind === 'miss' || kind === 'boost';
        const m = plat(x, y, z, w, d, kind === 'inv' ? 'wire' : kind, isStat);
        if (kind === 'inv') INVIS.push({ m, x, y, z });
      }
    });
    ROUTE_N = COURSE.length;
  }
  plat(0, 15, -31.6, 9, 3.4, 'ok', true);
  batchGroup(staticP);
  { const wp = new T.Mesh(new T.BoxGeometry(1.6, .08, 1.6), new T.MeshBasicMaterial({ map: ctex(256, 256, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#C8FF16'; c.lineWidth = 6; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64, 256); c.moveTo(0, k * 64); c.lineTo(256, k * 64); c.stroke(); } c.fillStyle = '#C8FF16'; c.font = '900 80px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WIRE', 128, 134); }) })); wp.position.set(WPAD[0], .04, WPAD[1]); sc.add(wp); }
  const WF = { w: 16, h: 8, c: document.createElement('canvas'), tags: [] }; WF.c.width = 2048; WF.c.height = 1024; WF.t = new T.CanvasTexture(WF.c); WF.t.encoding = T.sRGBEncoding; WF.t.anisotropy = ANI;
  const IMG = {}; const drawTags = tags => { if (tags) WF.tags = tags; const c = WF.c.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#10110E'; c.fillRect(0, 0, 2048, 1024); c.fillStyle = '#D6D6CB'; c.fillRect(10, 10, 2028, 1004); c.fillStyle = '#000660'; c.fillRect(10, 10, 2028, 150);
    c.fillStyle = '#C8FF16'; c.font = '900 104px Archivo, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('★ WALL OF FAME', 44, 90); c.fillStyle = '#fff'; c.font = '700 40px Archivo, sans-serif'; c.textAlign = 'right'; c.fillText(WF.tags.length + ' / 48 CLIMBED UP HERE', 2000, 92);
    c.textAlign = 'center'; WF.tags.forEach(g => { const col = g.i % 8, row = Math.floor(g.i / 8) % 6, cx = 10 + (col + .5) * 253.5, cy = 170 + (row + .5) * 140, a = ((g.i * 37) % 13 - 6) * .02; c.fillStyle = 'rgba(16,17,14,.35)'; c.font = '700 18px Archivo, sans-serif'; c.fillText('#' + g.i, cx - 108, cy - 56);
      if (g.v) { const key = g.i + '_' + g.v; let im = IMG[key]; if (!im && o.net) { im = IMG[key] = new Image(); im.crossOrigin = 'anonymous'; im.onload = () => drawTags(); im.src = o.net.replace(/^ws/, 'http') + 'img?i=' + g.i + '&v=' + g.v; } if (im && im.complete && im.naturalWidth) c.drawImage(im, cx - 122, cy - 67, 244, 135); return; } let fs = 72; c.font = 'italic 900 ' + fs + 'px Archivo, sans-serif'; const tw = c.measureText(g.s).width; if (tw > 236) fs = Math.floor(fs * 236 / tw);
      c.save(); c.translate(cx, cy); c.rotate(a); c.font = 'italic 900 ' + fs + 'px Archivo, sans-serif'; c.lineJoin = 'round'; c.lineWidth = Math.max(6, fs * .16); c.strokeStyle = '#10110E'; c.strokeText(g.s, 0, 0); c.fillStyle = 'hsl(' + g.h + ',95%,58%)'; c.fillText(g.s, 0, 0); c.restore(); }); WF.t.needsUpdate = true; };
  drawTags([]);
  { const back = new T.Mesh(new T.BoxGeometry(WF.w + .6, WF.h + .6, .5), lam(0xD6D6CB)); back.position.set(0, 19.6, -34.3); back.userData.occ = 1; sc.add(back); const m = new T.Mesh(new T.PlaneGeometry(WF.w, WF.h), new T.MeshBasicMaterial({ map: WF.t })); m.position.set(0, 19.6, -34.03); m.userData.occ = 1; sc.add(m);
    const term = new T.Mesh(new T.BoxGeometry(1.2, 1.1, .6), lam(0xD6D6CB)); term.position.set(0, 15.55, -32.8); term.add(new T.LineSegments(new T.EdgesGeometry(term.geometry), edge)); term.userData.occ = 1; sc.add(term); const scr = new T.Mesh(new T.PlaneGeometry(1, .7), bas(LIME)); scr.position.set(0, 15.65, -32.49); scr.userData.occ = 1; sc.add(scr); }
  /* sofa: rounded parts instead of bare boxes */
  { const sf = new T.Group(), A = 0x2B3A8F, Bc = 0x3D4FB5; const add = (m, x, y, z, rx) => { m.position.set(x, y, z); if (rx) m.rotation.x = rx; sf.add(m); return m; };
    add(rbox(3, .34, 1.1, .1, A), 0, .33, 0); [-.7, .7].forEach(x => { add(rbox(1.36, .26, .92, .11, Bc), x, .6, -.04); add(rbox(1.36, .78, .3, .13, Bc), x, 1.0, .42, -.22); }); [-1.62, 1.62].forEach(x => add(rbox(.36, .7, 1.16, .15, A), x, .55, 0)); add(rbox(3.1, 1.0, .26, .12, A), 0, .75, .56);
    [[-1.35, -.42], [1.35, -.42], [-1.35, .46], [1.35, .46]].forEach(q => { const l = new T.Mesh(new T.CylinderGeometry(.05, .035, .16, 12), lam(INK)); l.position.set(q[0], .08, q[1]); sf.add(l); }); [-.7, .7].forEach(x => { const b = new T.Mesh(new T.SphereGeometry(.03, 10, 8), lam(0x1d2760)); b.position.set(x, 1.05, .28); sf.add(b); });
    sf.position.set(11.6, 0, 19.8); sf.userData.noOcl = 1; /* never x-rayed: people sit on it with the camera close */ batchGroup(sf); sc.add(sf); COL.push([10.1, 13.1, 19.25, 20.35, .46], [10.1, 13.1, 20.2, 20.6, 1.25], [9.8, 10.2, 19.25, 20.4, .9], [13, 13.4, 19.25, 20.4, .9]); }

  /* ---------- film windows on the walls ---------- */
  const PW = 2.6, PH = 5.06, PY = 3.05, SL = [];
  [[7.26, 0], [6.74, Math.PI], [-6.74, 0], [-7.26, Math.PI]].forEach(a => [-2.2, 2.2].forEach(x => SL.push([a[1] ? -x : x, a[0], a[1]])));
  [14, 7, 0, -7, -14].forEach(z => SL.push([-HX + .01, z, Math.PI / 2])); [14, 7, 0, -30].forEach(z => SL.push([HX - .01, z, -Math.PI / 2]));
  const P = W.slice(0, SL.length).map((w, k) => { const c = document.createElement('canvas'); c.width = 360; c.height = 700; const x = c.getContext('2d'), tex = new T.CanvasTexture(c), img = new Image(); img.crossOrigin = 'anonymous'; tex.encoding = T.sRGBEncoding; tex.anisotropy = ANI;
    const paint = src => { x.fillStyle = '#10110E'; x.fillRect(0, 0, 360, 700); x.fillStyle = '#EEEEE4'; x.fillRect(4, 4, 352, 692); x.fillStyle = '#d6d6cb'; x.fillRect(8, 8, 344, 44); x.fillStyle = '#10110E'; x.fillRect(8, 52, 344, 3);
      x.font = '900 26px Archivo, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('▶ ' + w.t, 18, 31); x.font = '700 18px JetBrains Mono, monospace'; x.textAlign = 'right'; x.fillText(w.n || '', 342, 31);
      if (src) { const sw = src.videoWidth || src.width, sh = src.videoHeight || src.height; if (sw) { const r = Math.max(344 / sw, 637 / sh), dw = sw * r, dh = sh * r; x.save(); x.beginPath(); x.rect(8, 55, 344, 637); x.clip(); x.drawImage(src, 8 + (344 - dw) / 2, 55 + (637 - dh) / 2, dw, dh); x.restore(); } }
      tex.needsUpdate = true; };
    paint(); img.onload = () => paint(img); img.src = CDN + w.k + '.jpg';
    const s = SL[k], nx = Math.sin(s[2]), nz = Math.cos(s[2]), m = new T.Mesh(new T.PlaneGeometry(PW, PH), new T.MeshBasicMaterial({ map: tex }));
    m.userData.art = true; m.position.set(s[0] + nx * .03, PY, s[1] + nz * .03); m.rotation.y = s[2]; sc.add(m);
    return { w, m, paint, img, fx: s[0] + nx * 2.4, fz: s[1] + nz * 2.4 }; });
  const FKP = P.find((p, k) => SL[k][0] > 0 && Math.abs(SL[k][1]) < .1) || null; /* the film window that hangs across the fake wall hides with it */
  /* single reusable GPU video plane for full-length artwork playback (no per-frame 2D canvas redraw) */
  /* small pool of GPU video planes: the nearest artwork plays, its neighbours are buffered ahead so playback starts at once */
  let artNear = null, artC = null, artCt = 0, vpT = 0, cur = null; const VP = [];
  const showVid = () => { const s = cur; if (s && artNear && s.art === artNear && s.v.readyState >= 2 && !s.mesh.visible) { mark('video start'); vcrop(s); if (s.mesh.parent !== artNear.m) artNear.m.add(s.mesh); s.mesh.visible = true; } };
  /* fit the video into the work's picture area: cover crop, plus the work's own zoom/focus (press room) */
  const vcrop = s => { const a = s.art, v = s.v, va = (v.videoWidth || 9) / (v.videoHeight || 16), ta = a && a.vw ? a.vw / a.vh : 344 / 637, z = a && a.zoom > 1 ? a.zoom : 1, fo = (a && a.focus) || [.5, .5]; let rx = 1, ry = 1; if (va > ta) rx = ta / va; else ry = va / ta; rx /= z; ry /= z;
    const cl = (q, r) => Math.max(0, Math.min(1 - r, q)); s.tex.repeat.set(rx, ry); s.tex.offset.set(cl(fo[0] - rx / 2, rx), cl(1 - fo[1] - ry / 2, ry));
    if (a && a.vw) { s.mesh.scale.set(a.vw / (PW * 344 / 360), a.vh / (PH * 637 / 700), 1); s.mesh.position.set(0, a.vy || 0, .012); } else { s.mesh.scale.set(1, 1, 1); s.mesh.position.set(0, -PH * 23.5 / 700, .012); } };
  const mkV = () => { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.crossOrigin = 'anonymous'; v.preload = 'auto';
    const tex = new T.VideoTexture(v); tex.encoding = T.sRGBEncoding; tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter; if (JT.vrgba) tex.format = T.RGBAFormat;
    const mesh = new T.Mesh(new T.PlaneGeometry(PW * 344 / 360, PH * 637 / 700), new T.MeshBasicMaterial({ map: tex }));
    mesh.position.set(0, -PH * 23.5 / 700, .012); mesh.userData.art = true; mesh.visible = false;
    const s = { v, tex, mesh, art: null, tries: 0 }; v.onloadedmetadata = () => vcrop(s); /* a failed load (the file host sometimes fumbles the first request) is retried a few times */ v.onerror = () => { const a = s.art, u = v.currentSrc || v.src; if (!a || s.tries++ >= 3) return; setTimeout(() => { if (alive && s.art === a && v.error) { v.src = u; v.load(); if (cur === s) v.play().catch(() => {}); } }, 900 * s.tries); }; v.onplaying = showVid; v.oncanplay = showVid; VP.push(s); return s; };
  for (let k = 0; k < (JT.vpool || (isMob ? 2 : 3)); k++) mkV();
  const adist = a => Math.hypot(a.fx - me.position.x, a.fz - me.position.z);
  const slotFor = a => { let s = VP.find(q => q.art === a); if (s) return s; let fd = -1; for (const q of VP) { if (q === cur) continue; const d = q.art ? adist(q.art) : 1e9; if (d > fd) { fd = d; s = q; } }
    s.mesh.visible = false; s.art = a; s.tries = 0; s.v.src = a.url || CDN + 'm/' + a.w.k + '.mp4'; s.v.load(); return s; };
  gv = VP[0].v; const vidMesh = VP[0].mesh;
  const sign = (txt, sub, w, h, x, y, z, ry, bg) => { const t = ctex(1024, Math.round(1024 * h / w), (c, cvs) => { const H = cvs.height; c.fillStyle = '#10110E'; c.fillRect(0, 0, 1024, H); c.fillStyle = bg; c.fillRect(8, 8, 1008, H - 16); c.fillStyle = '#d6d6cb'; c.fillRect(8, 8, 1008, 70); c.fillStyle = '#10110E'; c.fillRect(8, 78, 1008, 5);
      c.font = '900 40px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(sub, 30, 45); c.font = '900 ' + Math.round(H * .34) + 'px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText(txt, 512, 83 + (H - 91) / 2, 940); });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; sc.add(m); return m; };
  const contact = sign('CONTACT ↗', '✉ CONTACT', 8, 4, 0, 3.2, -HZ + .03, 0, '#C8FF16');
  sign('JILROCK', '▣ GALLERY.EXE', 10, 4, 0, 3.2, HZ - .03, Math.PI, '#EEEEE4');
  sign('YOU FOUND IT', '★ SECRET_ROOM.TMP', 7.2, 3.6, 24.95, 3.2, 0, -Math.PI / 2, '#C8FF16');
  /* route start sign: GAME STARTS HERE, classic route + current record (redrawn by drawLb) */
  const stC = document.createElement('canvas'); stC.width = 1024; stC.height = 560; const stT = new T.CanvasTexture(stC); stT.encoding = T.sRGBEncoding; stT.anisotropy = ANI;
  const drawStart = rec => { const c = stC.getContext('2d'), H = 560; c.textAlign = 'left'; c.fillStyle = '#10110E'; c.fillRect(0, 0, 1024, H); c.fillStyle = '#C8FF16'; c.fillRect(8, 8, 1008, H - 16); c.fillStyle = '#d6d6cb'; c.fillRect(8, 8, 1008, 70); c.fillStyle = '#10110E'; c.fillRect(8, 78, 1008, 5);
    c.textBaseline = 'middle'; c.font = '900 38px Archivo, sans-serif'; c.fillText('▣ CLASSIC ROUTE', 30, 45); c.textAlign = 'right'; c.font = "700 34px 'JetBrains Mono', monospace"; c.fillText(rec ? 'RECORD ' + rec : 'NO RECORD YET', 994, 45);
    c.textAlign = 'center'; c.font = '900 142px Archivo, sans-serif'; c.fillText('GAME STARTS', 512, 240, 960); c.fillText('HERE ↑', 512, 410, 960); stT.needsUpdate = true; };
  { const m = new T.Mesh(new T.PlaneGeometry(4, 2.19), new T.MeshBasicMaterial({ map: stT })); m.position.set(-HX + .02, 3.24, -17.8); m.rotation.y = Math.PI / 2; sc.add(m); drawStart(''); if (document.fonts) document.fonts.ready.then(() => drawStart(stC._r || '')); }

  /* ---------- snow, footprints ---------- */
  const SN = isMob ? 420 : 900, sp = new Float32Array(SN * 3), sv = new Float32Array(SN); for (let k = 0; k < SN; k++) { sp[k * 3] = (Math.random() - .5) * 44; sp[k * 3 + 1] = Math.random() * 20; sp[k * 3 + 2] = (Math.random() - .5) * 44; sv[k] = .9 + Math.random() * 1.3; }
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(sp, 3));
  const snow = new T.Points(sg, new T.PointsMaterial({ size: Math.round(1.5 * rd.getPixelRatio()), sizeAttenuation: false, color: 0xffffff, fog: false })); snow.frustumCulled = false; sc.add(snow);
  const fpm = new T.PlaneGeometry(.2, .36), FP = []; for (let k = 0; k < 36; k++) { const m = new T.Mesh(fpm, new T.MeshBasicMaterial({ color: 0x8f9bd0, transparent: true, opacity: 0, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .025; m.visible = false; sc.add(m); FP.push(m); }
  let fpi = 0, fpd = 0, fps = 1;

  /* ---------- character ---------- */
  const me = new T.Group(); me.position.set(0, 0, 17); me.rotation.y = Math.PI; sc.add(me);
  let mixer = null, A = {}, ready = false, emote = null, eW = 0, vx = 0, vz = 0, air = false, jvy = 0, aW = 0, proto = null, CL = {}, body = null;
  let falling = false, fallVy = 0, errShown = false, respT = 0;
  const respawn = () => { clearTimeout(respT); falling = false; fallVy = 0; air = false; jvy = 0; vx = vz = 0; errShown = false; errBox.style.display = 'none'; me.position.set(0, 0, 17); me.rotation.y = Math.PI; yaw = 0; pitch = .2; };
  errBox.querySelector('.gresp').onclick = respawn;
  const WALK = 1.6, RUN = 5.0, RUNCLIP = 4.3, WALKCLIP = 1.6, CPH = { walk: 0, run: 0 }; let gph = 0;
  const gait = (a, wk, rn, sp, ph, dt) => { const wr = rn / Math.max(.001, rn + wk), dw = a.walk.getClip().duration, dr = a.run.getClip().duration, cyc = (1 - wr) * dw / Math.max(.55, sp / WALKCLIP) + wr * dr / Math.max(.7, sp / RUNCLIP); ph = (ph + dt / cyc) % 1; a.walk.timeScale = 0; a.run.timeScale = 0; a.walk.time = ((ph + CPH.walk) % 1) * dw; a.run.time = ((ph + CPH.run) % 1) * dr; return ph; };
  Promise.all([new Promise((ok, no) => new T.GLTFLoader().load(o.base + 'xbot.glb', ok, e => { if (e.total) hint.textContent = 'LOADING ' + Math.round(e.loaded / e.total * 100) + '%'; }, no)), fetch(o.base + 'anims.json').then(r => r.json()), Promise.resolve(null), fetch(o.base + 'air.json').then(r => r.json())]).then(r => { if (!alive) return;
    const g = r[0].scene, joints = body = new T.MeshLambertMaterial({ color: 0x7d7d7d, skinning: true });
    g.traverse(m => { if (m.isMesh) { m.frustumCulled = false; m.material = /joint/i.test(m.material.name || m.name) ? joints : body; if (wireOn) m.material.wireframe = true; } }); if (T.SkeletonUtils) proto = T.SkeletonUtils.clone(g); me.add(g);
    rigOn(g);
    mixer = new T.AnimationMixer(g);
    Object.keys(r[1]).forEach(k => { const c = r[1][k], clip = new T.AnimationClip(k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); A[k] = mixer.clipAction(clip); CL[k] = clip; if (k in CPH) CPH[k] = c.ph || 0; });
    Object.keys(r[3]).forEach(k => { const c = r[3][k]; AIRC[k] = new T.AnimationClip('air_' + k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); }); AIR = mkAir(mixer);
    ['idle', 'walk', 'run'].forEach(k => { A[k].play(); A[k].setEffectiveWeight(k === 'idle' ? 1 : 0); });
    ['jump', 'wave'].forEach(k => { if (A[k]) { A[k].setLoop(T.LoopOnce, 1); A[k].clampWhenFinished = true; } }); A.jump.timeScale = 1.5;
    mixer.addEventListener('finished', () => { emote = null; });
    ready = true; setTimeout(() => { if (alive) warm(); }, 60); setTimeout(() => { if (alive) warm(); }, 4000); hint.hidden = true; hint.classList.add('tip'); hint._t = 1; jb.hidden = false; db.hidden = !!DESK; joy.hidden = false; play('wave'); askNick(); { let hb = null; g.traverse(b => { if (b.isBone && b.name === 'mixamorigHips') hb = b; }); loadNpc(); }
  }).catch(() => { hint.textContent = 'COULD NOT LOAD'; });
  /* rig controllers drawn like Auto-Rig Pro: yellow centre, blue left, red right; boxes for IK hands and feet, spheres for poles, rings for spine and head */
  const rigOn = g => { const B = {}; g.traverse(b => { if (b.isBone) B[b.name] = b; }); g.updateMatrixWorld(true); const mm = new T.Matrix4(), gi = new T.Matrix4().copy(g.matrixWorld);
    arp(g, B).forEach(w => { const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array(w.p), 3));
      const l = new T.LineSegments(geo, new T.LineBasicMaterial({ color: new T.Color(w.c[0], w.c[1], w.c[2]), depthTest: false, transparent: true })); l.renderOrder = 9; l.frustumCulled = false;
      const b = B[w.b]; if (!b) { g.add(l); return; } mm.copy(b.matrixWorld).invert().multiply(gi); l.applyMatrix4(mm); b.add(l); }); };
  const arp = (g, B) => { const out = [], Yc = [1, .82, .05], Lc = [.15, .55, 1], Rc = [1, .2, .18], v = new T.Vector3(), P = n => { const b = B['mixamorig' + n]; return b ? g.worldToLocal(b.getWorldPosition(v)).clone() : null; };
    const ring = (c, rx, rz, ax, n = 28) => { const p = []; for (let i = 0; i < n; i++) { for (const a of [i / n * 6.2832, (i + 1) / n * 6.2832]) { const u = Math.cos(a) * rx, w = Math.sin(a) * rz; ax === 'y' ? p.push(c.x + u, c.y, c.z + w) : ax === 'x' ? p.push(c.x, c.y + u, c.z + w) : p.push(c.x + u, c.y + w, c.z); } } return p; };
    const box = (c, x, y, z) => { const p = [], C = [[-1, -1, -1], [1, -1, -1], [1, -1, 1], [-1, -1, 1], [-1, 1, -1], [1, 1, -1], [1, 1, 1], [-1, 1, 1]], E = [0, 1, 1, 2, 2, 3, 3, 0, 4, 5, 5, 6, 6, 7, 7, 4, 0, 4, 1, 5, 2, 6, 3, 7]; E.forEach(i => p.push(c.x + C[i][0] * x / 2, c.y + C[i][1] * y / 2, c.z + C[i][2] * z / 2)); return p; };
    const ball = (c, r) => ring(c, r, r, 'x', 12).concat(ring(c, r, r, 'y', 12), ring(c, r, r, 'z', 12));
    const add = (b, p, c) => out.push({ b: b && 'mixamorig' + b, p, c });
    const hips = P('Hips'), sp = P('Spine'), sp1 = P('Spine1'), sp2 = P('Spine2'), nk = P('Neck'), hd = P('Head'), top = P('HeadTop_End') || (hd && hd.clone().setY(hd.y + .2)); if (!hips) return out;
    { const O = new T.Vector3(0, .015, 0), p = ring(O, .4, .4, 'y', 36); [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(d => { const a = [d[0] * .4, d[1] * .4], t = [d[0] * .56, d[1] * .56], n = [-d[1] * .07, d[0] * .07]; p.push(a[0] + n[0], .015, a[1] + n[1], t[0], .015, t[1], t[0], .015, t[1], a[0] - n[0], .015, a[1] - n[1]); }); add(null, p, Yc); }
    add('Hips', box(hips, .4, .16, .3), Yc);
    if (sp) add('Spine', ring(sp, .19, .15, 'y'), Yc); if (sp1) add('Spine1', ring(sp1, .2, .155, 'y'), Yc); if (sp2) add('Spine2', ring(sp2.clone().setY(sp2.y + .04), .22, .165, 'y'), Yc);
    if (nk) add('Neck', ring(nk.clone().setY(nk.y + .03), .085, .085, 'y', 16), Yc);
    [['Left', Lc, 1], ['Right', Rc, -1]].forEach(S => { const n = S[0], c = S[1], sg = S[2], sh = P(n + 'Shoulder'), ar = P(n + 'Arm'), fa = P(n + 'ForeArm'), ha = P(n + 'Hand'), ul = P(n + 'UpLeg'), lg = P(n + 'Leg'), ft = P(n + 'Foot'), toe = P(n + 'ToeBase');
      if (ar && fa) add(n + 'Arm', ring(ar.clone().lerp(fa, .5), .07, .07, 'x', 14), c); if (fa && ha) add(n + 'ForeArm', ring(fa.clone().lerp(ha, .5), .06, .06, 'x', 14), c);
      if (ha) add(n + 'Hand', box(ha.clone().setX(ha.x + sg * .06), .17, .1, .13), c);
      if (ul && lg) add(n + 'UpLeg', ring(ul.clone().lerp(lg, .5), .1, .1, 'y', 16), c); if (lg && ft) add(n + 'Leg', ring(lg.clone().lerp(ft, .5), .075, .075, 'y', 16), c);
      if (ft) { const z1 = toe ? toe.z + .1 : ft.z + .22; add(n + 'Foot', box(new T.Vector3(ft.x, .055, (ft.z - .09 + z1) / 2), .15, .11, z1 - ft.z + .09), c); const hp = []; for (let i = 0; i < 8; i++) for (const a of [i / 8 * 3.1416, (i + 1) / 8 * 3.1416]) hp.push(ft.x + Math.cos(a) * .05, .02, ft.z - .16 - Math.sin(a) * .05); add(n + 'Foot', hp, c); } });
    return out; };
  /* air poses: Mixamo jump (standing), running jump (launch), falling; clip time is driven by vertical speed */
  const AIRC = {}; let AIR = null; const AST = { runw: 0, lt: -1, w: 0, tf: 0 };
  /* dances: clips from dances.json (loaded on first use). DANCE picks a random one, never the same twice in a row; pressing again changes it;
     moving or jumping ends it. Other players see the same dance: its number travels in the speed field of the position message as a negative value
     (a dancer stands still, so real speed is 0), which needs no server change. */
  let DNC = null, DNK = [], ND = 0, dnLoad = null, sWant = false, seat = null, dance = -1, dLast = -1, dAct = null, dPrev = null, dFade = 0, dW = 0, dWant = false;
  const loadDances = () => dnLoad || (dnLoad = Promise.all([fetch(o.base + 'dances.json').then(r => r.json()), fetch(o.base + 'sits.json').then(r => r.json())]).then(([j0, j1]) => { ND = Object.keys(j0).length; const j = Object.assign({}, j0, j1); DNK = Object.keys(j); DNC = DNK.map(k => { const c = j[k], clip = new T.AnimationClip('dn_' + k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); clip.tracks.forEach(t => t.setInterpolation(T.InterpolateLinear)); return clip; }); if (dWant && alive) { dWant = false; startDance(); } if (sWant && alive) { sWant = false; sitDown(); } }).catch(() => { dnLoad = null; }));
  const dnAct = (mx, i) => { const a = mx.clipAction(DNC[i]); a.reset(); const once = ND && i >= ND + 3; a.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity); a.clampWhenFinished = once; a.timeScale = i === ND + 3 ? 1.15 : i === ND + 4 ? 1.2 : 1; a.setEffectiveWeight(0); a.play(); return a; };
  const stopDance = () => { dance = -1; dWant = false; sWant = false; };
  /* the sofa. SIT DOWN: the visitor walks to the free cushion nearer to them, turns round, and sits down with a real sit-down clip
     (its forward hip motion carries them back onto the cushion); a seated loop follows. STAND UP, a move key or jump plays the stand-up
     clip and gives control back where the hips ended. Sitting clips sit after the dances in the same list (sit, wait, laugh, down, up),
     so other players see every step. The model is lifted by SEATY in step with how low the hips are, so it rests on the cushion. */
  const SOFA = { x: 11.6, z: 19.72, seats: [-.7, .7] }, SEATY = .22, HST = 104, HSIT = 61, SPRINT = 6.4;
  const playD = (i, fade = .28) => { if (dPrev) { dPrev.stop(); dPrev = null; } if (dAct && fade > 0) { dPrev = dAct; dFade = fade; } else { if (dAct) dAct.stop(); dFade = 0; } dance = dLast = i; emote = null; dAct = dnAct(mixer, i); dAct.setEffectiveWeight(dPrev ? 0 : dW); };
  const sitDown = () => { if (!ready || falling || air || chatOn || seat) return; if (!DNC) { sWant = true; loadDances(); return; }
    const sx = SOFA.seats.map(d => SOFA.x + d).sort((a, b) => Math.abs(a - me.position.x) - Math.abs(b - me.position.x))[0];
    const hb = mixer.getRoot().getObjectByName('mixamorigHips'), k = hb ? (hb.getWorldPosition(v3).y - me.position.y) / hb.position.y : .0095;
    seat = { x: sx, ph: 'walk', t: 0, off: DNC[ND + 3].tracks[0].values[2] * k }; };
  const standUp = () => { if (!seat) return; if (seat.ph === 'walk') { seat = null; return; } if (seat.ph === 'up') return; seat.ph = 'up'; seat.t = 0; playD(ND + 4, .22); };
  /* runs every frame after movement: drives the walk, the turn and the clips */
  const seatTick = (dt, mag) => { if (!seat) return 0; const S = seat; S.t += dt;
    if (S.ph === 'walk') { if (mag || air || falling) { seat = null; return 0; } const fz = Math.min(18.88, SOFA.z - S.off - .02), dx = S.x - me.position.x, dz = fz - me.position.z, l = Math.hypot(dx, dz);
      if (l < .1 || S.t > 4) { S.ph = 'turn'; S.t = 0; S.z0 = me.position.z; S.x0 = me.position.x; vx = vz = 0; return 0; } const v = Math.min(WALK, l * 3 + .5); return [dx / l * v, dz / l * v]; }
    vx = vz = 0; spd = 0; me.position.y = 0;
    if (S.ph === 'turn') { const u = Math.min(1, S.t / .4); me.position.x = S.x0 + (S.x - S.x0) * u; me.position.z = S.z0 + (SOFA.z - S.off - S.z0) * u; me.rotation.y = lerpA(me.rotation.y, Math.PI, Math.min(1, dt * 13)); yaw = lerpA(yaw, Math.PI - .38, Math.min(1, dt * 3));
      if (u >= 1) { S.ph = 'down'; S.t = 0; me.rotation.y = Math.PI; playD(ND + 3, 0); } return 0; }
    me.position.x = S.x; me.position.z = S.ph === 'down' ? SOFA.z - S.off * (1 - dW) : SOFA.z; me.rotation.y = Math.PI;
    if (S.ph === 'down') { yaw = lerpA(yaw, Math.PI - .38, Math.min(1, dt * 3)); pitch += (.14 - pitch) * Math.min(1, dt * 3); if (dAct && dAct.time >= DNC[ND + 3].duration - .26) { S.ph = 'sit'; S.t = 0; playD(ND + (Math.random() < .7 ? 0 : 1), .28); } return 0; }
    if (S.ph === 'up' && dAct && dAct.time >= DNC[ND + 4].duration - .02) { const hb = mixer.getRoot().getObjectByName('mixamorigHips'); hb.getWorldPosition(v3); if (dPrev) { dPrev.stop(); dPrev = null; } dAct.stop(); dAct = null; dFade = 0; dW = 0; dance = -1; seat = null; mixer.getRoot().position.y = 0; me.position.set(v3.x, 0, v3.z); }
    return 0; };
  const startDance = () => { if (!ready || falling || air || chatOn || seat) return; if (!DNC) { dWant = true; loadDances(); return; } seat = null; let i = Math.floor(Math.random() * ND); if (ND > 1 && i === dLast) i = (i + 1 + Math.floor(Math.random() * (ND - 1))) % ND;
    if (dAct) dAct.stop(); dance = dLast = i; emote = null; dAct = dnAct(mixer, i); dAct.setEffectiveWeight(dW); };
  const mkAir = mx => { const a = {}; for (const k in AIRC) { a[k] = mx.clipAction(AIRC[k]); a[k].play(); a[k].timeScale = 0; a[k].setEffectiveWeight(0); } return a; };
  const poseAir = (a, S, air, vy, fall, dt) => { if (!a || !a.jup) return 0; if (S.pa && !air && !fall && S.pv < -2.5) S.lt = 0; if (air && !S.pa) S.tf = 0; S.pa = air; S.pv = vy;
    let wj = 0, wr = 0, wf = 0, tgt = 0;
    if (fall) { tgt = 1; wf = 1; a.fall.time = (a.fall.time + dt) % AIRC.fall.duration; S.lt = -1; }
    else if (air) { tgt = 1; S.lt = -1; if (vy > 0) { const u = Math.max(0, Math.min(1, 1 - vy / 6.6)); a.jup.time = .8 + u * .3; a.jrun.time = .7 + u * .33; wr = S.runw; } else { S.tf += dt; const u = Math.min(1, -vy / 7); a.jup.time = 1.1 + u * .37; a.jrun.time = 1.03; wr = S.runw * Math.max(0, 1 - S.tf * 4); } wj = 1 - wr; }
    else if (S.lt >= 0) { S.lt += dt; const k = S.lt / .32; if (k >= 1) S.lt = -1; else { a.jup.time = 1.5 + k * .7; wj = 1; tgt = (1 - k * k) * (S.runw ? .55 : 1); } }
    S.w += (tgt - S.w) * Math.min(1, dt * (tgt > S.w ? 16 : 12)); if (S.lt >= 0) S.w = Math.max(S.w, tgt * .9);
    a.jup.setEffectiveWeight(S.w * wj); a.jrun.setEffectiveWeight(S.w * wr); a.fall.setEffectiveWeight(S.w * wf); return S.w; };
  const play = k => { if (!ready || emote || !A[k]) return; emote = A[k]; emote.reset().setEffectiveWeight(1).play(); };

  /* ---------- other people ---------- */
  const OTH = new Map(); let ws = null, netT = 0;
  const label = (txt, col) => { const t = ctex(512, 64, x => { x.font = '700 32px ' + FLF + 'Archivo, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; x.lineWidth = 6; x.strokeStyle = 'rgba(16,17,14,.85)'; x.strokeText(txt, 256, 34, 500); x.fillStyle = col || '#fff'; x.fillText(txt, 256, 34, 500); });
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(2 * LS, .25 * LS, 1); s.position.y = 1.98; s.renderOrder = 10; return s; };
  const ncol = q => '#fff', flag = cc => /^[A-Z]{2}$/.test(cc || '') ? ' ' + String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)) : '', nk = q => q.nick + (q.st ? ' ★' : '') + flag(q.cc);
  const isGh = id => typeof id === 'string' && id.slice(0, 2) === 'gh', onl = () => { let n = 1; OTH.forEach((v, id) => { if (!isGh(id)) n++; }); hudO.textContent = ws && ws.readyState === 1 ? '● ' + n + ' online' : ''; };
  const tint = q => q.admin ? new T.Color(LIME) : new T.Color().setHSL(q.hue / 360, .7, .55), tag = q => (q.admin ? '★ ' : '') + q.nick;
  const addOther = q => { if (!proto || OTH.has(q.id) || OTH.size >= 30) return; mark('player joined'); const g = T.SkeletonUtils.clone(proto), grp = new T.Group(), mat = new T.MeshLambertMaterial({ color: tint(q), skinning: true, wireframe: !!wireOn });
    g.traverse(m => { if (m.isMesh) { m.material = mat; m.frustumCulled = false; } }); if (!isGh(q.id)) rigOn(g); const bub = bubble(); grp.add(g); const tag = label(nk(q), ncol(q)); grp.add(tag); grp.add(bub); grp.position.set(q.x, q.y, q.z); grp.rotation.y = q.r; sc.add(grp);
    const mx = new T.AnimationMixer(g), a = {}; ['idle', 'walk', 'run'].forEach(k => { a[k] = mx.clipAction(CL[k]); a[k].play(); a[k].setEffectiveWeight(k === 'idle' ? 1 : 0); });
    OTH.set(q.id, { grp, tag, q: { nick: q.nick, cc: q.cc, st: q.st }, mx, a, bub, ar: mkAir(mx), as: { runw: 0, lt: -1, w: 0, tf: 0 }, nick: q.nick, hue: q.hue, admin: q.admin, air: 0, aw: 0, x: q.x, y: q.y, z: q.z, r: q.r, s: q.s || 0, cs: 0 }); onl(); };
  const dropOther = id => { const p = OTH.get(id); if (p) { sc.remove(p.grp); OTH.delete(id); onl(); } };
  /* admission: ask the gate for a seat (layer) before opening the socket; queue ticket when full; old server = direct socket */
  let qT = 0, qTk = '', qFail = 0, qEl = null, qGen = 0, LV = false;
  const setLive = v => { LV = v; cbtn.hidden = !v || !!npill; if (!v) { if (chatOn) closeChat(); if (pad.style.display !== 'none' && typeof closePad === 'function') closePad(); near = undefined; } };
  const qShow = (t, tap) => { if (!t) { if (qEl) qEl.style.display = 'none'; return; } if (!qEl) { qEl = document.createElement('div'); qEl.setAttribute('role', 'status'); Object.assign(qEl.style, { position: 'absolute', left: DESK ? '150px' : 'calc(10px + env(safe-area-inset-left))', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 4, maxWidth: 'calc(100% - 120px)', boxSizing: 'border-box', padding: '3px 7px', background: '#C0C0C0', color: '#000', border: '2px solid', borderColor: '#fff #404040 #404040 #fff', boxShadow: '1px 1px 0 #000', font: '700 11px/1.25 Tahoma,Arial,sans-serif', whiteSpace: 'normal', pointerEvents: 'auto' }); on(qEl, 'click', () => { if (qEl._tap && !ws) { qFail = 0; qGen++; clearTimeout(qT); qShow('CONNECTING…'); connect(); } }); box.appendChild(qEl); } qEl._tap = !!tap; qEl.style.cursor = tap ? 'pointer' : 'default'; qEl.style.minHeight = tap ? '30px' : ''; qEl.style.display = 'flex'; qEl.style.alignItems = 'center'; qEl.textContent = t; };
  const cidGet = () => { const mk = () => 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36); try { let c = localStorage.getItem('jl_cid'); if (!c) { c = mk(); localStorage.setItem('jl_cid', c); } return c; } catch (e) { return window.__jlcid || (window.__jlcid = mk()); } };
  const retry = ms => { clearTimeout(qT); if (alive) qT = setTimeout(connect, ms); };
  const backoff = () => Math.min(60000, 4000 * 2 ** Math.min(qFail++, 4)) * (0.7 + Math.random() * 0.6);
  const connect = () => { if (!alive || !o.net || ws) return; clearTimeout(qT);
    if (qFail >= 6) { qShow('OFFLINE · TAP TO RETRY', 1); return; }
    const gen = ++qGen, ac = window.AbortController ? new AbortController() : null, hang = setTimeout(() => { if (ac) ac.abort(); if (gen === qGen) { qGen++; qShow('OFFLINE · TAP TO RETRY', 1); retry(backoff()); } }, 8000);
    const room = new URLSearchParams(location.search).get('room'), cid = cidGet();
    fetch(o.net.replace(/^ws/, 'http').replace(/\/+$/, '') + '/admit?cid=' + encodeURIComponent(cid) + (qTk ? '&q=' + encodeURIComponent(qTk) : '') + (room ? '&room=' + encodeURIComponent(room) : ''), { cache: 'no-store', signal: ac ? ac.signal : undefined })
      .then(r => (r.status === 404 ? { legacy: 1 } : r.json())).then(a => { clearTimeout(hang); if (!alive || ws || gen !== qGen) return;
        if (a.ok) { qTk = ''; qShow(''); wsOpen(o.net + (o.net.includes('?') ? '&' : '?') + 'layer=' + a.layer + '&cid=' + encodeURIComponent(cid)); }
        else if (a.legacy || a.online != null) wsOpen(o.net);
        else if (a.q) { qTk = a.q; qFail = 0; qShow('QUEUE #' + a.pos + ' / ' + a.len); retry(Math.max(2000, +a.retry || 5000)); }
        else if (a.full) qShow('GALLERY FULL · TAP TO RETRY', 1);
        else retry(backoff()); })
      .catch(() => { clearTimeout(hang); if (gen !== qGen || !alive) return; if (qFail >= 2) qShow('OFFLINE · TAP TO RETRY', 1); retry(backoff()); }); };
  const wsOpen = url => {
    try { ws = new WebSocket(url); } catch (e) { ws = null; retry(backoff()); return; } const sock = ws;
    sock.onopen = () => { if (ws !== sock) return; qFail = 0; sock.send(JSON.stringify({ t: 'hi', nick: myNick })); };
    sock.onmessage = e => { let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if (m.t === 'you') { if (m.npc) npcT = m.npc; if (m.tags) drawTags(m.tags); if (body) body.color.copy(tint(m)); if (m.lb) { LB = m.lb; drawLb(); } if (me._tag) me.remove(me._tag); me._q = { nick: m.nick, cc: m.cc, st: m.st }; me._tag = label(nk(m), ncol(m)); me._admin = m.admin; me.add(me._tag); me._nick = m.nick; me._id = m.id; me._hue = m.hue; if (!me._bub) { me._bub = bubble(); me.add(me._bub); } m.all.forEach(addOther); qShow(''); setLive(true); onl(); }
      else if (m.t === 'n') npcT = m; else if (m.t === 'c') { if (m.npc) { typing(0); line('JILROCK.EXE', '#5CFF3B', m.m); if (NPC) NPC.bub.say(m.m); } else { line(nk(m.id === me._id && me._q ? me._q : (OTH.get(m.id) || {}).q || m), '#fff', m.m); const sp = m.id === me._id ? me._bub : (OTH.get(m.id) || {}).bub; if (sp) sp.say(m.m); } } else if (m.t === 'ty') typing(m.on); else if (m.t === 'gh') onGhosts(m.g || []); else if (m.t === 'lb') { LB = m.lb || []; drawLb(); } else if (m.t === 'rr') note(m.best ? '⏱ NEW BEST ' + fmt(m.ms) + ' · RANK #' + m.rank : '⏱ YOUR TIME ' + fmt(m.ms)); else if (m.t === 'tags') drawTags(m.tags); else if (m.t === 'tagr') note(m.ok ? '✓ ' + m.why + ' IS ON THE WALL' : '✕ ' + m.why);
      else if (m.t === 'st') { if (m.id === me._id && me._q) { me._q.st = 1; me.remove(me._tag); me._tag = label(nk(me._q), '#fff'); me.add(me._tag); } else { const p = OTH.get(m.id); if (p && p.q) { p.q.st = 1; p.grp.remove(p.tag); p.tag = label(nk(p.q), '#fff'); p.grp.add(p.tag); } } }
      else if (m.t === 'in') addOther(m); else if (m.t === 'out') dropOther(m.id);
      else if (m.t === 'p') { const p = OTH.get(m.id); if (p) { p.x = m.x; p.y = m.y; p.z = m.z; p.r = m.r; p.s = m.s < 0 ? 0 : m.s; p.dn = m.s < 0 ? Math.round(-m.s) - 1 : -1; p.air = m.a ? 1 : 0; } } };
    sock.onclose = e => { if (ws !== sock) return; ws = null; [...OTH.keys()].forEach(dropOther); setLive(false); onl(); if (!alive) return; if (e && e.code === 4001) { qShow('OPEN IN ANOTHER TAB · TAP TO PLAY HERE', 1); return; } retry(backoff()); }; };

  /* ---------- resident character, speech, dialogs ---------- */
  let NPC = null, npcT = { x: 0, z: 15, r: 0, s: 0, a: 'idle' }, noteT = 0;
  const note = t => { hint.hidden = false; hint.classList.add('tip'); hint.textContent = t; clearTimeout(noteT); clearTimeout(hint._t); hint._t = 1; noteT = setTimeout(() => { hint.hidden = true; }, 2600); };
  const bubble = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(3.2 * BS, 1.6 * BS, 1); s.position.y = DESK ? 2.66 : 2.95; s.renderOrder = 11; s.visible = false;
    s.say = txt => { mark('speech bubble'); const x = c.getContext('2d'); x.clearRect(0, 0, 512, 256); let fs = txt.length > 110 ? 24 : txt.length > 60 ? 28 : 34, lines; for (;;) { x.font = '700 ' + fs + 'px Archivo, sans-serif'; lines = []; let l = ''; txt.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (x.measureText(n).width > 470 && l) { lines.push(l); l = w; } else l = n; }); if (l) lines.push(l); if (lines.length * fs * 1.2 < 214 || fs < 17) break; fs -= 2; }
      const h = lines.length * fs * 1.2 + 30, y0 = 244 - h; let w = 0; lines.forEach(q => { w = Math.max(w, x.measureText(q).width); }); w = Math.min(500, w + 36); x.fillStyle = '#10110E'; x.fillRect(256 - w / 2 - 4, y0 - 4, w + 8, h + 8); x.fillStyle = '#ffffe1'; x.fillRect(256 - w / 2, y0, w, h); x.fillStyle = '#10110E'; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((q, k) => x.fillText(q, 256, y0 + 15 + fs * .6 + k * fs * 1.2)); t.needsUpdate = true; s.visible = true; s.until = performance.now() + 3500 + txt.length * 70; }; return s; };
  /* JILROCK.EXE: owner's own low-poly model (Shift05.glb, 17 bones) with its own Idle/Walk/Dialogue + Mixamo sit retargeted (src/conv3.html) */
  const loadNpc = () => Promise.all([new Promise((ok, no) => new T.GLTFLoader().load(o.base + 'jilrock.glb', ok, null, no)), fetch(o.base + 'jr_sit.json').then(r => r.json())]).then(([gl, SJ]) => { if (!alive) return; const g = gl.scene, grp = new T.Group();
    g.traverse(m => { if (m.isMesh) { m.frustumCulled = false; const mp = m.material.map; if (mp) { mp.magFilter = T.LinearFilter; mp.minFilter = T.LinearMipmapLinearFilter; mp.needsUpdate = true; } m.material = new T.MeshBasicMaterial({ map: mp, skinning: true }); } });
    const mx = new T.AnimationMixer(g), a = {}, byN = n => gl.animations.find(c => c.name === n);
    const sit = new T.AnimationClip('sit', SJ.sit.d, SJ.sit.tr.map(t => /position$/.test(t.n) ? new T.VectorKeyframeTrack(t.n, t.t, t.v.map((v, i) => i % 3 === 1 ? v + .34 : i % 3 === 2 ? v + .15 : v)) : new T.QuaternionKeyframeTrack(t.n, t.t, t.v)));
    const CLS = { idle: byN('Idle'), walk: byN('Walk'), talk: byN('Dialogue'), sit };
    for (const k in CLS) { const c = CLS[k]; if (!c) continue; c.tracks.forEach(t => t.setInterpolation(T.InterpolateLinear)); a[k] = mx.clipAction(c); a[k].play(); a[k].setEffectiveWeight(k === 'idle' ? 1 : 0); }
    const bub = bubble(); grp.add(g); grp.add(label('JILROCK.EXE', '#5CFF3B')); grp.add(bub); grp.position.set(npcT.x, 0, npcT.z); grp.rotation.y = npcT.r; sc.add(grp); NPC = { grp, mx, a, bub, w: { idle: 1, walk: 0, sit: 0, talk: 0 } }; }).catch(e => console.warn('npc', e));
  const dlg = document.createElement('div'); Object.assign(dlg.style, { position: 'absolute', inset: 0, zIndex: 26, display: 'none', alignItems: 'flex-start', justifyContent: 'center', background: 'rgba(0,6,96,.35)', padding: '86px 16px 0' });
  dlg.innerHTML = '<div style="width:100%;max-width:330px;background:#D6D6CB;color:#10110E;border:2px solid #fff;outline:1.5px solid #10110E;box-shadow:5px 5px 0 #10110E"><div class="dt" style="background:#000660;color:#fff;padding:7px 10px;font:800 14px Archivo,sans-serif"></div><div style="padding:12px"><input class="di" autocomplete="off" autocapitalize="off" style="width:100%;box-sizing:border-box;height:46px;padding:0 10px;border:2px solid;border-color:#8a8a80 #fff #fff #8a8a80;outline:1px solid #10110E;background:#fff;color:#10110E;font:700 16px Archivo,sans-serif;-webkit-user-select:text;user-select:text"><div style="display:flex;gap:8px;margin-top:10px"><button class="dok" style="flex:1;height:44px;border:2px solid #10110E;background:#C8FF16;color:#10110E;font:900 15px Archivo,sans-serif;box-shadow:3px 3px 0 #10110E">OK</button><button class="dno" style="flex:1;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif;box-shadow:inset 1.5px 1.5px 0 #fff,inset -1.5px -1.5px 0 #8a8a80">Cancel</button></div></div></div>';
  box.appendChild(dlg); const di = dlg.querySelector('.di'); let dcb = null;
  const closeDlg = () => { dlg.style.display = 'none'; di.blur(); dcb = null; };
  const openDlg = (title, ph, max, cb) => { if (locked) document.exitPointerLock(); dlg.querySelector('.dt').textContent = title; di.value = ''; di.placeholder = ph; di.maxLength = max; dcb = cb; dlg.style.display = 'flex'; jx = jy = 0; for (const k in keys) keys[k] = 0; setTimeout(() => di.focus(), 30); };
  dlg.querySelector('.dno').onclick = closeDlg; dlg.querySelector('.dok').onclick = () => { const v = di.value.trim(), cb = dcb; closeDlg(); if (v && cb) cb(v); };
  di.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') dlg.querySelector('.dok').click(); else if (e.key === 'Escape') closeDlg(); }); di.addEventListener('keyup', e => e.stopPropagation());
  const ev = k => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'ev', k })); }; let topSent = false, artT = 0, dropSent = false;
  const send = m => { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(m)); return true; } note('NO CONNECTION'); return false; };
  const pad = document.createElement('div'); Object.assign(pad.style, { position: 'absolute', inset: 0, zIndex: 28, display: 'none', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,6,96,.45)', padding: '12px' });
  pad.innerHTML = '<div style="width:100%;max-width:340px;background:#D6D6CB;color:#10110E;border:2px solid #fff;outline:1.5px solid #10110E;box-shadow:5px 5px 0 #10110E"><div style="background:#000660;color:#fff;padding:7px 10px;font:800 14px Archivo,sans-serif">✎ PAINT.EXE · your spot on the wall</div><div style="padding:10px"><canvas class="pc" width="288" height="160" style="display:block;width:100%;background:#D6D6CB;border:2px solid;border-color:#8a8a80 #fff #fff #8a8a80;outline:1px solid #10110E;touch-action:none"></canvas><div class="pp" style="display:flex;gap:6px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pk" style="flex:1.3;height:44px;border:2px solid #10110E;background:#C8FF16;color:#10110E;font:900 15px Archivo,sans-serif;box-shadow:3px 3px 0 #10110E">PUT ON THE WALL</button><button class="px" style="flex:.7;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif">Clear</button><button class="pn" style="flex:.7;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif">Cancel</button></div></div></div>'; box.appendChild(pad);
  const pc = pad.querySelector('.pc'), pcx = pc.getContext('2d'); let pcol = '#10110E', pdown = null, pused = false;
  ['#10110E', '#ffffff', '#FF4D1F', '#182BFF', '#C8FF16', '#FF00FF', '#FFD84A'].forEach((c, k) => { const b = document.createElement('button'); b.style.cssText = 'flex:1;height:34px;border:2px solid #10110E;background:' + c + (k ? '' : ';outline:3px solid #C8FF16'); b.onclick = () => { pcol = c; [...pad.querySelectorAll('.pp button')].forEach(q => { q.style.outline = q === b ? '3px solid #C8FF16' : 'none'; }); }; pad.querySelector('.pp').appendChild(b); });
  const ppos = e => { const r = pc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 288, (e.clientY - r.top) / r.height * 160]; };
  pc.addEventListener('pointerdown', e => { e.preventDefault(); try { pc.setPointerCapture(e.pointerId); } catch (x) {} pdown = ppos(e); pcx.fillStyle = pcol; pcx.beginPath(); pcx.arc(pdown[0], pdown[1], 3, 0, 7); pcx.fill(); pused = true; });
  pc.addEventListener('pointermove', e => { if (!pdown) return; const q = ppos(e); pcx.strokeStyle = pcol; pcx.lineWidth = 6; pcx.lineCap = 'round'; pcx.lineJoin = 'round'; pcx.beginPath(); pcx.moveTo(pdown[0], pdown[1]); pcx.lineTo(q[0], q[1]); pcx.stroke(); pdown = q; });
  ['pointerup', 'pointercancel'].forEach(ev => pc.addEventListener(ev, () => { pdown = null; }));
  const closePad = () => { pad.style.display = 'none'; dcb = null; }, openPad = () => { if (locked) document.exitPointerLock(); pcx.clearRect(0, 0, 288, 160); pused = false; pad.style.display = 'flex'; dcb = 1; jx = jy = 0; for (const k in keys) keys[k] = 0; };
  pad.querySelector('.pn').onclick = closePad; pad.querySelector('.px').onclick = () => { pcx.clearRect(0, 0, 288, 160); pused = false; };
  pad.querySelector('.pk').onclick = () => { if (!pused) return note('DRAW SOMETHING FIRST'); let tok = ''; try { tok = localStorage.getItem('jl-tok') || ''; if (!tok) { tok = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', tok); } } catch (e) { tok = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36); } const d = pc.toDataURL('image/png'); if (d.length > 22000) return note('TOO DETAILED. CLEAR AND SIMPLIFY'); if (ws && ws.readyState === 1) ws.send('{"t":"draw","tok":' + JSON.stringify(tok) + ',"d":' + JSON.stringify(d) + '}'); else note('NO CONNECTION'); closePad(); };
  let hiY = 0;

  /* shared chat: log on the left, one button, a slim input bar at the top */
  const clog = document.createElement('div'); Object.assign(clog.style, { position: 'absolute', left: '10px', top: 'calc(52px + env(safe-area-inset-top))', width: '64%', zIndex: 3, pointerEvents: 'none', font: '700 11px/1.25 Archivo,sans-serif', color: '#fff', textShadow: '0 0 3px #10110E,0 1px 0 #10110E,1px 0 0 #10110E' }); box.appendChild(clog); clogTop = () => { const t = fsOn ? 'calc(10px + env(safe-area-inset-top))' : 'calc(52px + env(safe-area-inset-top))'; if (!DESK) clog.style.top = t; hud.style.top = t; hud.style.right = fsOn ? 'calc(52px + env(safe-area-inset-right))' : 'calc(10px + env(safe-area-inset-right))'; };
  let tyEl = null, tyT = 0; const typing = on => { clearInterval(tyT); if (tyEl) { tyEl.remove(); tyEl = null; } if (NPC && NPC.bub._ty) { NPC.bub.visible = false; NPC.bub._ty = false; } if (!on) return;
    tyEl = document.createElement('div'); tyEl.style.cssText = 'margin-top:3px;opacity:.85;font-style:italic'; const b = document.createElement('b'); b.style.color = '#5CFF3B'; b.textContent = 'JILROCK.EXE'; const sp = document.createElement('span'); tyEl.append(b, sp); clog.appendChild(tyEl); let k = 0; const tick = () => { k = (k + 1) % 4; sp.textContent = ' is typing' + '.'.repeat(k); if (NPC) { NPC.bub.say('.'.repeat(k || 1)); NPC.bub._ty = true; NPC.bub.until = performance.now() + 9e9; } }; tick(); tyT = setInterval(tick, 420); setTimeout(() => { if (tyEl && tyEl.isConnected) typing(0); }, 15000); };
  const HIST = [], hrow = h => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = h[0] + ': '; b.style.color = h[1]; d.appendChild(b); d.appendChild(document.createTextNode(h[2])); d.style.marginTop = '3px'; chist.appendChild(d); chist.scrollTop = 1e6; };
  const line = (nick, col, txt) => { mark('chat message'); HIST.push([nick, col, txt]); if (HIST.length > 60) HIST.shift(); if (chatOn) { hrow(HIST[HIST.length - 1]); chist.style.display = 'block'; cbarPos(); } const d = document.createElement('div'), b = document.createElement('b'); b.textContent = nick + ': '; b.style.color = col; d.appendChild(b); d.appendChild(document.createTextNode(txt)); d.style.cssText = 'margin-top:2px;transition:opacity .6s'; clog.appendChild(d); while (clog.children.length > 4) clog.firstChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, 10000); };
  const cbtn = document.createElement('button'); cbtn.textContent = 'say something...'; cbtn.hidden = true; Object.assign(cbtn.style, { position: 'absolute', left: 'calc(12px + env(safe-area-inset-left))', bottom: 'calc(20px + env(safe-area-inset-bottom))', width: '46%', maxWidth: '210px', height: '32px', border: '1.5px solid rgba(238,238,228,.55)', background: 'rgba(16,17,14,.28)', color: 'rgba(255,255,255,.8)', font: '700 12px Archivo,sans-serif', textAlign: 'left', padding: '0 14px', zIndex: 4, touchAction: 'manipulation' }); box.appendChild(cbtn);
  let chatOn = false, myNick = '', toNpc = false, npcSent = false;
  const cbar = document.createElement('div'); Object.assign(cbar.style, { position: 'absolute', left: '8px', right: '8px', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 27, display: 'none', alignItems: 'center', height: '40px', boxSizing: 'border-box', padding: '0 4px 0 14px', border: '1.5px solid rgba(238,238,228,.7)', background: 'rgba(16,17,14,.55)' });
  cbar.innerHTML = '<style>.ci::placeholder{color:rgba(255,255,255,.6)}</style><input class="ci" maxlength="120" placeholder="say something..." autocomplete="off" enterkeyhint="send" style="flex:1;min-width:0;height:36px;padding:0;border:0;outline:0;background:transparent;color:#fff;font:700 16px Archivo,sans-serif;-webkit-user-select:text;user-select:text"><button class="cx" aria-label="Close" style="flex:none;width:44px;height:32px;margin-right:5px;border:1.5px solid rgba(238,238,228,.6);background:transparent;color:#fff;font:900 18px Archivo,sans-serif;padding:0">×</button><button class="cs" aria-label="Send" style="flex:none;width:60px;height:32px;border:0;background:#C8FF16;color:#10110E;font:900 18px Archivo,sans-serif;padding:0">↑</button>'; box.appendChild(cbar);
  const ci = cbar.querySelector('.ci');
  const chist = document.createElement('div'); Object.assign(chist.style, { position: 'absolute', left: '8px', right: '8px', zIndex: 27, display: 'none', boxSizing: 'border-box', overflowY: 'auto', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', overscrollBehavior: 'contain', padding: '8px 14px', border: '1.5px solid rgba(238,238,228,.4)', background: 'rgba(16,17,14,.55)', color: '#fff', font: '700 13px/1.35 Archivo,sans-serif', wordBreak: 'break-word' }); box.appendChild(chist); on(chist, 'mousedown', e => e.preventDefault());
  if (DESK) { Object.assign(cbar.style, { left: '50%', right: 'auto', transform: 'translateX(-50%)', width: 'min(560px, 70%)' }); Object.assign(chist.style, { left: '12px', right: 'auto', top: 'auto', bottom: '62px', width: 'min(460px, 34%)', maxHeight: '300px', padding: '6px 10px' }); Object.assign(cbtn.style, { left: '50%', transform: 'translateX(-50%)', textAlign: 'center', width: '230px' }); Object.assign(clog.style, { top: 'auto', bottom: '62px', left: '14px', width: 'min(460px, 60%)', font: '700 13px/1.3 Archivo,sans-serif' }); cbtn.textContent = 'press ENTER to chat'; cbtn.style.maxWidth = '230px'; }
  const vv = window.visualViewport, cbarPos = () => { if (!chatOn) return; const r = box.getBoundingClientRect(), bot = vv ? vv.offsetTop + vv.height : innerHeight; const ct = Math.max(4, Math.min(bot, r.bottom) - r.top - cbar.offsetHeight - 16); cbar.style.top = ct + 'px'; if (!DESK && chist.style.display !== 'none') { const top0 = (vv ? vv.offsetTop : 0) - r.top + 56; chist.style.maxHeight = Math.max(60, Math.min(260, ct - 6 - top0)) + 'px'; chist.style.top = (ct - 6 - chist.offsetHeight) + 'px'; chist.scrollTop = 1e6; } };
  if (vv) { on(vv, 'resize', cbarPos); on(vv, 'scroll', cbarPos); } on(window, 'resize', cbarPos);
  const closeChat = () => { if (chatOn && toNpc && !npcSent) send({ t: 'talk', off: 1 }); chatOn = false; cbar.style.display = 'none'; chist.style.display = 'none'; clog.style.visibility = ''; cbtn.style.visibility = ''; ci.blur(); }, openChat = to => { if (chatOn) return; chatOn = true; toNpc = to === 1; ci.placeholder = toNpc ? 'to jilrock.exe...' : 'say something...'; cbar.style.display = 'flex'; cbtn.style.visibility = 'hidden'; clog.style.visibility = 'hidden'; chist.textContent = ''; HIST.forEach(hrow); chist.style.display = HIST.length ? 'block' : 'none'; ci.value = ''; jx = jy = 0; for (const k in keys) keys[k] = 0; cbarPos(); ci.focus({ preventScroll: true }); setTimeout(() => { if (chatOn && document.activeElement !== ci) ci.focus({ preventScroll: true }); cbarPos(); }, 60); setTimeout(cbarPos, 350); setTimeout(cbarPos, 800); };
  let npill = null, nscrim = null; const askNick = () => { if (!o.net) return; nscrim = document.createElement('div'); Object.assign(nscrim.style, { position: 'absolute', inset: 0, top: cv.offsetTop + 'px', zIndex: 27, background: 'rgba(0,0,20,.6)' }); box.appendChild(nscrim);
    npill = document.createElement('div'); Object.assign(npill.style, { position: 'absolute', left: '50%', top: '40%', transform: 'translate(-50%,-50%)', width: '78%', maxWidth: '280px', zIndex: 28, boxSizing: 'border-box', background: '#C0C0C0', color: '#000', border: '2px solid', borderColor: '#fff #404040 #404040 #fff', outline: 'none', boxShadow: '1px 1px 0 #000', font: '400 13px/1.35 Tahoma,Arial,sans-serif' });
    npill.innerHTML = '<div style="background:#000080;color:#fff;margin:2px;padding:3px 6px;font:700 13px Tahoma,Arial,sans-serif">Enter nickname</div><div style="display:flex;gap:8px;align-items:center;padding:14px 12px 14px"><input class="ni" maxlength="14" placeholder="your nick..." autocomplete="off" autocapitalize="off" enterkeyhint="go" style="flex:1;min-width:0;height:30px;padding:0 6px;border:2px solid;border-color:#404040 #fff #fff #404040;border-radius:0;outline:0;background:#fff;color:#000;font:400 16px Tahoma,Arial,sans-serif;-webkit-appearance:none;-webkit-user-select:text;user-select:text"><button style="flex:none;min-width:58px;height:30px;background:#C0C0C0;color:#000;border:2px solid;border-color:#fff #404040 #404040 #fff;outline:1px solid #000;font:400 13px Tahoma,Arial,sans-serif;padding:0">OK</button></div>'; box.appendChild(npill);
    const ni = npill.querySelector('input'), go = () => { if (!npill) return; myNick = ni.value.trim().slice(0, 14); ni.blur(); npill.remove(); npill = null; if (nscrim) { nscrim.remove(); nscrim = null; } cbtn.hidden = !LV; connect(); lkShow(); };
    npill.querySelector('button').onclick = go; ni.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') go(); }); ni.addEventListener('keyup', e => e.stopPropagation()); };
  const sendChat = () => { const v = ci.value.trim(); if (v) { send(toNpc ? { t: 'c', m: v, ai: 1 } : { t: 'c', m: v }); if (toNpc) npcSent = true; ci.value = ''; } closeChat(); };
  cbtn.onclick = () => openChat(); cbar.querySelector('.cs').onclick = sendChat; cbar.querySelector('.cx').onclick = () => closeChat(); on(cv, 'pointerdown', () => { if (chatOn) closeChat(); }); on(cbar.querySelector('.cs'), 'pointerdown', e => e.preventDefault());
  ci.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') sendChat(); else if (e.key === 'Escape') closeChat(); }); ci.addEventListener('keyup', e => e.stopPropagation()); ci.addEventListener('blur', () => setTimeout(() => { if (chatOn && document.activeElement !== ci) closeChat(); }, 400));
  const talk = openChat;
  const writeTag = () => openDlg('✎ Your tag on the wall', 'One word, up to 14 letters', 14, v => { let tok = ''; try { tok = localStorage.getItem('jl-tok') || ''; if (!tok) { tok = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', tok); } } catch (e) { tok = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36); } send({ t: 'tag', text: v, tok }); });

  /* ---------- run timer, best times board, ghosts of other runs, lost files ---------- */
  const tokOf = () => { let t = ''; try { t = localStorage.getItem('jl-tok') || ''; if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', t); } } catch (e) { t = tokOf.t || (tokOf.t = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36)); } return t; };
  const raw = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }, fmt = ms => { const s2 = ms / 1000, m = Math.floor(s2 / 60); return String(m).padStart(2, '0') + ':' + (s2 - m * 60).toFixed(1).padStart(4, '0'); };
  let RN = null, LB = [], GH = [], myBest = 0, FN = 0, fmask = 0; try { myBest = +localStorage.getItem('jl-best') || 0; fmask = +localStorage.getItem('jl-files') || 0; } catch (e) {}
  const hud = document.createElement('div'); Object.assign(hud.style, { position: 'absolute', right: 'calc(10px + env(safe-area-inset-right))', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 3, pointerEvents: 'none', textAlign: 'right', font: "700 11px/1.4 'JetBrains Mono',monospace", color: '#fff', textShadow: '0 0 3px #10110E,0 1px 0 #10110E,1px 0 0 #10110E' }); hud.innerHTML = '<b style="color:#C8FF16;font-size:14px"></b><div></div><div style="font-size:10px;opacity:.85"></div>'; box.appendChild(hud);
  const hudT = hud.firstChild, hudS = hud.children[1], hudO = hud.lastChild, hudDraw = () => { hudT.textContent = RN ? fmt(RN.t * 1000) : ''; hudS.textContent = myBest && !RN ? 'BEST ' + fmt(myBest) : ''; };
  const lbC = document.createElement('canvas'); lbC.width = 512; lbC.height = 400; const lbT = new T.CanvasTexture(lbC); lbT.encoding = T.sRGBEncoding; lbT.anisotropy = ANI;
  const drawLb = () => { const c = lbC.getContext('2d'); c.fillStyle = '#10110E'; c.fillRect(0, 0, 512, 400); c.fillStyle = '#D6D6CB'; c.fillRect(5, 5, 502, 390); c.fillStyle = '#000660'; c.fillRect(10, 10, 492, 44); c.fillStyle = '#fff'; c.font = '800 24px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('▣ BEST_TIMES.TXT', 22, 33);
    c.fillStyle = '#10110E'; if (!LB.length) { c.font = '700 22px Archivo, sans-serif'; c.fillText('NO ONE CLIMBED YET.', 26, 130); c.fillText('BE THE FIRST.', 26, 164); } else { c.font = "700 22px 'JetBrains Mono', monospace"; LB.slice(0, 10).forEach((r, i) => { const y = 82 + i * 31; if (i === 0) { c.fillStyle = '#C8FF16'; c.fillRect(14, y - 15, 484, 30); c.fillStyle = '#10110E'; } c.textAlign = 'left'; c.fillText(String(i + 1).padStart(2, ' ') + ' ' + r.n.slice(0, 19), 22, y); c.textAlign = 'right'; c.fillText(fmt(r.ms), 490, y); }); c.textAlign = 'left'; } lbT.needsUpdate = true; stC._r = LB.length ? fmt(LB[0].ms) : ''; drawStart(stC._r); };
  { const m = new T.Mesh(new T.PlaneGeometry(3.2, 2.5), new T.MeshBasicMaterial({ map: lbT })); m.position.set(-7.4, 3.1, -HZ + .04); sc.add(m); drawLb(); hudDraw(); }
  const clearGh = () => { GH.forEach((g, i) => dropOther('gh' + i)); GH = []; };
  const startRun = () => { RN = { t: 0, acc: 0, p: [] }; clearGh(); raw({ t: 'rs' }); raw({ t: 'gh', tok: tokOf() }); note('⏱ TIMER STARTED'); };
  const finishRun = () => { const ms = RN.t * 1000; raw({ t: 'rf', tok: tokOf(), p: RN.p }); if (!myBest || ms < myBest) { myBest = ms; try { localStorage.setItem('jl-best', String(Math.round(ms))); } catch (e) {} } note('⏱ YOUR TIME ' + fmt(ms)); RN = null; clearGh(); hudDraw(); };
  const onGhosts = list => { if (!RN || !proto) return; clearGh(); list.forEach((g, i) => { if (!g.p || g.p.length < 10) return; const id = 'gh' + GH.length; addOther({ id, nick: (g.n === 'you' ? 'your best' : g.n) + ' ' + fmt(g.ms), hue: 0, x: RS.x, y: RS.y, z: RS.z, r: 0, s: 0 }); const p = OTH.get(id); if (!p) return;
      const mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .26, skinning: true, depthWrite: false }); p.grp.traverse(m => { if (m.isSkinnedMesh) m.material = mat; else if (m.isSprite && m !== p.bub) m.material.opacity = .5; }); GH.push({ p: g.p, n: g.p.length / 5 }); }); };
  const runTick = dt => { const mp = me.position; if (!air && Math.abs(mp.y - RS.y) < .08 && Math.abs(mp.x - RS.x) < .75 && Math.abs(mp.z - RS.z) < .75 && (!RN || RN.t > 3)) startRun(); if (!RN) return;
    RN.t += dt; RN.acc += dt; if (RN.acc >= .2) { RN.acc -= .2; hudDraw(); if (RN.p.length < 6000) RN.p.push(Math.round(mp.x * 10), Math.round(mp.y * 10), Math.round(mp.z * 10), Math.round(me.rotation.y * 10), air ? 1 : 0); }
    GH.forEach((g, i) => { const p = OTH.get('gh' + i); if (!p) return; const f = RN.t / .2, i0 = Math.min(g.n - 1, Math.floor(f)), i1 = Math.min(g.n - 1, i0 + 1), u = f - i0, Q = g.p, a = i0 * 5, b = i1 * 5; p.x = (Q[a] + (Q[b] - Q[a]) * u) / 10; p.y = (Q[a + 1] + (Q[b + 1] - Q[a + 1]) * u) / 10; p.z = (Q[a + 2] + (Q[b + 2] - Q[a + 2]) * u) / 10; p.r = Q[a + 3] / 10; p.air = Q[a + 4]; p.s = i1 === i0 ? 0 : Math.hypot(Q[b] - Q[a], Q[b + 2] - Q[a + 2]) / 2; });
    if (!air && mp.y > 14.7 && mp.z < -29.8) finishRun(); };

  /* ---------- input ---------- */
  const PMIN = -1.3, PMAX = 1.45; /* look almost straight up / down; orbit itself stops at -.12 so the camera never sinks into the floor */
  let jx = 0, jy = 0, yaw = 0, pitch = .2, mvId = null, lkId = null, mo = null, lk = null; const keys = {};
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  const tap = e => { const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); ray.far = 30;
    const h = ray.intersectObjects(P.map(p => p.m).concat(contact, mpBody, SOLID))[0]; if (!h) return;
    if (h.object === contact) return o.onContact();
    if (h.object === mpBody) setMusic(!musicOn); };
  on(cv, 'pointerdown', e => { e.preventDefault(); if (artNear && gv && gv.paused) gv.play().catch(() => {}); try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (DESK && e.pointerType === 'mouse' && !noLock) { mdn = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; if (!locked && ready) { try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (x) { noLock = true; } } }
    const r = cv.getBoundingClientRect(), left = e.pointerType !== 'mouse' && e.clientX - r.left < r.width * .5;
    const d = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 };
    if (left && mvId === null) { mvId = e.pointerId; mo = d; joy.classList.add('on'); joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; knob.style.transform = ''; }
    else if (lkId === null) { lkId = e.pointerId; lk = d; lk.px = e.clientX; lk.py = e.clientY; if (e.pointerType === 'mouse') cv.style.cursor = 'none'; } });
  on(cv, 'pointermove', e => { if (e.pointerId === mvId) { let dx = (e.clientX - mo.x) / 48, dy = (e.clientY - mo.y) / 48; const m = Math.hypot(dx, dy); mo.far = Math.max(mo.far, m * 48); if (m > 1) { dx /= m; dy /= m; } jx = dx; jy = dy; knob.style.transform = `translate(${dx * 30}px,${dy * 30}px)`; }
    else if (e.pointerId === lkId) { const ms = e.pointerType === 'mouse' ? .68 : 1; yaw -= (e.clientX - lk.px) * .0062 * ms; pitch = Math.max(PMIN, Math.min(PMAX, pitch + (e.clientY - lk.py) * .0045 * ms)); lookAt = performance.now(); lk.px = e.clientX; lk.py = e.clientY; lk.far = Math.max(lk.far, Math.hypot(e.clientX - lk.x, e.clientY - lk.y)); if (DESK && lk.far > 4 && !looked) { looked = true; lkShow(); } } });
  const up = e => { let d = null; if (e.pointerId === mvId) { d = mo; mvId = null; jx = jy = 0; joy.classList.remove('on'); joy.style.left = joy.style.top = ''; knob.style.transform = ''; } else if (e.pointerId === lkId) { d = lk; lkId = null; cv.style.cursor = ''; } if (d && e.type === 'pointerup' && d.far < 9 && performance.now() - d.t < 350) tap(e); };
  on(cv, 'pointerup', up); on(cv, 'pointercancel', up); on(cv, 'lostpointercapture', up); on(window, 'pointerup', up); on(window, 'pointercancel', up);
  const relAll = () => { if (mvId !== null) { mvId = null; jx = jy = 0; joy.classList.remove('on'); joy.style.left = joy.style.top = ''; knob.style.transform = ''; } lkId = null; };
  const tchk = e => { if (![...e.touches].some(t => t.target === cv)) relAll(); }; on(window, 'touchend', tchk, { passive: true }); on(window, 'touchcancel', tchk, { passive: true }); on(window, 'blur', relAll); on(document, 'visibilitychange', relAll);
  if (DESK) { btn.style.bottom = 'auto'; btn.style.top = '64%'; }
  { let okF = true; try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '18px sans-serif'; x.fillStyle = '#000'; x.textBaseline = 'top'; x.fillText(String.fromCodePoint(127468, 127466), 0, 2); const p = x.getImageData(0, 0, 24, 24).data; okF = false; for (let k = 0; k < p.length; k += 4) if (p[k + 3] > 80 && (Math.abs(p[k] - p[k + 1]) > 40 || Math.abs(p[k + 1] - p[k + 2]) > 40)) { okF = true; break; } } catch (e) {}
    if ((!okF || window.JL_FLAGS) && window.FontFace) new FontFace('JLFlags', 'url(' + o.base + 'flags.woff2)', { unicodeRange: 'U+1F1E6-1F1FF' }).load().then(f => { if (!alive) return; document.fonts.add(f); FLF = 'JLFlags, '; for (const el of [clog, chist, hud]) el.style.fontFamily = 'JLFlags, Archivo, sans-serif';
      if (me._q) { me.remove(me._tag); me._tag = label(nk(me._q), '#fff'); me.add(me._tag); } OTH.forEach(p => { if (p.q && p.tag) { p.grp.remove(p.tag); p.tag = label(nk(p.q), '#fff'); p.grp.add(p.tag); } }); }).catch(() => {}); }
  const kk = e => /^Key[A-Z]$/.test(e.code || '') ? e.code.slice(3).toLowerCase() : (e.key || '').toLowerCase();
  let mdn = null, looked = false; const lkHint = document.createElement('div'); lkHint.textContent = 'HOLD A MOUSE BUTTON AND DRAG TO LOOK AROUND'; lkHint.style.cssText = 'position:absolute;left:50%;top:64px;transform:translateX(-50%);z-index:4;display:none;padding:6px 12px;background:#ffffe1;color:#10110E;border:1.5px solid #10110E;font:700 12px Archivo,sans-serif;white-space:nowrap;pointer-events:none'; box.appendChild(lkHint);
  on(box, 'contextmenu', e => e.preventDefault());
  const lkShow = () => { lkHint.style.display = DESK && !looked && !locked && ready && !npill ? 'block' : 'none'; };
  if (DESK) { on(document, 'pointerlockchange', () => { locked = document.pointerLockElement === cv; lkId = null; if (locked && !mdn) document.exitPointerLock(); lkShow(); });
    on(window, 'mouseup', e => { const d = mdn; mdn = null; if (locked && !e.buttons) document.exitPointerLock(); });
    on(document, 'pointerlockerror', () => { noLock = true; lkShow(); });
    on(cv, 'mousemove', e => { if (!locked) return; const mx = Math.max(-160, Math.min(160, e.movementX || 0)), my = Math.max(-160, Math.min(160, e.movementY || 0)); yaw -= mx * .0024; pitch = Math.max(PMIN, Math.min(PMAX, pitch + my * .0018)); lookAt = performance.now(); if (lk && lkId !== null) lk.far += Math.abs(mx) + Math.abs(my); if (!looked) { looked = true; lkShow(); } });
    on(window, 'blur', () => { for (const k in keys) keys[k] = 0; }); }
  on(window, 'keydown', e => { if (e.key === 'F2') { e.preventDefault(); dgToggle(); return; } if (dcb || chatOn || npill || e.metaKey || e.ctrlKey) return; const k = kk(e); if (e.key === 'Alt') { e.preventDefault(); keys.alt = 1; return; } if (e.altKey && !/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright| )$/.test(k)) return;
    if (errShown && (k === 'enter' || k === ' ' || k === 'e')) { e.preventDefault(); respawn(); return; }
    if ((k === 't' || k === 'enter') && LV) { e.preventDefault(); openChat(); return; } keys[k] = 1; if (k === ' ') { e.preventDefault(); jump(); } if (k === 'f' && !e.repeat) startDance();
    if (k === 'e' && near) { e.preventDefault(); if (!e.repeat) btn.click(); } if (k === 'q' && !btn2.hidden) btn2.click(); });
  on(window, 'keyup', e => { keys[kk(e)] = 0; if (e.key === 'Shift') keys.shift = 0; if (e.key === 'Alt') { keys.alt = 0; e.preventDefault(); /* Alt walks slowly; keep Windows from jumping to the browser menu */ } });
  const jump = () => { if (seat && seat.ph !== 'walk') { standUp(); return; } if (!ready || falling || air) return; stopDance(); air = true; jvy = 6.6; emote = null; AST.runw = spd > 2.6 ? 1 : 0; };
  /* DANCE button above JUMP (touch layouts; on desktop the key is F) */
  const db = document.createElement('button'); db.type = 'button'; db.textContent = 'DANCE'; db.hidden = true;
  Object.assign(db.style, { position: 'absolute', right: 'calc(18px + env(safe-area-inset-right))', bottom: 'calc(156px + env(safe-area-inset-bottom))', width: '60px', height: '60px', borderRadius: '50%', border: '2px solid rgba(238,238,228,.75)', background: 'rgba(16,17,14,.3)', color: '#fff', font: '900 11px Archivo', letterSpacing: '.03em', touchAction: 'manipulation', zIndex: 3, padding: '0' });
  box.appendChild(db); on(db, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); startDance(); });
  jb.onclick = jump; on(jb, 'pointerdown', e => { e.preventDefault(); jump(); });

  /* ---------- loop ---------- */
  const OCC = new Set(), v3 = new T.Vector3(), v3b = new T.Vector3();
  let near = null, last = performance.now(), spd = 0, dist = 5.8, tm = 0, w = { idle: 1, walk: 0, run: 0 };
  btn.onclick = () => { if ((near === 'npc' || near === 'tag') && !LV) return; if (near === 'sofa') { if (seat) standUp(); else sitDown(); } else if (near === 'npc') { send({ t: 'talk' }); npcSent = false; openChat(1); } else if (near === 'tag') openPad(); else if (near === 'contact') o.onContact(); else if ((near === 'press' || near === 'pressout') && PR) { const t = PR.act(near); me.position.set(t.x, 0, t.z); me.rotation.y = t.r; yaw = t.yaw; pitch = .2; vx = vz = 0; air = false; jvy = 0; dist = 1; } else if (near === 'player') { if (musicOn) nextTrack(); else setMusic(true); } };
  const btn2 = btn.cloneNode(false); btn2.textContent = (DESK ? '[Q] ' : '') + '■ STOP'; btn2.hidden = true; btn2.style.bottom = 'calc(108px + env(safe-area-inset-bottom))'; if (DESK) { btn2.style.bottom = 'auto'; btn2.style.top = 'calc(64% + 46px)'; } btn.parentNode.appendChild(btn2); btn2.onclick = () => setMusic(false);
  /* mouse wheel moves the camera closer or further */
  let camZ = 1, camZt = 1; on(cv, 'wheel', e => { e.preventDefault(); camZt = Math.max(.3, Math.min(1.5, camZt * Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * .0016))); }, { passive: false });
  const tgt = new T.Vector3(), dir = new T.Vector3(), lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  let secDone = false; const CF = { n: 90, life: 0 }; { const g = new T.BufferGeometry(); CF.p = new Float32Array(CF.n * 3); CF.v = new Float32Array(CF.n * 3); const col = new Float32Array(CF.n * 3), PAL = [[.78, 1, .09], [1, .85, .29], [1, 1, 1], [1, .3, .12]]; for (let k = 0; k < CF.n; k++) { const c = PAL[k % 4]; col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2]; } g.setAttribute('position', new T.BufferAttribute(CF.p, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); CF.m = new T.Points(g, new T.PointsMaterial({ size: Math.round(5 * rd.getPixelRatio()), sizeAttenuation: false, vertexColors: true })); CF.m.frustumCulled = false; CF.m.visible = false; sc.add(CF.m); }
  const chime = () => { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume().catch(() => {}); const t0 = actx.currentTime + .03; [523.3, 659.3, 784, 1046.5, 1318.5].forEach((f, k) => { const o2 = actx.createOscillator(), g = actx.createGain(); o2.type = 'square'; o2.frequency.value = f; g.gain.setValueAtTime(.05, t0 + k * .09); g.gain.exponentialRampToValueAtTime(.001, t0 + k * .09 + (k === 4 ? .7 : .16)); o2.connect(g); g.connect(actx.destination); o2.start(t0 + k * .09); o2.stop(t0 + k * .09 + .75); }); } catch (e) {} };
  const secFound = () => { secDone = true; note('★ SECRET ROOM FOUND'); chime(); ev('secret'); CF.life = 3.2; CF.m.visible = true; for (let k = 0; k < CF.n; k++) { const a = Math.random() * 6.283, sp = 1.5 + Math.random() * 3.5; CF.p[k * 3] = 21.2; CF.p[k * 3 + 1] = 2.7; CF.p[k * 3 + 2] = 0; CF.v[k * 3] = Math.cos(a) * sp; CF.v[k * 3 + 1] = 3 + Math.random() * 5; CF.v[k * 3 + 2] = Math.sin(a) * sp; } };
  const secTick = dt => { if (CF.life <= 0) return; CF.life -= dt; for (let k = 0; k < CF.n; k++) { const i = k * 3; CF.v[i + 1] -= 9 * dt; CF.p[i] += CF.v[i] * dt; CF.p[i + 1] += CF.v[i + 1] * dt; CF.p[i + 2] += CF.v[i + 2] * dt; if (CF.p[i + 1] < .05) { CF.p[i + 1] = .05; CF.v[i] *= .6; CF.v[i + 2] *= .6; CF.v[i + 1] = 0; } } CF.m.geometry.attributes.position.needsUpdate = true; if (CF.life <= 0) CF.m.visible = false; };
  /* camera only collides with the outer walls; inner walls and props that hide the player turn to wireframe */
  const outside = m => { const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()); return Math.abs(c.x) >= HX || Math.abs(c.z) >= HZ; };
  sc.updateMatrixWorld(true); const CAMSOLID = SOLID.filter(m => m.parent === staticW || outside(m)), OCL = [], WG = new Set(), IW = [{ m: [], o: 0, on: 0, cm: new Map() }, { m: [], o: 0, on: 0, cm: new Map() }];
  /* PRESS.EXE room (game/press.js): door on the north wall, room built on first entry */
  let PR = null; { const mk = () => { if (alive && window.JLPress && !PR) PR = window.JLPress({ sc, COL, CAMSOLID, base: o.base, CDN, box, ANI, P, PV, PG, NAVY }); }; if (window.JLPress) mk(); else if (!JT.nopress) { const sp2 = document.createElement('script'); sp2.src = o.base + 'press.js?v=12'; sp2.onload = mk; document.head.appendChild(sp2); } }
  sc.children.forEach(root => { if (root.userData.noOcl || root === me || root === staticW || root === staticP || root.isPoints || root.isLine || root.isLineSegments || PLM.indexOf(root) >= 0 || GL.m.indexOf(root) >= 0 || FAKE.indexOf(root) >= 0) return; const bb = new T.Box3().setFromObject(root); if (bb.isEmpty() || bb.max.y < .1 || (outside(root) && !root.userData.occ)) return;
    const c = bb.getCenter(new T.Vector3()), iw = Math.abs(c.x) < 4.9 && Math.abs(Math.abs(c.z) - 7) < .5 && bb.max.z - bb.min.z < .8, g = iw ? IW[c.z > 0 ? 0 : 1] : { m: [], o: 0, on: 0, cm: new Map() };
    const cl = q => { let r = g.cm.get(q); if (!r) { r = q.clone(); g.cm.set(q, r); } return r; };
    root.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || !m.material) return; m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material); m._wg = g; g.m.push(m); OCL.push(m); }); });
  const DG = { on: false, el: null, marks: [], gaps: [], hit: [], lt: 0, mxL: 0, mxR: 0, raf: 0, t: 0 }, mark = s => { if (DG.on) DG.marks.push([performance.now(), s]); };
  const dgToggle = () => { DG.on = !DG.on; if (!DG.el) { DG.el = document.createElement('div'); DG.el.style.cssText = 'position:absolute;right:12px;bottom:12px;z-index:30;padding:8px 10px;background:#ffffe1;color:#10110E;border:1.5px solid #10110E;font:700 11px/1.5 JetBrains Mono,monospace;white-space:pre;pointer-events:none'; box.appendChild(DG.el);
      try { new PerformanceObserver(l => { DG.lt += l.getEntries().length; }).observe({ entryTypes: ['longtask'] }); } catch (e) {} const g = rd.getContext(), x = g.getExtension('WEBGL_debug_renderer_info'); DG.gpu = x ? String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)).replace(/^ANGLE \(|, D3D.*$|\)$/g, '').slice(0, 60) : '?'; }
    DG.el.style.display = DG.on ? 'block' : 'none'; DG.gaps = []; DG.hit = []; DG.lt = 0; DG.mxL = DG.mxR = 0; DG.t0 = performance.now(); };
  const dgFrame = (now, tA, tB, tC) => { const gap = DG.raf ? now - DG.raf : 16; DG.raf = now; DG.gaps.push(gap); if (DG.gaps.length > 600) DG.gaps.shift(); DG.mxL = Math.max(DG.mxL, tB - tA); DG.mxR = Math.max(DG.mxR, tC - tB);
    const s = DG.gaps.slice().sort((a, b) => a - b), med = s[s.length >> 1] || 16; if (gap > Math.max(30, med * 2.2) && DG.gaps.length > 30) { const mk = DG.marks.filter(m => now - m[0] < 400).map(m => m[1]); DG.hit.push(new Date().toTimeString().slice(0, 8) + ' ' + Math.round(gap) + 'ms logic ' + Math.round(tB - tA) + ' draw ' + Math.round(tC - tB) + (mk.length ? ' [' + [...new Set(mk)].join(',') + ']' : '')); if (DG.hit.length > 7) DG.hit.shift(); DG.nh = (DG.nh || 0) + 1; }
    while (DG.marks.length && now - DG.marks[0][0] > 1000) DG.marks.shift();
    if (now - DG.t > 500) { DG.t = now; const i = rd.info.render; DG.el.textContent = 'F2 DIAGNOSTICS' + (WEAK ? ' (light mode)' : '') + '  ' + Math.round((now - DG.t0) / 1000) + 's\nscreen ' + Math.round(1000 / med) + ' fps  worst frame ' + Math.round(s[s.length - 1]) + 'ms\nworst logic ' + Math.round(DG.mxL) + 'ms  worst draw ' + Math.round(DG.mxR) + 'ms\nhitches ' + (DG.nh || 0) + '  long tasks ' + DG.lt + '\n' + cv.width + 'x' + cv.height + ' dpr ' + (devicePixelRatio || 1).toFixed(2) + '  calls ' + i.calls + ' tris ' + i.triangles + '\nplayers ' + OTH.size + '\n' + DG.gpu + (DG.hit.length ? '\n' + DG.hit.join('\n') : ''); } };
  const warm = () => { const rt = new T.WebGLRenderTarget(8, 8), st = [], wm = []; try { sc.traverse(q => { st.push([q, q.visible, q.frustumCulled]); q.visible = true; q.frustumCulled = false; }); rd.setRenderTarget(rt); rd.render(sc, cam); GL.tex.forEach(t => rd.initTexture(t));
      OCL.forEach(m => { (Array.isArray(m.material) ? m.material : [m.material]).forEach(q => { if (q._wm) return; q._wm = 1; wm.push([q, q.wireframe]); q.wireframe = true; }); }); rd.render(sc, cam); } catch (e) {} wm.forEach(a => { a[0].wireframe = a[1]; a[0]._wm = 0; }); st.forEach(a => { a[0].visible = a[1]; a[0].frustumCulled = a[2]; }); rd.setRenderTarget(null); rt.dispose(); };
  let idleAt = 0, skipF = false, oclT = 0; const minFrame = JT.cap != null ? JT.cap : isMob ? 27 : WEAK ? 11 : 0;
  const boing = () => { try { if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)(); if (actx.state === 'suspended') actx.resume().catch(() => {}); const t0 = actx.currentTime, o2 = actx.createOscillator(), g = actx.createGain(); o2.type = 'triangle'; o2.frequency.setValueAtTime(220, t0); o2.frequency.exponentialRampToValueAtTime(660, t0 + .16); g.gain.setValueAtTime(.08, t0); g.gain.exponentialRampToValueAtTime(.001, t0 + .2); o2.connect(g); g.connect(actx.destination); o2.start(t0); o2.stop(t0 + .22); } catch (e) {} };
  const loop = now => { if (!alive) return; requestAnimationFrame(loop); const tA = DG.on ? performance.now() : 0; if (document.hidden) { last = now; return; }
    { let act = now - lookAt < 400 || CF.life > 0 || jx || jy || mvId !== null || lkId !== null || air || falling || chatOn; if (!act) for (const k in keys) if (keys[k]) { act = 1; break; } if (act) idleAt = now; if (!DESK && now - idleAt > 1500) { if (now - last < 30) return; } else if (minFrame && now - last < minFrame) return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; tm += dt; if (document.hidden) return;
    let ix = jx + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0), iy = jy + ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
    let mag = Math.min(1, Math.hypot(ix, iy)); if (mag < .12 || falling) mag = 0; if (!jx && !jy && keys.alt) mag = Math.min(mag, .5); if (seat && seat.ph !== 'walk') { if (mag && seat.ph !== 'up') standUp(); mag = 0; }
    if (mag && hint.classList.contains('tip') && !hint._t) hint._t = setTimeout(() => { hint.hidden = true; }, 1600);
    const want = !mag ? 0 : keys.shift && !jx && !jy ? SPRINT : mag < .55 ? WALK : WALK + (RUN - WALK) * Math.min(1, (mag - .55) / .35); let dvx = 0, dvz = 0;
    { const sv = seatTick(dt, mag); if (sv) { dvx = sv[0]; dvz = sv[1]; } }
    if (mag) { 
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), mx = (rx * ix - fx * iy), mz = (rz * ix - fz * iy);
      const l = Math.hypot(mx, mz) || 1; dvx = mx / l * want; dvz = mz / l * want; }
    { const ac = Math.min(1, dt * (air ? 4 : mag ? 11 : 15)); vx += (dvx - vx) * ac; vz += (dvz - vz) * ac; spd = Math.hypot(vx, vz); if (spd > .25) me.rotation.y = lerpA(me.rotation.y, Math.atan2(vx, vz), Math.min(1, dt * 14)); }
    if (!falling) { const X = me.position.x, Z = me.position.z; let gy = 0; for (let k = 0; k < COL.length; k++) { const c = COL[k]; if (c[4] != null && c[4] > gy && c[4] <= me.position.y + .45 && X > c[0] - .2 && X < c[1] + .2 && Z > c[2] - .2 && Z < c[3] + .2) gy = c[4]; }
      if (air) { jvy -= 19 * dt; me.position.y += jvy * dt; if (jvy <= 0 && me.position.y <= gy) { me.position.y = gy; air = false; } }
      else if (me.position.y > gy + .05) { air = true; jvy = 0; AST.runw = 0; } else me.position.y = gy;
      if (!air && me.position.y < .05 && !(PR && PR.holds(X, Z)) && (Math.abs(Z) > HZ + .7 || X < -HX - .7 || X > (Math.abs(Z) < 5.7 ? 25.7 : HX + .7))) { falling = true; fallVy = -1.5; } }
    if (!falling && spd > .02) { const px = me.position.x, pz = me.position.z; let x = px + vx * dt, z = pz + vz * dt; const R = .42;
      for (let k = 0; k < COL.length; k++) { const c = COL[k]; if (c[4] != null && (me.position.y >= c[4] - .35 || (c[5] != null && me.position.y + 1.7 <= c[5]))) continue; const cx = Math.max(c[0], Math.min(c[1], x)), cz = Math.max(c[2], Math.min(c[3], z)), dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if (d2 < R * R) { if (d2 > 1e-6) { const d = Math.sqrt(d2); x = cx + dx / d * R; z = cz + dz / d * R; } else { x = px; z = pz; } } }
      const dr = Math.abs(z - PZ) < PG.hw - .42 && me.position.y < PG.h - 1.8, maxX = Math.abs(z) < 4.5 ? 24.4 : dr ? 70 : HX - R, inn = me.position.y < WH - .9 && Math.abs(pz) <= HZ - R + .02 && px >= -HX + R - .02 && px <= (Math.abs(pz) < 4.5 ? 24.4 : HX - R) + .02;
      if (inn) { x = Math.max(-HX + R, Math.min(maxX, x)); z = Math.max(-HZ + R, Math.min(HZ - R, z)); } else { x = Math.max(-70, Math.min(70, x)); z = Math.max(-70, Math.min(70, z)); }
      const st = Math.hypot(x - px, z - pz); me.position.x = x; me.position.z = z;
      /* #1: check if player stepped into unloaded floor hole */
      if (me.position.y < .1 && x > HOLE.x0 + .3 && x < HOLE.x1 - .3 && z > HOLE.z0 + .3 && z < HOLE.z1 - .3) { falling = true; fallVy = -1.5; air = false; }
      fpd += st; if (fpd > (spd > 3 ? 1.05 : .6)) { fpd = 0; fps = -fps; const f = FP[fpi++ % FP.length], a = me.rotation.y; f.position.x = x + Math.cos(a) * .14 * fps; f.position.z = z - Math.sin(a) * .14 * fps; f.rotation.z = a; } }
    if (falling) {
      fallVy -= 20 * dt; me.position.y += fallVy * dt;
      if (me.position.y < -9.5 && !errShown) { errShown = true; ev('fall'); errBox.style.display = 'flex'; respT = setTimeout(respawn, 3200); }
    }
    for (let k = 0; k < FP.length; k++) { const f = FP[k]; if (f.visible) { f.material.opacity -= dt * .07; if (f.material.opacity <= 0) f.visible = false; } }

    /* #5: pushable exhibits with spring-back */
    for (let k = 0; k < PUSH.length; k++) {
      const p = PUSH[k], dx = p.bx + p.ox - me.position.x, dz = p.bz + p.oz - me.position.z, d = Math.hypot(dx, dz);
      if (!falling && me.position.y < 1.2 && d < 1.38 && spd > .3) { const f = (1.38 - d) * 14 + spd * 2.2; p.vx += (dx / (d || 1)) * f; p.vz += (dz / (d || 1)) * f; p.vy += 3.2; p.sp = 9; }
      p.vx += -p.ox * 5.5 * dt; p.vz += -p.oz * 5.5 * dt; p.vy += -p.oy * 7 * dt;
      const damp = Math.pow(.18, dt); p.vx *= damp; p.vz *= damp; p.vy *= damp; p.sp *= Math.pow(.25, dt);
      p.ox += p.vx * dt; p.oz += p.vz * dt; p.oy = Math.max(0, p.oy + p.vy * dt);
      p.g.position.set(p.bx + p.ox, p.by + p.oy + (p.isCube ? Math.sin(tm * 1.6) * .08 : 0), p.bz + p.oz);
      p.g.rotation.y += (.5 + p.sp) * dt; p.g.rotation.x = p.oz * .25; p.g.rotation.z = -p.ox * .25;
    }
    /* #4: floating sky icons */
    for (let k = 0; k < FLOAT.length; k++) { const fl = FLOAT[k]; fl.g.position.y = fl.by + Math.sin(tm * 1.1 + fl.ph) * .35; fl.g.rotation.y = tm * fl.rs + fl.ph; }
    /* #3: music player proximity & bouncing equalizer */
    const dPlayer = Math.hypot(me.position.x - PLX, me.position.z - PLZ);
    const eqActive = musicOn || dPlayer < 5.5;
    for (let k = 0; k < EQ.length; k++) {
      const h = eqActive ? (.18 + Math.abs(Math.sin(tm * (5.5 + k * .7) + k * 1.3)) * .85) : .12;
      EQ[k].scale.y += (h - EQ[k].scale.y) * Math.min(1, dt * 14);
      EQ[k].position.y = 1.36 + EQ[k].scale.y * .34;
    }

    if (musicOn) mpTime += dt; lcd(Math.floor(mpTime)); mpKnob.position.x = -1.55 + ((mpTime % 30) / 30) * 3.1; { const pu = eqActive ? 1 + Math.abs(Math.sin(tm * 9)) * .16 : 1; for (let k = 0; k < CONE.length; k++) CONE[k].scale.set(1, pu * pu, 1); }
    if (mixer) { const tw = { idle: Math.max(0, 1 - spd / 1.2), run: Math.max(0, Math.min(1, (spd - WALK) / (RUN - WALK - 1.2))) }; tw.walk = Math.max(0, 1 - tw.idle - tw.run);
      eW += ((emote ? 1 : 0) - eW) * Math.min(1, dt * 10); if (emote && spd > 1 && emote !== A.jump) { emote = null; }
      if (dance >= 0 && (spd > .6 || air || falling)) stopDance(); dW += ((dance >= 0 ? 1 : 0) - dW) * Math.min(1, dt * (seat ? 14 : 8));
      if (dPrev) { dFade -= dt; const fu = Math.max(0, dFade / .28); dPrev.setEffectiveWeight(dW * fu); if (dAct) dAct.setEffectiveWeight(dW * (1 - fu)); if (dFade <= 0) { dPrev.stop(); dPrev = null; } }
      else if (dAct) { dAct.setEffectiveWeight(dW); if (dance < 0 && dW < .02) { dAct.stop(); dAct = null; dW = 0; } }
      { const sr = mixer.getRoot(), hb = sr._hb || (sr._hb = sr.getObjectByName('mixamorigHips')); sr.position.y = ND && dance >= ND && hb ? SEATY * Math.max(0, Math.min(1, (HST - hb.position.y) / (HST - HSIT))) : 0; }
      for (const k in w) { w[k] += (tw[k] - w[k]) * Math.min(1, dt * 10); A[k].setEffectiveWeight(w[k] * (1 - eW * .92) * (1 - aW * .88) * (1 - dW * .98)); }
      aW = poseAir(AIR, AST, air, jvy, falling, dt);
      ['jump', 'wave'].forEach(k => { if (A[k]) A[k].setEffectiveWeight(emote === A[k] ? eW : Math.min(A[k].getEffectiveWeight(), eW)); });
      gph = gait(A, w.walk, w.run, spd, gph, dt); mixer.update(dt); }
    if (ws && ws.readyState === 1 && now - netT > 100) { netT = now; const f = v => Math.round(v * 100) / 100; ws.send(JSON.stringify({ t: 'p', x: f(me.position.x), y: f(me.position.y), z: f(me.position.z), r: f(me.rotation.y), s: dance >= 0 ? -(dance + 1) : f(spd), a: air || falling ? 1 : 0 })); }
    OTH.forEach(p => { const k = Math.min(1, dt * 10), g = p.grp; g.position.x += (p.x - g.position.x) * k; g.position.y += (p.y - g.position.y) * k; g.position.z += (p.z - g.position.z) * k; g.rotation.y = lerpA(g.rotation.y, p.r, k); p.cs += (p.s - p.cs) * k;
      const wi = Math.max(0, 1 - p.cs / 1.2), wr = Math.max(0, Math.min(1, (p.cs - WALK) / (RUN - WALK - 1.2))); { const yy = p.grp.position.y, v0 = (yy - (p.py == null ? yy : p.py)) / Math.max(dt, .001); p.py = yy; p.vy = (p.vy || 0) * .6 + v0 * .4; if (p.air && !p.as.pa) p.as.runw = p.cs > 2.6 ? 1 : 0; p.aw = poseAir(p.ar, p.as, !!p.air, p.vy, false, dt); } if (p.dn >= 0 && !DNC) loadDances(); if (DNC && p.dn >= 0 && p.dn < DNC.length && p.dnA !== p.dn) { if (p.da) p.da.stop(); p.da = dnAct(p.mx, p.dn); p.dnA = p.dn; } p.dw = (p.dw || 0) + ((p.da && p.dn >= 0 ? 1 : 0) - (p.dw || 0)) * Math.min(1, dt * 8); if (p.da) { p.da.setEffectiveWeight(p.dw); if (p.dn < 0 && p.dw < .02) { p.da.stop(); p.da = null; p.dnA = -1; p.dw = 0; } } { const sr = p.mx.getRoot(), hb = sr._hb || (sr._hb = sr.getObjectByName('mixamorigHips')); sr.position.y = ND && p.dn >= ND && hb ? SEATY * Math.max(0, Math.min(1, (HST - hb.position.y) / (HST - HSIT))) : 0; }
      const gnd = (1 - p.aw * .88) * (1 - (p.dw || 0) * .98); p.a.idle.setEffectiveWeight(wi * gnd); p.a.run.setEffectiveWeight(wr * gnd); p.a.walk.setEffectiveWeight(Math.max(0, 1 - wi - wr) * gnd); if (p.bub.visible && now > p.bub.until) p.bub.visible = false;
      p.ph = gait(p.a, Math.max(0, 1 - wi - wr), wr, p.cs, p.ph || 0, dt); p.mx.update(dt); });
    if (NPC) { const g = NPC.grp, t = npcT, ddx = t.x - g.position.x, ddz = t.z - g.position.z, dd = Math.hypot(ddx, ddz), st = (dd > 4 ? 99 : 1.45 * (dd > .6 ? 1.25 : 1)) * dt; if (dd > .02) { const m2 = Math.min(1, st / dd); g.position.x += ddx * m2; g.position.z += ddz * m2; } NPC.mv = dd > .12; g.rotation.y = lerpA(g.rotation.y, NPC.mv ? Math.atan2(ddx, ddz) : t.r, Math.min(1, dt * 5));
      const tw = { sit: t.a === 'sit' && !NPC.mv ? 1 : 0, walk: NPC.mv ? 1 : 0 }; tw.talk = !tw.sit && !tw.walk && NPC.bub.visible && !NPC.bub._ty && NPC.a.talk ? 1 : 0; tw.idle = 1 - tw.sit - tw.walk - tw.talk; for (const q in tw) { if (!NPC.a[q]) continue; NPC.w[q] += (tw[q] - NPC.w[q]) * Math.min(1, dt * 5); NPC.a[q].setEffectiveWeight(NPC.w[q]); } NPC.a.walk.timeScale = 1.45 / 1.35; NPC.mx.update(dt); if (NPC.bub.visible && now > NPC.bub.until) NPC.bub.visible = false; }
    if (me._bub && me._bub.visible && now > me._bub.until) me._bub.visible = false;
    for (let k = 0; k < BLINK.length; k++) BLINK[k].visible = Math.sin(tm * 3.2 + k) > -.45;
    for (let k = 0; k < INVIS.length; k++) { const q = INVIS[k]; q.m.visible = Math.hypot(q.x - me.position.x, q.z - me.position.z, q.y - me.position.y) < 3.6; }
    for (let k = 0; k < MOVE.length; k++) { const q = MOVE[k], v = q.b + Math.sin(tm * q.sp + k) * q.amp, c = q.c, on2 = !air && Math.abs(me.position.y - c[4]) < .12 && me.position.x > c[0] - .2 && me.position.x < c[1] + .2 && me.position.z > c[2] - .2 && me.position.z < c[3] + .2;
      if (q.ax === 'y') { q.m.position.y = v - .15; c[4] = v; c[5] = v - .3; if (on2) me.position.y = v; }
      else { const dv = v - q.m.position[q.ax]; q.m.position[q.ax] = v; if (q.ax === 'x') { c[0] += dv; c[1] += dv; } else { c[2] += dv; c[3] += dv; } if (on2) me.position[q.ax] += dv; } }
    if (!air && !falling && ready) { for (let k = 0; k < BOOST.length; k++) { const c = BOOST[k]; if (Math.abs(me.position.y - c[4]) < .12 && me.position.x > c[0] - .1 && me.position.x < c[1] + .1 && me.position.z > c[2] - .1 && me.position.z < c[3] + .1) { air = true; jvy = 10.6; emote = null; AST.runw = 1; boing(); break; } } }
    { const onPad = me.position.y < .3 && Math.abs(me.position.x - WPAD[0]) < .8 && Math.abs(me.position.z - WPAD[1]) < .8; if (onPad && !WPAD.on) setWire(!wireOn); WPAD.on = onPad; }
    if (ready) { runTick(dt); glitchTick(); sbTick(dt); secTick(dt); }
    if (!air) { const y = me.position.y; if (y > hiY) hiY = y; else if (y < hiY - 4) { if (hiY > 5 && y > .5) ev('drop'); hiY = y; } }
    /* #2: fade fake wall when player enters secret room so camera is never blocked */
    if (!secIn && air && me.position.y > .25 && me.position.y < 4.6 && vx > .4 && me.position.x > HX - .95 && Math.abs(me.position.z - 7) < 1.3) { secIn = true; SECW[4] = -1; me.position.x = HX + 1.5; me.position.z = 3.3; mark('secret'); const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;top:' + cv.offsetTop + 'px;z-index:26;background:#fff;pointer-events:none;transition:opacity .35s'; box.appendChild(f); requestAnimationFrame(() => { f.style.opacity = 0; }); setTimeout(() => f.remove(), 420); }
    else if (secIn && me.position.x < HX - .7) { secIn = false; SECW[4] = WH; }
    const inSec = secIn; if (!secDone && me.position.x > HX + 1.6 && Math.abs(me.position.z) < 4.6) secFound();
    FAKE.forEach(m => { m.visible = !inSec; }); if (FKP) FKP.m.visible = !inSec;
    /* camera */
    tgt.set(me.position.x, me.position.y + 1.55, me.position.z); const opi = Math.max(-.12, pitch), up = -.12 - Math.min(-.12, pitch), cp = Math.cos(opi); dir.set(Math.sin(yaw) * cp, Math.sin(opi), Math.cos(yaw) * cp);
    camZ += (camZt - camZ) * Math.min(1, dt * 9); let dd = (cam.aspect < 1 ? 5.6 : 6.4) * camZ; ray.set(tgt, dir); ray.far = dd + .3; const hit = ray.intersectObjects(CAMSOLID)[0]; if (hit && !falling) dd = Math.max(.9, hit.distance - .3);
    /* inside the secret room the hidden fake wall still stops the camera, so it never flies out into the hall */
    if (inSec && dir.x < -.01) dd = Math.min(dd, Math.max(.9, (HX + .95 - tgt.x) / dir.x));
    if (now - oclT > 90) { oclT = now;
      { ray.far = dd; const hs = ray.intersectObjects(PLM); v3.set(me.position.x, me.position.y + .4, me.position.z); ray.set(v3, v3b.copy(tgt).addScaledVector(dir, dd).sub(v3).normalize()); const hs2 = ray.intersectObjects(PLM); OCC.forEach(m => { m._o = 0; }); hs.concat(hs2).forEach(h => { h.object._o = 1; OCC.add(h.object); }); OCC.forEach(m => { m.material.colorWrite = m.material.depthWrite = !m._o; if (!m._o) OCC.delete(m); }); }
      { ray.set(tgt, dir); ray.far = dd; const h1 = ray.intersectObjects(OCL); ray.set(v3, v3b.copy(tgt).addScaledVector(dir, dd).sub(v3).normalize()); const h2 = ray.intersectObjects(OCL); WG.forEach(g => { g.o = 0; });
        for (const h of h1) { h.object._wg.o = 1; WG.add(h.object._wg); } for (const h of h2) { h.object._wg.o = 1; WG.add(h.object._wg); }
        WG.forEach(g => { if (g.on !== g.o) { g.on = g.o; mark('wall to wireframe'); for (const m of g.m) { const w = m.userData && m.userData.art ? !!g.o : (!!g.o || wireOn), mt = m.material; if (Array.isArray(mt)) mt.forEach(q => { q.wireframe = w; }); else mt.wireframe = w; } } if (!g.o) WG.delete(g); }); } }
    dist = dd < dist ? dd : dist + (dd - dist) * Math.min(1, dt * 5); cam.position.copy(tgt).addScaledVector(dir, dist); if (!falling && cam.position.y < .35) cam.position.y = .35; { const ly = tgt.y + .2 - cam.position.y, lh = Math.max(.01, Math.hypot(tgt.x - cam.position.x, tgt.z - cam.position.z)), la = Math.min(1.45, Math.atan2(ly, lh) + up); cam.lookAt(cam.position.x + (tgt.x - cam.position.x) / lh, cam.position.y + Math.tan(la), cam.position.z + (tgt.z - cam.position.z) / lh); } me.visible = dist > 1.5;
    /* snow */
    for (let k = 0; k < SN; k++) { const i = k * 3; sp[i + 1] -= sv[k] * dt; sp[i] += Math.sin(tm * .7 + k) * dt * .25; if (sp[i + 1] < 0) sp[i + 1] += 20;
      let dx = sp[i] - cam.position.x, dz = sp[i + 2] - cam.position.z; if (dx > 22) sp[i] -= 44; else if (dx < -22) sp[i] += 44; if (dz > 22) sp[i + 2] -= 44; else if (dz < -22) sp[i + 2] += 44; }
    sg.attributes.position.needsUpdate = true; if (PR) PR.tick(me.position);
    /* nearest window / contact / player */
    let best = null, bd = 10; if (me.position.y < 6.5) { const inR = !!(PR && PR.inside); for (let k = 0; k < P.length; k++) { if (!!P[k].room !== inR) continue; const d = Math.hypot(P[k].fx - me.position.x, P[k].fz - me.position.z); if (d < bd) { bd = d; best = P[k]; } } }
    if (JT.novid) best = null;
    if (best !== artNear && best && JT.vdwell) { if (best !== artC) { artC = best; artCt = now; } if (spd > 3.2) artCt = now; if (now - artCt < 180) best = artNear && (Math.hypot(artNear.fx - me.position.x, artNear.fz - me.position.z) < 10 && me.position.y < 6.5) ? artNear : null; }
    if (best !== artNear) { if (cur) { cur.v.pause(); cur.mesh.visible = false; } artNear = best; cur = null;
      if (artNear) { cur = slotFor(artNear); gv = cur.v; cur.v.play().catch(() => {}); showVid(); } }
    else if (cur && !cur.mesh.visible) showVid();
    if (now - vpT > 300 && !JT.novid) { vpT = now; if (me.position.y < 6.5) { const near2 = P.filter(a => a !== artNear).map(a => [adist(a), a]).filter(q => q[0] < 24).sort((x, y) => x[0] - y[0]).slice(0, VP.length - (cur ? 1 : 0)); for (const q of near2) slotFor(q[1]); } }
    if (near === 'sofa') { const t = KE + (seat && seat.ph !== 'walk' ? 'STAND UP' : 'SIT DOWN'); if (btn.textContent !== t) btn.textContent = t; }
    { const pm = near === 'player'; if (btn2.hidden === (pm && musicOn)) btn2.hidden = !(pm && musicOn); if (pm) { const t = KE + (musicOn ? '⏭ NEXT TRACK' : '♪ PLAY MUSIC'); if (btn.textContent !== t) btn.textContent = t; } }
    const dNpc = NPC ? Math.hypot(me.position.x - NPC.grp.position.x, me.position.z - NPC.grp.position.z) : 99;
    const nn = (PR && PR.near(me.position)) || (me.position.y > 14.7 && me.position.z < -29.8 ? (LV ? 'tag' : null) : LV && dNpc < 4.5 && me.position.y < 2 && (!npcT.tk || npcT.tk === me._id) ? 'npc' : seat || (me.position.y < 1 && Math.hypot(me.position.x - SOFA.x, me.position.z - (SOFA.z - .9)) < 2.1) ? 'sofa' : dPlayer < 5.5 ? 'player' : best || (me.position.z < -HZ + 5.5 && Math.abs(me.position.x) < 5 ? 'contact' : null));
    if (me.position.y > 14.7 && me.position.z < -29.8 && !topSent) { topSent = true; ev('top'); } if (artNear) { artT += dt; if (artT > 25) { artT = -60; ev('art'); } } else if (artT > 0) artT = 0;
    if (nn !== near) { near = nn;
      if (near === 'contact') { btn.hidden = false; btn.textContent = KE + 'OPEN CONTACT ↗'; }
      else if (near === 'press' || near === 'pressout') { btn.hidden = false; btn.textContent = KE + PR.label(near); }
      else if (near === 'player') { btn.hidden = false; } else if (near === 'sofa') btn.hidden = false;
      else if (near === 'npc') { btn.hidden = false; btn.textContent = KE + 'TALK TO JILROCK.EXE'; } else if (near === 'tag') { btn.hidden = false; btn.textContent = KE + '✎ DRAW ON THE WALL'; }
      else btn.hidden = true; }
    if (DESK && btn.hidden) btn._px = null; if (DESK && !btn.hidden) { let ok = true, sx = 0, sy = 0; const cw = cv.clientWidth, ch = cv.clientHeight, tg = near === 'npc' && NPC ? NPC.grp.position : me.position; cam.updateMatrixWorld();
      v3.set(tg.x, tg.y + 1.62, tg.z);
      if (ok) { v3.project(cam); ok = v3.z < 1 && Math.abs(v3.x) < 1.1 && Math.abs(v3.y) < 1.1; sx = (v3.x + 1) / 2 * cw; sy = (1 - v3.y) / 2 * ch; }
      if (ok) { const bw = btn._bw && btn._bt === btn.textContent ? btn._bw : (btn._bt = btn.textContent, btn._bw = btn.offsetWidth), off = Math.max(34, ch * .055 * 5.8 / Math.max(2, cam.position.distanceTo(tg))); const OB = [], vt = btn._v || (btn._v = new T.Vector3()), e5 = cam.projectionMatrix.elements[5], addS = g => { for (const s of g.children) if (s.isSprite && s.visible) { s.getWorldPosition(v3b); const dp = -vt.copy(v3b).applyMatrix4(cam.matrixWorldInverse).z; if (dp < .3) continue; vt.copy(v3b).project(cam); const px = (vt.x + 1) / 2 * cw, py = (1 - vt.y) / 2 * ch, f = ch / 2 * e5 / dp, hw = s.scale.x / 2 * f + 6, hh = s.scale.y / 2 * f + 6; OB.push([px - hw, py - hh, px + hw, py + hh]); } }; addS(me); if (NPC) addS(NPC.grp);
        const xr = sx + off, xl = sx - off - bw, ex = btn2.hidden ? 0 : 46, C = [[xr, sy], [xl, sy], [xr, sy + 52], [xl, sy + 52], [xr, sy - 52], [xl, sy - 52], [xr, sy + 104], [xl, sy + 104], [xr + 90, sy], [xl - 90, sy], [sx - bw / 2, sy + 156]], inb = c => c[0] >= 8 && c[0] + bw <= cw - 8 && c[1] > 60 && c[1] < ch - 120, ov = c => { let a = 0; for (const o of OB) { const w = Math.min(c[0] + bw, o[2]) - Math.max(c[0], o[0]), h = Math.min(c[1] + 18 + ex, o[3]) - Math.max(c[1] - 18, o[1]); if (w > 0 && h > 0) a += w * h; } return a; }, free = c => inb(c) && !ov(c);
        if (btn._cn !== near) { btn._cn = near; btn._ci = 0; } let ci = btn._ci | 0; if (!free(C[ci])) { ci = C.findIndex(free); if (ci < 0) { let ba = 1e12; ci = 0; C.forEach((c, k) => { if (!inb(c)) return; const a = ov(c); if (a < ba) { ba = a; ci = k; } }); } } btn._ci = ci; sx = C[ci][0]; sy = C[ci][1];
        sx = Math.max(8, Math.min(cw - bw - 8, sx)); sy = Math.max(60, Math.min(ch - 120, sy)); const q = btn._px; if (!q || q.n !== near || Math.hypot(sx - q.x, sy - q.y) > 260) btn._px = { x: sx, y: sy, n: near }; else { const k = Math.min(1, dt * 14); q.x += (sx - q.x) * k; q.y += (sy - q.y) * k; } const X = Math.round(btn._px.x), Y = Math.round(cv.offsetTop + btn._px.y - 18); btn.style.left = btn2.style.left = '0'; btn.style.top = btn2.style.top = '0'; btn.style.transform = 'translate(' + X + 'px,' + Y + 'px)'; btn2.style.transform = 'translate(' + X + 'px,' + (Y + 46) + 'px)'; }
      else { btn.style.left = btn2.style.left = '50%'; btn.style.transform = btn2.style.transform = 'translateX(-50%)'; btn.style.top = '64%'; btn2.style.top = 'calc(64% + 46px)'; } }
    if (DG.on) { const tB = performance.now(); rd.render(sc, cam); dgFrame(now, tA, tB, performance.now()); } else rd.render(sc, cam); };
  requestAnimationFrame(loop);
  if (o.debug) o.debug({ DG, dgToggle, gpu: GPUN, weak: WEAK, me, cam, P, rd, gv, vidMesh, VP, sit: () => btn.onclick(), state: () => ({ seat: seat ? seat.ph : '', route: ROUTE_N, chat: [...clog.children].map(d => d.textContent), oair: [...OTH.values()].map(p => p.air), npc: NPC && [+NPC.grp.position.x.toFixed(1), +NPC.grp.position.z.toFixed(1), npcT.a], tags: WF.tags.map(g => g.s), nick: me._nick, others: [...OTH.values()].map(p => [+p.grp.position.x.toFixed(1), +p.grp.position.z.toFixed(1)]), air, x: me.position.x, y: me.position.y, z: me.position.z, spd, yaw, ready, wireOn, musicOn, falling, near: near && (near.w ? near.w.t : near), dance, dW, odance: [...OTH.values()].map(p => [p.dn, +(p.dw || 0).toFixed(2)]), art: artNear && artNear.w.k, vidOn: !!(cur && cur.mesh.visible), pool: VP.map(q => [q.art && q.art.w.k, q.v.readyState]), w }), set: (a, b) => { jx = a; jy = b; }, plats: () => COL.filter(c => c[5] != null).map(c => c.slice()), tp: (x, y, z) => { me.position.set(x, y, z); vx = vz = 0; air = false; jvy = 0; falling = false; }, dance: startDance, npcAct: (a2, sp, x, z, r) => { npcT = { x: x == null ? npcT.x : x, z: z == null ? npcT.z : z, r: r == null ? npcT.r : r, s: sp || 0, a: a2 }; }, look: (a, b) => { yaw = a; if (b != null) pitch = b; }, setWire, setMusic, respawn, npcSay: t => { if (NPC) NPC.bub.say(t); }, kick: () => { PUSH.forEach(p => { p.vx = 4; p.vz = -3; p.vy = 2; p.sp = 8; }); } });
  return () => { alive = false; if (PR) PR.dispose(); db.remove(); fsb.remove(); fsx.remove(); hud.remove(); if (gt) gt.style.display = ''; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} pad.remove(); dlg.remove(); clog.remove(); cbtn.remove(); cbar.remove(); chist.remove(); if (npill) npill.remove(); if (nscrim) nscrim.remove(); clearTimeout(noteT); if (ws) try { ws.close(); } catch (e) {} clearTimeout(respT); setMusic(false); if (actx) try { actx.close(); } catch (e) {} wbtn.remove(); btn2.remove(); errBox.remove(); offs.forEach(f => f()); if (gv) { VP.forEach(q => { q.v.pause(); q.v.removeAttribute('src'); q.v.load(); }); } VP.forEach(q => q.tex.dispose()); sc.traverse(m => { try { if (m.geometry) m.geometry.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach(q => { if (q.map && q.map.dispose) q.map.dispose(); q.dispose(); }); } catch (e) {} }); rd.dispose(); try { rd.forceContextLoss(); } catch (e) {} };
};

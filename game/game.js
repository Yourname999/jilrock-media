/* JILROCK OS · GALLERY.EXE · winter courtyard gallery with a rigged character (three r128 global build) */
window.JLGame = function (o) {
  const T = THREE, box = o.box, W = o.W, CDN = o.CDN, q = s => box.querySelector(s);
  if(q('.gk'))q('.gk').style.display='none';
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
  const PV = JT.portal || 2, PZ = -10.5, PG = { hw: PV === 2 ? 4 : 6.5, h: 6.3, z: PZ, cols: PV === 3 ? [-2.2, 2.2] : [] };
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
  const galleryPlinth = (p,nm) => {
    block(p[0], p[1], 1.1, 1.1, .8, 0xD6D6CB, 1, 0); { const sg2 = p[0] > 0 ? -1 : 1, pl = new T.Mesh(new T.PlaneGeometry(.96, .26), new T.MeshBasicMaterial({ map: ctex(384, 104, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 384, 104); c.fillStyle = '#fff'; c.fillRect(5, 5, 374, 94); c.fillStyle = '#10110E'; c.font = '900 44px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, 192, 54, 356); }) })); pl.position.set(p[0] + sg2 * .56, .52, p[1]); pl.rotation.y = sg2 * Math.PI / 2; sc.add(pl); }
  };
  [[-9.5, -14, 0], [9.5, -14, 1], [-9.5, 0, 2], [9.5, 0, 3], [-9.5, 14, 6], [9.5, 14, 5]].forEach(p => {
    galleryPlinth(p, ['MY_FILES', 'RECYCLE_BIN', 'FLOPPY_A', 'MY_COMPUTER', 'CURSOR.CUR', 'WAIT.ANI', 'MISSING.TEX'][p[2]]);
    const g = new T.Group(); ICON[p[2]](g); batchGroup(g); g.position.set(p[0], 2.1, p[1]); sc.add(g);
    SPIN.push(g); PUSH.push({ g, bx: p[0], by: 2.1, bz: p[1], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0 });
  });
  /* plinth with the GALLERY.exe cube (also pushable!) */
  block(0, 0, 1.3, 1.3, 1, 0xD6D6CB, 1, 0); { const b = new T.Mesh(new T.BoxGeometry(1.34, .12, 1.34), lam(INK)); b.position.set(0, .06, 0); sc.add(b); }
  const cube = new T.Mesh(new T.BoxGeometry(.8, .8, .8), bas(LIME)); cube.position.set(0, 1.85, 0); cube.add(new T.LineSegments(new T.EdgesGeometry(cube.geometry), new T.LineBasicMaterial({ color: 0xFF8A00 }))); sc.add(cube);
  PUSH.push({ g: cube, bx: 0, by: 1.85, bz: 0, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0, isCube: true });

  const guitarCenter=[20.8,0];
  galleryPlinth(guitarCenter,'GUITAR.EXE');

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
  let transport={track:0,playing:false,offset:0,epoch:0,revision:0};
  const syncMusic=m=>{if(!m)return;transport=m;trk=m.track;mNext=0;mPat=null;lcdN=-1;};
  const changeMusic=(track,playing)=>{
    if(LV){sendPose(true);raw({t:'music',track,playing});}
    else syncMusic({track,playing,epoch:Date.now()+skew,offset:0});
  };
  const tickMusic = () => { if (!transport.playing||!musicOn || !actx || actx.state !== 'running') return; if (!mIn) { mIn = actx.createGain(); mIn.gain.value = 0; mIn.connect(actx.destination); const len = actx.sampleRate * .5, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; mNoise = buf; }
    const tr = TRK[trk], sd = 60 / tr.bpm / 4; if (!mPat) mPat = mkPat(tr); if(mNext<actx.currentTime){
      const elapsed=Math.max(0,(transport.offset+Date.now()+skew-transport.epoch)/1000);
      step=Math.ceil(elapsed/sd);mNext=actx.currentTime+step*sd-elapsed;
    }
    while (mNext < actx.currentTime + .15) { const i = step % 16, t = mNext, P = mPat;
      if (P.k[i]) mKick(t); if (P.s[i]) mNz(t, 1800, 'bandpass', .45, .16); if (P.h[i]) mNz(t, 8000, 'highpass', .12, i % 4 === 2 ? .12 : .04);
      if (P.b[i] != null) mTone(t, tr.root + P.b[i], 'sawtooth', .22, sd * 1.8, 900); if (P.l[i] != null && (step >> 4) % 4 > 0) mTone(t, tr.root + 12 + P.l[i], 'square', .06, sd * 2.5, 3200);
      step++; mNext += sd; step%=BARS*16; } };
  
  const setMusic = on => {
    musicOn=!!on;volume.hidden=!musicOn;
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
  const PLM = [];let staticP=new T.Group(),dynamicP=new T.Group();
  const boostMat = new T.MeshBasicMaterial({ map: ctex(128, 128, c => { c.fillStyle = '#C8FF16'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#10110E'; c.lineWidth = 10; c.strokeRect(5, 5, 118, 118); c.fillStyle = '#10110E'; c.font = '900 44px Archivo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('▲▲', 64, 68); }) });
  const wireMat = new T.MeshBasicMaterial({ color: LIME, wireframe: true }), wireEdge = new T.LineBasicMaterial({ color: LIME });
  const plat = (x, y, z, w, d, kind, isStat) => { const geo = new T.BoxGeometry(w, .3, d), m = new T.Mesh(geo, kind === 'miss' ? missMat : kind === 'wire' ? wireMat : kind === 'boost' ? boostMat : lam(0xD6D6CB)); m.position.set(x, y - .15, z);
    m.add(new T.LineSegments(new T.EdgesGeometry(geo), kind === 'wire' ? wireEdge : edge)); (isStat ? staticP : dynamicP).add(m); const c = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y - .3]; COL.push(c); if (kind === 'blink') BLINK.push(m); if (kind === 'boost') BOOST.push(c); if (!isStat && kind !== 'wire') PLM.push(m); return m; };
  /* hand-crafted parkour route: beams, jump boosts, vertical elevators, sliders, zig-zags & sky bridges (all yard crossings > y=6.2) */
  const INVIS = [], MOVE = [], WPAD = [6.5, -13]; let ROUTE_N = 0;
  const RS = { x: -10, y: .8, z: -18.3 };
  let skew=0;
  const calendar=()=> 'ABC'[(Math.floor((Date.now()+skew-Date.UTC(2026,11,12,20))/86400000)%3+3)%3];
  let routeId=calendar(),nextRoute=routeId;
  const courseName=()=>({A:'Classic',B:'Switchback',C:'Sky Slalom'})[routeId];
  const BASE = [
      /* Act 1: corner launch — beam, boost pad, checkerboard balcony, balance beam, vertical elevator */
      [-10.0, .8, -18.3, 1.7, 1.7, 'ok'],
      [-12.2, 1.5, -17.3, 2.3, .65, 'ok'],
      [-14.2, 2.0, -18.5, 1.5, 1.5, 'boost'],
      [-13.8, 4.4, -20.5, 1.8, 1.5, 'miss'],
      [-10.8, 5.1, -20.5, 3.0, .55, 'ok'],
      [-8.0, 6.2, -20.2, 1.5, 1.5, 'move', ['y', 1.15, 1.05]],
      /* Act 2a: north wall sprint — beams, slider, blink, boost arch */
      [-5.2, 7.4, -20.1, 2.8, 1.6, 'ok'],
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
    BASE.forEach(a=>{if(a[6])Object.freeze(a[6]);Object.freeze(a);});Object.freeze(BASE);
  const course=id=>{
    const rows=BASE.slice();
    if(id==='B'){
      for(let i=13;i<=19;i++)rows[i]=[i%2?13.8:11.9,BASE[i][1],BASE[i][2],1.9,1.9,i===16?'move':'ok',i===16?['x',.6,1]:null];
      for(let i=25;i<=31;i++)rows[i]=[BASE[i][0],BASE[i][1],i%2?19.5:17.8,1.9,1.9,i===29?'blink':'ok'];
    }
    if(id==='C'){
      const pts=[[-10.6,-7],[-7.6,-5.5],[-4.6,-4],[-1.6,-5.5],[1.4,-7],[4.4,-8.5],[4.4,-11.5],[2.2,-14]];
      rows.splice(41,rows.findIndex(a=>a[2]===-16.8)-41,...pts.map(([x,z],i)=>[x,14.36+i*.06,z,1.9,1.9,i===2?'move':i===5?'blink':'ok',i===2?['z',.65,1]:null]));
    }
    return rows;
  };
  const cache=new Map(),lists=[COL,INVIS,MOVE,PLM,BLINK,BOOST];
  let active=null;
  const buildCourse=id=>{
    if(active){
      sc.remove(active.staticP,active.dynamicP);
      lists.forEach((a,i)=>{for(const v of active.members[i]){const j=a.indexOf(v);if(j>=0)a.splice(j,1);}});
    }
    routeId=id;const COURSE=course(id);ROUTE_N=COURSE.length;
    if(cache.has(id)){
      active=cache.get(id);staticP=active.staticP;dynamicP=active.dynamicP;
      lists.forEach((a,i)=>a.push(...active.members[i]));sc.add(staticP,dynamicP);return;
    }
    const starts=lists.map(a=>a.length);staticP=new T.Group();dynamicP=new T.Group();dynamicP.userData.noOcl=1;sc.add(staticP,dynamicP);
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
    batchGroup(staticP);active={staticP,dynamicP,members:lists.map((a,i)=>a.slice(starts[i]))};cache.set(id,active);
  };
  buildCourse(routeId);
  {const finish=plat(0,15,-31.6,9,3.4,'ok',true);sc.add(finish);}

  { const wp = new T.Mesh(new T.BoxGeometry(1.6, .08, 1.6), new T.MeshBasicMaterial({ map: ctex(256, 256, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#C8FF16'; c.lineWidth = 6; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64, 256); c.moveTo(0, k * 64); c.lineTo(256, k * 64); c.stroke(); } c.fillStyle = '#C8FF16'; c.font = '900 80px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WIRE', 128, 134); }) })); wp.position.set(WPAD[0], .04, WPAD[1]); sc.add(wp); }
  const WF = { w: 16, h: 8, c: document.createElement('canvas'), tags: [] }; WF.c.width = 2048; WF.c.height = 1024; WF.t = new T.CanvasTexture(WF.c); WF.t.encoding = T.sRGBEncoding; WF.t.anisotropy = ANI;
  const hiddenTags=new Set();try{JSON.parse(localStorage.getItem('jl-hide')||'[]').forEach(i=>hiddenTags.add(i));}catch{}
  let refreshBoard=()=>{};
  const IMG={};let wallFrame=0;
  const drawTags=(tags,canvas=WF.c,omit=null)=>{
    if(tags){
      WF.tags=tags;
      const current=new Set(tags.map(g=>g.i+'_'+g.v));
      for(const key of Object.keys(IMG))if(!current.has(key))delete IMG[key];
    }
    const c=canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#10110E'; c.fillRect(0, 0, 2048, 1024); c.fillStyle = '#D6D6CB'; c.fillRect(10, 10, 2028, 1004); c.fillStyle = '#000660'; c.fillRect(10, 10, 2028, 150);
    c.fillStyle = '#C8FF16'; c.font = '900 104px Archivo, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('★ WALL OF FAME', 44, 90); c.fillStyle = '#fff'; c.font = '700 40px Archivo, sans-serif'; c.textAlign = 'right'; c.fillText(WF.tags.length + ' / 48 CLIMBED UP HERE', 2000, 92);
    c.textAlign = 'center'; WF.tags.forEach(g => { if(hiddenTags.has(g.i)||g.i===omit)return; const col = g.i % 8, row = Math.floor(g.i / 8) % 6, cx = g.x??(10 + (col + .5) * 253.5), cy = g.y??(170 + (row + .5) * 140), a = ((g.i * 37) % 13 - 6) * .02; c.fillStyle = 'rgba(16,17,14,.35)'; c.font = '700 18px Archivo, sans-serif'; c.fillText('#' + g.i, cx - 108, cy - 56);
      if (g.v) { const key = g.i + '_' + g.v; let im = IMG[key]; if (!im && o.net) { im = IMG[key] = new Image(); im.crossOrigin = 'anonymous'; im.decoding='async';im.onload=()=>{
        if(alive&&IMG[key]===im&&!wallFrame)wallFrame=requestAnimationFrame(()=>{wallFrame=0;if(alive)drawTags();});
      }; im.src = o.net.replace(/^ws/, 'http') + 'img?i=' + g.i + '&v=' + g.v; } if (im && im.complete && im.naturalWidth) g.x==null?c.drawImage(im,cx-122,cy-67,244,135):c.drawImage(im,cx-120,cy-66,240,132); return; } let fs = 72; c.font = 'italic 900 ' + fs + 'px Archivo, sans-serif'; const tw = c.measureText(g.s).width; if (tw > 236) fs = Math.floor(fs * 236 / tw);
      c.save(); c.translate(cx, cy); c.rotate(a); c.font = 'italic 900 ' + fs + 'px Archivo, sans-serif'; c.lineJoin = 'round'; c.lineWidth = Math.max(6, fs * .16); c.strokeStyle = '#10110E'; c.strokeText(g.s, 0, 0); c.fillStyle = 'hsl(' + g.h + ',95%,58%)'; c.fillText(g.s, 0, 0); c.restore(); }); if(canvas===WF.c){WF.t.needsUpdate=true;refreshBoard();} };
  drawTags([]);
  let sofaMesh,wallTerminal;
  { const back = new T.Mesh(new T.BoxGeometry(WF.w + .6, WF.h + .6, .5), lam(0xD6D6CB)); back.position.set(0, 19.6, -34.3); back.userData.occ = 1; sc.add(back); const m = new T.Mesh(new T.PlaneGeometry(WF.w, WF.h), new T.MeshBasicMaterial({ map: WF.t })); m.position.set(0, 19.6, -34.03); m.userData.occ = 1; sc.add(m);
    const term = new T.Mesh(new T.BoxGeometry(1.2, 1.1, .6), lam(0xD6D6CB)); term.position.set(0, 15.55, -32.8); term.add(new T.LineSegments(new T.EdgesGeometry(term.geometry), edge)); wallTerminal=term;term.userData.occ = 1; sc.add(term); const scr = new T.Mesh(new T.PlaneGeometry(1, .7), bas(LIME)); scr.position.set(0, 15.65, -32.49); scr.userData.occ = 1; sc.add(scr); }
  /* sofa: rounded parts instead of bare boxes */
  { const sf = new T.Group(), A = 0x2B3A8F, Bc = 0x3D4FB5; const add = (m, x, y, z, rx) => { m.position.set(x, y, z); if (rx) m.rotation.x = rx; sf.add(m); return m; };
    add(rbox(3,.16,1.1,.06,A),0,.18,0); [-.7, .7].forEach(x => { add(rbox(1.36,.18,.92,.08,Bc),x,.343,-.04); add(rbox(1.36, .78, .3, .13, Bc), x,.78,.42,-.22); }); [-1.62, 1.62].forEach(x => add(rbox(.36, .7, 1.16, .15, A), x, .44, 0)); add(rbox(3.1, 1.0, .26, .12, A), 0,.6,.56);
    [[-1.35, -.42], [1.35, -.42], [-1.35, .46], [1.35, .46]].forEach(q => { const l = new T.Mesh(new T.CylinderGeometry(.05, .035, .16, 12), lam(INK)); l.position.set(q[0], .08, q[1]); sf.add(l); }); [-.7, .7].forEach(x => { const b = new T.Mesh(new T.SphereGeometry(.03, 10, 8), lam(0x1d2760)); b.position.set(x,.83,.28); sf.add(b); });
    sofaMesh=sf;sf.position.set(11.6, 0, 19.8); sf.userData.noOcl = 1; /* never x-rayed: people sit on it with the camera close */ batchGroup(sf); sc.add(sf); COL.push([10.1, 13.1, 19.26, 20.35, .433], [10.1, 13.1, 20.2, 20.6, 1.25], [9.8, 10.2, 19.25, 20.4, .9], [13, 13.4, 19.25, 20.4, .9]); }

  /* ---------- film windows on the walls ---------- */
  const PW = 2.6, PH = 5.06, PY = 3.05, SL = [];
  [[7.26, 0], [6.74, Math.PI], [-6.74, 0], [-7.26, Math.PI]].forEach(a => [-2.2, 2.2].forEach(x => SL.push([a[1] ? -x : x, a[0], a[1]])));
  [14, 7, 0, -7, -14].forEach(z => SL.push([-HX + .01, z, Math.PI / 2])); [14, 7, 0, -30].forEach(z => SL.push([HX - .01, z, -Math.PI / 2]));
  const P = W.slice(0, SL.length).map((w, k) => { const c = document.createElement('canvas'); c.width = 360; c.height = 700; const x = c.getContext('2d'), tex = new T.CanvasTexture(c), img = new Image(); img.crossOrigin = 'anonymous'; tex.encoding = T.sRGBEncoding; tex.anisotropy = ANI;
    const paint = src => { x.fillStyle = '#10110E'; x.fillRect(0, 0, 360, 700); x.fillStyle = '#EEEEE4'; x.fillRect(4, 4, 352, 692); x.fillStyle = '#d6d6cb'; x.fillRect(8, 8, 344, 44); x.fillStyle = '#10110E'; x.fillRect(8, 52, 344, 3);
      x.font = '900 26px Archivo, sans-serif'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('▶ ' + w.t, 18, 31); x.font = '700 18px JetBrains Mono, monospace'; x.textAlign = 'right'; x.fillText(w.n || '', 342, 31);
      if (src) { const sw = src.videoWidth || src.width, sh = src.videoHeight || src.height; if (sw) { const r = Math.max(344 / sw, 637 / sh), dw = sw * r, dh = sh * r; x.save(); x.beginPath(); x.rect(8, 55, 344, 637); x.clip(); x.drawImage(src, 8 + (344 - dw) / 2, 55 + (637 - dh) / 2, dw, dh); x.restore(); } }
      tex.needsUpdate = true; };
    paint(); img.decoding='async'; img.onload = async () => {
      try{await img.decode();}catch{}
      if(alive)paint(img);
    }; img.src = CDN + w.k + '.jpg';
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
  for (let k = 0; k < (isMob?1:JT.vpool||3); k++) mkV();
  const adist = a => Math.hypot(a.fx - me.position.x, a.fz - me.position.z);
  const slotFor = (a,keep) => { let s = VP.find(q => q.art === a); if (s) return s; let fd = -1; for (const q of VP) { if (q === cur||keep?.includes(q.art)) continue; const d = q.art ? adist(q.art) : 1e9; if (d > fd) { fd = d; s = q; } }
    s.mesh.visible = false; s.art = a; s.tries = 0; s.v.src = a.url || CDN + 'm/' + a.w.k + '.mp4'; return s; };
  gv = VP[0].v; const vidMesh = VP[0].mesh;
  const sign = (txt, sub, w, h, x, y, z, ry, bg) => { const t = ctex(1024, Math.round(1024 * h / w), (c, cvs) => { const H = cvs.height; c.fillStyle = '#10110E'; c.fillRect(0, 0, 1024, H); c.fillStyle = bg; c.fillRect(8, 8, 1008, H - 16); c.fillStyle = '#d6d6cb'; c.fillRect(8, 8, 1008, 70); c.fillStyle = '#10110E'; c.fillRect(8, 78, 1008, 5);
      c.font = '900 40px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(sub, 30, 45); c.font = '900 ' + Math.round(H * .34) + 'px Archivo, sans-serif'; c.textAlign = 'center'; c.fillText(txt, 512, 83 + (H - 91) / 2, 940); });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t })); m.position.set(x, y, z); m.rotation.y = ry; sc.add(m); return m; };
  const contact = sign('CONTACT ↗', '✉ CONTACT', 8, 4, 0, 3.2, -HZ + .03, 0, '#C8FF16');
  sign('JILROCK', '▣ GALLERY.EXE', 10, 4, 0, 3.2, HZ - .03, Math.PI, '#EEEEE4');
  // Recessed display with a raised Win95 frame and hand-set pixel type.
  const bonusMap=ctex(1200,400,c=>{
    const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const bevel=(x,y,w,h)=>{
      rect('#10110e',x,y,w,h);rect('#fff',x,y,w-4,h-4);
      rect('#77776e',x+4,y+4,w-8,h-8);rect('#d6d6cb',x+4,y+4,w-12,h-12);
    };
    bevel(0,0,1200,400);
    rect('#000660',12,12,1172,60);
    c.font='900 34px Archivo, sans-serif';c.fillStyle='#fff';c.fillText('▣  GUITAR.EXE',28,55);
    ['_','□','×'].forEach((t,i)=>{
      const x=1014+i*56;
      bevel(x,18,50,48);c.fillStyle='#10110e';c.fillText(t,x+12,52);
    });
    rect('#77776e',12,82,1172,302);rect('#10110e',17,87,1167,297);
    const glyphs=[[30,17,17,30,17,17,30],[14,17,17,17,17,17,14],
      [17,25,25,21,19,19,17],[17,17,17,17,17,17,14],[15,16,16,14,1,1,30]];
    glyphs.forEach((rows,i)=>rows.forEach((bits,y)=>{
      for(let x=0;x<5;x++)if(bits&(16>>x))rect('#c8ff16',78+i*216+x*36,116+y*34,36,34);
    }));
  });
  const bonus=new T.Mesh(new T.PlaneGeometry(5.1,1.7),new T.MeshBasicMaterial({map:bonusMap}));
  bonus.position.set(24.96,5.07,0);bonus.rotation.y=-Math.PI/2;sc.add(bonus);

  // Stereo LED strips on the wall facing the player during performance.
  const meters=[-1,1].map(side=>{
    const map=ctex(96,512,c=>{
      c.fillStyle='#10110e';c.fillRect(0,0,96,512);
      for(let i=0;i<20;i++){
        c.fillStyle=i>17?'#ff4535':i>14?'#ffda22':'#c8ff16';
        c.fillRect(10,478-i*24,76,18);
      }
    });
    const panel=new T.Mesh(new T.PlaneGeometry(.58,3.1),new T.MeshBasicMaterial({map}));
    panel.rotation.y=Math.PI;panel.position.set(20.8+side*2.92,1.95,4.96);sc.add(panel);
    const mask=new T.Mesh(new T.PlaneGeometry(.58,3.1),new T.MeshBasicMaterial({color:INK}));
    panel.add(mask);return mask;
  });
  function pulseMeters(energy,index){
    meters.forEach((mask,i)=>{
      const bars=2+i+Math.round(energy*(17-i-((index+3*i)%5)));
      mask.scale.y=(512-24*bars-12)/512;
      mask.position.set(0,1.55*(1-mask.scale.y),.008);
    });
  }
  pulseMeters(0,0);

  /* route start sign: GAME STARTS HERE, classic route + current record (redrawn by drawLb) */
  const stC = document.createElement('canvas'); stC.width = 1024; stC.height = 560; const stT = new T.CanvasTexture(stC); stT.encoding = T.sRGBEncoding; stT.anisotropy = ANI;
  const drawStart = rec => { const c = stC.getContext('2d'), H = 560; c.textAlign = 'left'; c.fillStyle = '#10110E'; c.fillRect(0, 0, 1024, H); c.fillStyle = '#C8FF16'; c.fillRect(8, 8, 1008, H - 16); c.fillStyle = '#d6d6cb'; c.fillRect(8, 8, 1008, 70); c.fillStyle = '#10110E'; c.fillRect(8, 78, 1008, 5);
    c.textBaseline = 'middle'; c.font = '900 38px Archivo, sans-serif'; c.fillText('▣ '+routeId+' '+courseName().toUpperCase(), 30, 45); c.textAlign = 'right'; c.font = "700 34px 'JetBrains Mono', monospace"; c.fillText(rec ? 'RECORD ' + rec : 'NO RECORD YET', 994, 45);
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
  // Local instruments. The original Mixamo files stay in the shared library.
  const guitar=new T.Group(), deck=new T.Group(), stand=new T.Group();
  const slab=(g,c,x,y,z,w,h,d)=>{
    const m=new T.Mesh(new T.BoxGeometry(w,h,d),lam(c));m.position.set(x,y,z);g.add(m);return m;
  };
  const chrome=0x8895a8, red=0xe60918;
  const outline=new T.Shape();
  [[-.25,.02],[-.23,.14],[-.15,.19],[-.07,.18],[.025,.105],[.21,.164],[.17,.093],[.104,.066],[.10,-.055],[.196,-.14],[.10,-.146],[.014,-.113],[-.085,-.214],[-.196,-.18],[-.25,-.08]].forEach(([x,y],i)=>outline[i?'lineTo':'moveTo'](x,y));
  outline.closePath();
  part(guitar,new T.ExtrudeGeometry(outline,{depth:.05,bevelThickness:.009,bevelSize:.009,bevelSegments:1}),red,0,0,-.03);
  slab(guitar,0xc78138,.424,0,0,.7,.083,.05);
  slab(guitar,INK,.423,0,.028,.69,.076,.014);
  slab(guitar,red,.843,.012,.006,.18,.092,.052).rotation.z=.13;
  for(let i=0;i<6;i++){
    slab(guitar,IVORY,.34,(i-2.5)*.009,.05,.956,.002,.002);
    slab(guitar,chrome,.79+(i%3)*.052,i<3?.075:-.053,.01,.026,.048,.019);
  }
  for(let i=0;i<20;i++){
    const x=.755-.94*(1-Math.pow(2,-i/12));
    slab(guitar,chrome,x,0,.037,.004,.074,.003);
    if([3,5,7,9,12,15,17].includes(i))slab(guitar,IVORY,x+.014,0,.04,.01,.012,.003);
  }
  for(const x of [-.13,-.062,.048]){
    slab(guitar,INK,x,0,.036,.052,.121,.018);
    for(const s of [-1,1])slab(guitar,chrome,x+s*.012,0,.047,.009,.098,.004);
  }
  for(const x of [-.157,-.095])part(guitar,new T.CylinderGeometry(.017,.018,.023,8),IVORY,x,-.112,.045).rotation.x=Math.PI/2;
  slab(guitar,IVORY,-.064,-.094,.034,.09,.013,.006).rotation.z=.4;
  stand.position.set(guitarCenter[0],0,guitarCenter[1]);stand.rotation.y=-Math.PI/2;
  slab(deck,0xca7531,0,.117,0,.32,.036,.89);
  slab(deck,INK,0,.14,0,.321,.011,.894);
  for(const s of [-1,1]){
    slab(deck,LIME,0,.169,s*.505,.31,.04,.15).rotation.x=-s*.38;
    slab(deck,chrome,0,.069,s*.31,.315,.034,.043);
    for(const side of [-1,1]){
      part(deck,new T.CylinderGeometry(.055,.055,.053,12),LIME,side*.14,.057,s*.31).rotation.z=Math.PI/2;
      slab(deck,IVORY,side*.063,.147,s*.31,.014,.006,.014);
    }
  }
  for(let i=-1;i<=1;i++)slab(deck,LIME,0,.147,i*.046,.226,.004,.018).rotation.y=-.35;
  for(const g of [guitar,deck,stand]){batchGroup(g);sc.add(g);}
  const fretLight=slab(guitar,LIME,.7,0,.055,.013,.082,.005);
  fretLight.visible=false;
  let beforeGuitar;
  let gear='',roll=0,heading=0,pushMix=0,gearReady=false,hitTime=0,activeChord='',gearRoot;
  const rack=()=>{
    stand.add(guitar);guitar.scale.setScalar(1.45);guitar.position.set(-.15,1.62,0);guitar.rotation.set(0,0,1.24);
    sc.add(deck);deck.position.set(1.55,0,15.5);deck.rotation.set(0,-.96,0);
  };
  rack();
  const pads=document.createElement('div');
  pads.className='jl-chords';
  pads.style.cssText='position:absolute;z-index:23;bottom:calc(139px + env(safe-area-inset-bottom));left:50%;transform:translateX(-50%);width:min(460px,97%);background:#10110e;color:#eee;padding:5px;box-sizing:border-box;text-align:center;font:bold 12px/22px monospace;touch-action:none';
  pads.style.bottom=DESK?'28px':'calc(72px + env(safe-area-inset-bottom))';
  pads.hidden=true;box.appendChild(pads);
  const caption=document.createElement('div');pads.appendChild(caption);
  const chords=['B5','D5','E5','F5','F♯5','G5','A5'];
  const guitarBuffers=[];
  let chordVoice=null,chordRequest=0,heldBy=null,lastFret=0;
  const padButtons=[];
  const chordKey=e=>/^(Digit|Numpad)[1-7]$/.test(e.code)?+e.code.slice(-1)-1:
    /^[1-7]$/.test(e.key)?+e.key-1:-1;
  const keyOwner=e=>e.code||e.key;
  function releaseChord(owner){
    if(owner!==heldBy||owner===null)return;
    heldBy=null;
    padButtons[lastFret].style.background='#eeeee4';
    fretLight.visible=false;
    if(chordVoice)muteVoice(Math.max(actx.currentTime,chordVoice.started+.075));
  }
  function muteVoice(t){
    const {src,level}=chordVoice;
    level.gain.setTargetAtTime(0,t,.015);src.stop(t+.09);chordVoice=null;
  }
  function dampStrings(){
    chordRequest++;
    if(chordVoice)muteVoice(actx.currentTime);
  }
  function loadChord(i){
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    return guitarBuffers[i] ||= fetch(o.base+'chords/'+i+'.mp3').then(r=>{
      if(!r.ok)throw Error('guitar audio unavailable');
      return r.arrayBuffer();
    }).then(b=>actx.decodeAudioData(b)).catch(()=>{guitarBuffers[i]=null;return null});
  }
  async function playChord(i){
    dampStrings();const id=chordRequest;
    try{
      const ready=loadChord(i);
      if(actx.state==='suspended')await actx.resume();
      const buffer=await ready;
      if(!alive||gear!=='guitar'||id!==chordRequest)return;
      if(!buffer)throw Error('missing sample');
      const src=actx.createBufferSource(),level=actx.createGain();
      src.buffer=buffer;src.connect(level);level.connect(actx.destination);
      level.gain.value=.65;chordVoice={src,level,started:actx.currentTime};src.start();
      // A short tap may finish before the sample decodes. Keep its attack audible.
      if(heldBy===null)muteVoice(actx.currentTime+.075);
    }catch(e){if(alive&&gear==='guitar'&&id===chordRequest)caption.textContent='AUDIO UNAVAILABLE';}
  }
  const silenceGuitar=()=>{dampStrings();releaseChord(heldBy)};
  on(window,'blur',silenceGuitar);
  on(document,'visibilitychange',()=>{if(document.hidden)silenceGuitar()});
  const strike=(i,owner)=>{
    if(gear!=='guitar'||chatOn||dcb)return;
    heldBy=owner;lastFret=i;
    activeChord=chords[i];caption.textContent=DESK?'KEYS 1–7  /  '+activeChord:activeChord;playChord(i);
    [...pads.querySelectorAll('button')].forEach((b,j)=>b.style.background=i===j?'#c8ff16':'#eeeee4');
    fretLight.visible=true;
    fretLight.position.x=.755-.94*(1-Math.pow(2,-[0,3,5,6,7,8,10][i]/12));
    hitTime=.38;
  };
  chords.forEach((c,i)=>{
    const b=document.createElement('button');b.type='button';
    b.style.cssText='width:14.28%;height:54px;border:1px solid #10110e;color:#10110e;background:#eeeee4;font:bold 14px monospace;cursor:pointer;touch-action:none;user-select:none;padding:0';
    if(DESK){
      const key=document.createElement('strong');key.textContent=i+1;
      key.style.cssText='display:block;font:900 22px/26px monospace';
      b.append(key);b.setAttribute('aria-keyshortcuts',String(i+1));
    }
    b.append(c);padButtons.push(b);pads.appendChild(b);
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);strike(i,e.pointerId);
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>releaseChord(e.pointerId);
    b.onclick=e=>{if(e.detail===0&&!e.pointerType){strike(i,b);releaseChord(b)}};
  });
  on(window,'keyup',e=>{if(gear==='guitar')releaseChord(keyOwner(e))},true);
  const releaseGear=()=>{
    if(!gear)return;
    if(gear==='guitar'){
      silenceGuitar();pulseMeters(0,0);[yaw,pitch,me.rotation.y]=beforeGuitar;
      jb.hidden=false;fretLight.visible=false;
    }
    gear='';lkShow();roll=vx=vz=pushMix=0;gearRoot.position.y=0;activeChord='';hitTime=0;
    pads.hidden=true;db.hidden=DESK;rack();
    for(const k of ['guitar','ride','push'])A[k].stop().setEffectiveWeight(0);
  };
  const takeGear=k=>{
    if(gear){releaseGear();return;}
    if(!gearReady||RN||seat||pendingSeat||air||falling)return;
    stopDance();dWant=false;emote=null;vx=vz=0;db.hidden=true;gear=k;lkShow();
    if(k==='guitar'){
      beforeGuitar=[yaw,pitch,me.rotation.y];
      jb.hidden=true;
      yaw=me.position.x<21?Math.PI+.20:Math.PI-.25;pitch=.12;
      me.add(guitar);guitar.scale.setScalar(1);me.rotation.y=yaw;guitar.position.set(-.145,.81,.179);guitar.rotation.set(0,-.035,.091);
      pads.hidden=false;caption.textContent=DESK?'PLAY WITH KEYS 1–7':'POWER CHORDS';if(window.AudioContext||window.webkitAudioContext)chords.forEach((_,i)=>loadChord(i));
      pads.querySelectorAll('button').forEach(b=>b.style.background='#eeeee4');
      A.guitar.reset().play();
    }else{
      me.add(deck);deck.position.set(0,0,0);deck.rotation.set(0,0,0);
      heading=me.rotation.y=yaw+Math.PI;gearRoot.position.y=.145;
      A.ride.reset().play();A.push.reset().play();
      note(DESK?'W PUSH · S BRAKE · A/D TURN · SPACE JUMP':'↑ PUSH · ↓ BRAKE · ↔ TURN');
    }
  };
  const loadGear=async g=>{
    try{
      const clips=await fetch(o.base+'gear.json').then(r=>r.json());if(!alive)return;
      for(const [k,c] of Object.entries(clips)){
        const tracks=c.tr.map(t=>new (/quaternion$/.test(t.n)?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(t.n,t.t,t.v));
        A[k]=mixer.clipAction(new T.AnimationClip(k,c.d,tracks)).setEffectiveWeight(0);
      }
      gearRoot=g;gearReady=true;
    }catch(e){console.warn('Gallery gear unavailable',e);}
  };
  let falling = false, fallVy = 0, errShown = false, respT = 0;
  const respawn = () => {releaseGear();abortRun(); clearTimeout(respT); falling = false; fallVy = 0; air = false; jvy = 0; vx = vz = 0; errShown = false; errBox.style.display = 'none'; me.position.set(0, 0, 17); me.rotation.y = Math.PI; yaw = 0; pitch = .2; };
  errBox.querySelector('.gresp').onclick = respawn;
  const WALK = 1.6, RUN = 5.0, RUNCLIP = 4.3, WALKCLIP = 1.6, CPH = { walk: 0, run: 0 }; let gph = 0;
  const gait = (a, wk, rn, sp, ph, dt) => { const wr = rn / Math.max(.001, rn + wk), dw = a.walk.getClip().duration, dr = a.run.getClip().duration, cyc = (1 - wr) * dw / Math.max(.55, sp / WALKCLIP) + wr * dr / Math.max(.7, sp / RUNCLIP); ph = (ph + dt / cyc) % 1; a.walk.timeScale = 0; a.run.timeScale = 0; a.walk.time = ((ph + CPH.walk) % 1) * dw; a.run.time = ((ph + CPH.run) % 1) * dr; return ph; };
  Promise.all([new Promise((ok, no) => new T.GLTFLoader().load(o.base + 'xbot.glb', ok, e => { if (e.total) hint.textContent = 'LOADING ' + Math.round(e.loaded / e.total * 100) + '%'; }, no)), fetch(o.base + 'anims.json').then(r => r.json()), Promise.resolve(null), fetch(o.base + 'air.json').then(r => r.json())]).then(r => { if (!alive) return;
    const g = r[0].scene, joints = body = new T.MeshLambertMaterial({ color: 0x7d7d7d, skinning: true });
    g.traverse(m => { if (m.isMesh) { m.frustumCulled = false; m.material = /joint/i.test(m.material.name || m.name) ? joints : body; if (wireOn) m.material.wireframe = true; } }); if (T.SkeletonUtils) proto = T.SkeletonUtils.clone(g); me.add(g);
    rigOn(g);
    mixer = new T.AnimationMixer(g);loadGear(g);
    Object.keys(r[1]).forEach(k => { const c = r[1][k], clip = new T.AnimationClip(k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); A[k] = mixer.clipAction(clip); CL[k] = clip; if (k in CPH) CPH[k] = c.ph || 0; });
    Object.keys(r[3]).forEach(k => { const c = r[3][k]; AIRC[k] = new T.AnimationClip('air_' + k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); }); AIR = mkAir(mixer);
    ['idle', 'walk', 'run'].forEach(k => { A[k].play(); A[k].setEffectiveWeight(k === 'idle' ? 1 : 0); });
    ['jump', 'wave'].forEach(k => { if (A[k]) { A[k].setLoop(T.LoopOnce, 1); A[k].clampWhenFinished = true; } }); A.jump.timeScale = 1.5;
    mixer.addEventListener('finished', () => { emote = null; });
    ready = true; setTimeout(() => { if (alive) warm(); }, 60); hint.hidden = true; hint.classList.add('tip'); hint._t = 1; jb.hidden = false; db.hidden = !!DESK; joy.hidden = false; play('wave'); beginGuest(); { let hb = null; g.traverse(b => { if (b.isBone && b.name === 'mixamorigHips') hb = b; }); loadNpc(); }
  }).catch(() => { if(alive){hint.textContent = 'COULD NOT LOAD';o.onError?.();} });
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
  let DNC = null, DNK = [], ND = 0, dnLoad = null, intent=0,pendingSeat=false,seats=[null,null],seat = null, dance = -1, dLast = -1, dAct = null, dW = 0, dWant = false;
  const loadDances = () => dnLoad || (dnLoad = Promise.all([fetch(o.base + 'dances.json').then(r => r.json()), fetch(o.base + 'sits.json').then(r => r.json())]).then(([j0, j1]) => { ND = Object.keys(j0).length; const j = Object.assign({}, j0, j1); DNK = Object.keys(j); DNC = DNK.map(k => { const c = j[k], clip = new T.AnimationClip('dn_' + k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); clip.tracks.forEach(t => t.setInterpolation(T.InterpolateLinear));
      if(k==='down'||k==='up'){
        const down=k==='down',from=down?.45:.70,to=down?1.65:2;
        for(const t of clip.tracks){t.trim(from,to).shift(-from).scale((down?.5:.45)/(to-from));}
        clip.resetDuration();
      }
      if(k in j1)for(const t of clip.tracks)if(/Hips.position$/.test(t.name))for(let i=2;i<t.values.length;i+=3)t.values[i]=0;
      return clip; }); if (dWant && alive) { dWant = false; startDance(); }  }).catch(() => { dnLoad = null; }));
  const dnAct = (mx, i) => { const a = mx.clipAction(DNC[i]); a.reset(); const once = ND && i >= ND + 3; a.setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity); a.clampWhenFinished = once; a.timeScale=1; a.setEffectiveWeight(0); a.play(); return a; };
  const stopDance = () => { dance = -1; dWant = false;  };
  // The two measured seated thigh-to-sole spans are .426 and .428 m.
  // Strip clip root travel and drive the shared anchor once, including remote views.
  const SOFA={x:11.6,z:19.54},SPRINT=6.4;
  // A new switch can arrive while two prior clips are still blending.
  const outgoing=new WeakMap();
  const blendFrom=(mx,old,next,duration)=>{
    let list=outgoing.get(mx);
    if(!list){list=new Map();outgoing.set(mx,list);}
    list.delete(next);
    if(old&&old!==next)list.set(old,{weight:old.getEffectiveWeight(),left:duration,duration});
  };
  const blendTo=(mx,next,total,dt)=>{
    let used=0;const list=outgoing.get(mx);
    if(list)for(const [action,o] of list){
      o.left=Math.max(0,o.left-dt);
      const w=Math.min(Math.max(0,total-used),o.weight*o.left/o.duration);
      action.setEffectiveWeight(w);used+=w;
      if(!w){action.stop();list.delete(action);}
    }
    next.setEffectiveWeight(Math.max(0,total-used));
  };
  const playD=(i,fade=.25)=>{
    const old=dAct;dance=dLast=i;emote=null;dAct=dnAct(mixer,i);blendFrom(mixer,old,dAct,fade);
  };
  const cancelSeat=()=>{
    if(!pendingSeat&&!seat)return;
    if(LV)raw({t:'seat',phase:'cancel',intent});else seats=[null,null];intent++;pendingSeat=false;seat=null;stopDance();
  };
  const syncSeats=list=>{
    seats=list;const a=list.find(q=>q&&q.id===me._id&&q.intent===intent);
    if(a&&pendingSeat){pendingSeat=false;seat={x:a.x,ph:'walk',t:0,last:Infinity,stuck:0};}
    if(!a&&seat)cancelSeat();
  };
  const sitDown=async()=>{
    if(!ready||falling||air||chatOn||seat||pendingSeat||RN)return;
    const id=++intent;pendingSeat=true;stopDance();
    if(!DNC)await loadDances();
    if(!alive||id!==intent)return;
    if(!DNC||air||falling||me.position.y>.08||Math.hypot(me.position.x-11.6,me.position.z-18.82)>2.1)return cancelSeat();
    if(LV){sendPose(true);raw({t:'seat',phase:'walk',intent});}
    else syncSeats([{id:me._id,intent,x:me.position.x<11.6?10.9:12.3},null]);
  };
  const phase=ph=>{
    seat.ph=ph;seat.t=0;
    if(LV){sendPose(true);raw({t:'seat',phase:ph,intent});}
    if(ph==='down'||ph==='sit'&&dance!==ND||ph==='up')playD(ND+({down:3,sit:0,up:4})[ph],.12);
  };
  const standUp=()=>{
    if(!seat||seat.ph==='turn'||seat.ph==='walk')return cancelSeat();
    if(seat.ph==='down'){seat.rise=true;return;}
    if(seat.ph==='sit')phase('up');
  };
  const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u);};
  // Quarter-clip anchor samples from the skinned shoe and shin envelopes.
  const shoePath={
    visitor:{down:[18.8,19.05,19.30,19.49,19.54],up:[19.54,19.44,19.25,19.02,18.8]},
    curator:{down:[18.8,18.99,19.24,19.38,19.46],up:[19.46,19.38,19.20,18.98,18.8]}
  };
  const seatZ=(phase,t,rig='visitor')=>{
    if(phase==='turn'||phase==='walk')return 18.8;
    const row=shoePath[rig][phase];if(!row)return shoePath[rig].down[4];
    const f=Math.min(4,4*t/(phase==='down'?.5:.45)),i=Math.min(3,Math.floor(f));
    return row[i]+(row[i+1]-row[i])*(f-i);
  };
  const seatTick=(dt,mag)=>{
    if(!seat)return;
    const a=seat,p=me.position;a.t+=dt;
    if(a.ph==='walk'){
      const dx=a.x-p.x,dz=18.80-p.z,d=Math.hypot(dx,dz);
      a.stuck=d<a.last-.002?0:a.stuck+dt;a.last=d;
      if(mag||falling||air||a.stuck>=.35||a.t>=4)return cancelSeat();
      if(d>.08){const v=Math.min(WALK,d*5+.1);return [dx/d*v,dz/d*v];}
      a.z0=p.z;a.x0=p.x;a.r0=me.rotation.y;phase('turn');
    }
    vx=vz=spd=0;
    if(a.ph==='turn'){
      const t=smooth(a.t/.16);p.x=a.x0+(a.x-a.x0)*t;p.z=a.z0+(18.8-a.z0)*t;me.rotation.y=lerpA(a.r0,Math.PI,t);
      if(t===1)phase('down');return;
    }
    me.rotation.y=Math.PI;p.x=a.x;
    p.z=seatZ(a.ph,a.t);
    if(a.ph==='down'&&a.t>=.36&&dance===ND+3)playD(ND,.12);
    if(a.ph==='down'&&a.t>=.5)phase('sit');
    if(a.ph==='sit'&&a.rise)phase('up');
    if(a.ph==='up'&&a.t>=.45)cancelSeat();
  };
  // Cache indices, never world positions. Re-skin only the contact regions after
  // the mixer has evaluated the real blended pose, for both visitor and curator.
  const probe=new T.Vector3(),contactSets=new WeakMap();
  const bindSeat=(mx,active)=>{
    const root=mx.getRoot();root.position.y=0;
    if(!active)return;
    let sets=contactSets.get(root);
    if(!sets){
      sets=[];contactSets.set(root,sets);
      root.traverse(m=>{
        if(!m.isSkinnedMesh)return;
        const attr=m.geometry.attributes.skinIndex,sole=[],pelvis=[];
        for(let i=0;i<attr.count;i++){
          const b=m.skeleton.bones[attr.getX(i)]?.name||'';
          if(/Foot|Toe/.test(b))sole.push(i);
          else if(/Hips|Pelvis|Thigh|UpLeg/.test(b))pelvis.push(i);
        }
        sets.push({m,sole,pelvis});
      });
    }
    root.parent.updateMatrixWorld(true);
    let foot=Infinity,thigh=Infinity;
    for(const {m,sole,pelvis} of sets){
      for(const i of sole){m.boneTransform(i,probe).applyMatrix4(m.matrixWorld);foot=Math.min(foot,probe.y);}
      for(const i of pelvis){
        m.boneTransform(i,probe).applyMatrix4(m.matrixWorld);
        if(probe.z>=19.32&&probe.z<=20.03)thigh=Math.min(thigh,probe.y);
      }
    }
    const dy=Math.max(.001-foot,.434-thigh);
    if(Number.isFinite(dy))root.position.y=Math.max(-.08,Math.min(.10,dy));
  };
  const startDance = () => { if (gear || !ready || falling || air || chatOn || seat) return; if (!DNC) { dWant = true; loadDances(); return; } seat = null; let i = Math.floor(Math.random() * ND); if (ND > 1 && i === dLast) i = (i + 1 + Math.floor(Math.random() * (ND - 1))) % ND;
    learn(4);playD(i,.25); };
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
    OTH.set(q.id, { grp, tag, q: { id:q.id,nick: q.nick, cc: q.cc, st: q.st }, mx, a, bub, ar: mkAir(mx), as: { runw: 0, lt: -1, w: 0, tf: 0 }, nick: q.nick, hue: q.hue, admin: q.admin, air: 0, aw: 0, x: q.x, y: q.y, z: q.z, r: q.r, s:Math.max(0,q.s||0),dn:q.s<0?-q.s-1:-1,epoch:q.epoch,cs:0 }); onl(); };
  const dropOther = id => { const p = OTH.get(id); if (p) { sc.remove(p.grp); OTH.delete(id); onl(); } };
  /* admission: ask the gate for a seat (layer) before opening the socket; queue ticket when full; old server = direct socket */
  let qT = 0, qTk = '', qFail = 0, qLimit=6,qEl = null, qGen = 0, LV = false;
  const setLive = v => { LV = v;hudDraw();cbtn.hidden = !v; if (!v) { if (chatOn) closeChat(); failDraft(); near = undefined; } };
  const qShow = (t, tap) => { if (!t) { if (qEl) qEl.style.display = 'none'; return; } if (!qEl) { qEl = document.createElement('div'); qEl.setAttribute('role', 'status'); Object.assign(qEl.style, { position: 'absolute', left: DESK ? '150px' : 'calc(10px + env(safe-area-inset-left))', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 4, maxWidth: 'calc(100% - 120px)', boxSizing: 'border-box', padding: '3px 7px', background: '#C0C0C0', color: '#000', border: '2px solid', borderColor: '#fff #404040 #404040 #fff', boxShadow: '1px 1px 0 #000', font: '700 11px/1.25 Tahoma,Arial,sans-serif', whiteSpace: 'normal', pointerEvents: 'auto' }); on(qEl, 'click', () => { if (qEl._tap && !ws) { qLimit=qFail+6;qGen++; clearTimeout(qT); qShow('CONNECTING…'); connect(); } }); box.appendChild(qEl); } qEl._tap = !!tap; qEl.style.cursor = tap ? 'pointer' : 'default'; qEl.style.minHeight = tap ? '30px' : ''; qEl.style.display = 'flex'; qEl.style.alignItems = 'center'; qEl.textContent = t; };
  const cidGet = () => { const mk = () => 'c' + Math.random().toString(36).slice(2) + Date.now().toString(36); try { let c = localStorage.getItem('jl_cid'); if (!c) { c = mk(); localStorage.setItem('jl_cid', c); } return c; } catch (e) { return window.__jlcid || (window.__jlcid = mk()); } };
  const retry = ms => { clearTimeout(qT); if (alive) qT = setTimeout(connect, ms); };
  const backoff = () => Math.min(60000, 4000 * 2 ** Math.min(qFail++, 4)) * (0.7 + Math.random() * 0.6);
  const connect = () => { if (!alive || !o.net || ws) return; clearTimeout(qT);
    if (qFail>=qLimit) { qShow('OFFLINE · TAP TO RETRY', 1); return; }
    const gen = ++qGen, ac = window.AbortController ? new AbortController() : null, hang = setTimeout(() => { if (ac) ac.abort(); if (gen === qGen) { qGen++; qShow('OFFLINE · TAP TO RETRY', 1); retry(backoff()); } }, 8000);
    const room = new URLSearchParams(location.search).get('room'), cid = cidGet();
    fetch(o.net.replace(/^ws/, 'http').replace(/\/+$/, '') + '/admit?cid=' + encodeURIComponent(cid) + (qTk ? '&q=' + encodeURIComponent(qTk) : '') + (room ? '&room=' + encodeURIComponent(room) : ''), { cache: 'no-store', signal: ac ? ac.signal : undefined })
      .then(r => (r.status === 404 ? { legacy: 1 } : r.json())).then(a => { clearTimeout(hang); if (!alive || ws || gen !== qGen) return;
        if (a.ok) { qTk = ''; qShow(''); wsOpen(o.net + (o.net.includes('?') ? '&' : '?') + 'layer=' + a.layer + '&cid=' + encodeURIComponent(cid)); }
        else if (a.legacy || a.online != null) wsOpen(o.net);
        else if (a.q) { qTk = a.q; qShow('QUEUE #' + a.pos + ' / ' + a.len); retry(Math.max(2000, +a.retry || 5000)); }
        else if (a.full) qShow('GALLERY FULL · TAP TO RETRY', 1);
        else retry(backoff()); })
      .catch(() => { clearTimeout(hang); if (gen !== qGen || !alive) return; if (qFail >= 2) qShow('OFFLINE · TAP TO RETRY', 1); retry(backoff()); }); };
  const wsOpen = url => {
    try { ws = new WebSocket(url); } catch (e) { ws = null; retry(backoff()); return; } const sock = ws;
    const hello=setTimeout(()=>{if(ws===sock&&!LV)sock.close();},10000);sock.onopen = () => { if (ws !== sock) return; sock.send(JSON.stringify({ t: 'hi', nick: myNick })); };
    sock.onmessage = e => { if(ws!==sock||!alive)return; let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if(m.t==='clock'){skew=m.serverNow-(Date.now()+m.sent)/2;nextRoute=m.routeId;return;}
      if(m.lb)boards[m.routeId]=m.lb;if(m.t==='route'){nextRoute=m.routeId;return;}
      if(m.t==='rename'){
        if(!m.ok)return note('NAME TAKEN OR INVALID');
        if(m.id===me._id){saveNick(m.nick);me._nick=me._q.nick=m.nick;me.remove(me._tag);me.add(me._tag=label(nk(me._q),'#fff'));hideNick();}
        else{const p=OTH.get(m.id);if(p){p.nick=p.q.nick=m.nick;p.grp.remove(p.tag);p.grp.add(p.tag=label(nk(p.q),'#fff'));}}return;
      }
      if(m.t==='music'){syncMusic(m.music);return;}
      if(m.t==='owner'){ownTag=m.i;refreshBoard();return;}
      if(m.t==='busy'){if(m.intent===intent){cancelSeat();note('OCCUPIED');}return;}
      if(m.t==='seats'){syncSeats(m.seats);return;}
      if(m.t==='poses'){m.poses.forEach(pose);return;}
      if(m.t==='rs'){if(RN&&RN.online){RN.id=m.id;switchRoute(m.routeId);raw({t:'gh',routeId:m.routeId,tok:tokOf()});}return;}
      if(['rr','gh','lb'].includes(m.t)&&(m.rulesVersion!==2||m.routeId!==routeId)&&m.t!=='rr')return;
      if (m.t === 'you') { clearTimeout(hello);qFail=0;qLimit=6;skew=m.serverNow-Date.now();nextRoute=m.routeId;
        if(!RN&&me.position.y<.1)switchRoute(nextRoute);
        if(seat||pendingSeat)cancelSeat();seats=m.seats;syncMusic(m.music);raw({t:'clock',sent:Date.now()});
        if(/^GUEST_/.test(m.nick)){if(myNick)showNick();saveNick('');}else if(!m.admin)saveNick(m.nick);
 if (m.npc) npcT = m.npc; if (m.tags) drawTags(m.tags); if (body) body.color.copy(tint(m)); if (m.lb&&m.routeId===routeId) { LB = m.lb; drawLb(); } if (me._tag) me.remove(me._tag); me._q = { nick: m.nick, cc: m.cc, st: m.st }; me._tag = label(nk(m), ncol(m)); me._admin = m.admin; me.add(me._tag); me._nick = m.nick; me._id = m.id; me._hue = m.hue; if (!me._bub) { me._bub = bubble(); me.add(me._bub); } m.all.forEach(addOther); qShow(''); setLive(true); onl(); }
      else if (m.t === 'n') { npcT=m; if(chatOn&&toNpc&&Math.hypot(me.position.x-m.x,me.position.z-m.z)>=9)closeChat(); } else if (m.t === 'c') { if (m.npc) { if(m.replyTo===me._id)finishQuestion(m); typing(0); line('JILROCK.EXE', '#5CFF3B', m.m); if (NPC) NPC.bub.say(m.m); } else { line(nk(m.id === me._id && me._q ? me._q : (OTH.get(m.id) || {}).q || m), '#fff', m.m); if(m.pose)pose(m.pose);if(m.gesture)gesture(m.id);const sp = m.id === me._id ? me._bub : (OTH.get(m.id) || {}).bub; if (sp) sp.say(m.m); } } else if(m.t==='retry')finishQuestion(m);else if (m.t === 'ty') typing(m.on); else if (m.t === 'gh') onGhosts(m.g || []); else if (m.t === 'lb') { LB = m.lb || []; drawLb(); } else if(m.t==='rr'&&m.rulesVersion===2&&pendingRuns.get(m.id)===m.routeId){
        pendingRuns.delete(m.id);if(m.best){try{localStorage.setItem('jl-best:v2:'+m.routeId,String(m.ms));}catch{}if(routeId===m.routeId){myBest=m.ms;hudDraw();}}
        note(fmt(m.ms)+(m.rank?' · #'+m.rank:''));
      } else if (m.t === 'tags') drawTags(m.tags); else if(m.t==='tagr'&&m.rid===draft.rid){if(m.ok){ownTag=m.i;clearDraft();closePad();note('ON THE WALL');}else failDraft(m.why);}
      else if (m.t === 'st') { if (m.id === me._id && me._q) { me._q.st = 1; me.remove(me._tag); me._tag = label(nk(me._q), '#fff'); me.add(me._tag); } else { const p = OTH.get(m.id); if (p && p.q) { p.q.st = 1; p.grp.remove(p.tag); p.tag = label(nk(p.q), '#fff'); p.grp.add(p.tag); } } }
      else if (m.t === 'in') addOther(m); else if (m.t === 'out') dropOther(m.id);
      else if(m.t==='p')pose(m);};
    sock.onclose = e => {clearTimeout(hello); if (ws !== sock) return; ws = null;abortRun();cancelSeat();seats=[null,null];failDraft(); [...OTH.keys()].forEach(dropOther); setLive(false); onl(); if (!alive) return; if (e && e.code === 4001) { qShow('OPEN IN ANOTHER TAB · TAP TO PLAY HERE', 1); return; } retry(backoff()); }; };

  /* ---------- resident character, speech, dialogs ---------- */
  let NPC = null, npcT = { x: 0, z: 15, r: 0, s: 0, a: 'idle' }, noteT = 0;
  const note = t => { hint.hidden = false; hint.classList.add('tip'); hint.textContent = t; clearTimeout(noteT); clearTimeout(hint._t); hint._t = 1; noteT = setTimeout(() => { hint.hidden = true; }, 2600); };
  const bubble = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(3.2 * BS, 1.6 * BS, 1); s.position.y = DESK ? 2.66 : 2.95; s.renderOrder = 11; s.visible = false;
    let pageTimer;
    s.say = txt => {
      clearTimeout(pageTimer);
      if(txt.length>125){
        const cut=Math.max(txt.lastIndexOf(' ',125),80),rest=txt.slice(cut).trim();
        txt=txt.slice(0,cut);
        pageTimer=setTimeout(()=>{if(alive&&s.parent)s.say(rest);},3500+txt.length*35);
      }
      mark('speech bubble'); const x = c.getContext('2d'); x.clearRect(0, 0, 512, 256); let fs = txt.length > 110 ? 24 : txt.length > 60 ? 28 : 34, lines; for (;;) { x.font = '700 ' + fs + 'px Archivo, sans-serif'; lines = []; let l = ''; txt.split(' ').forEach(w => { const n = l ? l + ' ' + w : w; if (x.measureText(n).width > 470 && l) { lines.push(l); l = w; } else l = n; }); if (l) lines.push(l); if (lines.length * fs * 1.2 < 214 || fs < 17) break; fs -= 2; }
      const h = lines.length * fs * 1.2 + 30, y0 = 244 - h; let w = 0; lines.forEach(q => { w = Math.max(w, x.measureText(q).width); }); w = Math.min(500, w + 36); x.fillStyle = '#10110E'; x.fillRect(256 - w / 2 - 4, y0 - 4, w + 8, h + 8); x.fillStyle = '#ffffe1'; x.fillRect(256 - w / 2, y0, w, h); x.fillStyle = '#10110E'; x.textAlign = 'center'; x.textBaseline = 'middle'; lines.forEach((q, k) => x.fillText(q, 256, y0 + 15 + fs * .6 + k * fs * 1.2,470)); t.needsUpdate = true; s.visible = true; s.until = performance.now() + 3500 + txt.length * 70; }; return s; };
  /* JILROCK.EXE: owner's own low-poly model (Shift05.glb, 17 bones) with its own Idle/Walk/Dialogue + Mixamo sit retargeted (src/conv3.html) */
  const loadNpc = () => Promise.all([new Promise((ok, no) => new T.GLTFLoader().load(o.base + 'jilrock.glb', ok, null, no)), fetch(o.base + 'jr_sit.json').then(r => r.json())]).then(([gl, SJ]) => { if (!alive) return; const g = gl.scene, grp = new T.Group();
    g.traverse(m => { if (m.isMesh) { m.frustumCulled = false; const mp = m.material.map; if (mp) { mp.magFilter = T.LinearFilter; mp.minFilter = T.LinearMipmapLinearFilter; mp.needsUpdate = true; } m.material = new T.MeshBasicMaterial({ map: mp, skinning: true }); } });
    const mx = new T.AnimationMixer(g), a = {}, byN = n => gl.animations.find(c => c.name === n);
    const clips={};
    for(const [key,c] of Object.entries(SJ)){
      const tracks=c.tr.map(t=>/position$/.test(t.n)?new T.VectorKeyframeTrack(t.n,t.t,t.v.map((v,i)=>i%3===1?v+.082:0)):new T.QuaternionKeyframeTrack(t.n,t.t,t.v));
      if(key!=='sit'){
        const down=key==='down',from=down?.45:.70,to=down?1.65:2;
        tracks.forEach(t=>t.trim(from,to).shift(-from).scale((down?.5:.45)/(to-from)));
      }
      clips[key]=new T.AnimationClip(key,-1,tracks);
    }
    const CLS = { idle: byN('Idle'), walk: byN('Walk'), talk:byN('Dialogue'),...clips};
    for (const k in CLS) { const c = CLS[k]; if (!c) continue; c.tracks.forEach(t => t.setInterpolation(T.InterpolateLinear)); a[k] = mx.clipAction(c); a[k].play(); a[k].setEffectiveWeight(k === 'idle' ? 1 : 0); }
    const bub = bubble(); grp.add(g); grp.add(label('JILROCK.EXE', '#5CFF3B')); grp.add(bub); grp.position.set(npcT.x, 0, npcT.z); grp.rotation.y = npcT.r; sc.add(grp); NPC = { grp, mx, a, bub, w: { idle: 1, walk:0,sit:0,down:0,up:0,talk:0 } }; }).catch(e => console.warn('npc', e));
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
  pad.innerHTML = '<div style="width:100%;max-width:420px;max-height:96%;overflow:auto;background:#D6D6CB;color:#10110E;border:2px solid #fff;outline:1.5px solid #10110E;box-shadow:5px 5px 0 #10110E"><div style="background:#000660;color:#fff;padding:7px 10px;font:800 14px Archivo,sans-serif">✎ PAINT.EXE · your spot on the wall</div><div style="padding:10px"><canvas class="pc" width="288" height="160" style="display:block;width:100%;background:#D6D6CB;border:2px solid;border-color:#8a8a80 #fff #fff #8a8a80;outline:1px solid #10110E;touch-action:none"></canvas><div style="font:13px Tahoma;color:black;margin-top:6px">Tap or drag to place your drawing</div><canvas class="board" width="2048" height="1024" style="width:100%;touch-action:none;display:block"></canvas><div style="display:flex;gap:6px;font:13px Arial;color:black"><span class="status" style="flex:1"></span><button class="hideTag">Hide</button><button class="reportTag">Report</button></div><div class="pp"  style="display:flex;gap:6px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pk" style="flex:1.3;height:44px;border:2px solid #10110E;background:#C8FF16;color:#10110E;font:900 15px Archivo,sans-serif;box-shadow:3px 3px 0 #10110E">PUT ON THE WALL</button><button class="paintClear" style="flex:.7;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif">Clear</button><button class="pn" style="flex:.7;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif">Cancel</button></div></div></div>'; box.appendChild(pad);
  const pc = pad.querySelector('.pc'), pcx = pc.getContext('2d'); let pcol = '#10110E', pdown = null, pused = false;
  ['#10110E', '#ffffff', '#FF4D1F', '#182BFF', '#C8FF16', '#FF00FF', '#FFD84A'].forEach((c, k) => { const b = document.createElement('button'); b.style.cssText = 'flex:1;height:34px;border:2px solid #10110E;background:' + c + (k ? '' : ';outline:3px solid #C8FF16'); b.onclick = () => { pcol = c; [...pad.querySelectorAll('.pp button')].forEach(q => { q.style.outline = q === b ? '3px solid #C8FF16' : 'none'; }); }; pad.querySelector('.pp').appendChild(b); });
  const ppos = e => { const r = pc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 288, (e.clientY - r.top) / r.height * 160]; };
  pc.addEventListener('pointerdown', e => { e.preventDefault(); try { pc.setPointerCapture(e.pointerId); } catch (x) {} pdown = ppos(e); pcx.fillStyle = pcol; pcx.beginPath(); pcx.arc(pdown[0], pdown[1], 3, 0, 7); pcx.fill(); pused = true;saveDraft(); });
  pc.addEventListener('pointermove', e => { if (!pdown) return; const q = ppos(e); pcx.strokeStyle = pcol; pcx.lineWidth = 6; pcx.lineCap = 'round'; pcx.lineJoin = 'round'; pcx.beginPath(); pcx.moveTo(pdown[0], pdown[1]); pcx.lineTo(q[0], q[1]); pcx.stroke(); pdown = q;saveDraft(); });
  ['pointerup', 'pointercancel'].forEach(ev => pc.addEventListener(ev, () => { pdown = null; }));
  const rect=g=>g.x==null?[14.75+253.5*(g.i%8),258.75+253.5*(g.i%8),172.5+140*Math.floor(g.i/8),307.5+140*Math.floor(g.i/8)]:[g.x-120,g.x+120,g.y-66,g.y+66];
const covered=(g,newer)=>{
  const [l,r,t,b]=rect(g), boxes=newer.map(rect).filter(([x,X,y,Y])=>x<r&&X>l&&y<b&&Y>t).sort((a,b)=>a[2]-b[2]);
  const edges=[l,r,...boxes.flatMap(a=>a.slice(0,2)).filter(x=>x>l&&x<r)].sort((a,b)=>a-b);
  return edges.slice(1).every((x,i)=>{
    if(x===edges[i]) return true;
    let end=t;
    for(const [a,A,y,Y] of boxes) if(a<=edges[i]&&A>=x&&y<=end) end=Math.max(end,Y);
    return end>=b;
  });
};

  const board=pad.querySelector('.board'),place=pad.querySelector('.pk'),status=pad.querySelector('.status');
  let ownTag=null,draft={x:1024,y:572},draftTimer=0,pending=false,selected=null,drag=null;
  const clearDraft=()=>{clearTimeout(draftTimer);draft={x:1024,y:572};pending=pused=false;pcx.clearRect(0,0,288,160);try{localStorage.removeItem('jl-draft');}catch{}place.disabled=false;place.textContent='PUT ON THE WALL';status.textContent='';refreshBoard();};
  const failDraft=(why='RETRY')=>{if(!pending)return;clearTimeout(draftTimer);pending=false;place.disabled=false;place.textContent='RETRY';status.textContent=why;};
  const saveDraft=()=>{
    failDraft();draft.d=pc.toDataURL('image/png');draft.rid=Date.now().toString(36)+Math.random().toString(36).slice(2);
    try{localStorage.setItem('jl-draft',JSON.stringify(draft));}catch{note('LOCAL STORAGE FULL');}
    place.textContent='PUT ON THE WALL';status.textContent='';refreshBoard();
  };
  const conflict=()=>{const rows=[...WF.tags.filter(g=>g.i!==ownTag),draft];return rows.some((a,i)=>covered(a,rows.slice(i+1)));};
  refreshBoard=()=>{
    if(pad.style.display==='none')return;
    const c=board.getContext('2d'),{x,y}=draft;
    if(ownTag!=null)drawTags(null,board,ownTag);else c.drawImage(WF.c,0,0);c.drawImage(pc,x-120,y-66,240,132);
    c.strokeStyle=conflict()?'#f32':'#182BFF';c.lineWidth=10;c.strokeRect(x-120,y-66,240,132);
    for(const b of pad.querySelectorAll('.hideTag,.reportTag'))b.disabled=selected==null;
  };
  const moveDraft=e=>{
    if(drag!==e.pointerId)return;
    const r=board.getBoundingClientRect(),x=Math.round((e.clientX-r.left)*2048/r.width),y=Math.round((e.clientY-r.top)*1024/r.height);
    selected=WF.tags.slice().reverse().find(g=>{const [l,r,t,b]=rect(g);return x>=l&&x<=r&&y>=t&&y<=b;})?.i;
    draft.x=Math.max(120,Math.min(1928,x));draft.y=Math.max(236,Math.min(958,y));saveDraft();
    status.textContent=conflict()?'Full cover':selected==null?'':'#'+selected;
  };
  board.onpointerdown=e=>{drag=e.pointerId;board.setPointerCapture(drag);moveDraft(e);};board.onpointermove=moveDraft;board.onlostpointercapture=()=>drag=null;
  pad.querySelector('.hideTag').onclick=()=>{if(selected==null)return;hiddenTags.add(selected);try{localStorage.setItem('jl-hide',JSON.stringify([...hiddenTags]));}catch{}drawTags();};
  pad.querySelector('.reportTag').onclick=()=>{if(selected!=null&&send({t:'report',i:selected}))status.textContent='Report sent';};
  const closePad=()=>{pad.style.display='none';dcb=null;lkShow();};
  const openPad=()=>{raw({t:'owner',tok:tokOf()});if(locked)document.exitPointerLock();pad.style.display='flex';dcb=1;resetInput();refreshBoard();lkShow();};
  pad.querySelector('.pn').onclick=closePad;pad.querySelector('.paintClear').onclick=clearDraft;
  try{const saved=JSON.parse(localStorage.getItem('jl-draft'));if(saved?.d){draft=saved;const img=new Image();img.onload=()=>{if(draft!==saved)return;pcx.drawImage(img,0,0);pused=true;place.textContent='RETRY';refreshBoard();};img.src=saved.d;}}catch{}
  place.onclick=()=>{
    if(!pused||pending)return;
    if(draft.d.length>22000){status.textContent='Too detailed';return;}
    try{localStorage.setItem('jl-draft',JSON.stringify(draft));}catch{}
    pending=place.disabled=true;place.textContent='SENDING…';
    if(!send({t:'draw',tok:tokOf(),...draft}))return failDraft('Offline');
    draftTimer=setTimeout(()=>failDraft('No reply'),8000);
  };
  let hiY = 0;

  /* shared chat: log on the left, one button, a slim input bar at the top */
  const clog = document.createElement('div'); Object.assign(clog.style, { position: 'absolute', left: '10px', top: 'calc(52px + env(safe-area-inset-top))', width: '64%', zIndex: 3, pointerEvents: 'none', font: '700 11px/1.25 Archivo,sans-serif', color: '#fff', textShadow: '0 0 3px #10110E,0 1px 0 #10110E,1px 0 0 #10110E' }); box.appendChild(clog); clogTop = () => { const t = fsOn ? 'calc(10px + env(safe-area-inset-top))' : 'calc(52px + env(safe-area-inset-top))'; if (!DESK) clog.style.top = t; hud.style.top = t; hud.style.right = fsOn ? 'calc(52px + env(safe-area-inset-right))' : 'calc(10px + env(safe-area-inset-right))'; };
  let tyEl = null, tyT = 0; const typing = on => { clearInterval(tyT); if (tyEl) { tyEl.remove(); tyEl = null; } if (NPC && NPC.bub._ty) { NPC.bub.visible = false; NPC.bub._ty = false; } if (!on) return;
    tyEl = document.createElement('div'); tyEl.style.cssText = 'margin-top:3px;opacity:.85;font-style:italic'; const b = document.createElement('b'); b.style.color = '#5CFF3B'; b.textContent = 'JILROCK.EXE'; const sp = document.createElement('span'); tyEl.append(b, sp); clog.appendChild(tyEl); let k = 0; const tick = () => { k = (k + 1) % 4; sp.textContent = ' is typing' + '.'.repeat(k); if (NPC) { NPC.bub.say('.'.repeat(k || 1)); NPC.bub._ty = true; NPC.bub.until = performance.now() + 9e9; } }; tick(); tyT = setInterval(tick, 420); setTimeout(() => { if (tyEl && tyEl.isConnected) typing(0); }, 15000); };
  const HIST = [], hrow = h => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = h[0] + ': '; b.style.color = h[1]; d.appendChild(b); d.appendChild(document.createTextNode(h[2])); d.style.marginTop = '3px'; chist.appendChild(d); chist.scrollTop = 1e6; };
  const line = (nick, col, txt) => { mark('chat message'); HIST.push([nick, col, txt]); if (HIST.length > 60) HIST.shift(); if (chatOn) { hrow(HIST[HIST.length - 1]); chist.style.display = 'block'; cbarPos(); } const d = document.createElement('div'), b = document.createElement('b'); b.textContent = nick + ': '; b.style.color = col; d.appendChild(b); d.appendChild(document.createTextNode(txt)); d.style.cssText = 'margin-top:2px;transition:opacity .6s'; clog.appendChild(d); while (clog.children.length > 4) clog.firstChild.remove(); setTimeout(() => { d.style.opacity = 0; setTimeout(() => d.remove(), 700); }, 10000); };
  const cbtn = document.createElement('button'); cbtn.textContent = 'say something...'; cbtn.hidden = true; Object.assign(cbtn.style, { position: 'absolute', left: 'calc(12px + env(safe-area-inset-left))', bottom: 'calc(20px + env(safe-area-inset-bottom))', width: '46%', maxWidth: '210px', height: '32px', border: '1.5px solid rgba(238,238,228,.55)', background: 'rgba(16,17,14,.28)', color: 'rgba(255,255,255,.8)', font: '700 12px Archivo,sans-serif', textAlign: 'left', padding: '0 14px', zIndex: 4, touchAction: 'manipulation' }); box.appendChild(cbtn);
  let chatOn = false, myNick = '', toNpc = false;
  const cbar = document.createElement('div'); Object.assign(cbar.style, { position: 'absolute', left: '8px', right: '8px', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 27, display: 'none', alignItems: 'center', height: '40px', boxSizing: 'border-box', padding: '0 4px 0 14px', border: '1.5px solid rgba(238,238,228,.7)', background: 'rgba(16,17,14,.55)' });
  cbar.innerHTML = '<style>.ci::placeholder{color:rgba(255,255,255,.6)}</style><input class="ci" maxlength="120" placeholder="say something..." autocomplete="off" enterkeyhint="send" style="flex:1;min-width:0;height:36px;padding:0;border:0;outline:0;background:transparent;color:#fff;font:700 16px Archivo,sans-serif;-webkit-user-select:text;user-select:text"><button class="cx" aria-label="Close" style="flex:none;width:44px;height:32px;margin-right:5px;border:1.5px solid rgba(238,238,228,.6);background:transparent;color:#fff;font:900 18px Archivo,sans-serif;padding:0">×</button><button class="cs" aria-label="Send" style="flex:none;width:60px;height:32px;border:0;background:#C8FF16;color:#10110E;font:900 18px Archivo,sans-serif;padding:0">↑</button>'; box.appendChild(cbar);
  const ci = cbar.querySelector('.ci');
  const chist = document.createElement('div'); Object.assign(chist.style, { position: 'absolute', left: '8px', right: '8px', zIndex: 27, display: 'none', boxSizing: 'border-box', overflowY: 'auto', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', overscrollBehavior: 'contain', padding: '8px 14px', border: '1.5px solid rgba(238,238,228,.4)', background: 'rgba(16,17,14,.55)', color: '#fff', font: '700 13px/1.35 Archivo,sans-serif', wordBreak: 'break-word' }); box.appendChild(chist); on(chist, 'mousedown', e => e.preventDefault());
  if (DESK) { Object.assign(cbar.style, { left: '50%', right: 'auto', transform: 'translateX(-50%)', width: 'min(560px, 70%)' }); Object.assign(chist.style, { left: '12px', right: 'auto', top: 'auto', bottom: '62px', width: 'min(460px, 34%)', maxHeight: '300px', padding: '6px 10px' }); Object.assign(cbtn.style, { left: '50%', transform: 'translateX(-50%)', textAlign: 'center', width: '230px' }); Object.assign(clog.style, { top: 'auto', bottom: '62px', left: '14px', width: 'min(460px, 60%)', font: '700 13px/1.3 Archivo,sans-serif' }); cbtn.textContent = 'press ENTER to chat'; cbtn.style.maxWidth = '230px'; }
  const panel=document.createElement('section'),notice=document.createElement('div'),answerStatus=document.createElement('div');
  panel.className='jl-conversation';
  panel.style.cssText='display:none;position:absolute;z-index:27;left:50%;transform:translateX(-50%);width:min(560px,calc(100% - 16px - env(safe-area-inset-left) - env(safe-area-inset-right)));box-sizing:border-box;flex-direction:column;background:#10110ef5;border:2px outset white;color:white;font:700 14px/1.35 Archivo,Arial,sans-serif';
  notice.style.cssText='padding:8px 10px;background:#000080;color:white;font:700 13px/1.4 Arial,sans-serif';
  answerStatus.style.cssText='color:#c8ff16;padding:0 10px;flex:none';
  answerStatus.setAttribute('role','status');
  const style=document.createElement('style');
  style.textContent='.jl-conversation .cx,.jl-conversation .cs{height:44px!important}.jl-conversation button{min-height:44px;cursor:pointer;touch-action:manipulation}.jl-conversation button:disabled{opacity:.72}';
  panel.append(style,notice);box.appendChild(panel);
  const vv=window.visualViewport;
  const cbarPos=()=>{
    if(!chatOn)return;
    const r=box.getBoundingClientRect(),top=Math.max(0,(vv?.offsetTop||0)-r.top),
      bottom=Math.min(r.bottom,(vv?.offsetTop||0)+(vv?.height||innerHeight))-r.top;
    if(toNpc){
      const h=bottom-top,margin=h<340?4:h<520?48:Math.min(132,Math.round(h*.15));
      panel.style.top='max('+ (top+margin)+'px,env(safe-area-inset-top))';
      panel.style.maxHeight='calc('+Math.min(470,h-margin-6)+'px - env(safe-area-inset-bottom))';
      chist.scrollTop=chist.scrollHeight;
      return;
    }
    const ct=Math.max(4,bottom-cbar.offsetHeight-16);
    cbar.style.top=ct+'px';
    if(!DESK&&chist.style.display!=='none'){
      chist.style.maxHeight=Math.max(60,Math.min(260,ct-6-top-56))+'px';
      chist.style.top=(ct-6-chist.offsetHeight)+'px';chist.scrollTop=1e6;
    }
  };
  if(vv){on(vv,'resize',cbarPos);on(vv,'scroll',cbarPos);}on(window,'resize',cbarPos);
  let questionPending=null,retryDraft=null,questionPendingTimer,topic=null,artistTopic=false,topicUntil=0,restoreChat;
  function finishQuestion(m){
    if(!questionPending)return;
    clearTimeout(questionPendingTimer);
    if(m.reason){
      retryDraft=questionPending;
      if(!ci.value)ci.value=retryDraft.m;
      answerStatus.textContent=m.reason==='distance'?(chipLang?'Подойди ближе и повтори':'Move closer and retry'):(chipLang?'Попробуй ещё раз через пару секунд':'Try again in a few seconds');
    }else{
      answerStatus.textContent='';topic=m.work;artistTopic=m.artist;topicUntil=Date.now()+60000;
      retryDraft=null;
    }
    questionPending=null;refreshQuick();
  }
  const closeChat=()=>{
    if(chatOn&&toNpc){
      send({t:'talk',off:1});clearTimeout(questionPendingTimer);questionPending=retryDraft=null;
      panel.style.display='none';box.append(chist,cbar);
      chist.style.cssText=restoreChat[0];cbar.style.cssText=restoreChat[1];
    }
    chatOn=false;toNpc=false;lkShow();cbar.style.display=chist.style.display='none';
    clog.style.visibility=cbtn.style.visibility='';ci.blur();
  };
  const openChat=to=>{
    if(chatOn)return;
    chatOn=true;lkShow();toNpc=to===1;
    if(toNpc){
      if(Date.now()>topicUntil){topic=null;artistTopic=false;}
      restoreChat=[chist.style.cssText,cbar.style.cssText];answerStatus.textContent='';
      panel.append(chist,answerStatus,quick,cbar);panel.style.display='flex';
      chist.style.cssText+=';position:static;width:100%;min-height:0;flex:0 1 auto;max-height:260px;padding:8px 12px;font-size:15px;border:0;background:transparent';
      cbar.style.cssText+=';position:static;width:100%;height:54px;transform:none;flex:none;background:#10110e';
      refreshQuick();
    }
    if(!toNpc)ci.placeholder='say something...';
    cbar.style.display='flex';cbtn.style.visibility=clog.style.visibility='hidden';
    chist.textContent='';HIST.forEach(hrow);chist.style.display=HIST.length?'block':'none';
    ci.value='';jx=jy=0;for(const k in keys)keys[k]=0;
    cbarPos();ci.focus({preventScroll:true});
    setTimeout(()=>{if(chatOn&&document.activeElement!==ci)ci.focus({preventScroll:true});cbarPos();},60);
    setTimeout(cbarPos,350);setTimeout(cbarPos,800);
  };
  // Mixamo General Conversation, 2.50–3.80 s, retargeted to the Xbot upper body.
  const talkTracks=[{"n":"mixamorigSpine.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0.08,0.006,0.077,0.994,0.091,0.007,0.077,0.993,0.103,0.007,0.077,0.992,0.112,0.007,0.076,0.991,0.119,0.005,0.075,0.99,0.122,0.004,0.074,0.99,0.124,0.005,0.075,0.989,0.124,0.007,0.074,0.989,0.123,0.009,0.074,0.99,0.123,0.01,0.072,0.99,0.121,0.011,0.071,0.99,0.119,0.012,0.07,0.99,0.117,0.012,0.069,0.991,0.115,0.012,0.068,0.991,0.113,0.012,0.068,0.991,0.111,0.012,0.069,0.991,0.11,0.012,0.07,0.991,0.109,0.011,0.07,0.992,0.108,0.011,0.069,0.992,0.105,0.011,0.069,0.992,0.1,0.01,0.067,0.993,0.093,0.011,0.065,0.993,0.085,0.012,0.061,0.994,0.075,0.011,0.059,0.995,0.067,0.01,0.06,0.996,0.064,0.008,0.061,0.996,0.063,0.007,0.06,0.996]},{"n":"mixamorigSpine1.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[-0.001,0.001,-0.014,1,-0.001,0.001,-0.013,1,-0.001,0.001,-0.012,1,-0.001,0.001,-0.011,1,-0.001,0.001,-0.012,1,-0.001,0.001,-0.012,1,0,0.001,-0.013,1,0,0.002,-0.013,1,0.001,0.002,-0.014,1,0.001,0.002,-0.014,1,0.001,0.002,-0.014,1,0.001,0.002,-0.014,1,0.002,0.002,-0.014,1,0.002,0.002,-0.013,1,0.002,0.002,-0.013,1,0.001,0.002,-0.013,1,0.001,0.002,-0.013,1,0.002,0.002,-0.013,1,0.002,0.002,-0.012,1,0.002,0.002,-0.012,1,0.002,0.002,-0.012,1,0.001,0.002,-0.012,1,0.001,0.002,-0.012,1,0.001,0.002,-0.012,1,0,0.002,-0.013,1,-0.001,0.001,-0.014,1,-0.003,0.001,-0.014,1]},{"n":"mixamorigSpine2.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[-0.001,0.001,-0.014,1,-0.001,0.001,-0.013,1,-0.001,0.001,-0.012,1,-0.001,0.001,-0.011,1,-0.001,0.001,-0.012,1,-0.001,0.001,-0.012,1,0,0.001,-0.013,1,0,0.001,-0.013,1,0.001,0.002,-0.014,1,0.001,0.002,-0.014,1,0.001,0.002,-0.014,1,0.001,0.002,-0.014,1,0.002,0.002,-0.014,1,0.002,0.002,-0.013,1,0.002,0.002,-0.013,1,0.002,0.002,-0.013,1,0.002,0.002,-0.013,1,0.002,0.002,-0.013,1,0.002,0.002,-0.012,1,0.002,0.002,-0.012,1,0.002,0.002,-0.012,1,0.001,0.002,-0.012,1,0.001,0.002,-0.012,1,0.001,0.002,-0.012,1,0,0.001,-0.013,1,-0.001,0.001,-0.014,1,-0.003,0.001,-0.014,1]},{"n":"mixamorigNeck.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0.015,-0.015,0.015,1,0.006,-0.015,0.011,1,0.002,-0.016,0.007,1,0.005,-0.017,0.005,1,0.009,-0.017,0.007,1,0.013,-0.014,0.008,1,0.018,-0.012,0.007,1,0.021,-0.013,0.008,1,0.024,-0.015,0.007,1,0.027,-0.017,0.005,0.999,0.03,-0.02,0.004,0.999,0.032,-0.022,0.004,0.999,0.032,-0.022,0.004,0.999,0.031,-0.021,0.005,0.999,0.03,-0.021,0.006,0.999,0.029,-0.021,0.007,0.999,0.028,-0.021,0.008,0.999,0.026,-0.021,0.008,0.999,0.025,-0.021,0.01,0.999,0.025,-0.022,0.011,0.999,0.027,-0.023,0.012,0.999,0.032,-0.024,0.014,0.999,0.037,-0.026,0.016,0.999,0.04,-0.027,0.019,0.999,0.039,-0.027,0.022,0.999,0.033,-0.025,0.024,0.999,0.026,-0.023,0.024,0.999]},{"n":"mixamorigHead.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[-0.178,-0.041,-0.066,0.981,-0.226,-0.045,-0.063,0.971,-0.266,-0.055,-0.058,0.961,-0.28,-0.062,-0.055,0.956,-0.274,-0.058,-0.055,0.958,-0.257,-0.046,-0.052,0.964,-0.242,-0.038,-0.047,0.968,-0.233,-0.041,-0.046,0.971,-0.228,-0.05,-0.044,0.971,-0.225,-0.065,-0.041,0.971,-0.222,-0.079,-0.04,0.971,-0.22,-0.086,-0.041,0.971,-0.217,-0.087,-0.041,0.971,-0.215,-0.083,-0.04,0.972,-0.213,-0.08,-0.04,0.973,-0.211,-0.08,-0.038,0.973,-0.211,-0.081,-0.035,0.974,-0.211,-0.083,-0.033,0.974,-0.212,-0.084,-0.03,0.973,-0.213,-0.086,-0.027,0.973,-0.205,-0.09,-0.023,0.974,-0.183,-0.096,-0.019,0.978,-0.153,-0.103,-0.015,0.983,-0.13,-0.107,-0.01,0.986,-0.122,-0.105,-0.007,0.987,-0.129,-0.094,-0.008,0.987,-0.151,-0.083,-0.012,0.985]},{"n":"mixamorigHeadTop_End.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1]},{"n":"mixamorigLeftShoulder.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[-0.013,0.119,-0.007,-0.993,-0.012,0.114,-0.005,-0.993,-0.013,0.118,0.01,-0.993,-0.016,0.138,0.027,-0.99,-0.018,0.162,0.036,-0.986,-0.019,0.174,0.041,-0.984,-0.02,0.177,0.047,-0.983,-0.019,0.171,0.052,-0.984,-0.018,0.158,0.054,-0.986,-0.018,0.147,0.059,-0.987,-0.018,0.141,0.063,-0.988,-0.017,0.141,0.062,-0.988,-0.017,0.139,0.06,-0.988,-0.017,0.135,0.058,-0.989,-0.016,0.133,0.055,-0.989,-0.016,0.133,0.053,-0.99,-0.016,0.133,0.053,-0.99,-0.016,0.131,0.051,-0.99,-0.016,0.131,0.047,-0.99,-0.015,0.129,0.041,-0.991,-0.015,0.122,0.034,-0.992,-0.013,0.113,0.022,-0.993,-0.012,0.103,0.007,-0.995,-0.01,0.089,-0.004,-0.996,-0.009,0.082,-0.007,-0.997,-0.01,0.082,-0.009,-0.997,-0.009,0.079,-0.016,-0.997]},{"n":"mixamorigLeftArm.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[-0.07,-0.188,0.312,-0.928,0.077,-0.227,0.328,-0.914,0.221,-0.222,0.345,-0.885,0.325,-0.203,0.355,-0.852,0.375,-0.195,0.369,-0.828,0.364,-0.193,0.388,-0.824,0.335,-0.194,0.41,-0.826,0.303,-0.201,0.437,-0.823,0.268,-0.208,0.462,-0.82,0.235,-0.213,0.473,-0.822,0.205,-0.219,0.478,-0.825,0.18,-0.226,0.481,-0.827,0.158,-0.228,0.483,-0.831,0.136,-0.222,0.482,-0.837,0.114,-0.215,0.48,-0.843,0.096,-0.214,0.473,-0.849,0.079,-0.214,0.462,-0.857,0.059,-0.21,0.454,-0.864,0.032,-0.207,0.444,-0.871,-0.006,-0.198,0.421,-0.885,-0.054,-0.17,0.382,-0.907,-0.116,-0.117,0.333,-0.928,-0.171,-0.05,0.289,-0.941,-0.19,0.011,0.256,-0.948,-0.175,0.039,0.234,-0.956,-0.124,0.022,0.233,-0.964,-0.042,-0.015,0.259,-0.965]},{"n":"mixamorigLeftForeArm.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0,-0.748,0,0.663,0,-0.77,0,0.638,0,-0.76,0,0.65,0,-0.733,0,0.681,0,-0.708,0,0.706,0,-0.698,0,0.716,0,-0.7,0,0.714,0,-0.715,0,0.699,0,-0.73,0,0.683,0,-0.738,0,0.675,0,-0.74,0,0.673,0,-0.74,0,0.673,0,-0.739,0,0.674,0,-0.738,0,0.675,0,-0.737,0,0.676,0,-0.738,0,0.675,0,-0.739,0,0.674,0,-0.737,0,0.676,0,-0.736,0,0.677,0,-0.732,0,0.681,0,-0.721,0,0.693,0,-0.696,0,0.718,0,-0.661,0,0.751,0,-0.63,0,0.776,0,-0.628,0,0.778,0,-0.663,0,0.749,0,-0.706,0,0.708]},{"n":"mixamorigLeftHand.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1]},{"n":"mixamorigRightShoulder.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0.005,-0.031,0.154,0.988,0.006,-0.02,0.144,0.989,0.007,-0.003,0.136,0.991,0.008,0.007,0.134,0.991,0.008,0.008,0.136,0.991,0.008,0.008,0.138,0.99,0.008,0.01,0.137,0.99,0.008,0.011,0.135,0.991,0.008,0.014,0.132,0.991,0.008,0.016,0.129,0.992,0.008,0.017,0.127,0.992,0.008,0.016,0.128,0.992,0.008,0.015,0.128,0.992,0.008,0.014,0.129,0.992,0.008,0.012,0.128,0.992,0.008,0.009,0.128,0.992,0.007,0.007,0.127,0.992,0.007,0.004,0.127,0.992,0.007,0.002,0.127,0.992,0.006,-0.003,0.124,0.992,0.006,-0.01,0.118,0.993,0.005,-0.016,0.113,0.993,0.004,-0.026,0.105,0.994,0.003,-0.039,0.101,0.994,0.002,-0.049,0.101,0.994,0.001,-0.055,0.103,0.993,0.001,-0.061,0.103,0.993]},{"n":"mixamorigRightArm.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0.016,-0.008,0.214,0.977,-0.01,-0.028,0.218,0.975,-0.042,-0.05,0.23,0.971,-0.065,-0.058,0.245,0.966,-0.079,-0.052,0.262,0.96,-0.086,-0.047,0.281,0.955,-0.089,-0.05,0.3,0.948,-0.085,-0.056,0.316,0.943,-0.078,-0.062,0.33,0.939,-0.07,-0.068,0.342,0.935,-0.062,-0.07,0.353,0.931,-0.053,-0.069,0.358,0.929,-0.042,-0.067,0.36,0.93,-0.029,-0.062,0.358,0.931,-0.013,-0.056,0.354,0.933,0.008,-0.05,0.344,0.938,0.03,-0.042,0.329,0.943,0.05,-0.036,0.311,0.948,0.074,-0.034,0.29,0.954,0.11,-0.02,0.261,0.959,0.155,0.005,0.223,0.962,0.201,0.036,0.178,0.963,0.239,0.073,0.139,0.958,0.25,0.1,0.109,0.957,0.232,0.11,0.084,0.963,0.182,0.101,0.059,0.976,0.111,0.081,0.043,0.99]},{"n":"mixamorigRightForeArm.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0,0.62,0,0.784,0,0.637,0,0.771,0,0.649,0,0.761,0,0.649,0,0.76,0,0.643,0,0.766,0,0.64,0,0.769,0,0.643,0,0.766,0,0.65,0,0.76,0,0.657,0,0.754,0,0.661,0,0.75,0,0.662,0,0.75,0,0.66,0,0.751,0,0.659,0,0.752,0,0.66,0,0.751,0,0.661,0,0.75,0,0.663,0,0.749,0,0.664,0,0.748,0,0.663,0,0.748,0,0.664,0,0.748,0,0.66,0,0.751,0,0.65,0,0.76,0,0.632,0,0.775,0,0.609,0,0.793,0,0.594,0,0.805,0,0.599,0,0.801,0,0.63,0,0.777,0,0.665,0,0.747]},{"n":"mixamorigRightHand.quaternion","t":[0,0.05,0.1,0.15,0.2,0.25,0.3,0.35,0.4,0.45,0.5,0.55,0.6,0.65,0.7,0.75,0.8,0.85,0.9,0.95,1,1.05,1.1,1.15,1.2,1.25,1.3],"v":[0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1,0,0,0,1]}];
  const talkClip=new T.AnimationClip('chat',-1,talkTracks.map(t=>new T.QuaternionKeyframeTrack(t.n,t.t,t.v)));
  const gesture=id=>{
    const visitor=id===me._id?me:OTH.get(id);if(!visitor)return;
    const mx=visitor===me?mixer:visitor.mx;if(!mx)return;
    const a=mx.clipAction(talkClip);a.reset().setLoop(T.LoopOnce,1).setEffectiveWeight(0).play();visitor.gesture=a;
  };
  const talkWeight=(v,idle)=>{
    const a=v.gesture;if(!a)return 0;
    if(!idle||!a.isRunning()){a.stop();v.gesture=null;return 0;}
    const w=Math.min(1,a.time/.13,(1.3-a.time)/.16);a.setEffectiveWeight(w);return w;
  };
  const pose=m=>{const p=OTH.get(m.id);if(p)Object.assign(p,{x:m.x,y:m.y,z:m.z,r:m.r,s:Math.max(0,m.s),dn:m.s<0?-m.s-1:-1,epoch:m.epoch,air:m.a});};
  let npill=null,nickRemaining=0,nickAt=0;
  const saveNick=v=>{myNick=v;try{localStorage.setItem('jl-nick',v);}catch{}};
  const hideNick=()=>{npill?.remove();npill=null;};
  const showNick=()=>{
    hideNick();nickRemaining=20000;nickAt=performance.now();
    npill=document.createElement('div');
    npill.style.cssText='position:absolute;left:50%;transform:translateX(-50%);z-index:26;background:silver;color:black;border:2px outset white;display:flex;align-items:center;gap:5px;padding:4px;font:13px Tahoma,Arial;max-width:94%';
    npill.innerHTML='<span>Guest</span><input class="ni" placeholder="Enter name" maxlength="14" autocomplete="off" style="font:16px Arial;width:112px;height:28px;background:white;color:black;border:2px inset white;user-select:text;-webkit-user-select:text"><button>OK</button><button aria-label="Dismiss">×</button>';
    box.appendChild(npill);const ni=npill.querySelector('input'),go=()=>{if(ni.value.trim())send({t:'rename',nick:ni.value.trim()});};
    npill.querySelectorAll('button').forEach((b,i)=>{b.style.cssText='font:bold 14px Tahoma;color:black;background:silver;border:2px outset white;height:30px;min-width:30px';b.onclick=i?hideNick:go;});
    ni.onkeydown=e=>{if(e.key==='Enter')go();if(e.key==='Escape')hideNick();};
    ni.onfocus=()=>resetInput();
  };
  const guestTick=now=>{
    if(!npill)return;
    const typing=npill.contains(document.activeElement),hidden=RN||chatOn||dcb;
    npill.style.display=hidden?'none':'flex';
    const kb=typing&&vv?Math.max(0,box.getBoundingClientRect().bottom-vv.height-vv.offsetTop):0;
    npill.style.bottom='calc('+Math.max(kb+6,DESK?60:56)+'px + env(safe-area-inset-bottom))';
    if(!typing&&!hidden)nickRemaining-=Math.max(0,now-nickAt);
    nickAt=now;if(nickRemaining<=0)hideNick();
  };
  const beginGuest=()=>{try{myNick=localStorage.getItem('jl-nick')||'';}catch{}if(o.net){if(!myNick)showNick();connect();}lkShow();};
  const rename=document.createElement('button');rename.textContent='Name';rename.onclick=()=>{closeChat();showNick();};cbar.appendChild(rename);
  const quick=document.createElement('div');
  quick.style.cssText='display:flex;flex:none;gap:6px;background:#000080;padding:6px';
  const chips = {
  toycar: [["Whose toy?", "Чья машинка?"], ["When's the swap?", "Где подмена?"]],
  oppo: [["Why those cubes?", "Почему кубы такие?"], ["How did he aim?", "Как он попадал?"]],
  antalya: [["Where's the cut?", "Где склейка?"], ["Was the bike real?", "Велик настоящий?"]],
  treadmill: [["Real treadmill?", "Дорожка настоящая?"], ["Who was watching?", "Кто смотрел?"]],
  samsung: [["Real Fold?", "Настоящий Fold?"], ["Back support?", "На что он опёрся?"]],
  bmw: [["What's in his hand?", "Что в ладони?"], ["How'd they paint it?", "Как рисовали трассу?"]],
  oppocinema: [["Real crowd?", "Зрители настоящие?"], ["What went wrong?", "Что случилось?"]],
  msi: [["What tore?", "Что рвалось?"], ["How did he act?", "Как он играл?"]],
  warby: [["Who filmed it?", "Кто снимал?"], ["Why so many takes?", "Зачем столько дублей?"]],
  snowdubai: [["How many actors?", "Сколько актёров?"], ["Any AI?", "Это нейросеть?"]],
  unitel: [["Behind the tower?", "Что за башней?"], ["Hardest part?", "Что было сложно?"]],
  neckday: [["Real fridge?", "Холодильник настоящий?"], ["Whose bike?", "Чей велик?"]],
  basket: [["Motion capture?", "Захват движений?"], ["And the balls?", "А мячи?"]],
  lambo: [["How'd it rejoin?", "Как сошлись половинки?"], ["Real driver?", "Водитель настоящий?"]],
  jelly: [["Why mask windows?", "Зачем маски на окнах?"], ["How'd he see the roof?", "Как увидел крышу?"]],
  pizza: [["Who handed it over?", "Кто передал пиццу?"], ["Why's it special?", "Чем ролик особенный?"]]
};
  let chipLang=+(/^ru/i.test(o.lang||document.documentElement.lang||navigator.language));
  function refreshQuick(){
    if(!chatOn||!toNpc)return;
    ci.placeholder=chipLang?'Спроси…':'Ask…';
    notice.textContent='JILROCK.EXE · '+(chipLang?'Видно всем в зале':'Visible to everyone here');
    quick.replaceChildren();
    const work=topic;
    const pairs=chips[work]||(artistTopic?[['What does he drive?','На чём он ездит?'],['What tools does he use?','В чём он работает?']]:
      [['Who is Sasha?','Кто такой Саша?'],['How did they bend Jelly Tower?','Как гнули башню?']]);
    quick.style.display='none';cbarPos();return;
    for(const pair of pairs){
      const q=pair[chipLang],b=document.createElement('button');
      b.disabled=!!questionPending;b.textContent=q;
      b.style.cssText='flex:1 1 0;min-width:0;min-height:44px;background:#eeeEE4;color:#10110e;border:2px outset white;padding:5px;white-space:normal;overflow-wrap:anywhere;font:700 14px/1.2 Arial,sans-serif';
      b.onpointerdown=e=>e.preventDefault();
      b.onclick=()=>{if(!questionPending){ci.value=q;sendChat(work||undefined);}};
      quick.appendChild(b);
    }
    cbarPos();
  }
  rename.style.cssText='background:silver;color:black;border:2px outset white;padding:4px';
  const sendChat=hint=>{
    if(questionPending){
      answerStatus.textContent=chipLang?'Дождись ответа и отправь ещё раз':'Wait for the reply, then send again';
      return;
    }
    const v=ci.value.trim();
    if(!v){if(!toNpc)closeChat();return;}
    if(/[а-яё]/i.test(v))chipLang=1;else if(/[a-z]/i.test(v))chipLang=0;
    sendPose(true);
    if(!toNpc){send({t:'c',m:v});ci.value='';closeChat();return;}
    const work=typeof hint==='string'?hint:retryDraft?.m===v?retryDraft.work:undefined;
    questionPending={t:'c',m:v,ai:1,work};
    ci.value='';answerStatus.textContent=chipLang?'Куратор отвечает…':'Waiting for the curator…';
    refreshQuick();
    if(!send(questionPending))return finishQuestion({reason:'offline'});
    questionPendingTimer=setTimeout(()=>finishQuestion({reason:'timeout'}),14000);
  };
  cbtn.onclick = () => openChat(); cbar.querySelector('.cs').onclick = sendChat; cbar.querySelector('.cx').onclick = () => closeChat(); on(cv, 'pointerdown', () => { if (chatOn) closeChat(); }); on(cbar.querySelector('.cs'), 'pointerdown', e => e.preventDefault());
  ci.addEventListener('keydown', e => { e.stopPropagation(); if(e.isComposing||e.repeat)return; if (e.key === 'Enter') sendChat(); else if (e.key === 'Escape') closeChat(); }); ci.addEventListener('keyup', e => e.stopPropagation()); ci.addEventListener('blur', () => setTimeout(() => { if (chatOn && !toNpc && document.activeElement !== ci) closeChat(); }, 400));
  on(panel,'keydown',e=>{if(e.key==='Escape'){e.stopPropagation();closeChat();}});
  const talk = openChat;
  const writeTag = () => openDlg('✎ Your tag on the wall', 'One word, up to 14 letters', 14, v => { let tok = ''; try { tok = localStorage.getItem('jl-tok') || ''; if (!tok) { tok = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', tok); } } catch (e) { tok = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36); } send({ t: 'tag', text: v, tok }); });

  /* ---------- run timer, best times board, ghosts of other runs, lost files ---------- */
  const tokOf = () => { let t = ''; try { t = localStorage.getItem('jl-tok') || ''; if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', t); } } catch (e) { t = tokOf.t || (tokOf.t = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36)); } return t; };
  const raw = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }, fmt = ms => { const s2 = ms / 1000, m = Math.floor(s2 / 60); return String(m).padStart(2, '0') + ':' + (s2 - m * 60).toFixed(1).padStart(4, '0'); };
  let RN = null, LB = [], GH = [], myBest = 0, FN = 0, fmask = 0; try { myBest = +localStorage.getItem('jl-best:v2:'+routeId) || 0; fmask = +localStorage.getItem('jl-files') || 0; } catch (e) {}
  const hud = document.createElement('div'); Object.assign(hud.style, { position: 'absolute', right: 'calc(10px + env(safe-area-inset-right))', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 3, pointerEvents: 'none', textAlign: 'right', font: "700 11px/1.4 'JetBrains Mono',monospace", color: '#fff', textShadow: '0 0 3px #10110E,0 1px 0 #10110E,1px 0 0 #10110E' }); hud.innerHTML = '<b style="color:#C8FF16;font-size:14px"></b><div></div><div style="font-size:10px;opacity:.85"></div>'; box.appendChild(hud);
  const hudT = hud.firstChild, hudS = hud.children[1], hudO = hud.lastChild, hudDraw = () => { hudT.textContent=routeId+' · '+courseName()+(RN?' '+fmt(RN.t*1000):'')+(LV?'':' · PRACTICE'); hudS.textContent = myBest && !RN ? 'BEST ' + fmt(myBest) : ''; };
  const lbC = document.createElement('canvas'); lbC.width = 512; lbC.height = 400; const lbT = new T.CanvasTexture(lbC); lbT.encoding = T.sRGBEncoding; lbT.anisotropy = ANI;
  const drawLb = () => { const c = lbC.getContext('2d'); c.fillStyle = '#10110E'; c.fillRect(0, 0, 512, 400); c.fillStyle = '#D6D6CB'; c.fillRect(5, 5, 502, 390); c.fillStyle = '#000660'; c.fillRect(10, 10, 492, 44); c.fillStyle = '#fff'; c.font = '800 24px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('▣ '+courseName()+' · BEST_TIMES.TXT', 22, 33);
    c.fillStyle = '#10110E'; if (!LB.length) { c.font = '700 22px Archivo, sans-serif'; c.fillText('NO ONE CLIMBED YET.', 26, 130); c.fillText('BE THE FIRST.', 26, 164); } else { c.font = "700 22px 'JetBrains Mono', monospace"; LB.slice(0, 10).forEach((r, i) => { const y = 82 + i * 31; if (i === 0) { c.fillStyle = '#C8FF16'; c.fillRect(14, y - 15, 484, 30); c.fillStyle = '#10110E'; } c.textAlign = 'left'; c.fillText(String(i + 1).padStart(2, ' ') + ' ' + r.n.slice(0, 19), 22, y); c.textAlign = 'right'; c.fillText(fmt(r.ms), 490, y); }); c.textAlign = 'left'; } lbT.needsUpdate = true; stC._r = LB.length ? fmt(LB[0].ms) : ''; drawStart(stC._r); };
  { const m = new T.Mesh(new T.PlaneGeometry(3.2, 2.5), new T.MeshBasicMaterial({ map: lbT })); m.position.set(-7.4, 3.1, -HZ + .04); sc.add(m); drawLb(); hudDraw(); }
  const clearGh = () => { GH.forEach((g, i) => dropOther('gh' + i)); GH = []; };
  const clockTimer=setInterval(()=>{if(alive&&LV&&!document.hidden)raw({t:'clock',sent:Date.now()});},30000);
  const pendingRuns=new Map(),boards={};let wasStart=false,lastPose='',lastSent=0;
  const switchRoute=id=>{
    if(id===routeId||!['A','B','C'].includes(id))return;
    clearGh();buildCourse(id);LB=boards[id]||[];myBest=0;
    try{myBest=+localStorage.getItem('jl-best:v2:'+id)||0;}catch{}
    drawLb();hudDraw();
  };
  const sendPose=(sync=false)=>{
    const f=v=>Math.round(v*100)/100,p=me.position;
    const packet={t:'p',x:f(p.x),y:f(p.y),z:f(p.z),r:f(me.rotation.y),s:dance>=0?-(dance+1):f(spd),a:air||falling?1:0};
    const key=JSON.stringify(packet),now=performance.now();
    if(!sync&&key===lastPose&&now-lastSent<2000)return;
    lastPose=key;lastSent=now;raw({...packet,sync});
  };
  const startRun=()=>{
    releaseGear();switchRoute(nextRoute);RN={start:performance.now(),online:LV,t:0,acc:0,p:[]};clearGh();
    if(LV){sendPose(true);raw({t:'rs'});}
    hudDraw();lkShow();hint.hidden=true;
  };
  const abortRun=()=>{if(!RN)return;raw({t:'cancel'});RN=null;clearGh();resetInput();hudDraw();lkShow();note('RUN ENDED · CROSS START TO RETRY');};
  const finishRun=()=>{
    if(RN.id&&LV){sendPose(true);pendingRuns.set(RN.id,routeId);raw({t:'rf',id:RN.id,tok:tokOf(),p:RN.p});}
    else note('PRACTICE '+fmt(RN.t*1000));
    RN=null;clearGh();hudDraw();lkShow();
  };
  const onGhosts = list => { if (!RN || !proto) return; clearGh(); list.forEach((g, i) => { if (!g.p || g.p.length < 10) return; const id = 'gh' + GH.length; addOther({ id, nick: (g.n === 'you' ? 'your best' : g.n) + ' ' + fmt(g.ms), hue: 0, x: RS.x, y: RS.y, z: RS.z, r: 0, s: 0 }); const p = OTH.get(id); if (!p) return;
      const mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .26, skinning: true, depthWrite: false }); p.grp.traverse(m => { if (m.isSkinnedMesh) m.material = mat; else if (m.isSprite && m !== p.bub) m.material.opacity = .5; }); GH.push({ p: g.p, n: g.p.length / 5 }); }); };
  const runTick=dt=>{
    const mp=me.position,inside=!air&&Math.abs(mp.y-RS.y)<.08&&Math.abs(mp.x-RS.x)<.75&&Math.abs(mp.z-RS.z)<.75;
    if(!LV)nextRoute=calendar();
    if(!RN&&!air&&!falling&&mp.y<.1)switchRoute(nextRoute);
    if(inside&&!wasStart&&!RN)startRun();wasStart=inside;
    if(!RN)return;
    if(falling||(!air&&mp.y<.1))return abortRun();
    RN.t=(performance.now()-RN.start)/1000;if(RN.t-RN.acc>=.2){RN.acc=RN.t-RN.t%.2; hudDraw(); if (RN.p.length < 6000) RN.p.push(Math.round(mp.x * 10), Math.round(mp.y * 10), Math.round(mp.z * 10), Math.round(me.rotation.y * 10), air ? 1 : 0); }
    GH.forEach((g, i) => { const p = OTH.get('gh' + i); if (!p) return; const f = RN.t / .2, i0 = Math.min(g.n - 1, Math.floor(f)), i1 = Math.min(g.n - 1, i0 + 1), u = f - i0, Q = g.p, a = i0 * 5, b = i1 * 5; p.x = (Q[a] + (Q[b] - Q[a]) * u) / 10; p.y = (Q[a + 1] + (Q[b + 1] - Q[a + 1]) * u) / 10; p.z = (Q[a + 2] + (Q[b + 2] - Q[a + 2]) * u) / 10; p.r = Q[a + 3] / 10; p.air = Q[a + 4]; p.s = i1 === i0 ? 0 : Math.hypot(Q[b] - Q[a], Q[b + 2] - Q[a + 2]) / 2; });
    if(!air&&Math.abs(mp.y-15)<.08&&Math.abs(mp.x)<=4.5&&Math.abs(mp.z+31.6)<=1.7) finishRun(); };

  /* ---------- input ---------- */
  const PMIN = -1.3, PMAX = 1.45; /* look almost straight up / down; orbit itself stops at -.12 so the camera never sinks into the floor */
  let jx = 0, jy = 0, yaw = 0, pitch = .2, mvId = null, lkId = null, mo = null, lk = null; const keys = {};
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  const saveData=!!navigator.connection?.saveData,eligible=new Map(),sight=new T.Raycaster(),eye=new T.Vector3(),toward=new T.Vector3();
  const sightHits=[],cameraHits=[];
  const clearRay=(x,y,z,skip)=>{
    eye.copy(me.position);eye.y+=1.45;toward.set(x,y,z).sub(eye);sight.far=toward.length()-.08;sight.set(eye,toward.normalize());
    sightHits.length=0;return !sight.intersectObjects(SOLID,true,sightHits).some(hit=>hit.object!==skip&&(!skip||hit.object.parent!==skip));
  };
  let nextSight=0,sightRoom;
  const screenOK=a=>{
    if(a.sightStamp===nextSight)return a.inSight;
    a.sightStamp=nextSight;
    const m=a.m,p=m.position,r=m.rotation.y;
    return a.inSight=m.visible&&!!a.room===!!PR?.inside&&(me.position.x-p.x)*Math.sin(r)+(me.position.z-p.z)*Math.cos(r)>0&&clearRay(p.x,p.y,p.z);
  };
  const choose=()=>{
    eligible.clear();if(RN)return null;
    if(gear)return gear==='guitar'?'return':'dismount';
    if(PR?.inside)return null;if(seat)return 'sofa';
    if(gearReady&&!air&&!falling&&!pendingSeat&&me.position.y<.3){
      const close=g=>Math.hypot(g.position.x-me.position.x,g.position.z-me.position.z)<1.85;
      if(secIn&&close(stand))return 'guitar';
      if(!secIn&&close(deck))return 'board';
    }
    if(secIn)return null;
    const add=(k,x,y,z,reach)=>{
      const dx=x-me.position.x,dz=z-me.position.z,d=Math.hypot(dx,dz),dot=d<.01?1:-(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d;
      if(d<=reach&&dot>=0&&clearRay(x,y,z,k==='player'?mpGroup:null))eligible.set(k,.6*dot+.4*(1-d/reach));
    };
    if(me.position.y>14.7&&me.position.z< -29.8&&LV)add('tag',0,15.65,-32.49,5.5);
    if(me.position.y<2){
      if(LV&&NPC)add('npc',NPC.grp.position.x,1.3,NPC.grp.position.z,4.5);
      if(me.position.y<1)add('sofa',11.6,.8,18.82,2.1);
      add('player',PLX,1.4,PLZ,5.5);add('contact',0,3.2,-HZ+.03,5.5);
    }
    const best=[...eligible].sort((a,b)=>b[1]-a[1])[0];
    return best?(eligible.has(near)&&best[1]-eligible.get(near)<=.08?near:best[0]):null;
  };
  const tap = e => { const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); ray.far = 30;
    const hits=ray.intersectObjects([contact,mpGroup,sofaMesh,wallTerminal,...(NPC?[NPC.grp]:[]),...SOLID,...P.map(a=>a.m)],true);
    const h=hits.find(h=>!h.object.isSprite&&h.object.visible);if(!h)return;
    const belongs=o=>{for(let m=h.object;m;m=m.parent)if(m===o)return true;return false;};
    if(saveData&&artNear&&belongs(artNear.m)){cur=slotFor(artNear);gv=cur.v;gv.play().catch(()=>{});return;}
    if(RN)return;
    const key=belongs(contact)?'contact':belongs(mpGroup)?'player':belongs(sofaMesh)?'sofa':belongs(wallTerminal)?'tag':NPC&&belongs(NPC.grp)?'npc':null;
    if(key&&eligible.has(key)){const old=near;near=key;btn.click();near=old;}
  };
  on(cv, 'pointerdown', e => { e.preventDefault();  try { cv.setPointerCapture(e.pointerId); } catch (x) {} if (DESK && e.pointerType === 'mouse' && !noLock) { mdn = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 }; if (!locked && ready) { try { const q = cv.requestPointerLock(); if (q && q.catch) q.catch(() => {}); } catch (x) { noLock = true; } } }
    const r = cv.getBoundingClientRect(), left = e.pointerType !== 'mouse' && e.clientX - r.left < r.width * .5;
    const d = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 };
    if (left && mvId === null) { mvId = e.pointerId; mo = d; joy.classList.add('on'); joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; knob.style.transform = ''; }
    else if (lkId === null) { lkId = e.pointerId; lk = d; lk.px = e.clientX; lk.py = e.clientY; if (e.pointerType === 'mouse') cv.style.cursor = 'none'; } });
  on(cv, 'pointermove', e => { if (e.pointerId === mvId) { let dx = (e.clientX - mo.x) / 48, dy = (e.clientY - mo.y) / 48; const m = Math.hypot(dx, dy); mo.far = Math.max(mo.far, m * 48); if (m > 1) { dx /= m; dy /= m; } jx = dx; jy = dy; knob.style.transform = `translate(${dx * 30}px,${dy * 30}px)`; }
    else if (e.pointerId === lkId) { const ms = e.pointerType === 'mouse' ? .68 : 1; yaw -= (e.clientX - lk.px) * .0062 * ms; pitch = Math.max(PMIN, Math.min(PMAX, pitch + (e.clientY - lk.py) * .0045 * ms)); lookAt = performance.now(); lk.px = e.clientX; lk.py = e.clientY; lk.far = Math.max(lk.far, Math.hypot(e.clientX - lk.x, e.clientY - lk.y)); if(lk.far>4)learn(1);if (DESK && lk.far > 4 && !looked) { looked = true; lkShow(); } } });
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
  let fullHelp=false,mastered={};try{mastered=JSON.parse(localStorage.getItem('jl-help')||'{}')||{};}catch{}
  const tips=DESK?['WASD move','Drag to look','Space jump','E interact','F dance']:['Left stick moves','Swipe right side to look','Tap Jump','Tap a prompt','Tap Dance'];
  const lkShow=()=>{lkHint.textContent=fullHelp?tips.join(' · '):tips.find((_,i)=>!mastered[i])||'';lkHint.style.display=ready&&!gear&&!RN&&!chatOn&&!dcb&&lkHint.textContent?'block':'none';};
  Object.assign(lkHint.style,{whiteSpace:'normal',textAlign:'center',width:'max-content',maxWidth:'58%',top:'calc(84px + env(safe-area-inset-top))'});
  const learn=i=>{if(!mastered[i]){mastered[i]=true;try{localStorage.setItem('jl-help',JSON.stringify(mastered));}catch{}lkShow();}};
  const tools=document.createElement('div');tools.style.cssText='position:absolute;right:10px;top:calc(108px + env(safe-area-inset-top));z-index:5;display:grid;gap:5px';box.appendChild(tools);
  const tool=(t,f)=>{const b=document.createElement('button');b.style.cssText='font:bold 12px Tahoma,Arial;background:silver;color:black;border:2px outset white;padding:5px';b.textContent=t;b.onclick=f;tools.appendChild(b);return b;};
  tool('?',()=>{fullHelp=!fullHelp;lkShow();});tool('View',()=>{camZt=1;pitch=.2;yaw=me.rotation.y-(gear==='guitar'?0:Math.PI);});
  const volume=document.createElement('input');volume.type='range';volume.min=0;volume.max=100;volume.value=55;volume.setAttribute('aria-label','Personal volume');volume.hidden=true;
  volume.style.cssText='position:absolute;right:0;top:100%;width:88px;accent-color:#c8ff16;touch-action:none';tools.appendChild(volume);
  const mute=tool('Sound',()=>{setMusic(!musicOn);mute.textContent=musicOn?'Mute':'Sound';});
  if (DESK) { on(document, 'pointerlockchange', () => { locked = document.pointerLockElement === cv; lkId = null; if (locked && !mdn) document.exitPointerLock(); lkShow(); });
    on(window, 'mouseup', e => { const d = mdn; mdn = null; if (locked && !e.buttons) document.exitPointerLock(); });
    on(document, 'pointerlockerror', () => { noLock = true; lkShow(); });
    on(cv, 'mousemove', e => { if (!locked) return; const mx = Math.max(-160, Math.min(160, e.movementX || 0)), my = Math.max(-160, Math.min(160, e.movementY || 0)); yaw -= mx * .0024; pitch = Math.max(PMIN, Math.min(PMAX, pitch + my * .0018)); lookAt = performance.now(); if (lk && lkId !== null) lk.far += Math.abs(mx) + Math.abs(my); if (!looked) { looked = true; lkShow(); } });
    on(window, 'blur', () => { for (const k in keys) keys[k] = 0; }); }
  on(window, 'keydown', e => { if(e.target.closest?.('input,textarea,[contenteditable]'))return;if (e.key === 'F2') { e.preventDefault(); dgToggle(); return; } if (dcb || chatOn || e.metaKey || e.ctrlKey) return; const k = kk(e); if(gear==='guitar'&&chordKey(e)>=0){e.preventDefault();if(!e.repeat)strike(chordKey(e),keyOwner(e));return;} if (e.key === 'Alt') { e.preventDefault(); keys.alt = 1; return; } if (e.altKey && !/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright| )$/.test(k)) return;
    if (errShown && (k === 'enter' || k === ' ' || k === 'e')) { e.preventDefault(); respawn(); return; }
    if ((k === 't' || k === 'enter') && LV) { e.preventDefault(); openChat(); return; } if(k==='?'){fullHelp=!fullHelp;lkShow();return;} if(k===' '){e.preventDefault();if(!e.repeat&&!keys[k])jump();}keys[k]=1; if (k === 'f' && !e.repeat) startDance();
    if (!RN&&k === 'e' && near) { e.preventDefault(); if (!e.repeat) btn.click(); } if (!RN&&k === 'q' && !btn2.hidden) btn2.click(); });
  on(window, 'keyup', e => { keys[kk(e)] = 0; if (e.key === 'Shift') keys.shift = 0; if (e.key === 'Alt') { keys.alt = 0; e.preventDefault(); /* Alt walks slowly; keep Windows from jumping to the browser menu */ } });
  const jump = () => { if(gear==="guitar")return; if (seat && seat.ph !== 'walk') { standUp(); return; } if (!ready || falling || air) return; if(seat||pendingSeat)cancelSeat();learn(2);stopDance(); air = true; jvy = 6.6; emote = null; AST.runw = spd > 2.6 ? 1 : 0; };
  /* DANCE button above JUMP (touch layouts; on desktop the key is F) */
  const db = document.createElement('button'); db.type = 'button'; db.textContent = 'DANCE'; db.hidden = true;
  Object.assign(db.style, { position: 'absolute', right: 'calc(18px + env(safe-area-inset-right))', bottom:'calc(10px + env(safe-area-inset-bottom))',width:'60px',height:'34px',borderRadius:'0', border: '2px solid rgba(238,238,228,.75)', background: 'rgba(16,17,14,.3)', color: '#fff', font: '900 11px Archivo', letterSpacing: '.03em', touchAction: 'manipulation', zIndex: 3, padding: '0' });
  if(!DESK){db.style.left='calc(48% + 18px)';db.style.right='auto';db.style.bottom='calc(19px + env(safe-area-inset-bottom))';}box.appendChild(db); on(db, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); startDance(); });
  let jumpId=null;
  on(jb,'pointerdown',e=>{e.preventDefault();if(jumpId!==null)return;jumpId=e.pointerId;try{jb.setPointerCapture(jumpId);}catch{}jump();});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(jb,ev,e=>{if(e.pointerId===jumpId)jumpId=null;});
  const resetInput=()=>{jumpId=null;relAll();jx=jy=0;for(const k in keys)keys[k]=0;};
  on(window,'blur',resetInput);
  on(window,'pagehide',()=>{resetInput();abortRun();});
  on(document,'visibilitychange',()=>{nickAt=performance.now();resetInput();if(document.hidden)abortRun();else{mNext=0;raw({t:'clock',sent:Date.now()});}});

  /* ---------- loop ---------- */
  const OCC = new Set(), v3 = new T.Vector3(), v3b = new T.Vector3();
  let near = null, last = performance.now(), spd = 0, dist = 5.8, tm = 0, w = { idle: 1, walk: 0, run: 0 };
  btn.onclick = () => {if(RN||!near)return;learn(3);if(gear||near==='guitar'||near==='board'){takeGear(near);return;} if ((near === 'npc' || near === 'tag') && !LV) return; if (near === 'sofa') { if (seat) standUp(); else sitDown(); } else if (near === 'npc') { send({ t: 'talk' }); openChat(1); } else if (near === 'tag') openPad(); else if (near === 'contact') o.onContact(); else if ((near === 'press' || near === 'pressout') && PR) { const t = PR.act(near); me.position.set(t.x, 0, t.z); me.rotation.y = t.r; yaw = t.yaw; pitch = .2; vx = vz = 0; air = false; jvy = 0; dist = 1; } else if (near === 'player') { if(!musicOn){setMusic(true);mute.textContent='Mute';}changeMusic(transport.playing?(trk+1)%TRK.length:trk,true); } };
  const btn2 = btn.cloneNode(false); btn2.textContent = (DESK ? '[Q] ' : '') + '■ STOP'; btn2.hidden = true; btn2.style.bottom = 'calc(108px + env(safe-area-inset-bottom))'; if (DESK) { btn2.style.bottom = 'auto'; btn2.style.top = 'calc(64% + 46px)'; } btn.parentNode.appendChild(btn2); btn2.onclick=()=>changeMusic(trk,false);
  /* mouse wheel moves the camera closer or further */
  let camZ = 1, camZt = 1; on(cv, 'wheel', e => { e.preventDefault(); camZt = Math.max(.3, Math.min(1.5, camZt * Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * .0016))); }, { passive: false });
  const tgt = new T.Vector3(), dir = new T.Vector3(), lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  let secDone = false; const CF = { n: 90, life: 0 }; { const g = new T.BufferGeometry(); CF.p = new Float32Array(CF.n * 3); CF.v = new Float32Array(CF.n * 3); const col = new Float32Array(CF.n * 3), PAL = [[.78, 1, .09], [1, .85, .29], [1, 1, 1], [1, .3, .12]]; for (let k = 0; k < CF.n; k++) { const c = PAL[k % 4]; col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2]; } g.setAttribute('position', new T.BufferAttribute(CF.p, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); CF.m = new T.Points(g, new T.PointsMaterial({ size: Math.round(5 * rd.getPixelRatio()), sizeAttenuation: false, vertexColors: true })); CF.m.frustumCulled = false; CF.m.visible = false; sc.add(CF.m); }
  
  const secFound = () => { secDone = true; note('★ SECRET ROOM FOUND');  ev('secret'); CF.life = 3.2; CF.m.visible = true; for (let k = 0; k < CF.n; k++) { const a = Math.random() * 6.283, sp = 1.5 + Math.random() * 3.5; CF.p[k * 3] = 21.2; CF.p[k * 3 + 1] = 2.7; CF.p[k * 3 + 2] = 0; CF.v[k * 3] = Math.cos(a) * sp; CF.v[k * 3 + 1] = 3 + Math.random() * 5; CF.v[k * 3 + 2] = Math.sin(a) * sp; } };
  const secTick = dt => { if (CF.life <= 0) return; CF.life -= dt; for (let k = 0; k < CF.n; k++) { const i = k * 3; CF.v[i + 1] -= 9 * dt; CF.p[i] += CF.v[i] * dt; CF.p[i + 1] += CF.v[i + 1] * dt; CF.p[i + 2] += CF.v[i + 2] * dt; if (CF.p[i + 1] < .05) { CF.p[i + 1] = .05; CF.v[i] *= .6; CF.v[i + 2] *= .6; CF.v[i + 1] = 0; } } CF.m.geometry.attributes.position.needsUpdate = true; if (CF.life <= 0) CF.m.visible = false; };
  /* camera only collides with the outer walls; inner walls and props that hide the player turn to wireframe */
  const outside = m => { const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()); return Math.abs(c.x) >= HX || Math.abs(c.z) >= HZ; };
  sc.updateMatrixWorld(true); const CAMSOLID = SOLID.filter(m => m.parent === staticW || outside(m)), OCL = [], WG = new Set(), IW = [{ m: [], o: 0, on: 0, cm: new Map() }, { m: [], o: 0, on: 0, cm: new Map() }];
  /* PRESS.EXE room (game/press.js): door on the north wall, room built on first entry */
  let PR=null,pressBusy=false;
  const guard=[HX,HX+.65,PZ-PG.hw,PZ+PG.hw,WH];COL.push(guard);
  const loadPress=()=>{
    if(!alive||pressBusy||PR||JT.nopress)return;
    pressBusy=true;
    const fail=()=>{pressBusy=false;if(alive)pressRetry.hidden=false;};
    const mk=()=>{if(!alive)return;try{
      PR=window.JLPress({sc,COL,CAMSOLID,prepareTexture:t=>rd.initTexture(t),base:o.base,CDN,box,ANI,P,PV,PG,NAVY});
      if(!PR.ready)throw Error('PRESS');
      COL.splice(COL.indexOf(guard),1);pressRetry.hidden=true;
    }catch{PR=null;fail();}};
    if(window.JLPress)return mk();
    const script=document.createElement('script');script.src=o.base+'press.js?v=14';script.onload=mk;script.onerror=fail;document.head.appendChild(script);
  };
  const pressRetry=tool('Retry PRESS',()=>{pressRetry.hidden=true;loadPress();});pressRetry.hidden=true;loadPress();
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
  
  const loop = now => { if (!alive) return; requestAnimationFrame(loop); const tA = DG.on ? performance.now() : 0; if (document.hidden) { last = now; return; }
    { let act = now - lookAt < 400 || CF.life > 0 || jx || jy || mvId !== null || lkId !== null || air || falling || chatOn; if (!act) for (const k in keys) if (keys[k]) { act = 1; break; } if (act) idleAt = now; if (!DESK && now - idleAt > 1500) { if (now - last < 30) return; } else if (minFrame && now - last < minFrame) return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; tm += dt; if (document.hidden) return;guestTick(now);
    let ix = jx + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0), iy = jy + ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
    if(falling&&gear)releaseGear();
    if(gear==='guitar')ix=iy=0;
    let mag = Math.min(1, Math.hypot(ix, iy)); if (mag < .12 || falling) mag = 0; if (!jx && !jy && keys.alt) mag = Math.min(mag, .5); if (seat && seat.ph !== 'walk') { if (mag && seat.ph !== 'up') standUp(); mag = 0; }
    if(mag){if(spd>.1)learn(0);if(pendingSeat)cancelSeat();}if (mag && hint.classList.contains('tip') && !hint._t) hint._t = setTimeout(() => { hint.hidden = true; }, 1600);
    const want = !mag ? 0 : ((keys.shift&&!jx&&!jy)||Math.hypot(jx,jy)>=.95) ? SPRINT : mag < .55 ? WALK : WALK + (RUN - WALK) * Math.min(1, (mag - .55) / .35); let dvx = 0, dvz = 0;
    { const sv = seatTick(dt, mag); if (sv) { dvx = sv[0]; dvz = sv[1]; } }
    if (mag) { 
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), mx = (rx * ix - fx * iy), mz = (rz * ix - fz * iy);
      const l = Math.hypot(mx, mz) || 1; dvx = mx / l * want; dvz = mz / l * want; }
    if(gear==='board'){
      const turn=-ix*dt*(air?1.1:2.25);
      heading+=turn;yaw+=turn;
      if(!air)roll=Math.max(0,Math.min(8,roll+dt*(iy<-.12?-iy*5.4:iy>.12?-iy*10:-.92)));
      pushMix+=((!air&&iy<-.12?1:0)-pushMix)*Math.min(1,dt*9);
      me.rotation.y=heading;spd=roll;vx=Math.sin(heading)*roll;vz=Math.cos(heading)*roll;
    }else { const ac = Math.min(1, dt * (air ? 4 : mag ? 11 : 15)); vx += (dvx - vx) * ac; vz += (dvz - vz) * ac; spd = Math.hypot(vx, vz); if (spd > .25) me.rotation.y = lerpA(me.rotation.y, Math.atan2(vx, vz), Math.min(1, dt * 14)); }
    if (!falling) { const X = me.position.x, Z = me.position.z; let gy = 0; for (let k = 0; k < COL.length; k++) { const c = COL[k]; if(seat&&c[4]===.433)continue;if (c[4] != null && c[4] > gy && c[4] <= me.position.y + .45 && X > c[0] - .2 && X < c[1] + .2 && Z > c[2] - .2 && Z < c[3] + .2) gy = c[4]; }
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
      if(gear==='board'&&st<spd*dt*.2)roll=0;
      if(gear!=='board')fpd += st; if (gear!=='board'&&fpd > (spd > 3 ? 1.05 : .6)) { fpd = 0; fps = -fps; const f = FP[fpi++ % FP.length], a = me.rotation.y; f.position.x = x + Math.cos(a) * .14 * fps; f.position.z = z - Math.sin(a) * .14 * fps; f.rotation.z = a; } }
    if (falling) {
      fallVy -= 20 * dt; me.position.y += fallVy * dt;
      if (me.position.y < -9.5 && !errShown) { errShown = true; ev('fall'); errBox.style.display = 'flex'; respT = setTimeout(respawn, 3200); }
    }
    for (let k = 0; k < FP.length; k++) { const f = FP[k]; if (f.visible) { f.material.opacity -= dt * .07; if (f.material.opacity <= 0) f.visible = false; } }

    /* #5: pushable exhibits with spring-back */
    if(gear!=='guitar'){stand.rotation.y=-Math.PI/2+.32*Math.sin(tm*.92);guitar.position.y=1.62+.065*Math.sin(tm*1.6);}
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
    const dPlayer=Math.hypot(me.position.x-PLX,me.position.z-PLZ,me.position.y);
    if(mIn)mIn.gain.setTargetAtTime(musicOn&&transport.playing?(+volume.value/100)*Math.max(0,Math.min(1,(14-dPlayer)/12)):0,actx.currentTime,.06);const eqActive = musicOn || dPlayer < 5.5;
    for (let k = 0; k < EQ.length; k++) {
      const h = eqActive ? (.18 + Math.abs(Math.sin(tm * (5.5 + k * .7) + k * 1.3)) * .85) : .12;
      EQ[k].scale.y += (h - EQ[k].scale.y) * Math.min(1, dt * 14);
      EQ[k].position.y = 1.36 + EQ[k].scale.y * .34;
    }

    if(transport.playing)mpTime=(transport.offset+Date.now()+skew-transport.epoch)/1000; lcd(Math.floor(mpTime)); mpKnob.position.x = -1.55 + ((mpTime % 30) / 30) * 3.1; { const pu = eqActive ? 1 + Math.abs(Math.sin(tm * 9)) * .16 : 1; for (let k = 0; k < CONE.length; k++) CONE[k].scale.set(1, pu * pu, 1); }
    if (mixer) { const tw = { idle: Math.max(0, 1 - spd / 1.2), run: Math.max(0, Math.min(1, (spd - WALK) / (RUN - WALK - 1.2))) }; tw.walk = Math.max(0, 1 - tw.idle - tw.run);
      eW += ((emote ? 1 : 0) - eW) * Math.min(1, dt * 10); if (emote && spd > 1 && emote !== A.jump) { emote = null; }
      if (dance >= 0 && (spd > .6 || air || falling)) stopDance(); dW += ((dance >= 0 ? 1 : 0) - dW) * Math.min(1, dt * (seat ? 14 : 8));
      if(dAct){blendTo(mixer,dAct,dW,dt);if(dance<0&&dW<.02){dAct.setEffectiveWeight(0).stop();dAct=null;dW=0;}}
      talkWeight(me,!emote&&!seat&&!air&&!falling&&spd<.15&&dance<0);for (const k in w) { w[k] += (tw[k] - w[k]) * Math.min(1, dt * 10); A[k].setEffectiveWeight(w[k] * (1 - eW * .92) * (1 - aW * .88) * (1 - dW * .98)); }
      aW = poseAir(AIR, AST, air, jvy, falling, dt);
      ['jump', 'wave'].forEach(k => { if (A[k]) A[k].setEffectiveWeight(emote === A[k] ? eW : Math.min(A[k].getEffectiveWeight(), eW)); });
      if(gear){
        for(const k of ['idle','walk','run','wave','jump'])A[k]?.setEffectiveWeight(0);
        for(const a of Object.values(AIR))a.setEffectiveWeight(0);
        if(gear==='board'){
          A.ride.setEffectiveWeight(1-pushMix);A.push.setEffectiveWeight(pushMix);
        }else{
          if(hitTime>0){hitTime=Math.max(0,hitTime-dt);pulseMeters(hitTime/.38,lastFret);}A.guitar.setEffectiveWeight(1);A.guitar.timeScale=hitTime>0?2.2:.32;
        }
      }
      gph = gait(A, w.walk, w.run, spd, gph, dt); mixer.update(dt);bindSeat(mixer,ND&&dance>=ND); }
    if(LV&&now-netT>100){netT=now;sendPose();}
    OTH.forEach(p => { const k = Math.min(1, dt * 10), g = p.grp; g.position.x += (p.x - g.position.x) * k; g.position.y += (p.y - g.position.y) * k; g.position.z += (p.z - g.position.z) * k; g.rotation.y = lerpA(g.rotation.y, p.r, k); p.cs += (p.s - p.cs) * k;
      const wi = Math.max(0, 1 - p.cs / 1.2), wr = Math.max(0, Math.min(1, (p.cs - WALK) / (RUN - WALK - 1.2))); { const yy = p.grp.position.y, v0 = (yy - (p.py == null ? yy : p.py)) / Math.max(dt, .001); p.py = yy; p.vy = (p.vy || 0) * .6 + v0 * .4; if (p.air && !p.as.pa) p.as.runw = p.cs > 2.6 ? 1 : 0; p.aw = poseAir(p.ar, p.as, !!p.air, p.vy, false, dt); } const seated=seats.find(a=>a?.id===p.q.id);
      if(seated&&['down','sit','up'].includes(seated.phase)){
        if(!DNC)loadDances();
        else {p.dn=ND+({down:3,sit:0,up:4})[seated.phase];p.epoch=seated.epoch;if(seated.phase==='down'&&Date.now()+skew-p.epoch>=380)p.dn=ND;}
      }else if(DNC&&p.dn>=ND)p.dn=-1;
      if(p.dn>=0&&!DNC)loadDances(); if (DNC && p.dn >= 0 && p.dn < DNC.length && p.dnA !== p.dn) { const old=p.da;
        p.da=dnAct(p.mx,p.dn);blendFrom(p.mx,old,p.da,p.dn>=ND?.12:.25);p.dnA=p.dn;
        if(p.epoch){const elapsed=Math.max(0,(Date.now()+skew-p.epoch)/1000);p.da.time=p.dn<ND?elapsed%DNC[p.dn].duration:Math.min(DNC[p.dn].duration,elapsed);}
      }
      p.dw=Math.max(0,Math.min(1,(p.dw||0)+(p.dn>=0?1:-1)*dt*4));
      if(p.da){
        blendTo(p.mx,p.da,p.dw,dt);
        if(!p.dw&&p.dn<0){p.da.stop();p.da=null;p.dnA=-1;}
      }
      talkWeight(p,!p.air&&p.s<.15&&p.dn<0);const slot=seated;
      if(slot&&slot.phase!=='walk'){
        const t=Math.max(0,(Date.now()+skew-slot.epoch)/1000);
        g.position.set(slot.x,0,seatZ(slot.phase,t));g.rotation.y=Math.PI;
      }
      const gnd = (1 - p.aw * .88) * (1 - (p.dw || 0) * .98); p.a.idle.setEffectiveWeight(wi * gnd); p.a.run.setEffectiveWeight(wr * gnd); p.a.walk.setEffectiveWeight(Math.max(0, 1 - wi - wr) * gnd); if (p.bub.visible && now > p.bub.until) p.bub.visible = false;
      p.ph = gait(p.a, Math.max(0, 1 - wi - wr), wr, p.cs, p.ph || 0, dt); p.mx.update(dt);bindSeat(p.mx,ND&&p.dn>=ND); });
    if (NPC) { const g = NPC.grp, t = npcT, ddx = t.x - g.position.x, ddz = t.z - g.position.z, dd = Math.hypot(ddx, ddz), st = (dd > 4 ? 99 : 1.45 * (dd > .6 ? 1.25 : 1)) * dt; if (dd > .02) { const m2 = Math.min(1, st / dd); g.position.x += ddx * m2; g.position.z += ddz * m2; } NPC.mv = dd > .12; g.rotation.y = lerpA(g.rotation.y, NPC.mv ? Math.atan2(ddx, ddz) : t.r, Math.min(1, dt * 5));
      const slot=seats.find(a=>a?.id==='npc'),sitting=slot&&slot.phase!=='walk';
      const tw={sit:0,down:0,up:0,walk:NPC.mv?1:0};
      if(sitting){
        const phase=slot.phase,elapsed=Math.max(0,(Date.now()+skew-slot.epoch)/1000);
        g.position.set(slot.x,0,seatZ(phase,elapsed,'curator'));g.rotation.y=Math.PI;tw.walk=0;
        if(phase!=='turn'){tw[phase]=1;if(phase==='down'&&elapsed>.32){tw.sit=smooth((elapsed-.32)/.12);tw.down=1-tw.sit;}const act=NPC.a[phase];if(phase!=='sit'){act.paused=true;act.time=Math.min(act.getClip().duration-.001,elapsed);}}
      }
      tw.talk = !sitting && !tw.walk && NPC.bub.visible && !NPC.bub._ty && NPC.a.talk ? 1 : 0; tw.idle=1-tw.down-tw.up-tw.sit-tw.walk-tw.talk; for (const q in tw) { if (!NPC.a[q]) continue; NPC.w[q] += (tw[q] - NPC.w[q]) * Math.min(1,dt*(sitting?18:8)); NPC.a[q].setEffectiveWeight(NPC.w[q]); } NPC.a.walk.timeScale = 1.45 / 1.35; NPC.mx.update(dt);bindSeat(NPC.mx,sitting); if (NPC.bub.visible && now > NPC.bub.until) NPC.bub.visible = false; }
    if (me._bub && me._bub.visible && now > me._bub.until) me._bub.visible = false;
    for (let k = 0; k < BLINK.length; k++) BLINK[k].visible = Math.sin(tm * 3.2 + k) > -.45;
    for (let k = 0; k < INVIS.length; k++) { const q = INVIS[k]; q.m.visible = Math.hypot(q.x - me.position.x, q.z - me.position.z, q.y - me.position.y) < 3.6; }
    for (let k = 0; k < MOVE.length; k++) { const q = MOVE[k], v = q.b + Math.sin(tm * q.sp + k) * q.amp, c = q.c, on2 = !air && Math.abs(me.position.y - c[4]) < .12 && me.position.x > c[0] - .2 && me.position.x < c[1] + .2 && me.position.z > c[2] - .2 && me.position.z < c[3] + .2;
      if (q.ax === 'y') { q.m.position.y = v - .15; c[4] = v; c[5] = v - .3; if (on2) me.position.y = v; }
      else { const dv = v - q.m.position[q.ax]; q.m.position[q.ax] = v; if (q.ax === 'x') { c[0] += dv; c[1] += dv; } else { c[2] += dv; c[3] += dv; } if (on2) me.position[q.ax] += dv; } }
    if (!air && !falling && ready) { for (let k = 0; k < BOOST.length; k++) { const c = BOOST[k]; if (Math.abs(me.position.y - c[4]) < .12 && me.position.x > c[0] - .1 && me.position.x < c[1] + .1 && me.position.z > c[2] - .1 && me.position.z < c[3] + .1) { air = true; jvy = 10.6; emote = null; AST.runw = 1;  break; } } }
    { const onPad = me.position.y < .3 && Math.abs(me.position.x - WPAD[0]) < .8 && Math.abs(me.position.z - WPAD[1]) < .8; if (onPad && !WPAD.on) setWire(!wireOn); WPAD.on = onPad; }
    if (ready) { runTick(dt); glitchTick(); sbTick(dt); secTick(dt); }
    if (!air) { const y = me.position.y; if (y > hiY) hiY = y; else if (y < hiY - 4) { if(hiY>5&&y>.5){ev('drop');abortRun();} hiY = y; } }
    /* #2: fade fake wall when player enters secret room so camera is never blocked */
    if (!secIn && air && me.position.y > .25 && me.position.y < 4.6 && vx > .4 && me.position.x > HX - .95 && Math.abs(me.position.z - 7) < 1.3) { secIn = true; SECW[4] = -1; me.position.x = HX + 1.5; me.position.z = 3.3; mark('secret'); const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;top:' + cv.offsetTop + 'px;z-index:26;background:#fff;pointer-events:none;transition:opacity .35s'; box.appendChild(f); requestAnimationFrame(() => { f.style.opacity = 0; }); setTimeout(() => f.remove(), 420); }
    else if (secIn && me.position.x < HX - .7) { secIn = false; SECW[4] = WH; }
    const inSec = secIn; if (!secDone && me.position.x > HX + 1.6 && Math.abs(me.position.z) < 4.6) secFound();
    FAKE.forEach(m => { m.visible = !inSec; }); if (FKP) FKP.m.visible = !inSec;
    /* camera */
    tgt.set(me.position.x, me.position.y + (gear==='guitar'?.68:gear==='board'?1.05:1.55), me.position.z); const opi = Math.max(-.12, pitch), up = -.12 - Math.min(-.12, pitch), cp = Math.cos(opi); dir.set(Math.sin(yaw) * cp, Math.sin(opi), Math.cos(yaw) * cp);
    camZ += (camZt - camZ) * Math.min(1, dt * 9); let dd = (gear==='guitar'?(DESK?3.12:2.85):gear==='board'?4.15:cam.aspect < 1 ? 5.6 : 6.4) * camZ; ray.set(tgt, dir); ray.far = dd + .3; cameraHits.length=0;const hit = ray.intersectObjects(CAMSOLID,true,cameraHits)[0]; if (hit && !falling) dd = Math.max(.9, hit.distance - .3);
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
    const inside=!!PR?.inside;
    for(const q of VP)if(q.art&&!!q.art.room!==inside){
      q.art=null;q.mesh.visible=false;q.mesh.removeFromParent?.();q.v.pause();q.v.removeAttribute('src');q.v.load();q.tex.dispose();if(q===cur)cur=null;
    }
    if(now>=nextSight||sightRoom!==inside){
      nextSight=now+65;sightRoom=inside;
    }
    let best=null,bd=10;
    if(!JT.novid&&me.position.y<6.5){
      for(const a of P){const d=adist(a);if(d<bd&&screenOK(a)){best=a;bd=d;}}
      if(artNear&&adist(artNear)<10&&adist(artNear)<=bd+.35&&screenOK(artNear))best=artNear;
    }
    // Ignore transient neighbours crossed during turns. Keep a buffered screen instant.
    if(best!==artC){artC=best;artCt=now;}
    if(best&&best!==artNear&&now-artCt<(isMob?320:135)&&!VP.some(q=>q.art===best))best=artNear&&!!artNear.room===inside&&screenOK(artNear)?artNear:null;
    if(best!==artNear){
      if(cur){cur.v.pause();cur.mesh.visible=false;}
      artNear=best;cur=null;
      if(best&&!saveData){cur=slotFor(best);gv=cur.v;gv.play().catch(()=>{});showVid();}
    }else if(cur&&!cur.mesh.visible)showVid();
    if(!isMob&&!saveData&&!JT.novid&&now-vpT>300&&me.position.y<6.5){
      vpT=now;
      // Protect already buffered neighbours from eviction by the next candidate.
      const neighbours=P.filter(a=>a!==artNear&&!!a.room===inside&&adist(a)<24&&screenOK(a))
        .sort((a,b)=>adist(a)-adist(b)).slice(0,VP.length-(cur?1:0));
      const next=neighbours.find(a=>!VP.some(q=>q.art===a));
      if(next)slotFor(next,neighbours);
    }
    if (near === 'sofa') { const t = KE + (seat?'STAND UP':seats.every(Boolean)?'OCCUPIED':'SIT DOWN'); if (btn.textContent !== t) btn.textContent = t; }
    { const pm = near === 'player'; if (btn2.hidden === (pm && transport.playing)) btn2.hidden = !(pm && transport.playing); if (pm) { const t = KE + (transport.playing ? '⏭ NEXT TRACK' : '♪ PLAY MUSIC'); if (btn.textContent !== t) btn.textContent = t; } }
    const nn=chatOn||dcb?null:choose();
    if(!DESK){
      const base=gear==='guitar'?18:npill&&!RN?104:62;
      btn.style.bottom='calc('+base+'px + env(safe-area-inset-bottom))';
      btn2.style.bottom='calc('+(base+42)+'px + env(safe-area-inset-bottom))';
      btn.style.maxWidth='calc(100% - 176px)';btn.style.font='bold 12px Tahoma,Arial';btn.style.padding='0 5px';
    }
    if(RN||chatOn||dcb)btn2.hidden=true;
    if (me.position.y > 14.7 && me.position.z < -29.8 && !topSent) { topSent = true; ev('top'); } if (artNear) { artT += dt; if (artT > 25) { artT = -60; ev('art'); } } else if (artT > 0) artT = 0;
    if (nn !== near) { near = nn;
      const gearLabel={guitar:'TAKE GUITAR',board:'RIDE SKATEBOARD',return:'RETURN GUITAR',dismount:'DISMOUNT'}[near];
      if(gearLabel){btn.hidden=false;btn.textContent=KE+gearLabel;}
      else if (near === 'contact') { btn.hidden = false; btn.textContent = KE + 'OPEN CONTACT ↗'; }
      else if (near === 'press' || near === 'pressout') { btn.hidden = false; btn.textContent = KE + PR.label(near); }
      else if(near==='player'){btn.hidden=false;btn.textContent=KE+(transport.playing?'⏭ NEXT TRACK':'♪ PLAY MUSIC');}else if(near==='sofa'){btn.hidden=false;btn.textContent=KE+(seat?'STAND UP':seats.every(Boolean)?'OCCUPIED':'SIT DOWN');}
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
  if (o.debug) o.debug({ DG,course,route:()=>routeId, dgToggle, gpu: GPUN, weak: WEAK, me, cam, P, rd, gv, vidMesh, VP, sit: () => btn.onclick(), state: () => ({ gear,gearReady,activeChord,roll,running:!!RN,secIn,seat: seat ? seat.ph : '', route: ROUTE_N, chat: [...clog.children].map(d => d.textContent), oair: [...OTH.values()].map(p => p.air), npc: NPC && [+NPC.grp.position.x.toFixed(1), +NPC.grp.position.z.toFixed(1), npcT.a], tags: WF.tags.map(g => g.s), nick: me._nick, others: [...OTH.values()].map(p => [+p.grp.position.x.toFixed(1), +p.grp.position.z.toFixed(1)]), air, x: me.position.x, y: me.position.y, z: me.position.z, spd, yaw, ready, wireOn, musicOn, falling, near: near && (near.w ? near.w.t : near), dance, dW, odance: [...OTH.values()].map(p => [p.dn, +(p.dw || 0).toFixed(2)]), art: artNear && artNear.w.k, vidOn: !!(cur && cur.mesh.visible), pool: VP.map(q => [q.art && q.art.w.k, q.v.readyState]), w }), set: (a, b) => { jx = a; jy = b; }, plats: () => COL.filter(c => c[5] != null).map(c => c.slice()), tp: (x, y, z) => { me.position.set(x, y, z); vx = vz = 0; air = false; jvy = 0; falling = false; }, dance: startDance, npcAct: (a2, sp, x, z, r) => { npcT = { x: x == null ? npcT.x : x, z: z == null ? npcT.z : z, r: r == null ? npcT.r : r, s: sp || 0, a: a2 }; }, look: (a, b) => { yaw = a; if (b != null) pitch = b; }, setWire, setMusic, respawn, npcSay: t => { if (NPC) NPC.bub.say(t); }, kick: () => { PUSH.forEach(p => { p.vx = 4; p.vz = -3; p.vy = 2; p.sp = 8; }); } });
  return () => { alive=false;dampStrings();pads.remove();qGen++;clearTimeout(qT);clearInterval(tyT);clearInterval(clockTimer);clearTimeout(draftTimer);tools.remove();lkHint.remove();if (PR) PR.dispose(); db.remove(); fsb.remove(); fsx.remove(); hud.remove(); if (gt) gt.style.display = ''; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} pad.remove(); dlg.remove(); clog.remove(); cbtn.remove(); clearTimeout(questionPendingTimer);panel.remove();cbar.remove(); chist.remove(); if (npill) npill.remove();  clearTimeout(noteT); if (ws) try { ws.close(); } catch (e) {} clearTimeout(respT); setMusic(false); if (actx) try { actx.close(); } catch (e) {} wbtn.remove(); btn2.remove(); errBox.remove(); offs.forEach(f => f()); if (gv) { VP.forEach(q => { q.v.pause(); q.v.removeAttribute('src'); q.v.load(); }); } VP.forEach(q => q.tex.dispose()); cache.forEach(c=>sc.add(c.staticP,c.dynamicP));sc.traverse(m => { try { if (m.geometry) m.geometry.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach(q => { if (q.map && q.map.dispose) q.map.dispose(); q.dispose(); }); } catch (e) {} }); rd.dispose(); try { rd.forceContextLoss(); } catch (e) {} };
};

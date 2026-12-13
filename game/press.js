/* JILROCK OS · PRESS.EXE · press room in the main hall's own style, reached through a door on the gallery east wall. Everything hangs on the walls in the hall's film-window frames. The videos are played by game.js's own pool (same as the hall): this file only
   registers them as works (ctx.P). Doors open by themselves and walking through one moves the visitor, no button.
   Loaded by game.js; heavy things (manifest, stills, the single video) load only on first entry; video stops on exit. */
window.JLPress = function (ctx) {
  const T = THREE, sc = ctx.sc, COL = ctx.COL, CAMSOLID = ctx.CAMSOLID, base = ctx.base || '', CDN = ctx.CDN || '', box = ctx.box;
  const ANI = ctx.ANI || 4, WH = 7;
  /* room footprint: built right behind the hall's east wall (x = 16..16.6), which is the room's own west wall; no level change */
  const R = { x0: 16.6, x1: 38.6, z0: -19.8, z1: -6.2 }, RX = (R.x0 + R.x1) / 2, RZ = (R.z0 + R.z1) / 2;
  /* gallery door: east wall between two film windows (x = 16, z = -10.5), faces -x */
  const GD = { x: 16, z: (ctx.PG && ctx.PG.z) || -10.5 };
  const own = [], mats = [], texs = [];
  const lam = c => { const m = new T.MeshLambertMaterial({ color: c }); mats.push(m); return m; };
  const bas = c => { const m = new T.MeshBasicMaterial({ color: c }); mats.push(m); return m; };
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = ANI; texs.push(t); return t; };
  const add = (m, par) => { (par || sc).add(m); if (!par) own.push(m); return m; };
  const mesh = (g, m, x, y, z, ry, par) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; return add(o, par); };
  /* gallery style title bar: navy strip, white caps text */
  const bar = (txt, w, h, sub) => ctex(1024, Math.round(1024 * h / w), (c, cv) => { const H = cv.height; c.fillStyle = '#000660'; c.fillRect(0, 0, 1024, H); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(H * .5) + 'px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(txt, H * .35, H / 2 + 2); if (sub) { c.textAlign = 'right'; c.font = '700 ' + Math.round(H * .36) + 'px "JetBrains Mono", monospace'; c.fillStyle = '#C8FF16'; c.fillText(sub, 1024 - H * .35, H / 2 + 2); } });
  const plate = (txt, w, h, bg, fg) => ctex(1024, Math.round(1024 * h / w), (c, cv) => { const H = cv.height; c.fillStyle = bg; c.fillRect(0, 0, 1024, H); c.fillStyle = fg; c.font = '700 ' + Math.round(H * .46) + 'px "JetBrains Mono", monospace'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(txt, 512, H / 2 + 2); });

  /* a door that swings open by itself: ink frame with a dark opening, ivory leaf on a hinge, navy sign above */
  /* the way in: an opening in the hall's east wall (built by game.js from ctx.PG), dressed by variant ctx.PV.
     1 = a Windows 98 window: bevelled grey frame with a navy title bar PRESS.EXE and _ [] x, you walk through the window.
     2 = a wide passage up to the navy band, ink outline, path on the band.  3 = a yellow folder icon with a tab, label on the tab. */
  const inkL = new T.LineBasicMaterial({ color: 0x10110E }); mats.push(inkL);
  const ebx = (w, h, d, m, x, y, z, par) => { const g = new T.BoxGeometry(w, h, d), o = mesh(g, m, x, y, z, 0, par); o.add(new T.LineSegments(new T.EdgesGeometry(g, 30), inkL)); return o; };
  const tbar = (txt, w, h, btns) => ctex(2048, Math.round(2048 * h / w), (c, cv2) => { const H = cv2.height, k = H / 64; c.fillStyle = '#000660'; c.fillRect(0, 0, 2048, H); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(H * .44) + 'px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(txt, H * .3, H / 2 + 2);
    if (btns) ['_', '□', '×'].forEach((b, q) => { const bx = 2048 - (3 - q) * H * .78 - H * .12, bw = H * .7, by = H * .14, bh = H * .72; c.fillStyle = '#D6D6CB'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#fff'; c.fillRect(bx, by, bw, 3 * k); c.fillRect(bx, by, 3 * k, bh); c.fillStyle = '#77776e'; c.fillRect(bx, by + bh - 3 * k, bw, 3 * k); c.fillRect(bx + bw - 3 * k, by, 3 * k, bh); c.fillStyle = '#10110E'; c.textAlign = 'center'; c.font = '900 ' + Math.round(H * .5) + 'px Archivo, sans-serif'; c.fillText(b, bx + bw / 2, H / 2 + 2); c.textAlign = 'left'; }); });
  const plane = (tex, w, h, x, y, z, par) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex })); mats.push(m.material); m.position.set(x, y, z); par.add(m); return m; };
  const portal = () => { const PG = ctx.PG || { hw: 1.9, h: 4.4 }, PV = ctx.PV || 1, hw = PG.hw, h = PG.h;
    /* local frame: x along the wall (= -world z), y up, +z towards the hall; both faces get the dressing (the room side mirrored) */
    [1, -1].forEach(side => { const g = add(new T.Group()); g.position.set(GD.x + .3 - side * .31, 0, GD.z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      if (PV === 1) { const F = .26, gr = lam(0xD6D6CB), wh = bas(0xffffff), dk = lam(0x77776E);
        ebx(F, h + F, .12, gr, -hw - F / 2, (h + F) / 2, .06, g); ebx(F, h + F, .12, gr, hw + F / 2, (h + F) / 2, .06, g); ebx(2 * hw + 2 * F, F, .12, gr, 0, h + .62 + F / 2, .06, g);
        mesh(new T.BoxGeometry(.04, h, .02), wh, -hw - F + .03, h / 2, .13, 0, g); mesh(new T.BoxGeometry(.04, h, .02), dk, hw + F - .03, h / 2, .13, 0, g);
        plane(tbar('▣ PRESS.EXE', 2 * hw + .1, .62, 1), 2 * hw + .1, .62, 0, h + .31, .125, g);
        mesh(new T.BoxGeometry(2 * hw + 2 * F, .62, .1), bas(0x000660), 0, h + .31, .05, 0, g); }
      else if (PV === 2) { const F = .24, gr = lam(0xD6D6CB), wh = bas(0xffffff), dk = bas(0x77776E), nv = bas(0x000660), TH = .62;
        /* grey window frame posts with a light and a dark bevel line, title bar with buttons across the top, navy sill on the floor */
        ebx(F, h, .1, gr, -hw - F / 2, h / 2, .05, g); ebx(F, h, .1, gr, hw + F / 2, h / 2, .05, g);
        mesh(new T.BoxGeometry(.035, h, .02), wh, -hw - F + .04, h / 2, .11, 0, g); mesh(new T.BoxGeometry(.035, h, .02), dk, -hw - .04, h / 2, .11, 0, g);
        mesh(new T.BoxGeometry(.035, h, .02), wh, hw + .04, h / 2, .11, 0, g); mesh(new T.BoxGeometry(.035, h, .02), dk, hw + F - .04, h / 2, .11, 0, g);
        ebx(2 * hw + 2 * F, TH, .1, nv, 0, h + TH / 2, .05, g);
        plane(tbar(side > 0 ? '▣ C:\\JILROCK\\PRESS' : '▣ C:\\JILROCK\\GALLERY', 2 * hw + 2 * F - .08, TH - .08, 1), 2 * hw + 2 * F - .08, TH - .08, 0, h + TH / 2, .105, g);
        if (side > 0) mesh(new T.BoxGeometry(2 * hw, .03, .62), nv, 0, .015, -.31, 0, g); }
      else { const y = lam(0xFFD84A), t = PG.tab, F = .22;
        ebx(F, h, .12, y, -hw - F / 2, h / 2, .06, g); ebx(F, h, .12, y, hw + F / 2, h / 2, .06, g);
        const tz0 = side > 0 ? t[0] : -t[1], tz1 = side > 0 ? t[1] : -t[0], L0 = tz0 + hw + F, L1 = hw + F - tz1;
        ebx(L0, F, .12, y, -hw - F + L0 / 2, h + F / 2, .06, g); ebx(L1, F, .12, y, tz1 + L1 / 2, h + F / 2, .06, g);
        ebx(F, t[2] + F, .12, y, tz0 - F / 2, h + (t[2] + F) / 2, .06, g); ebx(tz1 - tz0 + 2 * F, F, .12, y, (tz0 + tz1) / 2, h + t[2] + F / 2, .06, g); ebx(F, t[2] + F, .12, y, tz1 + F / 2, h + (t[2] + F) / 2, .06, g);
        plane(plate(side > 0 ? 'PRESS' : 'GALLERY', tz1 - tz0, .42, '#FFD84A', '#10110E'), tz1 - tz0, .42, (tz0 + tz1) / 2, h + .2, .02, g); } }); };
  portal();
  /* inside the room, over the way out */
  { const PGh = (ctx.PG || { h: 4.4 }).h; if ((ctx.PV || 1) !== 2) { const sg = new T.Mesh(new T.PlaneGeometry(2.4, .5), new T.MeshBasicMaterial({ map: bar('← GALLERY.EXE', 2.4, .5) })); mats.push(sg.material); sg.position.set(GD.x + .62, Math.min(5.9, PGh + 1.2), GD.z); sg.rotation.y = Math.PI / 2; add(sg); } }

  /* ---------- the room (built on first entry) ----------
     Same look as the main hall: open sky, the world grid as the floor, ivory walls with a navy top band and ink skirting,
     navy window title bars, film-window frames on the walls. */
  let built = false, man = null; const WORKS = [];
  const resolve = s => { s = s.replace('{CDN}', CDN); return /^(https?:|\/|blob:|data:)/.test(s) ? s : base + s; };
  const ld = new T.TextureLoader();
  const ttl = (txt, x, z, ry, w) => { const m = new T.Mesh(new T.PlaneGeometry(w, .58), new T.MeshBasicMaterial({ map: ctex(2048, Math.round(2048 * .58 / w), (c, cv2) => { const H = cv2.height, k = H / 64; c.fillStyle = '#000660'; c.fillRect(0, 0, 2048, H); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(38 * k) + 'px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('▣ ' + txt, 20 * k, H / 2 + 2);
      ['_', '□', '×'].forEach((b, q) => { const bx = 2048 - (3 - q) * H * .78 - H * .12, bw = H * .7, by = H * .14, bh = H * .72; c.fillStyle = '#D6D6CB'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#fff'; c.fillRect(bx, by, bw, 3 * k); c.fillRect(bx, by, 3 * k, bh); c.fillStyle = '#77776e'; c.fillRect(bx, by + bh - 3 * k, bw, 3 * k); c.fillRect(bx + bw - 3 * k, by, 3 * k, bh); c.fillStyle = '#10110E'; c.textAlign = 'center'; c.font = '900 ' + Math.round(H * .5) + 'px Archivo, sans-serif'; c.fillText(b, bx + bw / 2, H / 2 + 2); c.textAlign = 'left'; }); }) }));
    mats.push(m.material); m.position.set(x + Math.sin(ry) * .05, WH - .35, z + Math.cos(ry) * .05); m.rotation.y = ry; add(m); };
  /* a gallery film window: ink outline, ivory body, grey title strip, then the picture on its own plane (w x h = natural aspect) */
  const TB = .3, PD = .06;
  const frame = (x, y, z, ry, w, h, title, num) => {
    const g = add(new T.Group()); g.position.set(x + Math.sin(ry) * .03, y, z + Math.cos(ry) * .03); g.rotation.y = ry;
    const FW = w + 2 * PD, FH = h + 2 * PD + TB, S = 150;
    const ch = new T.Mesh(new T.PlaneGeometry(FW, FH), new T.MeshBasicMaterial({ map: ctex(Math.round(FW * S), Math.round(FH * S), (c, cv) => { const W2 = cv.width, H2 = cv.height, p = PD * S, tb = TB * S; c.fillStyle = '#10110E'; c.fillRect(0, 0, W2, H2); c.fillStyle = '#EEEEE4'; c.fillRect(3, 3, W2 - 6, H2 - 6); c.fillStyle = '#d6d6cb'; c.fillRect(p * .6, p * .6, W2 - p * 1.2, tb); c.fillStyle = '#10110E'; c.fillRect(p * .6, p * .6 + tb, W2 - p * 1.2, 3); c.fillRect(p, p + tb, W2 - 2 * p, H2 - 2 * p - tb);
      c.textBaseline = 'middle'; c.textAlign = 'right'; c.font = '700 ' + Math.round(tb * .4) + 'px "JetBrains Mono", monospace'; const nw = num ? c.measureText(num).width + p : 0; if (num) c.fillText(num, W2 - p * 1.3, p * .6 + tb / 2 + 1);
      c.textAlign = 'left'; let fs = Math.round(tb * .52); const t2 = '▶ ' + (title || ''); do { c.font = '900 ' + fs + 'px Archivo, sans-serif'; fs -= 1; } while (fs > 9 && c.measureText(t2).width > W2 - p * 2.6 - nw); c.fillText(t2, p * 1.3, p * .6 + tb / 2 + 1); }) }));
    mats.push(ch.material); g.add(ch);
    const pm = new T.MeshBasicMaterial({ color: 0x10110E }); mats.push(pm); const pic = new T.Mesh(new T.PlaneGeometry(w, h), pm); pic.position.set(0, -TB / 2, .006); pic.userData.art = true; g.add(pic);
    return { g, pic, pm, w, h, wx: x + Math.sin(ry) * 2.2, wz: z + Math.cos(ry) * 2.2 };
  };
  const still = (f, src) => ld.load(resolve(src), t => { if (!alive) { t.dispose(); return; } t.encoding = T.sRGBEncoding; t.anisotropy = ANI; crop(t, f); texs.push(t); f.poster = t; f.pm.map = t; f.pm.color.set(0xffffff); f.pm.needsUpdate = true;
    /* the plane follows the real picture: keep the height, correct the width if the file differs from the manifest */
    const im = t.image; if (im && im.width && im.height) { const ia = im.width / im.height, fa = f.w / f.h; if (f.fixed) { if (ia > fa) { t.repeat.x *= fa / ia; t.offset.x += (1 - fa / ia) / 2 * (f.zoom > 1 ? 1 / f.zoom : 1); } } else fit(f, ia); } });
  const crop = (t, f) => { const r = 1 / f.zoom; if (!(r < 1)) return; const fo = f.focus || [.5, .5], cl = v => Math.max(0, Math.min(1 - r, v)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.repeat.set(r, r); t.offset.set(cl(fo[0] - r / 2), cl(1 - fo[1] - r / 2)); };
  const fit = (f, asp) => { const want = f.h * asp; if (Math.abs(want - f.w) > .02) f.pic.scale.x = want / f.w; };
  const build = () => {
    built = true;
    const W = R.x1 - R.x0, D = R.z1 - R.z0, t = .6, wm = lam(0xD6D6CB), band = new T.MeshBasicMaterial({ color: new T.Color(0x000660).convertSRGBToLinear() }), ink = bas(0x10110E); let n = 0;
    const wall = (x, z, w, d) => { const u = (n++) * .001, m = mesh(new T.BoxGeometry(w, WH, d), wm, x, WH / 2, z); CAMSOLID.push(m); COL.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, WH]); mesh(new T.BoxGeometry(w + .06 + u, .7, d + .06 + u), band, x, WH - .33 + u / 2, z); mesh(new T.BoxGeometry(w + .04 + u, .12 + u, d + .04 + u), ink, x, .06 + u / 2, z); };
    mats.push(band); wall(RX + t / 2, R.z0 - t / 2, W + t, t); wall(RX + t / 2, R.z1 + t / 2, W + t, t); wall(R.x1 + t / 2, RZ, t, D);
    ttl('C:\\JILROCK\\PRESS\\SHIBUYA_2023', RX, R.z0, 0, 12); ttl('C:\\JILROCK\\PRESS\\SHIBUYA_2023', RX, R.z1, Math.PI, 12); ttl('C:\\JILROCK\\PRESS\\TV_NEWS_2020', R.x1, RZ, -Math.PI / 2, 9);
    fetch(base + 'press/manifest.json').then(r => r.json()).then(m => { if (!alive) return; man = m; fillWorks(); }).catch(() => {});
  };
  /* works on the walls. wall n|s|e|w, x = offset along the wall from its middle, w/h = real pixel size, size = picture height (m), y = centre height.
     A work with src is registered in the game's own list of works (ctx.P): the hall's video pool buffers and plays it. Without src it is a still. */
  const fillWorks = () => {
    const WL = { n: [RX, R.z0, 0, 1, 0], s: [RX, R.z1, Math.PI, 1, 0], e: [R.x1, RZ, -Math.PI / 2, 0, 1], w: [R.x0, RZ, Math.PI / 2, 0, 1] };
    (man.works || []).filter(w => w && w.w && w.h).forEach((w, k) => { const d = WL[w.wall] || WL.n, ry = d[2], o = w.x || 0, h = w.size || 2.4, pw = w.width || h * w.w / w.h, f = frame(d[0] + d[3] * o, (w.y || 3.05), d[1] + d[4] * o, ry, pw, h, w.caption, w.num);
      f.zoom = w.zoom; f.focus = w.focus; f.fixed = !!w.width; if (w.poster) still(f, w.poster); WORKS.push(f);
      if (w.src && ctx.P) { const vd = w.view || 2.4, a = { room: 1, w: { k: 'press' + k, t: w.caption }, m: f.g, fx: f.g.position.x + Math.sin(ry) * vd, fz: f.g.position.z + Math.cos(ry) * vd, url: resolve([].concat(w.src)[0]), vw: pw, vh: h, vy: -TB / 2, zoom: w.zoom, focus: w.focus }; f.art = a; ctx.P.push(a); } });
  };
  /* ---------- api for game.js ---------- */
  let alive = true, inside = false;
  const holds = (x, z) => x > R.x0 - 1.3 && x < R.x1 + .7 && z > R.z0 - .7 && z < R.z1 + .7;
  const fade = () => { const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;z-index:26;background:#10110E;pointer-events:none;transition:opacity .4s'; box.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 480); };
  return window._jlPress = {
    get inside() { return inside; },
    holds, near: () => null, label: () => '', act: () => null,
    /* every frame: doors swing, and walking through one returns where the visitor goes ({x, z, r, yaw}) */
    /* every frame: the room is built when the visitor comes near, and the door swings open by itself */
    tick: p => { const dd = Math.hypot(p.x - GD.x, p.z - GD.z); if (!built && dd < 12) build(); inside = p.x > R.x0 - .35 && holds(p.x, p.z); return null; },
    debug: { R, GD, WORKS },
    dispose: () => { alive = false; own.forEach(o => { if (o.parent) o.parent.remove(o); o.traverse && o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); }); mats.forEach(m => m.dispose()); texs.forEach(t => t.dispose()); }
  };
};

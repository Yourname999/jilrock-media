/* JILROCK OS · PRESS.EXE · press room in the main hall's own style, reached through a door on the gallery east wall. Four Shibuya screens stand free like street billboards, an old TV set on a plinth in the middle.
   Loaded by game.js; heavy things (manifest, stills, the single video) load only on first entry; video stops on exit. */
window.JLPress = function (ctx) {
  const T = THREE, sc = ctx.sc, COL = ctx.COL, CAMSOLID = ctx.CAMSOLID, base = ctx.base || '', CDN = ctx.CDN || '', box = ctx.box;
  const ANI = ctx.ANI || 4, WH = 7;
  /* room footprint, far outside the courtyard (inside the game's +-70 limit) */
  const R = { x0: -63, x1: -49, z0: 34, z1: 46 }, RX = (R.x0 + R.x1) / 2, RZ = (R.z0 + R.z1) / 2;
  /* gallery door: east wall between two film windows (x = 16, z = -10.5), faces -x */
  const GD = { x: 16, z: -10.5 };
  const SPAWN_IN = { x: RX, z: R.z1 - 1.6, r: Math.PI, yaw: 0 }, SPAWN_OUT = { x: GD.x - 1.6, z: GD.z, r: -Math.PI / 2, yaw: Math.PI / 2 };
  const own = [], mats = [], texs = [];
  const lam = c => { const m = new T.MeshLambertMaterial({ color: c }); mats.push(m); return m; };
  const bas = c => { const m = new T.MeshBasicMaterial({ color: c }); mats.push(m); return m; };
  const ctex = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), c); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = ANI; texs.push(t); return t; };
  const add = (m, par) => { (par || sc).add(m); if (!par) own.push(m); return m; };
  const mesh = (g, m, x, y, z, ry, par) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); if (ry) o.rotation.y = ry; return add(o, par); };
  /* gallery style title bar: navy strip, white caps text */
  const bar = (txt, w, h, sub) => ctex(1024, Math.round(1024 * h / w), (c, cv) => { const H = cv.height; c.fillStyle = '#000660'; c.fillRect(0, 0, 1024, H); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(H * .5) + 'px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText(txt, H * .35, H / 2 + 2); if (sub) { c.textAlign = 'right'; c.font = '700 ' + Math.round(H * .36) + 'px "JetBrains Mono", monospace'; c.fillStyle = '#C8FF16'; c.fillText(sub, 1024 - H * .35, H / 2 + 2); } });
  const plate = (txt, w, h, bg, fg) => ctex(1024, Math.round(1024 * h / w), (c, cv) => { const H = cv.height; c.fillStyle = bg; c.fillRect(0, 0, 1024, H); c.fillStyle = fg; c.font = '700 ' + Math.round(H * .46) + 'px "JetBrains Mono", monospace'; c.textBaseline = 'middle'; c.textAlign = 'center'; c.fillText(txt, 512, H / 2 + 2); });

  /* ---------- the door in the gallery (cheap, always there) ---------- */
  {
    const dg = add(new T.Group()); dg.position.set(GD.x - .02, 0, GD.z); dg.rotation.y = -Math.PI / 2;
    mesh(new T.BoxGeometry(1.9, 3, .08), lam(0x10110E), 0, 1.5, 0, 0, dg);
    mesh(new T.BoxGeometry(1.7, 2.86, .1), lam(0xB9B9AE), 0, 1.43, .02, 0, dg);
    mesh(new T.BoxGeometry(.1, .1, .12), bas(0xC8FF16), .62, 1.35, .1, 0, dg);
    const sg = new T.Mesh(new T.PlaneGeometry(2.4, .5), new T.MeshBasicMaterial({ map: bar('PRESS.EXE', 2.4, .5) })); mats.push(sg.material);
    sg.position.set(0, 3.35, .06); dg.add(sg);
  }

  /* ---------- the room (built on first entry) ----------
     Same look as the main hall: open sky, the world grid as the floor, ivory walls with a navy top band and ink skirting,
     navy window title bars, film-window style frames. Every picture sits on a plane of its own natural aspect. */
  let built = false, man = null, vid = null, vtex = null, cur = null, crtScr = null; const WORKS = [];
  const resolve = s => { s = s.replace('{CDN}', CDN); return /^(https?:|\/|blob:|data:)/.test(s) ? s : base + s; };
  const ld = new T.TextureLoader();
  const ttl = (txt, x, z, ry, w) => { const m = new T.Mesh(new T.PlaneGeometry(w, .58), new T.MeshBasicMaterial({ map: ctex(2048, Math.round(2048 * .58 / w), (c, cv2) => { const H = cv2.height, k = H / 64; c.fillStyle = '#000660'; c.fillRect(0, 0, 2048, H); c.fillStyle = '#fff'; c.font = '900 ' + Math.round(38 * k) + 'px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('▣ ' + txt, 20 * k, H / 2 + 2);
      ['_', '□', '×'].forEach((b, q) => { const bx = 2048 - (3 - q) * 62 * k - 8 * k, bw = 54 * k, by = 8 * k, bh = H - 16 * k; c.fillStyle = '#D6D6CB'; c.fillRect(bx, by, bw, bh); c.fillStyle = '#fff'; c.fillRect(bx, by, bw, 3 * k); c.fillRect(bx, by, 3 * k, bh); c.fillStyle = '#77776e'; c.fillRect(bx, by + bh - 3 * k, bw, 3 * k); c.fillRect(bx + bw - 3 * k, by, 3 * k, bh); c.fillStyle = '#10110E'; c.textAlign = 'center'; c.font = '900 ' + Math.round(34 * k) + 'px Archivo, sans-serif'; c.fillText(b, bx + bw / 2, H / 2 + 2); c.textAlign = 'left'; }); }) }));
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
    const pm = new T.MeshBasicMaterial({ color: 0x10110E }); mats.push(pm); const pic = new T.Mesh(new T.PlaneGeometry(w, h), pm); pic.position.set(0, -TB / 2, .012); pic.userData.art = true; g.add(pic);
    return { g, pic, pm, w, h, wx: x + Math.sin(ry) * 2.2, wz: z + Math.cos(ry) * 2.2 };
  };
  const still = (f, src) => ld.load(resolve(src), t => { if (!alive) { t.dispose(); return; } t.encoding = T.sRGBEncoding; t.anisotropy = ANI; crop(t, f); texs.push(t); f.poster = t; if (cur !== f || !f.live) { f.pm.map = t; f.pm.color.set(0xffffff); f.pm.needsUpdate = true; }
    /* the plane follows the real picture: keep the height, correct the width if the file differs from the manifest */
    const im = t.image; if (im && im.width && im.height) fit(f, im.width / im.height); });
  const crop = (t, f) => { const r = 1 / f.zoom; if (!(r < 1)) return; const fo = f.focus || [.5, .5], cl = v => Math.max(0, Math.min(1 - r, v)); t.wrapS = t.wrapT = T.ClampToEdgeWrapping; t.repeat.set(r, r); t.offset.set(cl(fo[0] - r / 2), cl(1 - fo[1] - r / 2)); };
  let edgeM = null; const ebox = (w, h, d, m, px, py, pz, ry) => { const g = new T.BoxGeometry(w, h, d), o = mesh(g, m, px, py, pz, ry); o.add(new T.LineSegments(new T.EdgesGeometry(g, 30), edgeM)); return o; };
  const fit = (f, asp) => { const want = f.h * asp; if (Math.abs(want - f.w) > .02) f.pic.scale.x = want / f.w; };
  const build = () => {
    built = true;
    const W = R.x1 - R.x0, D = R.z1 - R.z0, t = .6, wm = lam(0xD6D6CB), band = bas(0x000660), ink = bas(0x10110E); let n = 0;
    const wall = (x, z, w, d) => { const u = (n++) * .001, m = mesh(new T.BoxGeometry(w, WH, d), wm, x, WH / 2, z); CAMSOLID.push(m); COL.push([x - w / 2, x + w / 2, z - d / 2, z + d / 2, WH]); mesh(new T.BoxGeometry(w + .06 + u, .7, d + .06 + u), band, x, WH - .33 + u / 2, z); mesh(new T.BoxGeometry(w + .04 + u, .12 + u, d + .04 + u), ink, x, .06 + u / 2, z); };
    wall(RX, R.z0 - t / 2, W + 2 * t, t); wall(RX, R.z1 + t / 2, W + 2 * t, t); wall(R.x0 - t / 2, RZ, t, D); wall(R.x1 + t / 2, RZ, t, D);
    ttl('C:\\JILROCK\\PRESS\\SHIBUYA', RX, R.z0, 0, 10); ttl('C:\\JILROCK\\PRESS', RX, R.z1, Math.PI, 10); ttl('C:\\JILROCK\\PRESS\\SHIBUYA', R.x1, RZ, -Math.PI / 2, 8.6); ttl('C:\\JILROCK\\PRESS\\SHIBUYA', R.x0, RZ, Math.PI / 2, 8.6);
    /* centre piece: an old TV set (press/tv.glb, Sketchfab "Low-Poly Retro CRT TV" by hymaxo, Free Standard licence) drawn like the hall's
       desktop props (ivory with ink edges) on a labelled plinth, facing the entrance */
    {
      const x = RX, z = RZ + .6, S = 2.3, PH2 = .72, iv = lam(0xD6D6CB); edgeM = new T.LineBasicMaterial({ color: 0x10110E }); mats.push(edgeM);
      CAMSOLID.push(ebox(1.8, PH2, 1.8, iv, x, PH2 / 2, z - .1)); COL.push([x - .9, x + .9, z - 1, z + .8, PH2 + 1.3]);
      const pl = mesh(new T.PlaneGeometry(1.2, .28), new T.MeshBasicMaterial({ map: ctex(480, 112, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 480, 112); c.fillStyle = '#fff'; c.fillRect(5, 5, 470, 102); c.fillStyle = '#10110E'; c.font = '900 50px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('TV_NEWS_2020', 240, 59, 440); }) }), x, .38, z + .81); mats.push(pl.material);
      /* screen rectangle of the model (model units): centre x -.055, y .2955, front z .288, size .423 x .311 */
      mesh(new T.PlaneGeometry(.423 * S, .311 * S), bas(0x10110E), x - .055 * S, PH2 + .2955 * S, z + .288 * S);
      crtScr = { position: { x: x - .055 * S, y: PH2 + .2955 * S, z: z + .291 * S }, w: .405 * S };
      if (T.GLTFLoader) new T.GLTFLoader().load(base + 'press/tv.glb', g => { if (!alive) return; const r = g.scene; r.traverse(m => { if (m.isMesh) { if (m.material.map) m.material.map.dispose(); m.material.dispose(); m.material = iv; m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry, 25), edgeM)); } });
        r.scale.setScalar(S); r.position.set(x, PH2, z); add(r); });
    }
    /* return door on the south wall */
    {
      const z = R.z1 - .02;
      mesh(new T.BoxGeometry(1.9, 3, .08), lam(0x10110E), RX, 1.5, z);
      mesh(new T.BoxGeometry(1.7, 2.86, .1), lam(0xB9B9AE), RX, 1.43, z - .02);
      const sg = new T.Mesh(new T.PlaneGeometry(2.4, .5), new T.MeshBasicMaterial({ map: bar('← GALLERY.EXE', 2.4, .5) })); mats.push(sg.material); sg.position.set(RX, 3.35, z - .06); sg.rotation.y = Math.PI; add(sg);
    }
    fetch(base + 'press/manifest.json').then(r => r.json()).then(m => { if (!alive) return; man = m; fillWorks(); fillTV(); }).catch(() => {});
  };
  /* the Japanese footage as framed works in their own proportions (size = picture height in metres).
     wall 'n' (default) or 's'; x = centre offset from the room middle (else an even row); view = [x offset, distance from the wall] of the spot
     that switches the work on; zoom + focus [u, v from top] = uniform centred crop of the texture (no stretch). */
  /* the screens stand free in the room like street billboards: w.pos = [x, z] offset from the room centre, w.ry = facing in degrees (0 = towards
     the entrance), w.stand = 'posts' (raised on two posts) or 'floor' (totem on a base), w.view = distance of the switch-on spot in front of it */
  const fillWorks = () => {
    const L = (man.works || []).filter(w => w && w.src && w.w && w.h && w.pos); if (!L.length) return; const iv = lam(0xD6D6CB);
    L.forEach(w => { const ry = (w.ry || 0) * Math.PI / 180, nx = Math.sin(ry), nz = Math.cos(ry), tx = Math.cos(ry), tz = -Math.sin(ry), x = RX + w.pos[0], z = RZ + w.pos[1], h = w.size || 2.4, pw = h * w.w / w.h, y = w.y || 3.05, f = frame(x, y, z, ry, pw, h, w.caption, w.num);
      const FW = pw + 2 * PD, FH = h + 2 * PD + TB, bot = y - FH / 2, D = .24;
      ebox(FW + .12, FH + .12, D, iv, x - nx * (D / 2 - .01), y, z - nz * (D / 2 - .01), ry);
      if (w.stand === 'floor') { ebox(FW + .5, bot - .06, .9, iv, x - nx * .12, (bot - .06) / 2, z - nz * .12, ry); const hx = Math.abs(tx) * (FW + .5) / 2 + Math.abs(nx) * .45, hz = Math.abs(tz) * (FW + .5) / 2 + Math.abs(nz) * .45; COL.push([x - hx, x + hx, z - hz, z + hz, WH]); }
      else [-1, 1].forEach(k => { const px = x + tx * k * FW * .3 - nx * .12, pz = z + tz * k * FW * .3 - nz * .12; ebox(.26, bot - .06, .26, iv, px, (bot - .06) / 2, pz, ry); ebox(.7, .12, .7, iv, px, .06, pz, ry); COL.push([px - .3, px + .3, pz - .3, pz + .3, WH]); });
      const vd = w.view || 4; f.wx = x + nx * vd; f.wz = z + nz * vd;
      f.zoom = w.zoom; f.focus = w.focus; f.src = [].concat(w.src); f.live = false; WORKS.push(f); if (w.poster) still(f, w.poster); });
  };
  /* the CRT shows a still: only the broadcast picture area of the owner's screenshot (texture UV region), letterboxed in its own proportions */
  const fillTV = () => {
    const c = man.crt; if (!c || !c.still || !c.region || !crtScr) return; const [rx, ry, rw, rh] = c.region;
    ld.load(resolve(c.still), t => { if (!alive) { t.dispose(); return; } const iw = t.image.width, ih = t.image.height; t.encoding = T.sRGBEncoding; t.generateMipmaps = false; t.minFilter = t.magFilter = T.LinearFilter; t.wrapS = t.wrapT = T.ClampToEdgeWrapping;
      t.repeat.set(rw / iw, rh / ih); t.offset.set(rx / iw, 1 - (ry + rh) / ih); texs.push(t);
      const asp = rw / rh, sw = crtScr.w, sh = sw / asp, m = new T.MeshBasicMaterial({ map: t }); mats.push(m);
      const p = mesh(new T.PlaneGeometry(sw, sh), m, crtScr.position.x, crtScr.position.y, crtScr.position.z, 0); p.userData.art = true; });
  };
  /* one <video> for the whole room: only the work the visitor stands nearest to plays, the rest stay as stills */
  const drop = () => { if (cur) { cur.live = false; cur.pm.map = cur.poster || null; cur.pm.color.set(cur.poster ? 0xffffff : 0x10110E); cur.pm.needsUpdate = true; } cur = null;
    if (vid) { try { vid.pause(); vid.onerror = vid.onplaying = null; vid.removeAttribute('src'); vid.load(); } catch (e) {} } };
  const play = f => { if (cur === f) return; drop(); cur = f;
    if (!vid) { vid = document.createElement('video'); vid.muted = true; vid.loop = true; vid.playsInline = true; vid.setAttribute('playsinline', ''); vid.crossOrigin = 'anonymous'; vid.preload = 'auto'; }
    let i = 0; const v = vid, next = () => { if (cur !== f || i >= f.src.length) return; v.src = resolve(f.src[i++]); v.load(); v.play().catch(() => {}); };
    v.onerror = next; v.onplaying = () => { if (cur !== f) return; if (v.videoWidth && v.videoHeight) fit(f, v.videoWidth / v.videoHeight);
      if (vtex) vtex.dispose(); vtex = new T.VideoTexture(v); vtex.encoding = T.sRGBEncoding; vtex.minFilter = vtex.magFilter = T.LinearFilter; vtex.generateMipmaps = false; crop(vtex, f);
      f.live = true; f.pm.map = vtex; f.pm.color.set(0xffffff); f.pm.needsUpdate = true; }; next(); };
  const pick = p => { let b = null, bd = 1e9; for (const f of WORKS) { const d = Math.hypot(p.x - f.wx, p.z - f.wz); if (d < bd) { bd = d; b = f; } } if (b && b !== cur && (!cur || bd + .6 < Math.hypot(p.x - cur.wx, p.z - cur.wz))) play(b); };
  const stopVideo = () => drop();

  /* ---------- api for game.js ---------- */
  let alive = true, inside = false;
  const holds = (x, z) => x > R.x0 - .7 && x < R.x1 + .7 && z > R.z0 - .7 && z < R.z1 + .7;
  const fade = () => { const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;z-index:26;background:#10110E;pointer-events:none;transition:opacity .4s'; box.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 480); };
  return window._jlPress = {
    get inside() { return inside; },
    holds,
    near: p => { if (p.y > 1.2) return null; if (!inside && Math.abs(p.z - GD.z) < 1.5 && p.x > GD.x - 2.4 && p.x < GD.x + .5) return 'press'; if (inside && Math.abs(p.x - RX) < 1.5 && p.z > R.z1 - 2.4) return 'pressout'; return null; },
    label: n => n === 'press' ? 'ENTER PRESS.EXE' : '← BACK TO GALLERY',
    act: n => { fade(); if (n === 'press') { if (!built) build(); inside = true; return SPAWN_IN; } inside = false; stopVideo(); return SPAWN_OUT; },
    tick: p => { const h = holds(p.x, p.z); if (h !== inside) { inside = h; if (h) { if (!built) build(); } else stopVideo(); } if (inside && WORKS.length) pick(p); },
    debug: { R, GD, WORKS, get playing() { return !!(cur && cur.live && vid && !vid.paused && vid.readyState > 1); }, get videos() { return vid ? 1 : 0; } },
    dispose: () => { alive = false; stopVideo(); own.forEach(o => { if (o.parent) o.parent.remove(o); if (o.geometry) o.geometry.dispose(); o.traverse && o.traverse(c => { if (c !== o && c.geometry) c.geometry.dispose(); }); }); mats.forEach(m => m.dispose()); texs.forEach(t => t.dispose()); if (vtex) vtex.dispose(); }
  };
};

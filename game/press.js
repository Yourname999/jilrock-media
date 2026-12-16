/* JILROCK OS · PRESS.EXE · press room in the main hall's own style, reached through a door on the gallery east wall. Everything hangs on the walls in the hall's film-window frames. The videos are played by game.js's own pool (same as the hall): this file only
   registers them as works (ctx.P). Doors open by themselves and walking through one moves the visitor, no button.
   Loaded by game.js; heavy things (manifest, stills, the single video) load only on first entry; video stops on exit. */
window.JLPress = function (ctx) {
  const T = THREE, sc = ctx.sc, COL = ctx.COL, CAMSOLID = ctx.CAMSOLID, base = ctx.base || '', CDN = ctx.CDN || '', box = ctx.box;
  const ANI = ctx.ANI || 4, WH = 7;
  /* room footprint: built right behind the hall's east wall (x = 16..16.6), which is the room's own west wall; no level change */
  const R = { x0: 16.6, x1: 32, z0: -19.8, z1: -6.2 }, RX = (R.x0 + R.x1) / 2, RZ = (R.z0 + R.z1) / 2;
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
  const portal = () => { const PG = ctx.PG || { hw: 4, h: 6.3 }, PV = ctx.PV || 1, hw = PG.hw, h = PG.h;
    /* local frame: x along the wall, y up, +z out of the wall; the room side carries the way-back title on the band,
       variant 2 (a wide window in the wall) also gets flat grey pilasters with a light and a dark bevel line on both faces */
    [1, -1].forEach(side => { const g = add(new T.Group()); g.position.set(GD.x + .3 - side * .31, 0, GD.z); g.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
      if (side < 0) plane(tbar('▣ C:\\JILROCK\\GALLERY', 2 * hw + 1, .58, 1), 2 * hw + 1, .58, 0, 6.65, .05, g);
    });
    /* variant 2, a wide window in the wall: one solid frame (two jambs and a header in a single piece) that wraps the wall end,
       flush with the navy band above it on both faces, with an ink outline */
    if (PV === 2) { const F = .5, H = WH - .68, D = .67, sh = new T.Shape(); [[-hw - F, 0], [-hw - F, H], [hw + F, H], [hw + F, 0], [hw, 0], [hw, H - F], [-hw, H - F], [-hw, 0]].forEach((q, k) => k ? sh.lineTo(q[0], q[1]) : sh.moveTo(q[0], q[1]));
      const g = new T.ExtrudeGeometry(sh, { depth: D, bevelEnabled: false }); g.translate(0, 0, -D / 2); const o = mesh(g, lam(0xD6D6CB), GD.x + .3, 0, GD.z, Math.PI / 2); o.add(new T.LineSegments(new T.EdgesGeometry(g, 30), inkL));
      /* the same ink skirting as the walls, wrapped around the foot of each jamb */
      const sk = bas(0x10110E); [-1, 1].forEach(q => mesh(new T.BoxGeometry(D + .05, .125, F + .05), sk, GD.x + .3, .0625, GD.z + q * (hw + F / 2))); } };
  portal();

  /* ---------- the room (built on first entry) ----------
     Same look as the main hall: open sky, the world grid as the floor, ivory walls with a navy top band and ink skirting,
     navy window title bars, film-window frames on the walls. */
  let built = false, man = null; const WORKS = [];
  const resolve = s => { s = s.replace('{CDN}', CDN); return /^(https?:|\/|blob:|data:)/.test(s) ? s : base + s; };
  const ld = new T.TextureLoader();
  const texture=(url,ok,progress,fail)=>ld.load(url,ok,progress,err=>{
    const next=ctx.alternate?.(url);
    if(alive&&next)ld.load(next,ok,progress,fail);
    else fail?.(err);
  });
  // Prime one newly created texture per frame before the camera turns through the door.
  const uploads=[];
  function upload(){
    if(!alive)return;
    const texture=uploads.shift();ctx.prepareTexture?.(texture);
    if(uploads.length)requestAnimationFrame(upload);
  }
  function prime(texture){
    if(!uploads.length)requestAnimationFrame(upload);
    uploads.push(texture);
  }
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
    mats.push(ch.material); g.add(ch);prime(ch.material.map);
    const pm = new T.MeshBasicMaterial({ color: 0x10110E }); mats.push(pm); const pic = new T.Mesh(new T.PlaneGeometry(w, h), pm); pic.position.set(0, -TB / 2, .006); pic.userData.art = true; g.add(pic);
    return { g, pic, pm, w, h, wx: x + Math.sin(ry) * 2.2, wz: z + Math.cos(ry) * 2.2 };
  };
  const still = (f, src) => texture(resolve(src), t => { if (!alive) { t.dispose(); return; } t.encoding = T.sRGBEncoding; t.anisotropy = ANI; crop(t, f); texs.push(t); prime(t); f.poster = t; f.pm.map = t; f.pm.color.set(0xffffff); f.pm.needsUpdate = true;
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
  };
  let loading=false,failed=false;
  const retry=document.createElement('button');retry.hidden=true;retry.textContent='Retry PRESS media';retry.style.cssText='position:absolute;top:32%;left:50%;transform:translateX(-50%);z-index:10;padding:8px;background:silver;color:black;border:2px outset white';box.appendChild(retry);
  const controller=new AbortController();
  const load=async()=>{
    if(loading||man||!alive)return;loading=true;retry.hidden=true;
    try{
      const r=await (ctx.fileData||fetch)(base+'press/manifest.json',{signal:controller.signal});if(!r.ok)throw Error();
      const m=await r.json();if(!alive)return;
      if(!Array.isArray(m.works)||!m.works.every(w=>w?.w&&w.h&&w.poster))throw Error();
      man=m;fillWorks();failed=false;
    }catch{if(alive){failed=true;retry.hidden=false;}}finally{loading=false;}
  };
  retry.onclick=load;
  /* works on the walls. wall n|s|e|w, x = offset along the wall from its middle, w/h = real pixel size, size = picture height (m), y = centre height.
     A work with src is registered in the game's own list of works (ctx.P): the hall's video pool buffers and plays it. Without src it is a still. */
  const fillWorks = () => {
    const WL = { n: [RX, R.z0, 0, 1, 0], s: [RX, R.z1, Math.PI, 1, 0], e: [R.x1, RZ, -Math.PI / 2, 0, 1], w: [R.x0, RZ, Math.PI / 2, 0, 1] };
    let k=0;
    const addNext=()=>{
      if(!alive||k>=man.works.length)return;
      const w=man.works[k]; const d = WL[w.wall] || WL.n, ry = d[2], o = w.x || 0, h = w.size || 2.4, pw = w.width || h * w.w / w.h, f = frame(d[0] + d[3] * o, (w.y || 3.05), d[1] + d[4] * o, ry, pw, h, w.caption, w.num);
      f.zoom = w.zoom; f.focus = w.focus; f.fixed = !!w.width; if (w.poster) still(f, w.poster); WORKS.push(f);
      if (w.src && ctx.P) { const vd = w.view || 2.4, a = { room: 1, w: { k: 'press' + k, t: w.caption }, m: f.g, fx: f.g.position.x + Math.sin(ry) * vd, fz: f.g.position.z + Math.cos(ry) * vd, url: resolve([].concat(w.src)[0]), vw: pw, vh: h, vy: -TB / 2, zoom: w.zoom, focus: w.focus }; f.art = a; ctx.P.push(a); }
      if(++k<man.works.length)requestAnimationFrame(addNext);
    };
    addNext();
  };
  // Four desktop icons. Their bases stay square to the floor grid.
  let toys;
  function buildEditions(){
    toys=[];
    const ink=bas(0x10111a),white=bas(0xfafaf1),steel=lam(0xa5a8ae),paper=lam(0xd6d6cb),
      navy=bas(0x000660),blue=bas(0x183bff),lime=bas(0xc8ff16),aqua=bas(0x00caca),red=bas(0xff382f);
    const part=(g,m,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,0,g);
    function stand(dx,dz,name){
      const x=RX+dx,z=RZ+dz,base=add(new T.Group());base.position.set(x,0,z);
      ebx(1.1,.8,1.1,paper,0,.4,0,base);
      const label=ctex(384,104,c=>{
        c.fillStyle='#10110e';c.fillRect(0,0,384,104);c.fillStyle='white';c.fillRect(5,5,374,94);
        c.fillStyle='#10110e';c.font='900 44px Archivo, sans-serif';c.textAlign='center';c.textBaseline='middle';
        c.fillText(name,192,54,354);
      });
      for(const a of [0,Math.PI/2,Math.PI,-Math.PI/2])
        plane(label,.96,.26,.56*Math.sin(a),.52,.56*Math.cos(a),base).rotation.y=a;
      COL.push([x-.55,x+.55,z-.55,z+.55,.8]);
      const g=add(new T.Group(),base);g.name=name;g.position.y=1.96;
      toys.push(g);return g;
    }
    // Compact camera with stepped lens, flash, viewfinder and shutter.
    const cam=stand(-4.8,-3.8,'CAMERA.EXE');
    ebx(1.27,.77,.46,steel,0,0,0,cam);
    part(cam,ink,0,-.08,0,1.29,.47,.48);
    ebx(.44,.15,.34,paper,-.06,.46,0,cam);
    part(cam,navy,-.06,.46,.18,.27,.085,.03);
    part(cam,red,-.43,.44,0,.19,.1,.22);
    part(cam,white,.405,.266,.24,.32,.13,.04);
    part(cam,navy,.02,0,-.25,.82,.53,.05);
    part(cam,aqua,.02,0,-.28,.71,.42,.02);
    for(const [r,z,m] of [[.34,.25,ink],[.305,.32,steel],[.265,.39,ink],[.208,.41,navy],[.155,.43,blue]]){
      mesh(new T.CylinderGeometry(r,r,.08,16),m,.025,-.045,z,0,cam).rotation.x=Math.PI/2;
    }
    part(cam,white,-.04,.03,.48,.094,.094,.02);
    // Classic movie clapper with striped hinged top and a play glyph.
    const film=stand(4.8,-3.8,'MOVIE.AVI');
    ebx(1.24,.81,.17,ink,0,-.13,0,film);
    const lid=add(new T.Group(),film);lid.position.set(-.62,.39,0);lid.rotation.z=.27;
    ebx(1.24,.18,.18,ink,.62,0,0,lid);
    for(let i=0;i<5;i++){
      part(lid,white,.114+i*.25,0,0,.114,.178,.19).rotation.z=-.36;
      part(film,white,-.51+i*.25,.18,0,.114,.178,.19).rotation.z=.36;
    }
    for(const sign of [-1,1]){
      part(film,navy,0,-.22,sign*.09,1.13,.53,.015);
      const play=new T.Shape();play.moveTo(-.12,-.18);play.lineTo(.19,0);play.lineTo(-.12,.18);play.closePath();
      mesh(new T.ExtrudeGeometry(play,{depth:.025,bevelEnabled:false}),lime,0,-.22,sign*.1,sign<0?Math.PI:0,film);
    }
    // Folded newspaper styled as a Windows document icon.
    const news=stand(-4.8,3.8,'NEWS.DOC');
    ebx(.93,1.13,.145,steel,-.067,-.045,0,news);
    ebx(.96,1.16,.12,white,.03,.03,.068,news);
    for(const sign of [-1,1]){
      const sheet=add(new T.Group(),news);sheet.rotation.y=sign<0?Math.PI:0;sheet.position.set(sign>0?.03:-.065,sign>0?.03:-.045,sign>0?.133:-.08);
      part(sheet,navy,0,.409,0,.86,.195,.013);
      for(let i=0;i<3;i++)part(sheet,white,.206+i*.087,.41,.012,.06,.065,.014);
      part(sheet,aqua,-.22,.061,0,.414,.36,.018);
      part(sheet,navy,-.22,-.073,.013,.414,.092,.014);
      part(sheet,lime,-.29,.109,.014,.126,.126,.018);
      for(let i=0;i<5;i++)part(sheet,ink,.235,.22-i*.078,0,.37,.035,.02);
      for(let i=0;i<4;i++)part(sheet,ink,0,-.199-i*.085,0,i===3?.61:.856,.036,.02);
    }
    // Printer with a page in the feed and a colour proof on the tray.
    const print=stand(4.8,3.8,'PRINT.EXE');
    ebx(1.25,.46,.8,paper,0,-.147,0,print);
    ebx(1.07,.135,.55,steel,0,.15,-.08,print);
    part(print,ink,0,.218,-.19,.92,.02,.095);
    ebx(.78,.58,.028,white,0,.499,-.19,print);
    for(let i=0;i<4;i++)part(print,navy,-.052,.674-.093*i,-.17,i===0?.37:.52,i===0?.06:.023,.013);
    part(print,ink,0,-.19,.41,1.02,.151,.03);
    part(print,lime,.45,-.008,.41,.108,.059,.03);
    part(print,steel,0,-.29,.62,.93,.055,.58);
    part(print,white,0,-.244,.658,.78,.029,.607);
    for(const [i,m] of [blue,aqua,red,lime].entries())part(print,m,-.24+i*.16,-.222,.697,.128,.013,.28);
    for(const g of toys)ctx.batchGroup?.(g);
  }
  function editionsTick(pos){
    const t=Date.now()*.001;
    for(const [i,g] of toys.entries()){
      const a=g.parent.position,d=Math.hypot(pos.x-a.x,pos.z-a.z);
      g.parent.visible=d<24;
      if(!g.parent.visible)continue;
      const up=Math.min(1,Math.max(0,(1.52-d)*1.95))*Math.min(1,Math.max(0,(pos.y-.1)*1.9));
      g.position.y=1.96+.065*Math.sin(t*1.5+i)+up*1.95;
      g.rotation.y=Math.atan2(RX-a.x,RZ-a.z)+.33*Math.sin(t*.58+i)+up*.86;
    }
  }

  /* ---------- api for game.js ---------- */
  let alive = true, inside = false;
  const holds = (x, z) => x > R.x0 - 1.3 && x < R.x1 + .7 && z > R.z0 - .7 && z < R.z1 + .7;
  const fade = () => { const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;z-index:26;background:#10110E;pointer-events:none;transition:opacity .4s'; box.appendChild(f); requestAnimationFrame(() => requestAnimationFrame(() => { f.style.opacity = 0; })); setTimeout(() => f.remove(), 480); };
  build();
  return window._jlPress = {ready:built,
    get inside() { return inside; },
    holds, near: () => null, label: () => '', act: () => null,
    /* every frame: doors swing, and walking through one returns where the visitor goes ({x, z, r, yaw}) */
    /* every frame: the room is built when the visitor comes near, and the door swings open by itself */
    tick: p => { const dd = Math.hypot(p.x - GD.x, p.z - GD.z); inside=p.x>R.x0&&holds(p.x,p.z);const near=dd<=6||inside;
      if(near&&!failed&&!loading&&!man)load();
      if(near&&!toys)buildEditions();if(toys)editionsTick(p);
      const hide=!failed||!near;if(retry.hidden!==hide)retry.hidden=hide; return null; },
    debug: { R, GD, WORKS },
    dispose: () => { alive = false;controller.abort();retry.remove(); own.forEach(o => { if (o.parent) o.parent.remove(o); o.traverse && o.traverse(c => { if (c.geometry) c.geometry.dispose(); }); }); mats.forEach(m => m.dispose()); texs.forEach(t => t.dispose()); }
  };
};

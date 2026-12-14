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
  // Small physical editions of the projects. The viewing lanes to the five
  // screens stay open. Build on approach; no second decoder for the model.
  let toys;
  function buildEditions(){
    const ink=bas(0x141622),paper=lam(0xd6d6cb),white=bas(0xeeeeE4),asphalt=lam(0x3a4050),
      glass=bas(0x1b2c4c),al=lam(0x999fa7),green=lam(0x31d24d),neon=bas(0xc8ff16),
      red=bas(0xff5047),cream=bas(0xffdc89),blue=bas(0x1433b2);
    const small=(g,w,h,d,m,x,y,z)=>mesh(new T.BoxGeometry(w,h,d),m,x,y,z,0,g);
    const flat=(g,w,h,m,x,y,z)=>mesh(new T.PlaneGeometry(w,h),m,x,y,z,0,g);
    const label=(name,w,h,bg,fg)=>{
      const mat=new T.MeshBasicMaterial({map:plate(name,w,h,bg,fg)});
      mats.push(mat);return mat;
    };
    const pedestal=(x,z,rot,name,w)=>{
      const g=add(new T.Group());g.position.set(x,0,z);
      ebx(w,.82,w,paper,0,.41,0,g);small(g,w+.02,.075,w+.02,ink,0,.046,0);
      const m=label(name,w*.89,.245,'#EEEEE4','#10110E');
      for(const side of [0,Math.PI/2,Math.PI,-Math.PI/2])
        flat(g,w*.89,.245,m,Math.sin(side)*(w*.5+.006),.59,Math.cos(side)*(w*.5+.006)).rotation.y=side;
      COL.push([x-w/2,x+w/2,z-w/2,z+w/2,.82]);
      const body=add(new T.Group(),g);
      body.rotation.y=rot;
      return body;
    };
    const bot=pedestal(29.94,-8.34,-2.04,'PIZZA_DRONE',1.16);
    const ring=(r,h,m,x,y,z)=>{const a=mesh(new T.CylinderGeometry(r,r,h,24),m,x,y,z,0,bot);a.rotation.x=Math.PI/2;return a;};
    const casing=mesh(new T.SphereGeometry(.595,28,18),green,0,0,0,0,bot);
    casing.scale.z=.89;
    // Flatten the sensor surround against the curved shell. The four
    // inlaid green ports follow the cross on the actual pizza delivery prop.
    for(const s of [-1,1]){
      ring(.562,.042,ink,0,0,s*.178);
      ring(.55,.013,al,0,0,s*.208);
      const bezel=ring(.52,.055,green,0,0,s*.264);
      const face=ring(.492,.014,green,0,0,s*.404);
      const depth=s*.498;
      for(const turn of [-1,1])small(bot,.82,.193,.058,ink,0,0,depth).rotation.z=turn*.64;
      for(const a of [-1,1])for(const b of [-1,1]){
        const x=a*.335,y=b*.245;
        ring(.121,.07,ink,x,y,depth);
        ring(.085,.018,asphalt,x,y,depth+s*.041);
        ring(.072,.012,green,x,y,depth+s*.055);
        ring(.014,.014,neon,x-.024,y+.026,depth+s*.068);
      }
      ring(.208,.06,ink,0,0,depth+s*.01);
      ring(.103,.01,glass,0,0,depth+s*.047);
      ring(.065,.012,ink,0,0,depth+s*.057);
      ring(.019,.014,white,-.026,.026,depth+s*.067);
      for(let i=-1;i<2;i++)ring(.012,.02,i===1?red:ink,.437,i*.053,s*.419);
    }
    const word=label('DELIVERY',.37,.087,'#22ab47','#ffffff');
    flat(bot,.37,.087,word,0,.354,.423);
    for(const s of [-1,1]){small(bot,.037,.19,.045,ink,s*.28,-.53,0);small(bot,.085,.105,.084,al,s*.28,-.601,0);}
    ebx(.788,.115,.73,white,0,-.668,.04,bot);
    small(bot,.795,.024,.74,red,0,-.654,.04);
    small(bot,.12,.049,.015,blue,0,-.665,.416);
    const town=pedestal(18.65,-16.47,.83,'SHIBUYA_2023',1.36);
    ebx(1.66,.115,1.45,asphalt,0,0,0,town);small(town,1.59,.049,.67,al,0,.073,-.35);
    for(let j=0;j<8;j++)small(town,.069,.01,.45,white,-.49+.107*j,.062,.418).rotation.y=-.24;
    for(const s of [-1,1]){
      small(town,.29,.008,.018,cream,s*.602,.062,.278);
      small(town,.31,.18,.47,asphalt,s*.61,.214,-.40);
      const x=.68*s;
      small(town,.30,s===1?1.105:.883,.49,glass,x,s===1?.649:.536,-.34);
      for(let j=0;j<(s===1?6:5);j++){
        small(town,.31,.015,.51,al,x,.21+.146*j,-.34);
        for(let k=0;k<3;k++)small(town,.059,.069,.012,(k+j)%3===1?cream:blue,x-.093+.093*k,.28+.146*j,-.088);
      }
      const car=add(new T.Group(),town);car.position.set(.604*s,.119,s===1?.488:.136);car.rotation.y=s<0?Math.PI:0;
      for(const x of [-.071,.071])for(const z of [-.067,.067])small(car,.056,.048,.025,ink,x,-.028,z);
      small(car,.25,.066,.145,s===1?cream:red,0,.003,0);
      small(car,.148,.049,.122,glass,-.011,.057,0);
      small(car,.124,.009,.113,white,-.018,.086,0);
    }
    ebx(1.14,1.27,.42,al,0,.734,-.275,town);
    small(town,1.185,.84,.495,glass,0,.905,-.243);
    for(let i=0;i<5;i++){
      small(town,1.195,.026,.508,asphalt,0,.61+.148*i,-.243);
      for(let j=-1;j<=1;j++)small(town,.016,.076,.092,cream,-.606,.66+.148*i,-.24+j*.15);
    }
    small(town,.44,.135,.33,asphalt,.175,1.425,-.27);
    small(town,.014,.28,.014,ink,.289,1.58,-.221);
    small(town,.027,.027,.027,red,.289,1.73,-.221);
    for(let j=0;j<7;j++)small(town,.132,.264,.1,j%2?cream:white,(j-3)*.155,.238,-.052);
    small(town,1.18,.112,.107,red,0,.414,-.023);
    flat(town,.52,.10,label('SHIBUYA',.52,.10,'#ff5047','#ffffff'),0,.414,.037);
    ebx(1.28,.69,.085,ink,0,.869,.059,town);
    const map=new T.MeshBasicMaterial({color:0x252597});mats.push(map);
    flat(town,1.22,.627,map,0,.869,.105);
    texture(resolve('press/video/plate-6658.jpg'),t=>{
      if(!alive){t.dispose();return;}
      t.encoding=T.sRGBEncoding;t.repeat.set(.285,.295);t.offset.set(.38,.495);t.anisotropy=ANI;
      texs.push(t);map.color.set(0xffffff);map.map=t;map.needsUpdate=true;
    });
    for(const g of [bot,town])ctx.batchGroup?.(g);
    toys=[bot,town];
  }
  function editionsTick(pos){
    if(!toys)return;
    const t=Date.now()*.001;
    for(let i=0;i<2;i++){
      const g=toys[i],a=g.parent.position;
      const d=Math.hypot(pos.x-a.x,pos.z-a.z);
      g.parent.visible=d<24;
      if(!g.parent.visible)continue;
      const up=Math.min(1,Math.max(0,(1.52-d)*1.95))*Math.min(1,Math.max(0,(pos.y-.10)*1.9));
      g.position.y=(i?1.11:1.96)+Math.sin(t*1.62+i)*.06+up*1.95;
      g.rotation.y=(i?.57:-2.12)+Math.sin(.48*t)*(i?.39:.53)+up*.86;
      g.rotation.z=i?0:.064*Math.sin(t*1.35);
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

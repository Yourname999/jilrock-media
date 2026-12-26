/* JILROCK OS · GALLERY.EXE · winter courtyard gallery with a rigged character (three r128 global build) */
window.JLGame = function (o) {
  const T = THREE, box = o.box, W = o.W, CDN = o.CDN, q = s => box.querySelector(s);
  if(q('.gk'))q('.gk').style.display='none';
  const cv = q('canvas'), hint = q('.gh'), btn = q('.go2'), jb = q('.gj'), joy = q('.joy'), knob = joy.firstElementChild;
  let alive = true, gv = null; const offs = [];
  // The script can load from the pinned mirror while an individual model,
  // note or texture returns an error. Fail over per file, not just on startup.
  const mirror=o.base?.startsWith('https://cdn.jsdelivr.net/gh/yourname999/jilrock-media@')
    ?'https://yourname999.github.io/jilrock-media/game/':'';
  const edition=window.JLGame.edition||o.base;
  const alternate=url=>{
    if(!mirror||!url)return null;
    for(const root of [o.base,edition])if(url.startsWith(root)&&root!==mirror)return mirror+url.slice(root.length);
    return null;
  };
  async function fileData(url,options){
    try{
      const res=await fetch(url,options);
      if(res.ok)return res;
      throw Error('Gallery asset HTTP '+res.status);
    }catch(err){
      const next=alternate(url);
      if(!next||!alive||options?.signal?.aborted)throw err;
      const res=await fetch(next,options);
      if(!res.ok)throw Error('Gallery asset HTTP '+res.status);
      return res;
    }
  }
  function loadModel(path,onProgress){
    return new Promise((resolve,reject)=>{
      const loader=new T.GLTFLoader(),url=o.base+path;
      loader.load(url,resolve,onProgress,err=>{
        const next=alternate(url);
        if(alive&&next)loader.load(next,resolve,onProgress,reject);
        else reject(err);
      });
    });
  }
  let minimized=false;
  const on = (el, ev, fn, opt) => {
    const handler=(el===window||el===document)&&/^(key|mouse|pointer|touch|wheel|click)/.test(ev)&&ev!=='pointerlockchange'
      ? function(event){if(!minimized)return fn.call(this,event);} : fn;
    el.addEventListener(ev,handler,opt);offs.push(()=>el.removeEventListener(ev,handler,opt));
  };
  const INK = 0x10110E, IVORY = 0xEEEEE4, LIME = 0xC8FF16;
  const isMob = innerWidth < 760 || 'ontouchstart' in window, DESK = !isMob && matchMedia('(pointer:fine)').matches, KE = DESK ? '[E] ' : '';
  let locked = false, lookAt = 0, FLF = ''; const LS = DESK ? .72 : 1, BS = DESK ? .6 : 1;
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
  /* ---------- 01 CRYSTAL PRISM glass (shots/r5/glassShaderLab preset 1) ----------
     One back-buffer grab + one back-face normal pass per frame, shared by every glass mesh.
     Real meshes keep a plain Lambert stand-in (wire mode, PHOTO.EXE, wall cut-aways, no-WebGL fallback);
     while glass is live the stand-in is hidden and a proxy with the same geometry draws the refraction on top. */
  const GLS = (() => {
    const lite = isMob || WEAK, list = [], seen = new WeakSet(), gsc = new T.Scene(); gsc.autoUpdate = false;
    let on = JT.glass !== 0, mode = JT.glass === 'fbo' ? 'fbo' : 'copy', backRT = null, sceneRT = null, grabTex = null, tw = 0, th = 0, envRT = null, cubeCam = null, envFace = -1, envRuns = 0, frames = 0, checked = 0, lastN = 0;
    const U = { tScene: { value: null }, tBack: { value: null }, tEnv: { value: null }, uVp: { value: new T.Vector4() }, uProj: { value: new T.Matrix4() }, uFar: { value: 200 }, uEnv: { value: 0 }, uFogC: { value: sc.fog.color }, uFog: { value: new T.Vector2(sc.fog.near, sc.fog.far) } };
    const VERT = 'varying vec3 vVP; varying vec3 vN; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vVP = mv.xyz; vN = normalMatrix * normal; gl_Position = projectionMatrix * mv; }';
    const FRAG = `
      #define LOOP ${lite ? 4 : 10}
      uniform sampler2D tScene, tBack; uniform samplerCube tEnv; uniform vec4 uVp; uniform mat4 uProj; uniform float uFar, uEnv; uniform vec3 uTint, uFogC; uniform vec2 uFog;
      varying vec3 vVP; varying vec3 vN;
      vec3 scene(vec3 p){ vec4 c = uProj * vec4(p,1.); vec2 uv = clamp(c.xy / max(c.w, .0001) * .5 + .5, .002, .998); return sRGBToLinear(texture2D(tScene, uv)).rgb; }
      float box(vec2 p, vec2 c, vec2 hs){ vec2 q = smoothstep(hs, hs * .55, abs(p - c)); return q.x * q.y; }
      float softbox(vec3 d){ float s = 0.;
        if (d.y > .05){ vec2 p = d.xz / d.y; s += box(p, vec2(-.7,.5), vec2(.22,1.5)) + box(p, vec2(1.0,-.2), vec2(1.3,.16)); }
        if (d.z > .05){ vec2 p = d.xy / d.z; s += .8 * box(p, vec2(.5,.75), vec2(.75,.4)); }
        return s; }
      void main(){
        vec3 V = normalize(vVP), N = normalize(vN); if (!gl_FrontFacing) N = -N;
        float ndv = clamp(dot(-V, N), 0., 1.);
        vec2 uv = (gl_FragCoord.xy - uVp.xy) / uVp.zw; vec4 bk = texture2D(tBack, uv);
        vec3 Nb = vec3(bk.rg * 2. - 1., 0.); Nb.z = -sqrt(max(0., 1. - dot(Nb.xy, Nb.xy)));
        float thick = clamp((bk.b + bk.a / 255.) * uFar + vVP.z, 0., 2.);
        vec3 Nr = normalize(mix(N, -Nb, .38));
        float travel = .4 + thick * 1.1;
        float jit = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056,.00583715)))) - .5;
        vec3 acc = vec3(0.);
        for (int i = 0; i < LOOP; i++){
          float io = 1.22 + ((float(i) + .5 + jit * .6) / float(LOOP) - .5) * .05;
          acc.r += scene(vVP + refract(V, Nr, 1. / (io - .06)) * travel).r;
          acc.g += scene(vVP + refract(V, Nr, 1. / io) * travel).g;
          acc.b += scene(vVP + refract(V, Nr, 1. / (io + .06)) * travel).b; }
        vec3 tr = acc / float(LOOP); tr = mix(vec3(dot(tr, vec3(.2125,.7154,.0721))), tr, 1.15);
        tr *= pow(uTint, vec3(.2 * (.35 + thick)));
        vec3 Rw = (vec4(reflect(V, N), 0.) * viewMatrix).xyz;
        vec3 env = textureCube(tEnv, Rw).rgb * uEnv + softbox(Rw) * 2.4;
        float fr = .05 + .95 * pow(1. - ndv, 4.);
        vec3 col = mix(tr, env, fr);
        vec3 L1 = normalize(vec3(.45,.8,.5)), L2 = normalize(vec3(-.6,.35,.7));
        col += 1.6 * (pow(max(dot(N, normalize(L1 - V)), 0.), 240.) + .5 * pow(max(dot(N, normalize(L2 - V)), 0.), 144.));
        col += pow(1. - ndv, 3.4) * .38;
        col = mix(col * 1.02, uFogC, smoothstep(uFog.x, uFog.y, -vVP.z));
        gl_FragColor = linearToOutputTexel(vec4(col, 1.));
      }`;
    const _F = new Map(), _G = new Map();
    /* stand-in material: what the mesh wears whenever the glass pass is off */
    const fall = tint => { let m = _F.get(tint); if (!m) { m = new T.MeshLambertMaterial({ color: tint, transparent: true, opacity: .8 }); m.userData.glassTint = tint; _F.set(tint, m); } return m; };
    const gmat = tint => { let m = _G.get(tint); if (!m) { m = new T.ShaderMaterial({ uniforms: Object.assign({}, U, { uTint: { value: new T.Color(tint).convertSRGBToLinear() } }), vertexShader: VERT, fragmentShader: FRAG }); _G.set(tint, m); } return m; };
    const backMat = new T.ShaderMaterial({ side: T.BackSide, uniforms: { uFar: U.uFar },
      vertexShader: 'varying vec3 vN; varying float vZ; void main(){ vec4 mv = modelViewMatrix * vec4(position,1.); vN = normalMatrix * normal; vZ = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform float uFar; varying vec3 vN; varying float vZ; void main(){ vec3 n = normalize(vN); float d = clamp(vZ / uFar, 0., .9999) * 255.; gl_FragColor = vec4(n.xy * .5 + .5, floor(d) / 255., fract(d)); }' });
    /* rounded box: the BoxGeometry silhouette with a smooth bevel that catches light */
    const box = (w, h, d, r) => { const S = 8, c = 3, g = new T.BoxGeometry(w, h, d, S, S, S), P = g.attributes.position, Nn = g.attributes.normal, hs = [w / 2, h / 2, d / 2], v = [0, 0, 0], q = [0, 0, 0];
      for (let i = 0; i < P.count; i++) { v[0] = P.getX(i); v[1] = P.getY(i); v[2] = P.getZ(i);
        for (let a = 0; a < 3; a++) { const H = hs[a], inner = H - r, u = v[a] / H, e = (1 - Math.abs(u)) * S / 2, sg = Math.sign(u);
          if (e < c) { q[a] = sg * inner; v[a] = sg * (inner + r * Math.tan((1 - e / c) * Math.PI / 4)); } else { v[a] = sg * inner * (S / 2 - e) / (S / 2 - c); q[a] = v[a]; } }
        let nx = v[0] - q[0], ny = v[1] - q[1], nz = v[2] - q[2]; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        P.setXYZ(i, q[0] + nx * r, q[1] + ny * r, q[2] + nz * r); Nn.setXYZ(i, nx, ny, nz); }
      return g; };
    /* skateboard deck: the old ply stack's plan shape, kicks and concave as one closed smooth shell (same top and bottom heights) */
    const deckGeo = () => { const L = 1.18, Wd = .34, r = Wd * .49, h = L / 2 - r, tk = .038, nx = lite ? 44 : 72, ny = lite ? 8 : 10, M = ny * 2, pos = [], idx = [];
      for (let i = 0; i <= nx; i++) { const z = (L / 2) * Math.sin((i / nx * 2 - 1) * Math.PI / 2), az = Math.abs(z), wz = az <= h ? r : Math.sqrt(Math.max(0, r * r - (az - h) * (az - h))), tz = Math.sqrt(Math.max(0, 1 - Math.pow(1 - wz / r, 6)));
        for (let k = 0; k < M; k++) { const top = k <= ny, s = top ? -1 + 2 * k / ny : 1 - 2 * (k - ny) / ny, vv = Math.sin(s * Math.PI / 2), x = vv * wz, prof = Math.sqrt(Math.max(0, 1 - Math.pow(Math.abs(vv), 6))) * tz;
          pos.push(x, Math.max(0, az - .39) * .46 + .32 * x * x + (top ? 1 : -1) * tk / 2 * prof, z); } }
      for (let i = 0; i < nx; i++) for (let k = 0; k < M; k++) { const a = i * M + k, b = i * M + (k + 1) % M, c = (i + 1) * M + k, d = (i + 1) * M + (k + 1) % M; idx.push(a, b, c, b, d, c); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      const mid = Math.round(nx / 2) * M + ny / 2; if (g.attributes.normal.getY(mid) < 0) { for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; } g.setIndex(idx); g.computeVertexNormals(); }
      return g; };
    /* register every mesh under root that wears a stand-in material (call after batchGroup / clone) */
    const scan = root => root.traverse(m => { const t = m.isMesh && m.material && m.material.userData ? m.material.userData.glassTint : null; if (t == null || seen.has(m)) return; seen.add(m);
      const px = new T.Mesh(m.geometry, gmat(t)); px.matrixAutoUpdate = false; gsc.add(px); list.push({ m, px }); });
    const drop = root => root.traverse(m => { if (!seen.has(m)) return; seen.delete(m); const i = list.findIndex(e => e.m === m); if (i >= 0) { gsc.remove(list[i].px); list.splice(i, 1); } });
    const ensure = (w, h) => { if (w === tw && h === th) return; tw = w; th = h; [backRT, sceneRT, grabTex].forEach(q => q && q.dispose()); sceneRT = null;
      const s = lite ? .5 : 1; backRT = new T.WebGLRenderTarget(Math.max(2, Math.round(w * s)), Math.max(2, Math.round(h * s)), { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBAFormat, depthBuffer: true, stencilBuffer: false, generateMipmaps: false });
      grabTex = new T.DataTexture(null, w, h, T.RGBFormat); grabTex.minFilter = grabTex.magFilter = T.LinearFilter; grabTex.generateMipmaps = false; grabTex.needsUpdate = true; U.tBack.value = backRT.texture; };
    const fr = new T.Frustum(), pm = new T.Matrix4(), v2 = new T.Vector2(), backClear = new T.Color(.5, .5, 0), keepClear = new T.Color();
    const shown = m => { for (let q = m; q; q = q.parent) { if (!q.visible) return false; if (q === sc) return true; } return false; };
    const hideAll = h => { for (const e of list) { const mt = e.m.material; if (mt && !Array.isArray(mt)) mt.visible = !h; } };
    /* gallery reflections: one cube face per frame so the capture never shows up as a hitch; taken twice (early, then with the art loaded) */
    const envStep = () => { if (envFace < 0) return; try {
        if (!envRT) { envRT = new T.WebGLCubeRenderTarget(lite ? 128 : 256, { format: T.RGBFormat, generateMipmaps: false, minFilter: T.LinearFilter, magFilter: T.LinearFilter }); cubeCam = new T.CubeCamera(.6, 120, envRT); cubeCam.position.set(0, 3.4, 0); cubeCam.updateMatrixWorld(true); }
        hideAll(true); rd.setRenderTarget(envRT, envFace); rd.render(sc, cubeCam.children[envFace]); rd.setRenderTarget(null); hideAll(false);
        if (++envFace > 5) { envFace = -1; envRuns++; U.tEnv.value = envRT.texture; U.uEnv.value = 1; }
      } catch (e) { envFace = -1; envRuns = 9; rd.setRenderTarget(null); hideAll(false); } };
    const fail = () => { on = false; hideAll(false); };
    const draw = skip => {
      if (!on || skip || wireOn || !list.length) { lastN = 0; rd.render(sc, cam); return; }
      frames++; if ((frames === 20 && !envRuns) || (frames === 900 && envRuns === 1)) envFace = 0; envStep();
      sc.updateMatrixWorld(); if (cam.parent === null) cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert();
      fr.setFromProjectionMatrix(pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse));
      let n = 0;
      for (const e of list) { const m = e.m, mt = m.material, px = e.px; let g = !!mt && !Array.isArray(mt) && !mt.wireframe && shown(m);
        if (g) { px.matrixWorld.copy(m.matrixWorld); g = fr.intersectsObject(px); } px.visible = g; e.g = g; if (g) n++; }
      lastN = n;
      if (!n) { sc.autoUpdate = false; try { rd.render(sc, cam); } finally { sc.autoUpdate = true; } return; }
      for (const e of list) if (e.g) e.m.material.visible = false;
      try {
        rd.getDrawingBufferSize(v2); const W = v2.x, H = v2.y; ensure(W, H); U.uVp.value.set(0, 0, W, H); U.uProj.value.copy(cam.projectionMatrix);
        /* 1. back faces of the glass: normal xy + 16 bit depth */
        rd.getClearColor(keepClear); const ka = rd.getClearAlpha();
        rd.setRenderTarget(backRT); rd.setClearColor(backClear, 1); gsc.overrideMaterial = backMat; rd.render(gsc, cam); gsc.overrideMaterial = null; rd.setClearColor(keepClear, ka);
        /* 2. the gallery without glass */
        sc.autoUpdate = false;
        if (mode === 'fbo') { if (!sceneRT) sceneRT = new T.WebGLRenderTarget(W, H, { minFilter: T.LinearFilter, magFilter: T.LinearFilter, format: T.RGBFormat, encoding: T.sRGBEncoding }); rd.setRenderTarget(sceneRT); rd.render(sc, cam); U.tScene.value = sceneRT.texture; }
        rd.setRenderTarget(null); rd.render(sc, cam);
        if (mode !== 'fbo') { rd.copyFramebufferToTexture(v2.set(0, 0), grabTex); U.tScene.value = grabTex; }
        /* 3. glass on top, depth kept from step 2 */
        rd.autoClear = false; rd.render(gsc, cam);
      } catch (e) { fail(); }
      finally { rd.autoClear = true; sc.autoUpdate = true; gsc.overrideMaterial = null; for (const e of list) if (e.g) e.m.material.visible = true; }
      /* weak or odd drivers: if the shader did not link or GL complains, drop to the plain stand-ins for good */
      if (on && checked < 2 && frames > 2) { checked++; try { const gl = rd.getContext(); let bad = gl.getError() !== 0; _G.forEach(m => { const p = rd.properties.get(m), pr = p.currentProgram || p.program; if (pr && pr.diagnostics && pr.diagnostics.runnable === false) bad = true; }); if (bad) fail(); } catch (e) {} }
    };
    const dispose = () => { [backRT, sceneRT, grabTex, envRT].forEach(q => q && q.dispose()); _G.forEach(m => m.dispose()); backMat.dispose(); list.length = 0; };
    const bench = (n, skip) => { const gl = rd.getContext(), px = new Uint8Array(4); for (let i = 0; i < 6; i++) draw(skip); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); const t0 = performance.now(); for (let i = 0; i < n; i++) { draw(skip); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); } return +((performance.now() - t0) / n).toFixed(2); };
    const dbg = () => list.map(e => { const v = new T.Vector3(); e.m.getWorldPosition(v); return [+v.x.toFixed(2), +v.y.toFixed(2), +v.z.toFixed(2), e.g ? 1 : 0, shown(e.m) ? 1 : 0, e.m.material.wireframe ? 1 : 0, e.m.material.visible ? 1 : 0]; });
    return { fall, box, deckGeo, scan, drop, draw, dispose, lite, bench, dbg, info: () => ({ on, mode, lite, taps: lite ? 12 : 30, meshes: list.length, drawn: lastN, env: envRuns, size: [tw, th] }), set: q => { if (q.mode) { mode = q.mode; } if (q.on != null) on = !!q.on; } };
  })();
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
  let fsOn = false; const setFs = v => { fsOn = v;
    setOptions(false);
    if(v)box.appendChild(menuButton);else if(gt)gt.prepend(menuButton);
    if (gt) gt.style.display = v ? 'none' : ''; fsx.style.display = v ? 'block' : 'none'; clogTop(); const rq = box.requestFullscreen || box.webkitRequestFullscreen, ex = document.exitFullscreen || document.webkitExitFullscreen, cur = document.fullscreenElement || document.webkitFullscreenElement;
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
  const wallTrim = (x,z,w,d,par) => {
    const u = (wallN++) * .001, b = new T.Mesh(new T.BoxGeometry(w + .06 + u, .7, d + .06 + u), NAVY); b.position.set(x, WH - .33 + u / 2, z); (par || sc).add(b); const e = new T.Mesh(new T.BoxGeometry(w + .04 + u, .12 + u, d + .04 + u), bas(INK)); e.position.set(x, .06 + u / 2, z); (par || sc).add(e); return [b,e];
  };
  const wall = (x,z,w,d,solid=1,par) => [
    block(x,z,w,d,WH,0xD6D6CB,solid,0,par), ...wallTrim(x,z,w,d,par)
  ];
  wall(0, -HZ - .3, HX * 2 + 1.2, .6, 1, staticW); wall(0, HZ + .3, HX * 2 + 1.2, .6, 1, staticW); wall(-HX - .3, 0, .6, HZ * 2, 1, staticW);
  /* opening to the PRESS room in the east wall, centred at z = -10.5. Variant (JL_T.portal): 1 = Windows window, 2 = wide passage under the band, 3 = folder.
     hw = half width, h = height, tab = folder tab [z from, z to (relative), extra height] */
  const PV = JT.portal || 2, PZ = -10.5, PG = { hw: PV === 2 ? 4 : 6.5, h: 6.3, z: PZ, cols: PV === 3 ? [-2.2, 2.2] : [] };
  PG.cols.forEach(c => { const g = new T.BoxGeometry(.7, PG.h, .7), m = new T.Mesh(g, lam(0xD6D6CB)); m.position.set(HX + .3, PG.h / 2, PZ + c); m.add(new T.LineSegments(new T.EdgesGeometry(g), new T.LineBasicMaterial({ color: INK }))); sc.add(m); COL.push([HX - .05, HX + .65, PZ + c - .35, PZ + c + .35, PG.h]); });
  wall(HX + .3, (-22 + PZ - PG.hw) / 2, .6, 22 + PZ - PG.hw, 1, staticW); wall(HX + .3, (-3 + PZ + PG.hw) / 2, .6, -3 - PZ - PG.hw, 1, staticW);
  { const lin = (z0, z1, y0) => { if (y0 >= WH - .01) return; const l = new T.Mesh(new T.BoxGeometry(.6, WH - y0, z1 - z0), lam(0xD6D6CB)); l.position.set(HX + .3, y0 + (WH - y0) / 2, PZ + (z0 + z1) / 2); sc.add(l); };
    const t = PG.tab; if (t) { lin(-PG.hw, t[0], PG.h); lin(t[0], t[1], PG.h + t[2]); lin(t[1], PG.hw, PG.h); } else if (PG.h < WH - .75) lin(-PG.hw, PG.hw, PG.h);
    const b = new T.Mesh(new T.BoxGeometry(.67, .7, PG.hw * 2), NAVY); b.position.set(HX + .3, WH - .33, PZ); sc.add(b); }
  // A sealed gallery face, with a recessed window on the room side.
  const hallZ = 7, roomZ = 2.65;
  let secIn = false;
  // One-sided gallery finish. From BONUS the full opening looks into the live hall.
  const finish=new T.Mesh(new T.PlaneGeometry(8,WH),lam(0xd6d6cb));
  finish.position.set(HX,WH/2,1);finish.rotation.y=-Math.PI/2;sc.add(finish);
  // Both faces share the same continuous trim. The opening sits above the baseboard.
  wallTrim(HX+.3,1,.6,8,staticW);
  COL.push([HX, HX + .6, -3, 5, WH]);
  wall(HX + .3, 13.5, .6, 17, 1, staticW);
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
  const gpart = (g, geo, tint, x, y, z) => { const m = new T.Mesh(geo, GLS.fall(tint)); m.position.set(x || 0, y || 0, z || 0); g.add(m); return m; };
  /* closed lathe solid from a profile [radius, y] that runs bottom pole -> out -> top pole (that direction gives outward faces) */
  const lathe = (pts, seg) => new T.LatheGeometry(pts.map(q => new T.Vector2(q[0], q[1])), seg);
  /* G: Crystal Prism shell around solid inner details (plinth props and sky exhibits). Without it: the plain solid icon. */
  const ICON = [
    (g, G) => { if (G) { gpart(g, GLS.box(1.3, .9, .3, .07), 0xFFD84A); gpart(g, GLS.box(.5, .16, .3, .05), 0xFFD84A, -.4, .53); part(g, new T.BoxGeometry(1, .6, .06), 0xffffff, 0, .02); return; }
      part(g, new T.BoxGeometry(1.3, .9, .3), 0xFFD84A); part(g, new T.BoxGeometry(.5, .16, .3), 0xFFD84A, -.4, .53); },
    (g, G) => { if (G) { gpart(g, new T.CylinderGeometry(.5, .38, 1.1, 28), 0xC9CCD2); part(g, new T.IcosahedronGeometry(.2, 0), IVORY, .06, -.3, 0); part(g, new T.IcosahedronGeometry(.15, 0), 0xFFD84A, -.13, -.1, .08); } else part(g, new T.CylinderGeometry(.5, .38, 1.1, 12, 1, true), 0xC9CCD2);
      part(g, new T.CylinderGeometry(.56, .56, .1, 12), 0xC9CCD2, 0, .6); },
    (g, G) => { if (G) gpart(g, GLS.box(1.1, 1.1, .12, .04), 0x2B3A8F); else part(g, new T.BoxGeometry(1.1, 1.1, .1), 0x2B3A8F); const dz = G ? .14 : .12; part(g, new T.BoxGeometry(.8, .5, dz), 0xffffff, 0, .22); part(g, new T.BoxGeometry(.5, .3, dz), 0xC9CCD2, 0, -.36); },
    (g, G) => { if (G) { gpart(g, GLS.box(1.3, 1, .9, .09), 0xD6D6CB); gpart(g, GLS.box(.7, .14, .6, .045), 0xD6D6CB, 0, -.6); part(g, new T.BoxGeometry(.44, .3, .36), 0x2a2c33, 0, -.06, -.1); } else { part(g, new T.BoxGeometry(1.3, 1, .9), 0xD6D6CB); part(g, new T.BoxGeometry(.7, .14, .6), 0xD6D6CB, 0, -.6); }
      part(g, new T.BoxGeometry(1.05, .75, .04), 0x008080, 0, .02, .46); },
    (g, G) => { const sh = new T.Shape(); [[0, 0], [0, -1.3], [.3, -1.02], [.52, -1.5], [.7, -1.42], [.48, -.95], [.9, -.92]].forEach((p, k) => k ? sh.lineTo(p[0], p[1]) : sh.moveTo(p[0], p[1]));
      part(g, new T.ExtrudeGeometry(sh, { depth: .14, bevelEnabled: false }), 0xffffff, -.4, .75, -.07); },
    /* #5: blown-glass hourglass. One closed lathe shell: two bulbs flowing into a narrow waist, sand kept well clear of the wall. */
    (g, G) => { if (G) { const H = .6, R = .36, W = .05, ym = .3, up = [];
        for (let k = 0; k <= 14; k++) up.push([W + (R - W) * (.5 - .5 * Math.cos(Math.PI * k / 14)), ym * k / 14]);
        for (let j = 1; j <= 14; j++) { const a = Math.PI / 2 * j / 14; up.push([j === 14 ? 0 : R * Math.pow(Math.cos(a), 2 / 3), ym + (H - ym) * Math.pow(Math.sin(a), 2 / 3)]); }
        gpart(g, lathe(up.slice(1).reverse().map(q => [q[0], -q[1]]).concat(up), 32), 0xEAF6FF);
        const sand = 0xFFD84A, dark = 0x2a2c33;
        part(g, lathe([[0, -.565], [.12, -.565], [.155, -.545], [.165, -.522], [0, -.39]], 28), sand);
        part(g, new T.ConeGeometry(.1, .14, 28), sand, 0, .13).rotation.z = Math.PI;
        { const m = new T.Mesh(new T.CylinderGeometry(.006, .006, .45, 6), lam(sand)); m.position.y = -.165; g.add(m); }
        for (const s of [-1, 1]) part(g, new T.CylinderGeometry(.47, .47, .08, 32), dark, 0, s * .62);
        for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3 + .5; part(g, new T.CylinderGeometry(.018, .018, 1.16, 16), dark, Math.sin(a) * .425, 0, Math.cos(a) * .425); }
        return; }
      part(g, new T.ConeGeometry(.42, .6, 4), 0xFFD84A, 0, .3).rotation.z = Math.PI; part(g, new T.ConeGeometry(.42, .6, 4), 0xC9CCD2, 0, -.3);
      part(g, new T.BoxGeometry(.9, .1, .9), 0x2a2c33, 0, .65); part(g, new T.BoxGeometry(.9, .1, .9), 0x2a2c33, 0, -.65); },
    /* #6: missing-texture pink/black checkerboard. Glass: the core is 60% of the shell on every axis, centred, nothing outside the shell. */
    (g, G) => { if (G) { gpart(g, GLS.box(1.35, 1.05, .95, .09), 0xFF58FF); part(g, new T.BoxGeometry(.81, .63, .57), 'miss'); return; } part(g, new T.BoxGeometry(1.35, 1.05, .95), 'miss'); part(g, new T.BoxGeometry(.72, .16, .62), 'miss', 0, -.62); }
  ];
  // Edges use the same bounds and height as the solid the wheels land on.
  const skateEdges=[];
  function registerPlinth(box){
    const [x0,x1,z0,z1,height]=box;
    for(const side of [-1,1]){
      skateEdges.push({axis:'x',lo:x0,hi:x1,line:side<0?z0:z1,height,side,box},
                      {axis:'z',lo:z0,hi:z1,line:side<0?x0:x1,height,side,box});
    }
  }
  const galleryPlinth = (p,nm) => {
    const base=block(p[0], p[1], 1.1, 1.1, .8, 0xD6D6CB, 1, 0); registerPlinth(COL.at(-1)); { const sg2 = p[0] > 0 ? -1 : 1, pl = new T.Mesh(new T.PlaneGeometry(.96, .26), new T.MeshBasicMaterial({ map: ctex(384, 104, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 384, 104); c.fillStyle = '#fff'; c.fillRect(5, 5, 374, 94); c.fillStyle = '#10110E'; c.font = '900 44px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(nm, 192, 54, 356); }) })); pl.position.set(p[0] + sg2 * .56, .52, p[1]); pl.rotation.y = sg2 * Math.PI / 2; sc.add(pl);return [base,pl]; }
  };
  [[9.5, -14, 1], [-9.5, 0, 2], [9.5, 0, 3], [-9.5, 14, 6], [9.5, 14, 5]].forEach(p => {
    const standParts=galleryPlinth(p, ['MY_FILES', 'RECYCLE_BIN', 'FLOPPY_A', 'MY_COMPUTER', 'CURSOR.CUR', 'WAIT.ANI', 'MISSING.TEX'][p[2]]);
    const g = new T.Group(); ICON[p[2]](g, 1); batchGroup(g); GLS.scan(g); g.position.set(p[0], 2.1, p[1]); sc.add(g);
    SPIN.push(g); PUSH.push({ g,standParts, bx: p[0], by: 2.1, bz: p[1], ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0 });
  });
  /* plinth with the GALLERY.exe cube (also pushable!) */
  block(0, 0, 1.3, 1.3, 1, 0xD6D6CB, 1, 0); registerPlinth(COL.at(-1)); { const b = new T.Mesh(new T.BoxGeometry(1.34, .12, 1.34), lam(INK)); b.position.set(0, .06, 0); sc.add(b); }
  /* crystal shell with a floating lime core spinning inside */
  const cube = new T.Group(); cube.position.set(0, 1.85, 0); { cube.add(new T.Mesh(GLS.box(.8, .8, .8, .075), GLS.fall(LIME))); const core = new T.Mesh(new T.BoxGeometry(.3, .3, .3), bas(LIME)); core.add(new T.LineSegments(new T.EdgesGeometry(core.geometry), new T.LineBasicMaterial({ color: 0xFF8A00 }))); cube.add(core); cube.userData.core = core; } sc.add(cube); GLS.scan(cube);
  PUSH.push({ g: cube, bx: 0, by: 1.85, bz: 0, ox: 0, oy: 0, oz: 0, vx: 0, vy: 0, vz: 0, sp: 0, isCube: true });

  const guitarCenter=[20.8,0];
  galleryPlinth(guitarCenter,'GUITAR.EXE');
  const boardCenter=[-9.5,-14];
  const boardPlinth=galleryPlinth(boardCenter,'SKATE.EXE');
  // A quarter circle tangent to the floor and the wall. No cap or grind edge.
  const coveRadius=1.65,bankStart=HX-coveRadius,coveHalf=2.08,coveLane=coveHalf-.27;
  // [side, centre z, half width, wall shift]. The third one runs along the whole PRESS end wall (TV news). PRESS sits 16 m east of
  // the hall's east wall, so ramp code works in a folded x (FX) where every ramp wall is at +-HX.
  const PRZ=[-19.8,-6.2],OX=(x,z)=>x>HX&&z>PRZ[0]&&z<PRZ[1]?16:0,FX=(x,z)=>x-OX(x,z);
  const COVES=[[1,10.5,coveHalf,0],[-1,-10.5,coveHalf,0],[1,(PRZ[0]+PRZ[1])/2,(PRZ[1]-PRZ[0])/2-.02,16]];
  const coveOf=(x,z)=>{const o=OX(x,z),s=Math.sign(x-o)||1;let best=COVES[0],bd=1e9;for(const c of COVES){if(c[0]!==s||c[3]!==o)continue;const d=Math.max(0,Math.abs(z-c[1])-c[2]);if(d<bd){bd=d;best=c;}}return best;};
  const CC=(x,z)=>coveOf(x,z)[1],CH=(x,z)=>coveOf(x,z)[2];
  const clamp01=x=>Math.max(0,Math.min(1,x));
  const smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
  function bankY(x,z){
    const d=Math.abs(FX(x,z));
    if(d<=bankStart||d>HX||Math.abs(z-CC(x,z))>CH(x,z))return 0;
    const u=d-bankStart;
    return coveRadius-Math.sqrt(Math.max(0,coveRadius*coveRadius-u*u));
  }
  for(const [side,cz,ch,ox] of COVES){
    // Extrude a single floor-to-wall section. Both ends are flat vertical cuts.
    const section=new T.Shape();
    section.moveTo(bankStart,0);
    for(let i=1;i<=48;i++){
      const a=i*Math.PI/96;
      section.lineTo(bankStart+coveRadius*Math.sin(a),coveRadius*(1-Math.cos(a)));
    }
    section.lineTo(HX,0);section.closePath();
    const geo=new T.ExtrudeGeometry(section,{depth:2*ch,bevelEnabled:false});
    const n=geo.attributes.normal,pos=geo.attributes.position;
    for(let j=0;j<n.count;j++){
      if(Math.abs(n.getZ(j))>.5||n.getY(j)<-.1)continue;
      const y=.34*(1-pos.getY(j)/coveRadius);
      n.setXYZ(j,-1/Math.hypot(1,y),y/Math.hypot(1,y),0);
    }
    const base=new T.Mesh(geo,lam(0xD6D6CB));
    base.position.z=side>0?cz-ch:cz+ch;
    if(side<0)base.rotation.y=Math.PI;
    base.position.x+=ox;
    sc.add(base);
  }
  const ledgeZ=HZ-.44; // existing START taskbar edge
  /* #4: floating desktop icons of varied sizes and heights across the whole courtyard */
  [
    [-7, 5.8, 12, 0, 1.6], [8.5, 7.6, 10, 4, 2.3], [-11, 9.2, 3, 3, 2.6], [11.5, 5.2, -4, 2, 1.5],
    [0, 10.5, 2, 4, 3.2], [-6.5, 8.0, -11, 5, 2.1], [7.5, 11.2, -13, 0, 3.0], [0, 6.4, -15, 2, 1.8],
    [-12, 5.4, -5, 1, 1.4], [12, 9.5, 15, 3, 2.5], [-3, 12.0, 15, 5, 2.2], [5, 5.0, 4, 1, 1.2],
    [-12, 11.4, -15, 6, 2.4], [4, 8.8, -3, 0, 1.9]
  ].forEach((f, idx) => {
    const g = new T.Group(); ICON[f[3]](g, 1); batchGroup(g); GLS.scan(g); g.scale.setScalar(f[4]); g.position.set(f[0], f[1], f[2]); sc.add(g);
    FLOAT.push({ g, by: f[1], ph: idx * 1.1, rs: .22 + (idx % 4) * .08 });
  });

  /* #3: giant Windows-style music player with live 3D equalizer + Web Audio synth */
  const PLX = -10.2, PLZ = 7.6, PLRY = .68;
  const mpGroup = new T.Group(); mpGroup.position.set(PLX, 0, PLZ); mpGroup.rotation.y = PLRY; sc.add(mpGroup);
  for (let k = -5; k <= 5; k++) { const u = k * .5, cx = PLX + Math.cos(PLRY) * u, cz = PLZ - Math.sin(PLRY) * u; COL.push([cx - .46, cx + .46, cz - .46, cz + .46, Math.abs(u)>1.9?2.56:2.9]); }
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
  const lcd = sec => { if (sec === lcdN) return; lcdN = sec; const c = lcdC.getContext('2d'); c.fillStyle = '#0B1408'; c.fillRect(0, 0, 512, 56); c.fillStyle = '#C8FF16'; c.font = '700 30px JetBrains Mono, monospace'; c.textBaseline = 'middle'; const on = transport.playing, name = '  ' + TRK[trk].n + '  ***  NOW PLAYING  ***', o2 = on ? sec % name.length : 0; c.fillText(on ? (name + name).slice(o2, o2 + 19) : 'STOPPED', 12, 30); c.textAlign = 'right'; c.fillText((on ? '▶ ' : '■ ') + String(Math.floor(sec / 60)).padStart(2, '0') + ':' + String(sec % 60).padStart(2, '0'), 500, 30); c.textAlign = 'left'; lcdT.needsUpdate = true; };
  const mpLcd = new T.Mesh(new T.PlaneGeometry(3.16, .33), new T.MeshBasicMaterial({ map: lcdT })); mpLcd.position.set(0, 2.283, .415); mpGroup.add(mpLcd);
  const EQ = []; for (let k = 0; k < 14; k++) { const b = new T.Mesh(new T.BoxGeometry(.17, .68, .05), bas(k > 10 ? 0xFF4D1F : LIME)); b.position.set(-1.43 + k * .22, 1.38, .44); b.scale.y = .15; mpGroup.add(b); EQ.push(b); }
  /* Crystal Prism hardware: seek handle, VOL slider cap, speaker trim rings and dust caps */
  const mpKnob = new T.Mesh(GLS.box(.1, .17, .08, .024), GLS.fall(0xD6D6CB)); mpKnob.position.set(-1.55, 1.2, .45); mpGroup.add(mpKnob);
  gpart(mpGroup, GLS.box(.1, .15, .07, .024), 0xD6D6CB, 1.25, .864, .445);
  const CONE = []; [-2.2, 2.2].forEach(x => { const cab = rbox(.92, 2.6, .8, .07, 0xD6D6CB); cab.position.set(x, 1.3, 0); mpGroup.add(cab); SOLID.push(cab);
    const gr = rbox(.78, 2.44, .04, .015, 0x23262e); gr.position.set(x, 1.3, .4); mpGroup.add(gr);
    [[2.02, .3], [1.2, .3], [.5, .15]].forEach(q => { const r = q[1], sur = new T.Mesh(new T.TorusGeometry(r, .035, 8, 20), lam(0x15161a)); sur.position.set(x, q[0], .43); mpGroup.add(sur); const rim = new T.Mesh(new T.TorusGeometry(r + .05, .028, 10, 32), GLS.fall(0xD6D6CB)); rim.position.set(x, q[0], .43); mpGroup.add(rim);
      const pts = []; for (let k = 0; k <= 6; k++) { const t = k / 6; pts.push(new T.Vector2(.05 + (r - .05) * t, -.12 * Math.pow(1 - t, 1.6))); } const cn = new T.Mesh(new T.LatheGeometry(pts, 16), new T.MeshLambertMaterial({ color: 0x3a3d46, side: T.DoubleSide })); cn.rotation.x = Math.PI / 2; cn.position.set(x, q[0], .44); mpGroup.add(cn); CONE.push(cn);
      const cap = new T.Mesh(new T.SphereGeometry(.07 + r * .12, 20, 12), GLS.fall(0xD6D6CB)); cap.scale.z = .7; cap.position.set(x, q[0], .4); mpGroup.add(cap);
      for (let k = 0; k < 4; k++) { const s2 = new T.Mesh(new T.CylinderGeometry(.018, .018, .02, 6), lam(0x8a8a80)); s2.rotation.x = Math.PI / 2; const a = k * Math.PI / 2 + Math.PI / 4; s2.position.set(x + Math.cos(a) * (r + .09), q[0] + Math.sin(a) * (r + .09), .425); mpGroup.add(s2); } });
    const port = new T.Mesh(new T.CylinderGeometry(.09, .09, .1, 12, 1, true), new T.MeshLambertMaterial({ color: 0x101114, side: T.DoubleSide })); port.rotation.x = Math.PI / 2; port.position.set(x, .16, .38); mpGroup.add(port);
    [-.3, .3].forEach(fx => { const ft = new T.Mesh(new T.CylinderGeometry(.07, .09, .06, 8), lam(INK)); ft.position.set(x + fx, .0, .2); mpGroup.add(ft); }); });
  batchGroup(mpGroup, o => CONE.indexOf(o) >= 0 || EQ.indexOf(o) >= 0 || o === mpKnob || o === mpBody || o === mpLcd || o === mpFace); GLS.scan(mpGroup);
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
  const syncMusic=m=>{if(!m)return;transport=m;trk=m.track;
    if(m.playing&&musicOn&&!musicTimer)musicTimer=setInterval(tickMusic,25);
    if(!m.playing&&musicTimer){clearInterval(musicTimer);musicTimer=0;}
    mNext=0;mPat=null;lcdN=-1;};
  const changeMusic=(track,playing)=>{
    if(LV){sendPose(true);raw({t:'music',track,playing});}
    else syncMusic({track,playing,epoch:Date.now()+skew,offset:0});
  };
  const tickMusic = () => { if (minimized||!transport.playing||!musicOn || !actx || actx.state !== 'running') return; if (!mIn) { mIn = actx.createGain(); mIn.gain.value = 0; mIn.connect(actx.destination); const len = actx.sampleRate * .5, buf = actx.createBuffer(1, len, actx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; mNoise = buf; }
    const tr = TRK[trk], sd = 60 / tr.bpm / 4; if (!mPat) mPat = mkPat(tr); if(mNext<actx.currentTime){
      const elapsed=Math.max(0,(transport.offset+Date.now()+skew-transport.epoch)/1000);
      step=Math.ceil(elapsed/sd);mNext=actx.currentTime+step*sd-elapsed;
    }
    while (mNext < actx.currentTime + .15) { const i = step % 16, t = mNext, P = mPat;
      if (P.k[i]) mKick(t); if (P.s[i]) mNz(t, 1800, 'bandpass', .45, .16); if (P.h[i]) mNz(t, 8000, 'highpass', .12, i % 4 === 2 ? .12 : .04);
      if (P.b[i] != null) mTone(t, tr.root + P.b[i], 'sawtooth', .22, sd * 1.8, 900); if (P.l[i] != null && (step >> 4) % 4 > 0) mTone(t, tr.root + 12 + P.l[i], 'square', .06, sd * 2.5, 3200);
      step++; mNext += sd; step%=BARS*16; } };
  
  const setMusic = on => {
    musicOn=!!on;volume.hidden=!musicOn;guitarMuted=!musicOn;
    if(guitarMuted)dampStrings(true);
    if (musicOn) {
      try {
        if (!actx) actx = new (window.AudioContext || window.webkitAudioContext)();
        if (actx.state === 'suspended'||actx.state==='interrupted') actx.resume().catch(() => {});
        if (!musicTimer&&transport.playing) musicTimer = setInterval(tickMusic, 25);
      } catch (e) {}
    } else { if (musicTimer) { clearInterval(musicTimer); musicTimer = 0; } mNext = 0; }
  };

  /* ---------- texture jump route, wall of fame, sofa ---------- */
  const BLINK = [], BOOST = [];
  const PLM = [];let staticP=new T.Group(),dynamicP=new T.Group();
  const boostMat = new T.MeshBasicMaterial({ map: ctex(128, 128, c => { c.fillStyle = '#C8FF16'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#10110E'; c.lineWidth = 10; c.strokeRect(5, 5, 118, 118); c.fillStyle = '#10110E'; c.font = '900 44px Archivo,sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('▲▲', 64, 68); }) });
  const wireMat = new T.MeshBasicMaterial({ color: LIME, wireframe: true }), wireEdge = new T.LineBasicMaterial({ color: LIME });
  const glassQ = [], glassPads = [], crystalEdge = new T.LineBasicMaterial({ color: 0xffffff });
  /* crystal: a static slab drawn as a bevelled Crystal Prism block. Same footprint, same COL box, ink outline kept for the landing edge. */
  const plat = (x, y, z, w, d, kind, isStat, crystal) => { const geo = new T.BoxGeometry(w, .3, d), m = crystal ? new T.Mesh(GLS.box(w, .3, d, .05), GLS.fall(0xBFE9FF)) : new T.Mesh(geo, kind === 'miss' ? missMat : kind === 'wire' ? wireMat : kind === 'boost' ? boostMat : lam(0xD6D6CB)); m.position.set(x, y - .15, z);
    if (crystal) { const l = new T.LineSegments(new T.EdgesGeometry(geo), edge); l.position.copy(m.position); staticP.add(l); const rim = new T.LineSegments(new T.EdgesGeometry(new T.PlaneGeometry(w - .05, d - .05)), crystalEdge); rim.rotation.x = -Math.PI / 2; rim.position.set(x, y + .004, z); staticP.add(rim); glassQ.push(m); } else { m.add(new T.LineSegments(new T.EdgesGeometry(geo), kind === 'wire' ? wireEdge : edge)); (isStat ? staticP : dynamicP).add(m); } const c = [x - w / 2, x + w / 2, z - d / 2, z + d / 2, y, y - .3]; COL.push(c); if (kind === 'blink') BLINK.push(m); if (kind === 'boost') BOOST.push(c); if (!isStat && kind !== 'wire') PLM.push(m); return m; };
  /* hand-crafted parkour route: beams, jump boosts, vertical elevators, sliders, zig-zags & sky bridges (all yard crossings > y=6.2) */
  const INVIS = [], MOVE = [], WPAD = [6.5, -13]; let ROUTE_N = 0;
  const RS = { x: -10, y: .8, z: -18.3 };
  let skew=0;
  const calendar=()=>'A';
  let routeId=calendar(),nextRoute=routeId;
  const courseName=()=>routeMaps[routeId]?.name||({A:'Classic',B:'Switchback',C:'Sky Slalom'})[routeId];
  const BASE = [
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
    BASE.forEach(a=>{if(a[6])Object.freeze(a[6]);Object.freeze(a);});Object.freeze(BASE);
  // Shared opening: the lift, the fork and a stable place to learn the controls.
  // Each line after that is authored as stretches between turning platforms.
  // The symbol describes the intermediate jumps along a stretch.
  const routeMaps={
    D:{name:'Fast Track',end:6.8,legs:[
      [4.2,-20,'beam'],[13.8,-19.6,'dash'],[13.8,-10.1,'lift'],[13.8,2.2,'dash'],
      [6.8,2.2,'wide'],[6.8,-7.1,'beam'],[6.8,-16.4,'dash'],[6.8,-27.85,'wide']]},
    E:{name:'Rewind',end:-4,legs:[
      [-5.05,-16.87,'wide'],[-11.6,-16.9,'wide'],[-13.7,-10.9,'sway'],[-13.7,1.2,'beam'],[-13.7,13.7,'blink'],
      [-8.35,19,'dash'],[4.3,19,'sway'],[13.6,18.9,'bridge'],[13.6,6,'sway'],
      [13.6,-6.6,'dash'],[13.6,-16.3,'beam'],[4.1,-16.3,'wide'],[-4,-20,'blink'],[-4,-27.9,'wide']]},
    F:{name:'Pinball',end:-7,legs:[
      [4.4,-19.8,'dash'],[11.2,-14,'wide'],[-2.3,-7.5,'dash'],[-9.35,-2.35,'blink'],
      [1,4.7,'dash'],[10.8,10.2,'bridge'],[1.1,15.3,'wide'],[-7.6,18.5,'dash'],
      [-13.45,13.55,'bridge'],[-13.45,1.1,'sway'],[-13.45,-10.4,'dash'],[-7,-18.8,'beam'],[-7,-27.95,'wide']]},
    G:{name:'Going Up',end:3.6,legs:[
      [4,-20,'lift'],[12.4,-17,'sway'],[12.4,-7.6,'lift'],[12.4,1.4,'bridge'],
      [12.4,10.9,'lift'],[3.6,10.9,'beam'],[-5.8,10.9,'lift'],[-5.8,1.6,'sway'],
      [-5.8,-7.6,'lift'],[3.6,-7.6,'bridge'],[3.6,-17.1,'lift'],[3.6,-27.95,'wide']]},
    H:{name:'Double Loop',end:-2.8,legs:[
      [5,-20.25,'beam'],[14,-18.35,'sway'],[14,-6,'blink'],[14,6.35,'bridge'],
      [14,18.8,'bridge'],[1.6,18.8,'sway'],[-10.8,18.8,'beam'],[-13.8,10,'lift'],[-13.8,-2.4,'bridge'],
      [-13.8,-14.8,'sway'],[-4.6,-14.8,'blink'],[7.8,-14.8,'wide'],[7.8,-2.35,'dash'],
      [7.8,10.1,'dash'],[-5,10.1,'bridge'],[-6.3,1.05,'blink'],[-2.8,-7.8,'wide'],[-2.8,-17,'bridge'],[-2.8,-27.95,'beam']]},
    I:{name:'Night Shift',end:8.8,legs:[
      [4.1,-20.1,'fade'],[12.9,-17.8,'blink'],[12.9,-5.1,'fade'],[3.7,-5.1,'sway'],
      [-8.7,-5.1,'blink'],[-11.7,3.8,'bridge'],[-5.6,10.9,'fade'],[3.6,10.9,'wide'],
      [8.8,5.7,'blink'],[8.8,-3.5,'fade'],[8.8,-15.8,'beam'],[8.8,-27.85,'wide']]},
    J:{name:"Director's Cut",end:0,legs:[
      [1.1,-20.2,'lift'],[7.2,-20.2,'wind'],[13.55,-14.25,'dash'],[13.55,-1.9,'sway'],
      [7.3,5.1,'blink'],[13.55,11.2,'wind'],[8.3,18.6,'dash'],[-1.1,18.6,'beam'],[-10.7,18.6,'lift'],
      [-13.8,9.75,'blink'],[-7.7,3.45,'bridge'],[-13.8,-2.55,'sway'],[-13.8,-11.8,'wind'],
      [-4.6,-11.8,'fade'],[-4.6,-2.55,'wide'],[4.6,-2.55,'dash'],[4.6,-11.8,'bridge'],
      [0,-17.6,'blink'],[0,-27.85,'wind']]}
  };
  const exitX=id=>routeMaps[id]?.end||0;
  function buildRoute(map){
    const rows=BASE.slice(0,7),hops=[];
    let [x,,z]=rows.at(-1);
    for(const [tx,tz,mode] of map.legs){
      const dx=tx-x,dz=tz-z,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/3.48)),ew=Math.abs(dx)>Math.abs(dz);
      for(let i=1;i<=n;i++){
        let kind='ok',w=1.83,d=w,mv,offset=0;
        if(i<n){
          if(mode==='beam'||mode==='bridge'&&i%2){w=ew?2.46:.72;d=ew?.72:2.46;}
          if(mode==='dash'&&i===1)kind='boost';
          if(mode==='sway'&&i%2===1){kind='move';mv=[ew?'z':'x',.72,.98];}
          if(mode==='lift'&&i===1){kind='move';mv=['y',.64,1.16];}
          if(mode==='fade'&&i%2)kind='inv';
          if(mode==='blink'&&i%2)kind='blink';
          if(mode==='wind'){offset=i%2?.9:-.9;w=d=1.52;}
          if(mode==='bridge'&&!(i%2)||mode==='fade'&&!(i%2))kind='miss';
        }else{w=d=2.14;}
        hops.push([x+dx*i/n+(ew?0:offset),0,z+dz*i/n+(ew?offset:0),w,d,kind,mv]);
      }
      x=tx;z=tz;
    }
    const lift=1.48,rise=(7.6-hops.filter(q=>q[5]==='boost').length*lift)/hops.length;
    let y=7.4;
    for(const hop of hops){
      y+=rise+(rows.at(-1)[5]==='boost'?lift:0);hop[1]=Math.round(y*100)/100;rows.push(hop);
    }
    return rows;
  }
  const course=id=>{
    if(routeMaps[id])return buildRoute(routeMaps[id]);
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
  // One pixel stamp per course. The balcony, floppy and wallpaper use
  // the same artwork. The decals live entirely outside the collision lists.
  const emblems=[
    [128,192,224,240,248,252,224,176,16], // pointer
    [4,6,255,6,4,48,120,255,48],        // switch
    [0,0,28,62,127,255,0,0,0],          // cloud
    [0,136,204,238,255,238,204,136,0],
    [0,17,51,119,255,119,51,17,0],
    [60,126,199,143,159,255,255,126,60],
    [24,60,126,255,60,60,60,60,0],
    [0,0,102,153,153,153,102,0,0],
    [28,48,96,96,96,113,63,30,0],
    [219,126,36,255,129,129,129,255,0]
  ];
  const stamp=(c,n,x,y,u,col)=>{
    c.fillStyle=col;
    emblems[n].forEach((row,j)=>{for(let i=0;i<8;i++)if(row&(128>>i))c.fillRect(x+i*u,y+j*u,u,u)});
  };
  let dressLounge=()=>{};
  function markPlatforms(id,rows,group){
    const n=id.charCodeAt(0)-65;
    const tex=ctex(64,64,c=>{
      c.fillStyle='#10110e';c.fillRect(0,0,64,64);
      c.fillStyle='#fff';c.fillRect(2,2,60,60);
      c.fillStyle='#74746c';c.fillRect(5,5,57,57);
      c.fillStyle='#000660';c.fillRect(5,5,54,54);
      stamp(c,n,12,10,5,'#c8ff16');
    });
    tex.magFilter=T.NearestFilter;
    const mat=new T.MeshBasicMaterial({map:tex,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
    let last=-10;
    rows.forEach(([x,y,z,w,d,kind],i)=>{
      if(i<6||i-last<5||kind!=='ok'||Math.min(w,d)<1.35)return;
      const size=Math.min(.76,w*.38,d*.38),badge=new T.Mesh(new T.PlaneGeometry(size,size),mat);
      badge.rotation.x=-Math.PI/2;
      badge.position.set(x,y+.004,z);
      group.add(badge);last=i;
    });
  }
  const cache=new Map(),lists=[COL,INVIS,MOVE,PLM,BLINK,BOOST];
  let active=null;
  const destination=new T.Group();sc.add(destination);
  let endDeck;
  const moveDestination=id=>{
    const x=exitX(id);destination.position.x=x;
    if(endDeck){endDeck[0]=x-4.5;endDeck[1]=x+4.5;}
  };
  const buildCourse=id=>{
    if(active){
      sc.remove(active.staticP,active.dynamicP);
      lists.forEach((a,i)=>{for(const v of active.members[i]){const j=a.indexOf(v);if(j>=0)a.splice(j,1);}});
    }
    routeId=id;moveDestination(id);const COURSE=course(id);ROUTE_N=COURSE.length;
    if(cache.has(id)){
      active=cache.get(id);staticP=active.staticP;dynamicP=active.dynamicP;
      lists.forEach((a,i)=>a.push(...active.members[i]));sc.add(staticP,dynamicP);return;
    }
    const starts=lists.map(a=>a.length);staticP=new T.Group();dynamicP=new T.Group();dynamicP.userData.noOcl=1;sc.add(staticP,dynamicP);
    /* luxury checkpoints: up to eight square pads on the upper climb, at least three platforms apart, become crystal (never beams, movers, blinkers or boosts) */
    const pads=[],crystal=new Set();COURSE.forEach((p,i)=>{if(p[5]==='ok'&&p[1]>=6&&Math.min(p[3],p[4])>=1.2&&Math.max(p[3],p[4])<=2.4)pads.push(i);});
    {let last=-9;for(const i of pads)if(i-last>=3&&crystal.size<8){crystal.add(i);last=i;}}
    COURSE.forEach((p,pi) => {
      const [x, y, z, w, d, kind, mv] = p;
      if (kind === 'move' && mv) {
        const m = plat(x, y, z, w, d, 'ok', false); m.material = lam(0xFFD84A);
        MOVE.push({ m, c: COL[COL.length - 1], ax: mv[0], b: mv[0] === 'x' ? x : mv[0] === 'y' ? y : z, amp: mv[1], sp: mv[2] });
      } else {
        const isStat = kind === 'ok' || kind === 'miss' || kind === 'boost';
        const m = plat(x, y, z, w, d, kind === 'inv' ? 'wire' : kind, isStat, crystal.has(pi));
        if (kind === 'inv') INVIS.push({ m, x, y, z });
      }
    });
    // Only the individual blocker may change. The cached Lambert materials
    // also belong to the static beams and to other platforms on the route.
    for(const m of PLM.slice(starts[lists.indexOf(PLM)]))m.material=m.material.clone();
    markPlatforms(id,COURSE,staticP);
    batchGroup(staticP);glassPads.length=0;for(const m of glassQ){staticP.add(m);glassPads.push([m.position.x,m.position.y+.15,m.position.z]);}glassQ.length=0;GLS.scan(staticP);active={staticP,dynamicP,members:lists.map((a,i)=>a.slice(starts[i]))};cache.set(id,active);
  };
  buildCourse(routeId);
  {const finish=plat(0,15,-31.6,9,3.4,'ok',true);endDeck=COL.at(-1);destination.add(finish);moveDestination(routeId);}

  { const wp = new T.Mesh(new T.BoxGeometry(1.6, .08, 1.6), new T.MeshBasicMaterial({ map: ctex(256, 256, c => { c.fillStyle = '#10110E'; c.fillRect(0, 0, 256, 256); c.strokeStyle = '#C8FF16'; c.lineWidth = 6; for (let k = 0; k <= 4; k++) { c.beginPath(); c.moveTo(k * 64, 0); c.lineTo(k * 64, 256); c.moveTo(0, k * 64); c.lineTo(256, k * 64); c.stroke(); } c.fillStyle = '#C8FF16'; c.font = '900 80px Archivo, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('WIRE', 128, 134); }) })); wp.position.set(WPAD[0], .04, WPAD[1]); sc.add(wp); }
  const WF = { w: 16, h: 8, c: document.createElement('canvas'), tags: [] }; WF.c.width = 2048; WF.c.height = 1024; WF.t = new T.CanvasTexture(WF.c); WF.t.encoding = T.sRGBEncoding; WF.t.anisotropy = ANI;
  // A side jump from the balcony above the lift. The door only exists as a
  // landing surface for someone jumping from this particular tile.
  const fork={x:-5.2,y:7.4,z:-20.1,door:-23.57,inside:false,pass:false,room:null};
  const fileTab=new T.Group();
  fileTab.position.set(fork.x,fork.y,fork.door);fileTab.userData.noOcl=1;sc.add(fileTab);
  const tabFloor=[fork.x-.99,fork.x+.99,fork.door-.78,fork.door+.78,fork.y,fork.y-.2];
  {
    const bar=(x,y,z,w,h,d,c)=>{
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),bas(c));m.position.set(x,y,z);fileTab.add(m);
      m.add(new T.LineSegments(new T.EdgesGeometry(m.geometry),edge));return m;
    };
    bar(0,-.15,0,2,.17,1.55,0xe0a442);bar(-.55,-.15,-.855,.87,.17,.23,0xffdc60);
    bar(0,-.058,-.13,1.86,.05,1.19,IVORY);

    // A tab seen edge-on all but disappears from the balcony. Turn its
    // spine towards the player and let the papers sit just above the cover.
    bar(0,.148,-.54,1.9,.35,.07,0xffd049);
    bar(-.53,.35,-.54,.84,.14,.065,0xffdf68);
    bar(0,.19,-.4,1.73,.22,.045,IVORY);
    bar(0,.12,.06,1.97,.086,1.29,0xffdf68).rotation.x=.15;
    for(const x of [-.535,-.387,-.24])bar(x,.117,.4,.094,.012,.086,INK).rotation.x=.15;
    batchGroup(fileTab);fileTab.visible=false;
  }
  function forkJump(){
    const p=me.position;
    if(!fork.inside&&!gear&&Math.abs(p.y-fork.y)<.09&&Math.abs(p.x-fork.x)<1.61&&Math.abs(p.z-fork.z)<1.02){
      fork.pass=true;if(!COL.includes(tabFloor))COL.push(tabFloor);
    }
  }
  function dropPass(){
    fork.pass=false;const i=COL.indexOf(tabFloor);if(i>=0)COL.splice(i,1);
  }
  // The outtakes are of the gallery itself. No unapproved client material
  // is packaged, preloaded or linked. Geometry is built only on discovery.
  const fileX=-49;
  function buildArchive(){
    const root=new T.Group(),env=new T.Group();
    root.position.set(fileX,fork.y,0);sc.add(root);root.add(env);
    const navy=bas(0x000660),ink=bas(INK),paper=bas(IVORY),white=lam(0xd6d6cb),accent=bas(LIME);
    const brick=(g,x,y,z,w,h,d,m,stroke=false)=>{
      const p=new T.Mesh(new T.BoxGeometry(w,h,d),m);
      p.position.set(x,y,z);g.add(p);if(stroke)p.add(new T.LineSegments(new T.EdgesGeometry(p.geometry),edge));return p;
    };
    const print=(g,x,y,z,w,h,t,r=0)=>{
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));
      m.position.set(x,y,z);m.rotation.y=r;g.add(m);return m;
    };
    const sign=(s,w)=>ctex(Math.round(w*120),72,(c,f)=>{
      c.fillStyle='#000660';c.fillRect(0,0,f.width,72);
      c.fillStyle='#eeeee4';c.font='900 40px Archivo, Arial, sans-serif';c.fillText('▣ '+s,20,51,f.width-232);
      for(let i=0;i<3;i++){
        const x=f.width-199+i*65;c.fillStyle='#d6d6cb';c.fillRect(x,7,57,57);c.fillStyle='#10110e';c.font='bold 38px Arial';c.fillText(['_','□','×'][i],x+16,50);
      }
    });
    const plaque=(s,w=490)=>ctex(w,104,c=>{
      c.fillStyle='#10110e';c.fillRect(0,0,w,104);
      c.fillStyle='#eeeee4';c.fillRect(5,5,w-10,94);
      c.fillStyle='#10110e';c.font='900 48px Archivo,Arial,sans-serif';c.textAlign='center';c.fillText(s,w/2,69,w-35);
    });
    brick(env,0,-.11,0,13,.22,11,new T.MeshBasicMaterial({color:sky.clone().convertSRGBToLinear()}));
    const net=new T.GridHelper(12,6,IVORY,IVORY);net.material.transparent=true;net.material.opacity=.22;net.position.y=.014;net.scale.z=.91;root.add(net);
    COL.push([fileX-6.6,fileX+6.6,-5.65,5.65,fork.y,fork.y-.22]);
    for(const [i,label,tx,tz,ang,w] of [
      [0,'C:\\JILROCK\\_FINAL_FINAL_03',0,-5.5,0,13],[1,'C:\\JILROCK\\BACK',0,5.5,Math.PI,13],
      [2,'C:\\JILROCK\\TEXTURES',-6.5,0,Math.PI/2,11],[3,'C:\\JILROCK\\COPIES',6.5,0,-Math.PI/2,11]]){
      const wall=new T.Group();wall.position.set(tx,0,tz);wall.rotation.y=ang;env.add(wall);
      brick(wall,0,3,-.16,w+.05,6,.32,white);brick(wall,0,.07,.016,w,.14,.065,lam(0x4c4c47));
      brick(wall,0,5.705,.012,w,.59,.052,navy);
      print(wall,0,5.7,.043,w-.1,.58,sign(label,w));
    }
    const plinth=(x,z,name)=>{
      const g=new T.Group();env.add(g);g.position.set(x,0,z);g.rotation.y=-Math.sign(x)*.45;
      brick(g,0,.44,0,1.6,.88,1.6,white,true);brick(g,0,.914,0,1.69,.075,1.69,lam(0xffffff),true);
      print(g,0,.53,.814,1.38,.294,plaque(name));
      COL.push([fileX+x-.86,fileX+x+.86,z-.86,z+.86,fork.y+.951,fork.y]);
    };
    plinth(-4.18,-1.43,'MISSING.TGA');plinth(4.18,-1.43,'SAVE AS…');
    // A classic missing texture wrapped around a high-poly knot.
    const squares=ctex(512,256,c=>{
      for(let i=0;i<16;i++)for(let j=0;j<8;j++){
        c.fillStyle=(i+j)%2?'#171121':'#fe02e7';c.fillRect(i*32,j*32,32,32);
      }
    });
    const knot=new T.Mesh(new T.TorusKnotGeometry(.78,.224,144,12,2,3),new T.MeshLambertMaterial({map:squares}));
    knot.position.set(-4.18,2.44,-1.43);root.add(knot);
    // Piling up yet another exported version never actually finishes.
    const files=[];
    for(let i=0;i<5;i++){
      const g=new T.Group();root.add(g);g.position.set(4.18,1.27+i*.375,-1.43);
      brick(g,0,-.08,0,1.73,.069,1.16,lam(0xedac3a),true);
      brick(g,-.43,-.08,-.62,.85,.065,.16,lam(0xf9cd51),true);
      brick(g,0,.01,0,1.65,.125,1.11,paper,true);
      brick(g,0,.12,.04,1.79,.085,1.14,lam(0xffd759),true).rotation.x=-.065;
      print(g,0,.026,.618,1.24,.264,plaque(['FINAL','FINAL_2','FINAL_NEW','NEW_FINAL','USE_THIS'][i]));
      batchGroup(g);files.push(g);
    }
    const main=ctex(1040,658,(c,f)=>{
      const r=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
      const txt=(t,x,y,size,col)=>{c.fillStyle=col;c.font='900 '+size+'px Archivo, Arial, sans-serif';c.fillText(t,x,y);};
      r(0,0,1040,658,'#10110e');r(6,6,1028,646,'#eeeee4');r(14,14,1020,638,'#94948a');r(14,14,1012,630,'#d6d6cb');
      r(24,24,993,72,'#000660');txt('▣  RENDER.EXE',43,77,44,'#eeeee4');r(941,32,60,56,'#d6d6cb');txt('×',957,76,43,'#10110e');
      r(46,120,948,384,'#10110e');
      for(let j=0;j<44;j++){
        const u=j/44;r(53,127+j*8,934,10,'rgb('+Math.floor(25+106*u)+','+Math.floor(67+144*u)+',255)');
      }
      for(let y=-67;y<70;y+=6){const w=6*Math.floor(Math.sqrt(70*70-y*y)/6);r(756-w,254+y,2*w,6,'#ffed67');}
      for(const [x,y] of [[101,224],[388,180],[824,277],[206,325]])for(const [a,b,w,h] of [[0,0,118,14],[19,-14,77,14],[43,-29,39,16],[34,14,121,7]])r(x+a,y+b,w,h,'#f7f7ff');
      for(let i=0;i<117;i++){
        const x=53+i*8,h=332+Math.round(Math.cos(i*.061)*7)*6,k=402-Math.round(Math.sin(i*.068)*9)*6;
        r(x,h,8,497-h,'#67951b');r(x,h,8,12,'#b1cf32');r(x,k,8,497-k,'#a1cf13');r(x,k,8,10,'#c8ff16');
      }
      txt('FINAL_FINAL_03.AVI',46,550,32,'#10110e');
      r(46,571,948,51,'#77776e');r(52,577,942,45,'#eeeee4');r(52,577,936,39,'#c6c6ba');
    });
    print(env,0,2.87,-5.444,6.64,4.2,main);
    const meter=ctex(934,124,()=>{});print(root,0,1.384,-5.418,5.96,.795,meter).material.transparent=true;
    const errors=[];
    for(const [i,words] of [['Frame 1 of 1.','Almost done.'],['Time remaining:','Forever.'],['File already exists.','Make another copy?']].entries()){
      const el=print(root,0,0,0,2.59,1.82,mkErr(...words));errors.push(el);
    }
    const hole=new T.Group();hole.position.set(0,0,5.48);hole.rotation.y=Math.PI;env.add(hole);
    brick(hole,0,1.77,.07,3,3.54,.10,ink,true);
    brick(hole,0,1.75,.145,2.89,3.41,.08,navy);
    const up=ctex(400,440,c=>{
      c.fillStyle='#000660';c.fillRect(0,0,400,440);c.fillStyle='#ffd557';c.fillRect(57,112,286,190);c.fillRect(57,91,125,30);
      c.fillStyle='#eeeee4';c.fillRect(70,127,258,140);c.fillStyle='#ffb642';c.fillRect(55,164,290,145);
      c.fillStyle='#10110e';c.font='900 86px Arial';c.textAlign='center';c.fillText('↰',200,269);
      c.font='900 50px Archivo, Arial';c.fillStyle='#c8ff16';c.fillText('BACK',200,383);
    });
    print(hole,0,1.79,.197,2.84,3.14,up,0);
    batchGroup(env);root.visible=false;
    let then=-5,last=-1;
    return {root,retry(){then=tm;},tick(){
      const age=tm-then,ratio=Math.min(1,age/2.06),n=Math.round(99*ratio**.55);
      if(n!==last){
        last=n;const c=meter.image.getContext('2d');c.clearRect(0,0,934,124);
        c.fillStyle='#10110e';c.textAlign='right';c.font='900 43px monospace';c.fillText(n+'%',933,45);
        for(let i=0;i<Math.floor(n*.44);i++){c.fillStyle='#000660';c.fillRect(3+i*21.5,78,18.8,32);}
        meter.needsUpdate=true;
      }
      const t=tm;for(let i=0;i<3;i++){
        const e=errors[i];e.visible=age>2.21+i*.19;
        if(e.visible)e.position.set(-.72+i*.62,3.84-i*.35,-5.21+i*.17);
      }
      knot.rotation.set(t*.46,tm*.7+(1-ratio)*5,.3);knot.position.y=2.43+.082*Math.sin(t*1.9);
      files.forEach((m,i)=>{
        m.rotation.y=.4*Math.sin(1.91*i+t*.9)-.53;m.position.y=1.27+i*(.396+Math.sin(t*1.5)*.013+.19*(1-ratio));
      });
    }};
  }
  function crossFolder(inside){
    if(inside&&!fork.room)fork.room=buildArchive();
    fork.inside=inside;dropPass();resetInput();
    if(fork.room)fork.room.root.visible=inside;
    fileTab.visible=false;air=falling=false;vx=vz=spd=jvy=0;
    if(inside){
      me.position.set(fileX,fork.y,1.83);yaw=0;pitch=.112;fork.room.retry();
    }else{
      me.position.set(fork.x,fork.y,fork.z);yaw=routeId==='E'?Math.PI:-Math.PI/2;pitch=.278;
    }
    me.rotation.y=yaw+Math.PI;dist=3.8;
    if(LV)sendPose(true);
  }
  function fileTick(){
    const p=me.position;
    if(fork.inside){
      fork.room.tick();
      if(air||p.z<4.64||Math.abs(p.x-fileX)>1.39)return;
      crossFolder(false);return;
    }
    fileTab.visible=p.y>5.3&&p.y<10.85&&Math.abs(p.x-fork.x)<6.4&&Math.abs(p.z-fork.door)<8.8;
    if(!fork.pass)return;
    if(!air&&Math.abs(p.y-fork.y)<.08&&Math.abs(p.x-fork.x)<1.18&&Math.abs(p.z-fork.door)<.97)crossFolder(true);
    else if(!air||p.y<fork.y-.56||falling)dropPass();
  }

  const hiddenTags=new Set();try{JSON.parse(localStorage.getItem('jl-hide')||'[]').forEach(i=>hiddenTags.add(i));}catch{}
  let refreshBoard=()=>{};
  const IMG={};let wallFrame=0,wallNear=false;
  // Never start a gallery-wide burst of PNG requests at spawn.
  const wakeWall=()=>{if(!wallNear){wallNear=true;drawTags();}};
  let pendingInk=0;
  function readInk(){
    if(!wallNear||!o.net||!alive)return;
    // Priority goes to the newest stamps. Never tie up an entire browser
    // connection pool or queue 128 simultaneous requests at the Worker.
    for(let k=WF.tags.length-1;k>=0&&pendingInk<5;k--){
      const g=WF.tags[k],key=g.i+'_'+g.v;
      if(!g.v||IMG[key]||hiddenTags.has(g.i))continue;
      const im=IMG[key]=new Image();pendingInk++;
      im.crossOrigin='anonymous';im.decoding='async';im.fetchPriority='low';
      im.onload=im.onerror=()=>{
        pendingInk--;if(!alive)return;
        readInk();
        if(IMG[key]===im&&im.naturalWidth&&!wallFrame)
          wallFrame=requestAnimationFrame(()=>{wallFrame=0;if(alive)drawTags();});
      };
      im.src=o.net.replace(/^ws/,'http')+'img?i='+g.i+'&v='+g.v;
    }
  }
  const drawTags=(tags,canvas=WF.c,omit=null)=>{
    if(tags){
      WF.tags=tags;
      const current=new Set(tags.map(g=>g.i+'_'+g.v));
      for(const key of Object.keys(IMG))if(!current.has(key)||!IMG[key].naturalWidth&&IMG[key].complete)delete IMG[key];
    }
    readInk();
    const c=canvas.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#10110E'; c.fillRect(0, 0, 2048, 1024); c.fillStyle = '#D6D6CB'; c.fillRect(10, 10, 2028, 1004); c.fillStyle = '#000660'; c.fillRect(10, 10, 2028, 150);
    c.fillStyle = '#C8FF16'; c.font = '900 104px Archivo, sans-serif'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillText('★ WALL OF FAME', 44, 90); c.fillStyle = '#fff'; c.font = '700 40px Archivo, sans-serif'; c.textAlign = 'right'; c.fillText((WF.total??WF.tags.length) + ' SIGNATURES', 2000, 92);
    c.textAlign = 'center'; WF.tags.forEach((g,j) => { if(hiddenTags.has(g.i)||g.i===omit)return; const col = g.i % 8, row = Math.floor(g.i / 8) % 6, cx = g.x??(10 + (col + .5) * 253.5), cy = g.y??(170 + (row + .5) * 140), a = ((g.i * 37) % 13 - 6) * .02;
      c.globalAlpha=Math.max(.34,1-Math.max(0,WF.tags.length-j-24)*.007);
      if (g.v) { const key = g.i + '_' + g.v; const im=IMG[key]; if (im && im.complete && im.naturalWidth) g.x==null?c.drawImage(im,cx-122,cy-67,244,135):g.small?c.drawImage(im,cx-90,cy-50,180,100):c.drawImage(im,cx-120,cy-66,240,132); return; } let fs = 72; c.font = 'italic 900 ' + fs + 'px Archivo, sans-serif'; const tw = c.measureText(g.s).width; if (tw > 236) fs = Math.floor(fs * 236 / tw);
      c.save(); c.translate(cx, cy); c.rotate(a); c.font = 'italic 900 ' + fs + 'px Archivo, sans-serif'; c.lineJoin = 'round'; c.lineWidth = Math.max(6, fs * .16); c.strokeStyle = '#10110E'; c.strokeText(g.s, 0, 0); c.fillStyle = 'hsl(' + g.h + ',95%,58%)'; c.fillText(g.s, 0, 0); c.restore(); }); c.globalAlpha=1; if(canvas===WF.c){WF.t.needsUpdate=true;refreshBoard();} };
  drawTags([]);
  let sofaMesh,wallTerminal;
  { const back = new T.Mesh(new T.BoxGeometry(WF.w + .6, WF.h + .6, .5), lam(0xD6D6CB)); back.position.set(0, 19.6, -34.3); back.userData.occ = 1; destination.add(back); const m = new T.Mesh(new T.PlaneGeometry(WF.w, WF.h), new T.MeshBasicMaterial({ map: WF.t })); m.position.set(0, 19.6, -34.03); m.userData.occ = 1; destination.add(m);
    const term = new T.Mesh(new T.BoxGeometry(1.2, 1.1, .6), lam(0xD6D6CB)); term.position.set(0, 15.55, -32.8); term.add(new T.LineSegments(new T.EdgesGeometry(term.geometry), edge)); wallTerminal=term;term.userData.occ = 1; destination.add(term); const scr = new T.Mesh(new T.PlaneGeometry(1, .7), bas(LIME)); scr.position.set(0, 15.65, -32.49); scr.userData.occ = 1; destination.add(scr); }
  // Both sofas use the same four seat anchors as the server and the sit clips.
  const wing=new T.Group(),sideSeat={x:13.32,z:16.63};
  {
    const frame=lam(0xe4e4da), foot=lam(0x05060b),rubber=lam(0x040427);
    const cloth=lam(0x0a12c3),side=lam(0x050875),welt=lam(0x020339);
    const chalk=lam(0xefefe4),citrus=lam(0xc2ff05);
    // A continuous rounded cross section around a sprung cushion. The long
    // central seat face stays flat at the height sampled by bindSeat.
    function pad(w,h,d,r,loft,mat){
      const v=[],idx=[],rings=[[-1,.0],[-.91,.53],[-.67,.90],[-.30,1],[.30,1],[.67,.90],[.91,.53],[1,0]];
      const steps=5,count=4*steps;
      for(let j=0;j<rings.length;j++){
        const [z,f]=rings[j],lip=(1-f)*Math.min(d*.32,r*.57);
        const R=Math.max(.018,r-lip);
        for(let c=0;c<4;c++)for(let n=0;n<steps;n++){
          const a=(c+n/(steps-1))*Math.PI/2;
          const x=(c===0||c===3?1:-1)*(w/2-r)+R*Math.cos(a);
          const y=(c<2?1:-1)*(h/2-r)+R*Math.sin(a);
          v.push(x,y,z*d*.5);
          if(j>0){
            const u=(j-1)*count+c*steps+n,b=(j-1)*count+(c*steps+n+1)%count;
            idx.push(u,b,u+count,b,b+count,u+count);
          }
        }
      }
      for(let k=0;k<2;k++){
        const root=v.length/3,start=k?(rings.length-1)*count:0;
        v.push(0,0,(k?1:-1)*(d*.5+loft));
        for(let i=0;i<count;i++){
          const a=start+i,b=start+(i+1)%count;
          if(k)idx.push(root,a,b);else idx.push(root,b,a);
        }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
      geo.setIndex(idx);geo.computeVertexNormals();return new T.Mesh(geo,mat);
    }
    const sf=sofaMesh=new T.Group();sf.name='Lounge · south';sf.userData.noOcl=1;
    const add=(m,x,y,z,rx=0)=>{m.position.set(x,y,z);m.rotation.x=rx;sf.add(m);return m;};
    const trim=(w,h,d,r,m,x,y,z,rx)=>add(rbox(w,h,d,r,m),x,y,z,rx);
    // Recessed plinth and the silver return around the two lacquered arms.
    trim(3.18,.129,.953,.028,foot,0,.065,0);
    trim(3.47,.132,1.13,.042,frame,0,.155,-.016);
    trim(3.46,.052,1.11,.016,rubber,0,.222,-.017);
    trim(3.42,.905,.189,.08,side,0,.664,.458,.085);
    for(const sign of [-1,1]){
      const x=sign*.7;
      trim(.356,.604,1.13,.089,side,sign*1.574,.47,-.008);
      trim(.342,.152,1.093,.067,cloth,sign*1.574,.753,-.017);
      trim(.052,.25,1.041,.02,frame,sign*1.743,.282,-.014);
      // Piping is separate from the upper shell so it reads even from the aisle.
      add(pad(1.384,.935,.192,.132,0,cloth),x,.337,-.105,Math.PI/2);
      trim(1.253,.018,.016,.006,welt,x,.318,-.575);
      add(pad(1.389,.908,.379,.146,.018,cloth),x,.813,.175,.16);
      // Same-colour button wells. The two contact spots catch the light differently.
      for(const dx of [-.286,.286]){
        const t=new T.Mesh(new T.CylinderGeometry(.023,.033,.018,10),side);
        add(t,x+dx,.825,-.028,Math.PI*.5+.16);
      }
    }
    batchGroup(sf);sf.position.set(11.6,0,19.8);sc.add(sf);
    wing.copy(sf);wing.name='Lounge · east';wing.position.set(sideSeat.x+1,0,sideSeat.z);wing.rotation.y=Math.PI/2;sc.add(wing);
    // Loose cushions rest against the outside arms, clear of the seated elbows.
    function pillow(parent,sign,icon){
      const p=new T.Group();parent.add(p);
      p.position.set(sign*1.147,.659,-.148);p.rotation.set(.16,.19*sign,-.174*sign,'YXZ');
      p.add(pad(.412,.407,.149,.092,.023,icon?citrus:chalk));
      const art=ctex(128,128,c=>{
        c.fillStyle=icon?'#10110e':'#1516c8';
        const logo=icon?['000000000000','001100001100','001100001100','001100001100','000000000000','000000000000','100000000001','110000000011','011111111110','001111111100']:
          ['100000000','110000000','111000000','111100000','111110000','111111000','111111100','111111110','111110000','110110000','100011000','000011000'];
        logo.forEach((row,y)=>[...row].forEach((bit,x)=>{if(bit==='1')c.fillRect(64+(x-row.length/2)*10,64+(y-logo.length/2)*10,10,10);}));
      });
      art.magFilter=T.NearestFilter;
      const patch=new T.Mesh(new T.PlaneGeometry(.248,.248),new T.MeshBasicMaterial({map:art,alphaTest:.45}));
      patch.position.z=-.102;patch.rotation.y=Math.PI;p.add(patch);
    }
    pillow(sf,-1,true);pillow(wing,1,false);
    // Keep the aisle along the south wall and the opening between the sofas free.
    for(const [parent,cross] of [[sf,false],[wing,true]]){
      const blockSeat=(x0,x1,z0,z1,h)=>{
        const {x,z}=parent.position;
        COL.push(cross?[x+z0,x+z1,z-x1,z-x0,h]:[x+x0,x+x1,z+z0,z+z1,h]);
      };
      blockSeat(-1.4,1.4,-.566,.36,.433);
      blockSeat(-1.4,1.4,.055,.59,1.265);
      blockSeat(-1.76,-1.4,-.57,.55,.83);
      blockSeat(1.4,1.76,-.57,.55,.83);
    }
  }
  const studioX=7.26,studioZ=19.58;
  const boothMesh=new T.Group();sc.add(boothMesh);
  let updateBooth,feedBoothPhoto;
  {
    const lounge=new T.Group();sc.add(lounge);
    const rect=(g,x,y,z,w,h,d,col,stroke=false)=>{
      const geo=new T.BoxGeometry(w,h,d),m=new T.Mesh(geo,col.isMaterial?col:lam(col));
      m.position.set(x,y,z);
      if(stroke)m.add(new T.LineSegments(new T.EdgesGeometry(geo),edge));
      g.add(m);return m;
    };
    const face=(g,x,y,z,w,h,t,r=Math.PI)=>{
      const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:t}));
      m.position.set(x,y,z);m.rotation.y=r;g.add(m);return m;
    };
    const ink=bas(INK),cream=lam(0xD6D6CB),paper=bas(IVORY),navy=bas(0x000660),light=bas(LIME);
    // A low table, two cups, and a stack of already printed photo strips.
    const table=new T.Group();lounge.add(table);table.position.set(11.43,0,16.99);
    rect(table,0,.37,0,1.79,.095,.89,cream,true);
    rect(table,0,.305,0,1.73,.055,.84,navy);
    for(const x of [-.75,.75])for(const z of [-.31,.31])rect(table,x,.15,z,.068,.30,.068,ink);
    COL.push([10.535,12.325,16.545,17.435,.418]);
    const mugs=[],strips=[];
    for(const sign of [-1,1]){
      const g=new T.Group();mugs.push(g);table.add(g);g.position.set(sign*.55,.42,sign*.143);g.rotation.y=.74*sign;
      const cup=sign===1?light:paper;
      for(const [r,h,m,y] of [[.097,.19,cup,.096],[.083,.005,ink,.192]]){
        const c=new T.Mesh(new T.CylinderGeometry(r,r,h,16),m);c.position.y=y;g.add(c);
      }
      const handle=new T.Mesh(new T.TorusGeometry(.058,.018,6,12),cup);
      handle.position.set(.104,.104,0);g.add(handle);
      const slip=new T.Group();strips.push(slip);table.add(slip);slip.position.set(sign*.103,.425+(sign+1)*.003,-.022);
      slip.rotation.y=sign*.38;rect(slip,0,0,0,.179,.008,.503,paper);
      for(let k=-1;k<2;k++){
        rect(slip,0,.005,k*.151,.15,.004,.136,navy);
        rect(slip,.018*sign,.008,k*.151,.049,.003,.08,k?light:paper);
      }
    }
    // Keep props movable across a route change without rebuilding the room.
    const diskLabel=ctex(64,64,()=>{});diskLabel.magFilter=T.NearestFilter;
    const disk=face(table,0,.421,0,.29,.29,diskLabel,0);disk.rotation.x=-Math.PI/2;
    dressLounge=()=>{
      const n=routeId.charCodeAt(0)-65;
      const dc=diskLabel.image.getContext('2d');
      dc.fillStyle='#000660';dc.fillRect(0,0,64,64);
      dc.fillStyle='#c9c8c1';dc.fillRect(12,0,38,18);
      dc.fillStyle='#10110e';dc.fillRect(36,2,8,14);
      dc.fillStyle='#eeeeea';dc.fillRect(5,22,54,42);
      stamp(dc,n,19,29,3,'#000660');diskLabel.needsUpdate=true;
      disk.position.x=n%2?.294:-.294;disk.position.z=n%3===1?.165:-.153;disk.rotation.z=.21*(n%4-1.5);
      mugs.forEach((g,i)=>{
        const sign=i?1:-1;
        g.position.x=sign*(.625+.027*(n%3));g.position.z=sign*(n%2?.21:-.184);
        g.rotation.y=sign*(n%2?.74:-.85);
        strips[i].position.x=sign*.088-disk.position.x*.28;
        strips[i].rotation.y=sign*(.16+.08*(n%4));
      });
    };
    dressLounge();
    // Instant camera. Move the optics and paper independently of the shell.
    const g=boothMesh,obj=new T.Group(),lensGroup=new T.Group();
    g.position.set(studioX,0,studioZ+.13);g.name='PHOTO.EXE';
    g.add(obj,lensGroup);
    const dye=c=>bas(new T.Color(c).convertSRGBToLinear());
    const blue=dye(0x222cff),cobalt=dye(0x1419a5),deep=dye(0x080952),black=dye(0x11120f),coal=lam(0x272a30),
      shell=lam(0xeeeeE4),graphite=lam(0x545458),snowWhite=bas(0xffffff),sage=dye(0xc8ff16);
    const WHITE='#eeeee4',BLACK='#10110e',NAVY='#070867',BLUE='#2124ff',LIMEGREEN='#c8ff16';
    function part(x,y,z,w,h,d,m,outline=false){return rect(obj,x,y,z,w,h,d,m,outline)}
    function soft(x,y,z,w,h,d,r,m){
      const b=rbox(w,h,d,r,m);b.position.set(x,y,z);obj.add(b);return b;
    }
    function dot(x,y,z,r,d,m,axis='z',n=40){
      const b=new T.Mesh(new T.CylinderGeometry(r,r,d,n),m);if(axis==='z')b.rotation.x=Math.PI/2;
      b.position.set(x,y,z);obj.add(b);return b;
    }
    const panel=(x,y,z,w,h,texture,ry=Math.PI)=>face(obj,x,y,z,w,h,texture,ry);
    function art(w,h,draw){
      return ctex(w,h,c=>{
        const r=(col,x,y,W,H)=>{c.fillStyle=col;c.fillRect(x,y,W,H)};
        const txt=(s,col,x,y,W,H,style='900',font='Archivo, Arial, sans-serif')=>{
          c.save();c.font=style+' 150px '+font;c.fillStyle=col;c.textBaseline='alphabetic';
          let box=c.measureText(s);c.translate(x,y+H);c.scale(W/(box.actualBoundingBoxLeft+box.actualBoundingBoxRight||box.width),H/(box.actualBoundingBoxAscent||110));c.fillText(s,box.actualBoundingBoxLeft,0);c.restore();
        };
        const ico=(ox,oy,k,fg,bg)=>{
          const a=['    ####        ','   ######  ###  ',' ############## ','################','#####      #####','####  ####  ####','#### ###### ####','#### ###### ####','####  ####  ####','#####      #####','################',' ############## '];
          r(bg,ox+4*k,oy+4*k,8*k,6*k);
          for(let j=0;j<a.length;j++)for(let i=0;i<16;i++)if(a[j][i]==='#')r(fg,ox+i*k,oy+j*k,k,k);
        };
        draw(c,r,txt,ico);
      });
    }
    function lens(x,y,z,R){
      for(const [r,offset,d,col] of [[1,0,.16,coal],[.95,.105,.08,graphite],[.9,.17,.1,black],[.84,.23,.06,sage],[.814,.30,.13,coal],[.74,.38,.08,black],[.68,.45,.10,graphite],[.65,.515,.04,black],[.54,.55,.05,deep],[.465,.586,.05,cobalt],[.40,.62,.027,deep],[.325,.65,.045,black]])dot(x,y,z-R*offset,R*r,R*d,col);
      for(const [a,b,r,col] of [[.25,.25,.108,snowWhite],[.09,.38,.042,snowWhite],[-.315,-.198,.05,blue]])dot(x+a*R,y+b*R,z-.683*R,R*r,.012,col);
      {
        const b=panel(x,y,z-.372*R,2*R,2*R,art(800,800,(c,rect,text)=>{
          c.fillStyle=WHITE;
          for(const [s,ry] of [['JILROCK  OPTICS',0],['1 : 2.8   /   35 mm',Math.PI]]){
            c.save();c.translate(400,400);c.rotate(ry);c.font='900 27px monospace';c.textAlign='center';
            for(let i=0;i<s.length;i++){c.save();c.rotate((i-(s.length-1)/2)*.074);c.fillText(s[i],0,-302);c.restore()}c.restore();
          }
          for(let i=0;i<64;i++){if(Math.abs(Math.sin(i*Math.PI/32))<.62)continue;c.save();c.translate(400,400);c.rotate(i*Math.PI/32);rect(i===16?LIMEGREEN:WHITE,-1,-316,3,i%4?8:17);c.restore();}
        }));b.material.transparent=true;b.material.depthWrite=false;
      }
      {
        // Front element: a closed plano-convex Crystal Prism dome over the inner glass, bulging out of the barrel.
        // Its stand-in (wire mode, no glass pass) is only a faint glaze, so the painted optics stay readable.
        const a=.64*R,h=.26*R,rs=(a*a+h*h)/(2*h),th=Math.asin(a/rs),flat=new T.Matrix4().makeRotationX(Math.PI/2);
        const geo=mergeGeos([[new T.SphereGeometry(rs,48,16,0,Math.PI*2,0,th),new T.Matrix4().makeTranslation(0,-rs*Math.cos(th),0)],[new T.CircleGeometry(a,48),flat]],false);
        const glaze=GLS.fall(0xBFE9FE);glaze.opacity=.16;glaze.depthWrite=false;
        const dome=new T.Mesh(geo,glaze);dome.rotation.x=-Math.PI/2;dome.position.set(x,y,z-.56*R);obj.add(dome);
      }
    }
    function flash(x,y,z,w,h){
      part(x,y,z,w,h,.055,black);part(x,y,z-.033,w-.065,h-.065,.034,paper);
      return panel(x,y,z-.054,w-.104,h-.10,art(480,156,(c,r)=>{
        r('white',0,0,480,156);
        for(let j=0;j<7;j++)for(let i=0;i<20;i++){r('#cbccc3',i*24,j*23,22,20);r('#f6f6f3',i*24,j*23,18,17);}
      }));
    }
    part(0,.064,.019,3.778,.128,1.385,black,true);
    soft(0,.447,.046,3.87,.74,1.418,.068,coal);
    soft(0,.805,.048,3.965,.157,1.45,.042,black);
    soft(0,1.033,.041,3.91,.366,1.432,.04,graphite);
    for(let j=0;j<7;j++)part(1.536-j*.101,1.003,-.681,.041,.172,.018,black);
    soft(0,1.747,.026,4.034,1.187,1.454,.103,black);
    soft(0,2.617,.035,4.03,1.12,1.45,.138,shell);
    part(0,2.093,-.704,3.88,.12,.047,paper);
    part(0,2.033,-.716,3.912,.069,.049,sage);
    part(0,1.961,-.714,3.912,.069,.049,blue);
    soft(-1.264,3.319,.014,1.145,.506,1.02,.101,black);
    soft(-1.262,3.575,-.005,1.04,.161,.944,.066,graphite);
    dot(1.339,3.328,.025,.299,.385,black,'y');dot(1.339,3.558,.025,.238,.121,sage,'y');
    const flashPane=flash(1.256,2.612,-.728,1.174,.588);
    soft(-1.254,2.605,-.715,1.085,.662,.163,.052,coal);
    part(-1.254,2.604,-.808,.827,.437,.028,black);
    part(-1.254,2.604,-.829,.694,.332,.024,deep);
    panel(-1.254,2.604,-.846,.681,.328,art(260,126,(c,r)=>{
      r(NAVY,0,0,260,126);r(BLUE,0,0,130,67);
      for(let i=0;i<9;i++)r(WHITE,94,12+i*9,9+i*9,9);
      r(NAVY,94,93,55,12);r(WHITE,121,83,18,15);r(WHITE,130,98,18,15);
    }));
    dot(-.472,2.663,-.73,.115,.109,black);dot(-.472,2.668,-.789,.063,.03,sage);
    for(let i=0;i<6;i++)part(.204+i*.058,2.7,-.707,.026,.286,.014,coal);
    const lensIndex=obj.children.length;
    lens(-.206,1.613,-.796,.842);
    lensGroup.add(...obj.children.slice(lensIndex));
    for(const [r,z,m] of [[.287,-.737,graphite],[.228,-.802,black],[.192,-.871,sage]])dot(1.359,1.553,z,r,.116,m);
    panel(-1.513,1.591,-.727,.621,.377,art(480,292,(c,r,t)=>{
      r(BLACK,0,0,480,292);t('JLR',WHITE,17,24,439,158,'italic 900');t('INSTANT',LIMEGREEN,26,202,406,71,'bold','monospace');
    }));
    soft(0,.568,-.664,3.416,.329,.30,.048,graphite);
    part(0,.624,-.821,3.19,.112,.056,black,true);
    part(0,.536,-.831,3.139,.062,.098,coal);
    for(const sign of [-1,1]){
      const tex=art(420,380,(c,r,t)=>{
        r(WHITE,0,0,420,380);t('JILROCK',BLACK,30,33,362,70,'950');
        for(let i=0;i<5;i++)r([BLACK,NAVY,BLUE,LIMEGREEN,BLACK][i],30,134+42*i,360,42);
      });panel(sign*2.022,2.572,.033,1.11,.802,tex,sign*Math.PI/2);
    }
    // Raised window frame. The window controls are part of the casing.
    const barY=3.252;
    part(0,barY,-.614,4.08,.542,.342,black);
    part(.018,barY+.017,-.635,4.046,.51,.324,paper);
    part(-.005,barY-.005,-.662,4.012,.478,.282,cream);
    panel(0,barY,-.81,3.946,.414,art(1480,155,(c,r,t,ico)=>{
      r(NAVY,0,0,1480,155);ico(26,22,9,LIMEGREEN,NAVY);
      t('PHOTO.EXE','#fff',199,35,638,87);
    }));
    for(let i=0;i<3;i++){
      const x=-1.066-.345*i-(i===2?.038:0);
      part(x,barY,-.82,.306,.318,.056,black);
      panel(x,barY,-.85,.304,.314,art(108,112,(c,r)=>{
        r('#101010',0,0,108,112);r('#fff',0,0,102,106);r('#77776f',6,6,96,100);r('#d6d6cb',6,6,90,94);
        if(i===0)r(BLACK,23,73,43,10);
        if(i===1){r(BLACK,24,26,55,54);r('#d6d6cb',31,40,41,33);}
        if(i===2)for(let j=0;j<9;j++)for(const x of [24+j*5,64-j*5])r(BLACK,x,29+j*5,14,11);
      }));
    }
    part(1.359,1.553,-.733,.66,.666,.06,graphite);
    part(1.367,1.562,-.767,.609,.609,.02,black);
    const status=art(490,70,()=>{});
    panel(-.921,.232,-.729,1.35,.193,status);
    let statusStep=-1;
    function printStatus(step){
      if(statusStep===step)return;
      statusStep=step;
      const c=status.image.getContext('2d');
      c.fillStyle=BLACK;c.fillRect(0,0,490,70);
      c.fillStyle=WHITE;c.font='bold 54px monospace';c.fillText(step===0?'READY':'PRINT',11,54);
      c.fillStyle='#d6d6cb';c.fillRect(194,6,288,58);
      c.fillStyle=NAVY;c.fillRect(199,11,278,48);
      c.fillStyle=LIMEGREEN;
      for(let i=0;i<(step||10);i++)c.fillRect(203+i*27,15,24,40);
      status.needsUpdate=true;
    }
    const photo=art(512,544,()=>{});
    function paintPrint(img){
      const c=photo.image.getContext('2d');
      c.fillStyle='#faf8ef';c.fillRect(0,0,512,544);
      c.fillStyle=BLUE;c.fillRect(13,13,486,412);
      if(img)c.drawImage(img,13,13,486,412);
      c.fillStyle=BLACK;c.font='900 65px Archivo, Arial, sans-serif';c.fillText('JILROCK',18,505,365);
      c.fillStyle=LIMEGREEN;c.fillRect(416,445,75,75);
      c.fillStyle=BLACK;
      for(const [x,y,w,h] of [[432,460,8,14],[466,460,8,14],[429,487,8,9],[469,487,8,9],[437,496,32,7]])c.fillRect(x,y,w,h);
      photo.needsUpdate=true;
    }
    const demo=new Image();
    let localPrint=false,shutterAt=0,lastFeed=1;
    demo.crossOrigin='anonymous';
    demo.onload=()=>{if(alive&&!localPrint)paintPrint(demo)};
    demo.onerror=()=>{const fallback=alternate(o.base+'instant.jpg');demo.onerror=null;if(alive&&fallback)demo.src=fallback;};
    paintPrint();demo.src=o.base+'instant.jpg';
    // Only the client that took the portrait sees that image printed here.
    feedBoothPhoto=img=>{localPrint=true;paintPrint(img);shutterAt=photoClock();};
    const paperGeo=new T.PlaneGeometry(1.13,1.199,1,16),points=paperGeo.attributes.position;
    const curl=new T.Mesh(paperGeo,new T.MeshBasicMaterial({map:photo,side:T.DoubleSide}));
    curl.rotation.y=Math.PI;curl.position.set(.784,.633,-.842);
    g.add(curl);
    function feed(k){
      // Bend the emerging edge as it moves. Never stretch the photograph.
      for(let n=0;n<points.count;n++){
        const s=(1-paperGeo.attributes.uv.getY(n))*1.199*k;
        points.setY(n,-.19*s-.16*s*s);points.setZ(n,s*.827);
      }
      points.needsUpdate=true;photo.repeat.y=k;
      curl.visible=k>.005&&obj.visible;
    }
    feed(1);printStatus(0);
    const ease=x=>{x=Math.max(0,Math.min(1,x));return x*x*(3-2*x);};
    // Only show the housing outline when the booth blocks the walking camera.
    // A full triangle wireframe would put every lens spoke across the avatar.
    const boundary=new T.Box3(new T.Vector3(studioX-2.04,0,studioZ-.72),new T.Vector3(studioX+2.04,3.53,studioZ+.91));
    const optics=new T.Box3(new T.Vector3(studioX-1.065,.76,studioZ-1.37),new T.Vector3(studioX+.65,2.47,studioZ-.72));
    const guideInk=new T.LineBasicMaterial({color:0x121330,transparent:true,opacity:.36,depthWrite:false});
    const housing=new T.BoxGeometry(4.08,3.53,1.63);
    const outline=new T.LineSegments(new T.EdgesGeometry(housing),guideInk);
    housing.dispose();outline.position.set(0,1.765,-.035);outline.visible=false;g.add(outline);
    const arc=[];
    for(let j=0;j<40;j++){
      const a=Math.PI*j/20;
      arc.push(new T.Vector3(-.206+.842*Math.cos(a),1.613-1.765+.842*Math.sin(a),-1.32));
    }
    outline.add(new T.LineLoop(new T.BufferGeometry().setFromPoints(arc),guideInk));
    const sight=new T.Ray(),hit=new T.Vector3();
    const inSight=box=>sight.intersectBox(box,hit)&&hit.distanceToSquared(sight.origin)<cam.position.distanceToSquared(sight.origin);
    function blocked(y){
      sight.origin.copy(me.position);sight.origin.y+=y;
      sight.direction.subVectors(cam.position,sight.origin).normalize();
      return inSight(boundary)||inSight(optics);
    }
    updateBooth=()=>{
      const cut=!posing&&!wireOn&&Math.abs(me.position.x-studioX)<12&&Math.abs(me.position.z-studioZ)<11&&
        (blocked(1.43)||blocked(.56));
      outline.visible=!!cut;
      obj.visible=lensGroup.visible=!cut;
      curl.visible=!cut&&lastFeed>.005;
      if(!shutterAt)return;
      const ms=photoClock()-shutterAt,k=ease(ms/820);
      lensGroup.position.z=-.09*(1-k);
      flashPane.material.color.setScalar(1+3*(1-ease(ms/120)));
      if(k!==lastFeed){feed(k);lastFeed=k;}
      printStatus(k>=1?0:1+Math.floor(k*9));
      if(k>=1)shutterAt=0;
    };
    const X=studioX,Z=studioZ;
    COL.push([X-2.04,X+2.04,Z-.724,Z+.91,3.525],
      [X-1.07,X+.66,Z-1.365,Z-.72,2.47],[X+.21,X+1.36,Z-1.71,Z-.72,.675]);
    for(const slip of strips)batchGroup(slip);
    batchGroup(lounge,o=>o===disk||mugs.includes(o.parent)||strips.includes(o.parent));batchGroup(obj);batchGroup(lensGroup);GLS.scan(lensGroup);
  }


  // The room log is a physical print on the unoccupied south wall.
  const counts={visits:null,finishes:null,marks:null};
  const logFace=ctex(912,525,c=>{}),logPanel=new T.Mesh(new T.PlaneGeometry(5.6,3.22),new T.MeshBasicMaterial({map:logFace}));
  logPanel.position.set(-9.72,3.28,HZ-.036);logPanel.rotation.y=Math.PI;sc.add(logPanel);
  const paintLog=(data={})=>{
    const prev=counts.visits+'-'+counts.finishes+'-'+counts.marks;
    for(const key of Object.keys(counts))if(Number.isInteger(data[key]))
      counts[key]=key==='marks'?data[key]:Math.max(counts[key]||0,data[key]);
    if(logFace.painted&&prev===counts.visits+'-'+counts.finishes+'-'+counts.marks)return;
    const c=logFace.image.getContext('2d'),ink='#10110e',paper='#eeeee4',lime='#c8ff16';
    const r=(x,y,w,h,f)=>{c.fillStyle=f;c.fillRect(x,y,w,h);};
    r(0,0,912,525,ink);r(6,6,900,513,paper);r(13,13,893,506,'#85857f');r(13,13,886,499,'#d6d6cb');
    r(23,24,865,84,'#000660');r(43,43,49,43,paper);r(50,51,35,27,'#121247');
    for(let i=0;i<3;i++)r(54+i*10,64-i*5,6,10+i*5,lime);
    c.font='900 49px Archivo,Arial';c.textAlign='left';c.fillStyle=paper;c.fillText('GALLERY.LOG',116,84);
    for(let i=0;i<3;i++){const x=679+i*68;r(x,35,59,60,'#eee');r(x+5,40,54,55,'#77776f');r(x+5,40,49,50,'#d6d6cb');c.fillStyle=ink;c.textAlign='center';c.font='bold 39px Arial';c.fillText(['_','□','×'][i],x+29,76);}
    for(const [i,[label,num]] of [['VISITS',counts.visits],['FINISHES',counts.finishes],['SIGNATURES',counts.marks]].entries()){
      const y=137+i*119;c.font='900 46px Archivo,Arial';c.textAlign='left';c.fillStyle=ink;c.fillText(label,55,y+64);
      r(482,y,383,97,paper);r(482,y,377,91,'#797974');r(488,y+6,371,85,ink);
      const value=num==null?'------':String(num).padStart(6,'0');
      c.font='bold 70px monospace';c.textAlign='right';
      c.fillStyle=lime;c.fillText(value,832,y+73,322);
    }
    logFace.painted=true;logFace.needsUpdate=true;
  };
  paintLog();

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
  {
    const panel = (a,b,y,h,color) => {
      const m = block(HX+.34,(a+b)/2,.52,b-a,h,color,0,0,staticW);
      m.position.y += y;
    };
    const l=roomZ-PW/2, r=roomZ+PW/2, sill=PY-PH/2, top=PY+PH/2;
    panel(-3,l,0,WH,0xd6d6cb); panel(r,5,0,WH,0xd6d6cb);
    panel(l,r,0,sill,0x10110e); panel(l,r,top,WH-top,0xd6d6cb);
  }
  /* single reusable GPU video plane for full-length artwork playback (no per-frame 2D canvas redraw) */
  /* small pool of GPU video planes: the nearest artwork plays, its neighbours are buffered ahead so playback starts at once */
  let artNear = null, artC = null, artCt = 0, vpT = 0, cur = null; const VP = [];
  // Both views share a media clock, a decoder and a single GPU plane.
  // The left half is the final shot. The right half is the aligned plate.
  // Seconds of matching material in each film. Never cut the original timeline.
  // Warby's clean take starts 18 frames into the final at 30 fps.
  // Samsung has stills for three setups. The opening angle returns before the wide shot.
  const stillRanges={samsung:[[0,157],[403,445],[445,491],[552,666]]};
  const comparisons={bmw:[0,445/30],oppocinema:[0,Infinity],warby:[18/30,Infinity],
    pizza:[0,Infinity],lambo:[0,Infinity],unitel:[0,Infinity],
    neckday:[0,394/30],snowdubai:[0,592/30],
    toycar:[0,Infinity],oppo:[0,Infinity],msi:[0,Infinity],treadmill:[0,Infinity],
    antalya:[0,393/25],jelly:[0,Infinity],basket:[0,Infinity]};
  const canCompare=s=>{
    if(!s?.paired||!s.art||!s.mesh.visible)return false;
    const key=s.art.w.k,t=s.v.currentTime;
    if(stillRanges[key])return stillRanges[key].some(([start,end])=>t>=start/30&&t<end/30);
    const [from,to]=comparisons[key];
    return t>=from&&t<to;
  };
  let compareInput=null,pausedPlate=null;
  const revealPlate=input=>{
    if(input!=null&&cur?.paired&&stillRanges[cur.art?.w.k]){
      if(!canCompare(cur)||cur.v.paused)return;
      pausedPlate=cur.v;
      pausedPlate.pause();
    }else if(input==null&&pausedPlate){
      const video=pausedPlate;
      pausedPlate=null;
      if(alive&&cur?.v===video&&!video.error)video.play().catch(()=>{});
    }
    compareInput=input;
    if(cur?.paired)vcrop(cur);
  };
  const showVid = () => { const s = cur; if (s && artNear && s.art === artNear && s.v.readyState >= 2 && !s.mesh.visible) { mark('video start'); vcrop(s); if (s.mesh.parent !== artNear.m) artNear.m.add(s.mesh); s.mesh.visible = true; } };
  /* fit the video into the work's picture area: cover crop, plus the work's own zoom/focus (press room) */
  const vcrop = s => { const a = s.art, v = s.v, va = (v.videoWidth || 9) / (s.paired?2:1) / (v.videoHeight || 16), ta = a && a.vw ? a.vw / a.vh : 344 / 637, z = a && a.zoom > 1 ? a.zoom : 1, fo = (a && a.focus) || [.5, .5]; let rx = 1, ry = 1; if (va > ta) rx = ta / va; else ry = va / ta; rx /= z; ry /= z;
    const cl = (q, r) => Math.max(0, Math.min(1 - r, q)); s.tex.repeat.set(rx, ry); s.tex.offset.set(cl(fo[0] - rx / 2, rx), cl(1 - fo[1] - ry / 2, ry));
    if(s.paired){
      s.tex.repeat.x*=.5;
      s.tex.offset.x=s.tex.offset.x*.5+(compareInput!=null&&cur===s ? .5 : 0);
    }
    if (a && a.vw) { s.mesh.scale.set(a.vw / (PW * 344 / 360), a.vh / (PH * 637 / 700), 1); s.mesh.position.set(0, a.vy || 0, .012); } else { s.mesh.scale.set(1, 1, 1); s.mesh.position.set(0, -PH * 23.5 / 700, .012); } };
  const mkV = () => { const v = document.createElement('video'); v.muted = true; v.loop = true; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('muted', ''); v.crossOrigin = 'anonymous'; v.preload = 'auto';
    const tex = new T.VideoTexture(v); tex.encoding = T.sRGBEncoding; tex.minFilter = T.LinearFilter; tex.magFilter = T.LinearFilter; if (JT.vrgba) tex.format = T.RGBAFormat;
    const mesh = new T.Mesh(new T.PlaneGeometry(PW * 344 / 360, PH * 637 / 700), new T.MeshBasicMaterial({ map: tex }));
    mesh.position.set(0, -PH * 23.5 / 700, .012); mesh.userData.art = true; mesh.visible = false;
    const s = { v, tex, mesh, art: null, tries: 0 }; v.onloadedmetadata = () => vcrop(s); /* a failed load (the file host sometimes fumbles the first request) is retried a few times */ v.onerror = () => { const a = s.art, u = v.currentSrc || v.src; if (!a || s.tries++ >= 3) return;
      if(s.paired&&(!alternate(u)||s.tries>1)){
        if(cur===s)revealPlate(null);s.mesh.visible=false;s.paired=false;v.src=CDN+'m/'+a.w.k+'.mp4';if(cur===s)v.play().catch(()=>{});return;
      } setTimeout(() => { if (alive && s.art === a && v.error) { v.src = alternate(u)||u; v.load(); if (cur === s) v.play().catch(() => {}); } }, 900 * s.tries); }; v.onplaying = showVid; v.oncanplay = showVid; VP.push(s); return s; };
  for (let k = 0; k < (isMob?1:JT.vpool||3); k++) mkV();
  const adist = a => Math.hypot(a.fx - me.position.x, a.fz - me.position.z);
  const slotFor = (a,keep) => { let s = VP.find(q => q.art === a); if (s) return s; let fd = -1; for (const q of VP) { if (q === cur||keep?.includes(q.art)) continue; const d = q.art ? adist(q.art) : 1e9; if (d > fd) { fd = d; s = q; } }
    s.mesh.visible = false; s.art = a; s.tries = 0; const key=a.w.k;
    s.paired=!!(comparisons[key]||stillRanges[key])&&!a.room&&!saveData;
    // Request metadata only for nearby videos until they become active.
    s.v.preload=keep?'metadata':'auto';
    s.v.src = s.paired?(key==='pizza'?o.base:edition)+key+'-pair.mp4':a.url || CDN + 'm/' + a.w.k + '.mp4'; return s; };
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
  // Body: one closed Crystal Prism shell (clear acrylic), the neck tenon shows through it. Neck, head, strings, bridge, pickups stay solid.
  gpart(guitar,new T.ExtrudeGeometry(outline,{depth:.05,bevelThickness:.012,bevelSize:.012,bevelSegments:3}),red,0,0,-.03);
  slab(guitar,0xc78138,.424,0,0,.7,.083,.05);
  slab(guitar,INK,.423,0,.028,.69,.076,.014);
  // Headstock: a beveled Crystal Prism shell in a faint rose (same family as the body). Chrome tuners and string posts stay solid.
  gpart(guitar,GLS.box(.18,.092,.052,.012),0xFF9CAB,.843,.012,.006).rotation.z=.13;
  for(let i=0;i<6;i++){
    const x=.79+(i%3)*.052,m=new T.Mesh(new T.CylinderGeometry(.0065,.0065,.016,10),lam(chrome));
    m.rotation.x=Math.PI/2;m.position.set(x,.012+(x-.843)*.131+(i<3?.024:-.024),.038);guitar.add(m);
  }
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
  // One closed Crystal Prism shell: the old ply stack's outline, upturned kicks and shallow concave (.107 to .145 at the centre).
  {const m=new T.Mesh(GLS.deckGeo(),GLS.fall(LIME));m.position.y=.126;deck.add(m);}
  for(const s of [-1,1]){
    slab(deck,chrome,0,.099,s*.32,.096,.022,.11);
    slab(deck,INK,0,.078,s*.32,.06,.036,.057);
    part(deck,new T.CylinderGeometry(.019,.019,.327,10),chrome,0,.053,s*.32).rotation.z=Math.PI/2;
    for(const side of [-1,1]){
      for(const [r,w,x,c] of [[.053,.052,.143,IVORY],[.033,.009,.17,LIME],[.016,.012,.175,INK]])
        part(deck,new T.CylinderGeometry(r,r,w,16),c,side*x,.053,s*.32).rotation.z=Math.PI/2;
      for(const dz of [-.031,.031])slab(deck,chrome,side*.045,.147,s*.32+dz,.013,.005,.013);
    }
  }
  for(let i=-1;i<=1;i++)slab(deck,LIME,0,.149,i*.052,.225,.005,.023).rotation.y=-.38;
  for(const g of [guitar,deck,stand]){batchGroup(g);sc.add(g);}
  GLS.scan(deck);GLS.scan(guitar);
  const fretLight=slab(guitar,LIME,.7,0,.055,.013,.082,.005);
  fretLight.visible=false;
  // Sample just the upper body after locomotion. Keep the instrument at the
  // moving pelvis height without inheriting the legs' twisting motion.
  function guitarLayer(root,model){
    const hips=root.getObjectByName('mixamorigHips'),clip=A.guitar.getClip();
    const tracks=clip.tracks.filter(t=>/Spine|Neck|Head|Shoulder|Arm|Hand/.test(t.name))
      .map(t=>[root.getObjectByName(t.name.split('.')[0]),t.createInterpolant()]);
    const hipTrack=clip.tracks.find(t=>t.name==='mixamorigHips.quaternion').createInterpolant();
    const correction=new T.Quaternion(),base=new T.Quaternion();
    const vec=()=>new T.Vector3(),rot=new T.Quaternion(),parentQ=new T.Quaternion();
    // Solve in world space so both player rigs can turn and travel freely.
    function aim(bone,from,to){
      bone.parent.getWorldQuaternion(parentQ).invert();
      rot.setFromUnitVectors(from.normalize().applyQuaternion(parentQ),to.normalize().applyQuaternion(parentQ));
      bone.quaternion.premultiply(rot);
    }
    function arm(side){
      const bone=s=>root.getObjectByName('mixamorig'+side+s);
      const upper=bone('Arm'),lower=bone('ForeArm'),hand=bone('Hand'),finger=bone('HandIndex3'),thumb=bone('HandThumb3');
      const a=vec(),b=vec(),c=vec(),axis=vec(),bend=vec(),tmp=vec(),goal=vec(),tip=vec();
      return (x,y,z,dx,dy,dz)=>{
        model.localToWorld(goal.set(x,y,z));
        model.localToWorld(tip.set(x+dx,y+dy,z+dz));
        upper.getWorldPosition(a);lower.getWorldPosition(b);hand.getWorldPosition(c);
        const u=a.distanceTo(b),v=b.distanceTo(c);
        // Preserve the sampled finger curl and solve the wrist from the contact point.
        const reach=finger.getWorldPosition(tmp).distanceTo(c);
        goal.sub(tip).setLength(reach).add(tip);
        axis.subVectors(goal,a);
        const d=Math.max(Math.abs(u-v)+.001,Math.min(axis.length(),u+v-.001));
        axis.normalize();
        const along=(u*u-v*v+d*d)/(2*d);
        // The picking elbow clears the outer bout. The other stays below the neck.
        if(side==='Right')bend.set(-1,-.25,.82);else bend.set(.18,-1,-.65);
        bend.transformDirection(model.matrixWorld);
        bend.addScaledVector(axis,-bend.dot(axis)).normalize().multiplyScalar(Math.sqrt(Math.max(0,u*u-along*along))).addScaledVector(axis,along);
        aim(upper,b.sub(a),bend);
        lower.getWorldPosition(b);hand.getWorldPosition(c);
        aim(lower,c.sub(b),tmp.subVectors(goal,b));
        hand.getWorldPosition(c);
        aim(hand,finger.getWorldPosition(tmp).sub(c),tip.sub(c));
        if(side==='Left'){
          // Keep the thumb behind the neck as the elbow changes direction.
          axis.subVectors(finger.getWorldPosition(tmp),c).normalize();
          bend.set(.65,0,-1).transformDirection(model.matrixWorld).projectOnPlane(axis);
          aim(hand,thumb.getWorldPosition(tmp).sub(c).projectOnPlane(axis),bend);
        }
      };
    }
    const left=arm('Left'),right=arm('Right');
    let equipTime=0,time=0,fret=.65,prior=0,stroke=0,from=0,direction=1,pulse=0,spread=0,sway=0;
    const head=root.getObjectByName('mixamorigHead'),chest=root.getObjectByName('mixamorigSpine2');
    const pickup=model===guitar?{p:model.position.clone(),r:model.quaternion.clone(),size:model.scale.x}:null;
    model.scale.setScalar(1);
    return (dt,remaining,index)=>{
      const hit=remaining>0;
      const local=model===guitar;
      const attack=hit&&(remaining>prior+.001||remaining===prior);
      if(attack){
        direction=prior>.12?-direction:1;
        from=stroke;
      }
      const chord=local&&held.size>1;
      spread+=((chord?1:0)-spread)*(1-Math.exp(-22*dt));
      pulse+=(Number(hit||local&&held.size>0)-pulse)*(1-Math.exp(-9*dt));
      sway+=dt*(2.5+2*pulse);
      prior=remaining;
      time=(time+dt*(hit?1.12:.38))%clip.duration;
      correction.copy(hips.quaternion).conjugate().multiply(base.fromArray(hipTrack.evaluate(time)));
      for(const [bone,sampler] of tracks)if(bone){
        bone.quaternion.fromArray(sampler.evaluate(time));
        if(bone.parent===hips)bone.quaternion.premultiply(correction);
      }
      const phase=1-Math.min(1,Math.max(0,remaining/.38));
      // One attack per key, alternating direction on fast repeats.
      const pick=Math.min(1,phase/.21),recover=Math.max(0,(phase-.21)/.79);
      stroke=hit?(from+(direction-from)*pick*(2-pick))*(1-recover)**2:0;
      const nod=Math.sin(Math.PI*phase)**2;
      const rock=Math.sin(sway)*(.018+.035*pulse);
      chest.rotation.z+=rock;
      chest.rotation.y+=.04*stroke;
      head.rotation.z-=rock*.65;
      head.rotation.x+=.075+.135*nod;head.rotation.y-=.105;
      chest.rotation.x+=.038*nod;
      model.rotation.set(.019*nod,.085+.015*Math.sin(time*2),.245+rock*.55-.029*nod);
      model.position.set(-.175+hips.position.x*.01,hips.position.y*.01+.018,.205+hips.position.z*.01);
      equipTime=hit?1:equipTime+dt;
      if(pickup&&equipTime<.36){
        const u=Math.min(1,equipTime/.36),w=u*u*(3-2*u);
        model.position.lerp(pickup.p,1-w);
        model.position.y+=.12*Math.sin(u*Math.PI);
        model.quaternion.slerp(pickup.r,1-w);
        model.scale.setScalar(1+(pickup.size-1)*(1-w));
      }else model.scale.setScalar(1);
      model.updateWorldMatrix(true,false);
      const x=.755-.94*(1-Math.pow(2,-[0,3,5,6,7,8,10][index]/12));
      fret+=(Math.min(.721,x+.012)-fret)*(1-Math.exp(-34*dt));
      const grip=.044+.045*Math.max(0,(fret-.55)/.171);
      left(fret-grip,-.119,.101,grip,.13-.009*spread,-.038);
      const sweep=stroke*(local&&palm?.55:1+.23*spread);
      const lift=.012*Math.abs(sweep);
      right(-.18+.011*sweep,.093-.039*sweep,.137+lift,.111,-.085-.027*sweep,-.074);
    };
  }
  let localLayer;
  let gear='',roll=0,heading=0,gearReady=false,hitTime=0,activeChord='',gearRoot;
  const skate={};
  // Board simulation. SI units; the only ground geometry is the gallery's own
  // collision list, its taskbar cabinet, and the two wall transitions.
  const boardPhysics=(()=>{
    const PI=Math.PI, TAU=PI*2, gravity=24.8, tick=1/180, track=.32, wheel=.053;
    const cap=(x,lo,hi)=>Math.max(lo,Math.min(hi,x)),wrap=x=>Math.atan2(Math.sin(x),Math.cos(x));
    const damp=(a,b,rate,dt)=>b+(a-b)*Math.exp(-rate*dt);
    const ledgeHeight=.90, railLine=ledgeZ-.286;
    const lip=1.48, rollingR=Math.sqrt((coveRadius-wheel)**2-track**2)+wheel;
    const rim=rollingR*lip, timeToFail=1.81;
    // Physics events survive multiple substeps in a display frame. Playback
    // and decoding belong to the audio mixer, never to the physics loop.
    const hit=(k,name,strength=1)=>{if(k.sounds.length<12)k.sounds.push({name,strength:clamp01(strength),fall:k.fallStyle,hard:name==='loose'&&k.loose.hard});};
    // A damped angular or linear joint, integrated at the wheel step.
    function spring(k,key,target,hz,loss,dt){
      const v=key+'V';
      k[v]+=dt*(hz*hz*(target-k[key])-2*loss*hz*k[v]);
      k[key]+=dt*k[v];
    }
    // Look up the chord joining the axle centres on the concave surface.
    // The first wheel reaches the radius while the other is still on the floor.
    function sample(s){
      if(s<=-track)return {d:s,y:0,a:0};
      if(s>=rollingR*Math.asin(track/(coveRadius-wheel))){
        const a=s/rollingR;
        return {d:rollingR*Math.sin(a),y:coveRadius-rollingR*Math.cos(a),a};
      }
      let a=0;
      const d=s<0?s:rollingR*Math.sin(s/rollingR);
      for(let i=0;i<6;i++){
        const px=Math.max(0,d+track*Math.cos(a)-wheel*Math.sin(a));
        a=Math.asin(((coveRadius-wheel)-Math.sqrt((coveRadius-wheel)**2-px*px))/(2*track));
      }
      return {a,d,y:track*Math.sin(a)+wheel*(1-Math.cos(a))};
    }
    function startHeading(ideal){
      // Choose the smallest unobstructed turn from the pickup. This avoids
      // sending a first push straight into the next sculpture.
      const {x,z}=me.position;
      let choice=ideal,best=-1;
      for(const angle of [0,.19,-.19,.36,-.36,.55,-.55,.8,-.8,1.05,-1.05]){
        const dir=ideal+angle,dx=Math.sin(dir),dz=Math.cos(dir);
        let t=.25;
        for(;t<22;t+=.33){
          const px=x+t*dx,pz=z+t*dz;
          if(Math.abs(px)>HX-.45||Math.abs(pz)>HZ-.48)break;
          if(px>HOLE.x0&&px<HOLE.x1&&pz>HOLE.z0&&pz<HOLE.z1)break;
          if(COL.some(b=>px>b[0]-.61&&px<b[1]+.61&&pz>b[2]-.61&&pz<b[3]+.61&&b[4]>.1&&(!b[5]||b[5]<1.9)))break;
        }
        const score=t-12*Math.abs(angle);
        if(score>best){best=score;choice=dir;}
        if(angle===0&&t>=17)break;
      }
      return choice;
    }
    function reset(speed=0,face=heading,mounted=false){
      const p=me.position;
      Object.assign(skate,{
        x:p.x,y:p.y,z:p.z,dx:speed*Math.sin(face),dz:speed*Math.cos(face),vy:0,
        time:0,acc:0,mount:mounted?1:0,stopping:false,off:false,drive:0,
        pivot:mounted?0:wrap((me.rotation.y||0)-face),turnIn:mounted?1:0,
        speed,travel:face,yaw:face,yawRate:0,steer:0,lean:0,stance:0,plant:0,
        trucks:0,trucksV:0,loadBias:0,loadBiasV:0,settle:0,settleV:0,rollAngle:0,rollAngleV:0,
        airborneLean:0,airborneLeanV:0,winding:0,windingV:0,preload:0,preloadV:0,
        landVel:0,ankle:0,ankleV:0,catchT:0,impactAge:0,fallStyle:0,missAxis:0,
        push:null,kick:1,plough:0,skid:0,skidV:0,dragFoot:0,carve:0,carveV:0,
        sounds:[],compress:0,compressV:0,stepForce:0,pushAge:10,
        rollBias:0,rollBiasV:0,airHold:false,grab:0,grip:0,gripV:0,
        yawSlip:0,heelTurn:0,impulseSide:1,armDrift:0,armDriftV:0,
        contact:0,rideLoad:0,rideLoadV:0,
        footZ:-.12,footX:-.31,footH:0,stride:0,brake:0,stepPhase:0,
        pop:false,phase:0,airAge:0,charge:0,load:0,press:false,armed:false,buffer:0,
        impulse:0,h0:0,lockEdge:false,queuedMove:'',queuedSpin:false,
        flip:false,shove:false,spin:0,spinPhase:0,move:0,turns:1,trickW:0,spinW:0,catch:0,
        ride:null,wallRoll:0,wallUsed:false,wallExit:null,grind:false,rail:null,slide:0,truckLoad:0,truckLoadV:0,manual:false,balance:0,torque:0,tail:0,tailV:0,balanceAge:0,neutral:false,
        curve:null,vert:null,slope:0,contactPitch:0,sideExit:false,onPath:false,wall:0,landing:0,impact:0,approach:0,
        bail:0,bailType:"",fall:0,fallV:0,recovery:0,crashSpeed:0,crashSide:1,lastForward:-1000,
        bankCrash:null,camera:null,loose:null,glance:null,missed:false,retreat:false,flatHeight:p.y,manualQueued:false,exit:0,blocked:0,show:''
      });
      roll=spd=speed;heading=face;air=false;jvy=0;vx=skate.dx;vz=skate.dz;
    }
    const held=()=>!!keys[' ']||jumpId!==null;
    const canMove=k=>gear==='board'&&k.mount===1&&!k.bail&&!k.off&&!k.stopping&&!falling;
    function clearTrick(k){
      k.flip=k.shove=false;k.move=k.spin=k.spinPhase=k.spinW=k.trickW=k.catch=0;k.turns=1;
    }
    function trick(k,what){
      if(what==='spin'){
        if(k.spin&&!k.spinDone)return;
        if(k.spinDone)k.spin=0;k.spinDone=false;
        k.spin=k.steer>.1?-1:k.steer<-.1?1:k.curve?.turn||1;
        // Angular impulse. Tucking changes the speed of rotation.
        k.spinW=1.76;k.spinPhase=0;
      }else if(!k.shove&&!k.flip){
        k.flip=what==='flip';k.shove=what==='shove';
        k.trickW=k.flip?2.86:3.1;k.move=0;k.turns=1;
      }else if(k.move<.56&&k.turns===1&&what===(k.flip?'flip':'shove')){
        k.turns=2;k.trickW=4.3;
      }
    }
    function button(what){
      const k=skate;
      if(!canMove(k))return;
      if(k.ride){leaveWall(k,true);if(what)trick(k,what);return;}
      if(what){
        if(k.pop&&(k.grab<.2||what==='spin'))trick(k,what);
        else if(k.press||k.curve?.mode==='up'){
          if(what==='spin')k.queuedSpin=true;else k.queuedMove=what;
        }else note(DESK?'SPACE TO JUMP · THEN Z / X / C':'JUMP FIRST · THEN TRICK');
      }else if(k.pop){
        if(k.vy<0&&k.phase>.79)k.buffer=.14;
        else if(k.vert&&!k.lockEdge&&!k.spin&&!k.flip&&!k.shove&&k.vy>=-4.5&&Math.abs(FX(k.x,k.z))>HX-1.8&&
                (Math.abs(k.dz)>1.2||Math.abs(k.steer)>.16))k.vert.wallTap=k.airAge+.38;
        else k.airHold=true;
      }else if(k.curve){if(k.curve.mode==='up'){k.curve.pump=true;k.curve.power=.42;}}
      else {k.press=true;k.load=k.push&&k.push.stage!==2?.124:.088;k.charge=0;}
    }
    function balance(){
      const k=skate;
      if(!canMove(k))return;
      if(k.ride)return;
      if(k.grind){jumpOff(k,false);return;}
      if(k.pop||k.press||k.curve){k.lockEdge=!k.lockEdge;return;}
      if(k.speed<.9&&!k.manual){note('PUSH FIRST');return;}
      if(k.manual)hit(k,'set',.28);k.manual=!k.manual;
      k.neutral=true;k.torque=k.balanceAge=k.balance=0;withdraw(k);
    }
    function runout(k,yaw){
      const dx=Math.sin(yaw),dz=Math.cos(yaw);
      const back=k.curve?.free&&k.curve.side*dx<0;
      const rear=back?OX(k.x,k.z)+k.curve.side*HX:0;
      for(let t=.18;t<2.48;t+=.18){
        const x=k.x+t*dx,z=k.z+t*dz;
        // A tumbling board may be broadside. Test its whole span at a
        // ramp end, even when the centre has not entered the curve.
        const ax=Math.abs(x),fx=Math.abs(FX(x,z)),lane=Math.abs(z-CC(x,z)),laneH=CH(x,z);
        if(Math.abs(z)>HZ-.54||!secIn&&ax>HX-.54&&!back||
           fx>bankStart-.49&&lane<laneH+.55&&
           (fx>Math.abs(FX(k.x,k.z))||lane<Math.abs(k.z-CC(k.x,k.z))))return t-.18;
        if(COL.some(a=>{
          if(a[5]>1.8||a[4]!=null&&a[4]<=.08)return false;
          // The first few centimetres of a rebound still overlap the
          // wall's standing clearance. It cannot block motion away from it.
          if(back&&a[4]===WH&&Math.abs(a[dx<0?0:1]-rear)<.01)return false;
          // Starting above a lip is legal. Moving away from its face must
          // not be rejected by the expanded collision box at the first step.
          if(a[4]<=k.y+.01&&k.z<a[2]&&dz<0)return false;
          return x>a[0]-.54&&x<a[1]+.54&&z>a[2]-.54&&z<a[3]+.54;
        }))return t-.18;
      }
      return 2.48;
    }
    function fail(k,wall=false){
      if(k.bail)return;
      const sideFall=k.curve?.free?{side:k.curve.side,turn:k.curve.turn,roll:k.contactPitch,travel:k.travel}:null;
      const incomingX=k.dx,incomingZ=k.dz;
      k.ride=null;k.wallRoll=0;k.wallExit=null;
      const partial=k.spin*TAU*k.spinPhase;
      const skidAngle=k.missAxis||wrap(partial+k.yaw+k.yawSlip-k.travel);
      const broadside=Math.sin(skidAngle);
      const lateral=!wall&&!k.manual&&!k.grind&&Math.abs(broadside)>.564;
      const sign=sideFall?sideFall.turn:k.manual||k.grind?(k.balance<0?-1:1):
        lateral?-Math.sign(broadside):Math.sign(k.lean||k.steer||1);
      k.missAxis=0;k.glance=null;
      k.bailType=sideFall&&!wall?'miss':wall?'wall':k.manual?'manual':k.grind?'slide':lateral?'twist':'miss';
      // A missed nose rotates over a shoulder. A slipping rear wheel
      // throws the rider backwards. Ledge and obstacle impacts have their
      // own directions and distinct support hands.
      k.fallStyle=wall?4:sideFall?1:k.grind||lateral?3:k.manual&&sign>0?2:1;
      k.groundHit=false;k.impactAge=0;k.airHold=false;k.grip=k.grab=k.plough=0;
      k.stepForce=0;k.dragFoot=0;
      hit(k,'slip',.16+.072*k.speed);
      k.bail=.001;k.crashSpeed=k.speed;k.crashSide=sign;
      // Keep the impact heading, including a partly completed rotation.
      k.yaw+=k.slide+k.skid+k.yawSlip+wrap(partial);k.skid=k.skidV=0;
      k.travel=wrap(k.travel);
      let line=sideFall?Math.atan2(-sideFall.side*(.41*Math.abs(k.dx)+.30*Math.abs(k.vy)),k.dz):
        (k.grind?k.yaw:k.travel)+sign*(k.fallStyle===1?.73:k.grind?.39:.285);
      let clear=runout(k,line);
      // Give the loose deck its own stopping distance and favour open floor
      // for a rebound at a wall. The rider catches up after getting a knee up.
      if(clear<1.65)for(const turn of [-sign*.52,sign*1.31,-sign*1.31,sign*1.91,-sign*1.91,PI]){
        const n=runout(k,k.yaw+turn);
        if(n>clear){clear=n;line=k.yaw+turn;}
        if(clear>=2.1)break;
      }
      // Keep a reachable separation after the last dry wheel bounce.
      const distance=Math.min(clear,(k.y>.2?1.72:1.23)+.083*k.speed+(wall?.26:.32));
      const kick=k.fallStyle===2?1.29:k.fallStyle===1?.92:.55;
      k.loose={x:k.x,z:k.z,y:k.y,vy:k.y>.20?-.16:1.74+kick+Math.min(.52,k.speed*.05),ux:Math.sin(line),uz:Math.cos(line),
        v:Math.sqrt(2*(k.y>.20?22:14.4)*distance),drag:k.y>.20?22:14.4,drop:0,tip:k.rollAngle,
        tiltSpeed:1.5+kick,spin:sign*(1.21+.14*k.speed),roll:0,angular:sign*(3.56+kick),angle:0,bounces:0};
      k.truckLoad=k.truckLoadV=k.slide=k.drive=k.steer=k.lean=k.balance=k.torque=0;
      k.armDrift=k.armDriftV=k.rideLoad=k.rideLoadV=k.heelTurn=k.approach=0;
      k.armed=false;
      k.fall=0;k.fallV=wall?1.69:k.grind?.83:1.04+.043*k.speed;k.recovery=0;
      k.impact=1;k.landing=0;k.manualQueued=false;k.grind=k.manual=k.pop=k.lockEdge=k.press=k.onPath=false;
      k.rollAngle=k.rollAngleV=k.preload=k.preloadV=k.loadBias=k.loadBiasV=0;
      k.contactPitch=k.trucks=k.trucksV=k.settle=k.settleV=k.winding=k.windingV=k.ankle=k.ankleV=0;
      k.push=k.curve=k.vert=null;k.slope=k.charge=k.load=k.buffer=0;
      k.queuedMove='';k.queuedSpin=false;k.kick=1;k.tail=k.tailV=0;k.plant=0;
      // Carry the hips and trailing shoe past the cabinet before the
      // rider has fallen the height of the top. Never outpace the deck.
      const drift=k.bailType==='slide'?Math.min(k.loose.v*.81,5.53+.09*k.speed):
        k.y>.2?Math.max(4.85,k.speed*.44):Math.min(4.8,k.speed*.52);
      k.dx=k.loose.ux*drift;k.dz=k.loose.uz*drift;k.vy=Math.min(0,k.vy);
      k.yawRate=k.phase=k.yawSlip=k.rollBias=k.rollBiasV=0;
      k.loose.face=line-sign*.15;k.loose.freeAngle=0;
      // Friction sends the wheels sideways on a bad catch. The body still
      // carries its incoming momentum and follows a shallower path on the
      // open floor. Retain the tested runout at a wall or above furniture.
      if(!wall&&k.y<.025&&clear>1.86){
        const bodyLine=line+.48*wrap(k.travel-line);
        if(runout(k,bodyLine)>1.22){
          k.dx=drift*Math.sin(bodyLine);k.dz=drift*Math.cos(bodyLine);
        }
      }
      if(sideFall){
        // A missed bank carries the rider onwards, even when the board
        // has to rebound off furniture in a different direction.
        k.dx=.86*incomingX;k.dz=.86*incomingZ;
        // The rider lands inside the board. Let the support point move from
        // wheels to shoulder instead of pushing the whole rig off the wall.
        sideFall.fromWall=Math.max(0,HX-Math.abs(FX(k.x,k.z)));
        k.loose.v=Math.min(k.loose.v,.9*k.speed+.32*Math.abs(k.vy));
        k.loose.vy=.27*k.vy;
        k.bankCrash=sideFall;
      }
      k.loose.carry=wrap(k.travel-k.loose.face);
      k.loose.bearing=wrap(line-k.yaw);
      clearTrick(k);
    }
    function launch(k,up){
      if(up>1&&!k.vert)hit(k,'pop',.8+.016*k.speed);
      k.airborneLean=k.lean;k.airborneLeanV=0;
      k.landVel=0;k.catchT=0;k.spinDone=false;k.yawRate=0;
      k.airHold=false;k.grab=0;k.pop=true;k.vy=up;k.impulse=up;k.h0=k.y;k.airAge=k.phase=0;k.push=null;k.kick=1;
      k.press=k.manual=k.grind=false;k.plant=0;k.drive=0;k.load=k.charge=k.landing=k.impact=0;
      clearTrick(k);
      if(k.queuedMove)trick(k,k.queuedMove);
      if(k.queuedSpin)trick(k,'spin');
      k.queuedMove='';k.queuedSpin=false;
    }
    function jumpOff(k,full){
      const sign=Math.sign(k.slide);
      const out=full?.47:.52;
      k.travel=k.yaw=wrap(k.travel+sign*out);
      k.slide-=sign*out;
      k.dx=k.speed*Math.sin(k.travel);k.dz=k.speed*Math.cos(k.travel);
      k.grind=false;k.lockEdge=false;if(!full)hit(k,'scrub',.61);
      launch(k,full?6.8:2.7);
    }
    function catchBoard(k,grind=false,bankDrop=false){
      // Check the actual deck before the tyres straighten it. Switch is fine,
      // but a broadside catch, tilted wheels or a steep missed air will slip.
      const transfer=bankDrop||(!grind&&!k.curve&&k.wallExit?.fromRamp);
      const crossed=transfer&&Math.abs(Math.sin(k.yawSlip+k.spin*TAU*k.spinPhase))>.59;
      const tilted=transfer&&(k.contactPitch>.49||Math.abs(k.wallRoll)>.49);
      const steep=bankDrop&&-k.vy>6.5&&k.speed<-.47*k.vy;
      const missed=crossed||tilted||steep||(k.flip||k.shove)&&k.move<k.turns-.085||k.spin&&k.spinPhase<.90;
      // Absorb only velocity normal to the bed. A fast tangent re-entry
      // loads the trucks along the curve instead of hitting two flat floors.
      const normal=k.curve?-k.vy*Math.cos(k.slope)+(k.curve.out||0)*Math.sin(k.slope):-k.vy;
      k.landVel=normal;
      k.wallUsed=false;k.wallRoll=0;k.wallExit=null;
      k.pop=false;k.landing=.001;k.impact=cap(.115+normal*.084,k.curve?.24:.32,1);k.vy=0;
      k.ankleV-=k.impact*2.25;
      if(missed){
        // The trucks first glance off the wall. Follow the descending normal
        // until the wheels run out onto flat ground, where the rider separates.
        if(k.curve){
          // Preserve the failed trick at first contact. The edge scrubs
          // along the radius before the rider pitches onto the floor.
          k.yawSlip=wrap(k.yawSlip+k.spin*TAU*k.spinPhase);
          k.missAxis=k.yawSlip;k.missed=true;k.phase=0;k.lockEdge=k.manualQueued=false;
          k.glance=k.flip||k.shove?{flip:k.flip,shove:k.shove,angle:k.move,time:0}:null;
          clearTrick(k);
        }else fail(k);
        return;
      }
      if(k.airAge>.088)hit(k,grind?'ledge':k.curve?'reentry':'land',k.impact);
      k.compressV+=k.impact*(grind?3.6:k.curve?4.2:6.2);
      k.grind=grind;k.manual=k.lockEdge&&!grind&&!k.curve&&k.speed>.8;
      k.manualQueued=k.lockEdge&&!!k.curve;
      k.lockEdge=false;k.neutral=true;k.balance=k.torque=k.balanceAge=0;
      clearTrick(k);k.phase=0;k.airAge=0;
      if(k.buffer>0&&!k.curve){k.press=true;k.load=.06;k.charge=.1;}
      k.buffer=0;
    }
    function balanceStep(k,dt,input){
      if(k.neutral&&Math.abs(input)<.14)k.neutral=false;
      if(k.neutral&&k.balanceAge<.16)input=0;
      k.balanceAge+=dt;
      const bias=.54*Math.cos(3.3*k.balanceAge)+.24*Math.sin(7*k.time)+.11*k.speed*k.lean;
      // Inverted pendulum. The rider has to arrest momentum, not just centre a bar.
      k.torque+=dt*((4.6+Math.min(5,k.balanceAge*.75))*Math.sin(k.balance)+bias+input*5.7-1.9*k.torque);
      k.balance+=dt*k.torque;
      if(Math.abs(k.balance)>1)fail(k);
    }
    // A cancelled push still has to withdraw the shoe. A brake or a queued
    // ollie must not teleport the back foot from the floor to the grip tape.
    function withdraw(k,coasting=false){
      const p=k.push;
      if(!p||p.quick)return;
      Object.assign(p,{t:0,quick:true,coasting,stage:2,endZ:k.footZ,endX:k.footX,startH:k.footH,startKick:k.kick});
    }
    function wheels(k,dt,x,z,fast){
      const driving=fast||z<-.12;
      const brake=k.stopping?1:Math.max(0,z);
      const limit=fast?11.6:5.8;
      const prep=k.press||k.armed||k.approach>.08||k.exit>.75;
      if(k.manual){
        balanceStep(k,dt,z);if(k.bail)return;
      }
      // Push starts unloaded, contacts the floor, then recovers. The driving
      // phase ends at a distance limit, so there is no acceleration in recovery.
      const room=limit-k.speed;
      const coast=k.speed>limit*.73&&room<limit*.126&&k.pushAge<1.48;
      if(!k.push&&driving&&!coast&&!k.manual&&!prep&&!brake&&!k.blocked&&room>.65&&Math.abs(k.lean)<.73){
        k.push={t:0,distance:0,entry:k.speed,first:k.speed<.5,stage:0};k.pushAge=0;
      }
      if(brake>.1||k.manual||prep||k.stopping)withdraw(k);
      // Releasing the sprint during the forward swing, above cruising
      // speed, should not play another full stroke against a speed limit.
      // A tap from rest still delivers its push. A planted shoe finishes it.
      else if(k.push?.stage===0&&!fast&&k.speed>=limit)withdraw(k,true);
      let force=0;
      const p=k.push;
      if(p){
        p.t+=dt;
        if(p.stage===0){
          const duration=p.first?.178:.236;
          const t=clamp01(p.t/duration);
          k.kick=.31*t;
          k.footZ=p.first?-.12+.22*smooth(t):-.28+.65*smooth(t);
          k.footH=(p.first?.09:.169)*Math.sin(PI*t);
          k.footX=-.31;
          if(t>=1){
            p.stage=1;p.t=0;hit(k,'push',fast?1:.65);
            const reach=p.first?.10:.37;
            p.anchorX=k.x+reach*Math.sin(k.travel)-.31*Math.cos(k.travel);
            p.anchorZ=k.z+reach*Math.cos(k.travel)+.31*Math.sin(k.travel);
          }
        }else if(p.stage===1){
          const length=p.first?.60:.88;
          const progress=clamp01(p.distance/length);
          force=(fast?1:.78)*(10.6+3.65*p.entry)*(1.06-.34*progress);
          k.kick=.31+.30*progress;
          k.footH=0;
          p.distance+=Math.max(0,k.speed*dt+.5*force*dt*dt);
        }else{
          const u=clamp01(p.t/(p.quick?(p.coasting?.254:.117):.474-.011*Math.min(9,k.speed)));
          k.kick=p.quick?p.startKick+(1-p.startKick)*u:.61+.39*u;
          k.footZ=p.endZ*(1-smooth(u))-.30*smooth(u)-(p.quick?0:.202)*Math.sin(PI*u);
          k.footH=(p.startH||0)*(1-u)+(p.quick?.13:.36)*Math.sin(PI*Math.pow(u,.80))+.14*u;
          k.footX=p.endX*(1-u)-.275*u;
          if(u>=1){k.push=null;k.kick=1;}
        }
      }else {k.kick=1;k.footZ=-.12;k.footH=0;k.footX=-.31;}
      
      if(k.speed>=limit)force=0;
      k.stepForce=damp(k.stepForce,force>0?1:0,force?24:8,dt);
      // Shifting weight to the rear wheels opens a short slide at speed;
      // as it dies off, drag the rear shoe, then plant it beside the board.
      const stopping=k.manual?0:brake;
      const slide=stopping*smooth((k.speed-2.6)/4.8);
      if(slide>.12&&k.plough<.12){
        k.impulseSide=Math.abs(x)>.17?-Math.sign(x):k.lean<0?1:-1;
        hit(k,'brake',k.speed/10);
      }
      k.plough=slide;
      spring(k,'skid',slide*k.impulseSide*.58,18,.93,dt);
      k.dragFoot=damp(k.dragFoot,stopping*(1-smooth((k.speed-1.55)/3.68))*(1-smooth(Math.abs(k.skid)/.37)),18,dt);
      const resistance=.36+.004*k.speed*k.speed+.35*Math.abs(k.steer)
        +(k.manual?.16:brake*(k.stopping?19:12));
      k.speed=cap(k.speed+(force-resistance)*dt,0,Math.max(limit,k.speed));
      if(k.speed<.08&&!force)k.speed=0;
      const planted=k.speed<.45&&!p&&!k.press;
      const plantNow=planted&&(Math.abs(x)>.12||k.plant>.4&&Math.abs(k.yawRate)>.12||brake>.35);
      k.plant=damp(k.plant,plantNow?1:0,plantNow?14:9,dt);
      // Truck angle follows weight transfer. Max curvature is bounded by lateral
      // tyre grip while a loaded board can still cut a tight, slow corner.
      const traction=smooth(k.speed/1.35);
      spring(k,'trucks',-x,27,.94,dt);
      const turnLimit=(3.2-.098*k.speed)*(1-.105*k.tail);
      const turning=planted?2.85*smooth((k.plant-.35)/.65):traction*turnLimit;
      const angle=k.trucks*turning;
      const yawLimit=planted?22:31-9*clamp01(k.speed/11.6);
      k.yawRate+=cap((angle-k.yawRate)*(1-Math.exp(-(planted?22:23)*dt)),-dt*yawLimit,dt*yawLimit);
      k.yaw+=dt*k.yawRate;
      if(planted)k.stepPhase=(k.stepPhase+Math.abs(k.yawRate)*dt*.84)%1;
      // Only the slip component bleeds momentum. Coasting through a bend
      // keeps its speed; a braking carve scrubs laterally before hooking up.
      const grip=planted?50:brake>.4?5.1:17.2-k.speed*.69;
      const slip=wrap(k.yaw-k.travel);
      k.travel+=slip*(1-Math.exp(-grip*dt));
      k.speed*=Math.exp(-.85*slip*slip*dt);
      k.dx=Math.sin(k.travel)*k.speed;k.dz=Math.cos(k.travel)*k.speed;
      if(p?.stage===1){
        // Project the planted shoe into the moving board frame after advancing
        // both translation and yaw. Its world-space position is stationary.
        const ax=p.anchorX-k.x-k.dx*dt,az=p.anchorZ-k.z-k.dz*dt;
        k.footZ=ax*Math.sin(k.yaw)+az*Math.cos(k.yaw);
        k.footX=ax*Math.cos(k.yaw)-az*Math.sin(k.yaw);
        if(k.footZ<-.48||p.distance>(p.first?.65:.93)||p.t>.42||k.footX>-.18||k.footX<-.46){
          p.stage=2;p.t=0;p.endZ=k.footZ;p.endX=k.footX;
        }
      }
      k.brake=damp(k.brake,stopping,12,dt);
    }
    function takeoff(k){
      if(k.grind)return jumpOff(k,true);
      launch(k,7.03+1.15*k.charge+.042*k.speed);
    }
    function spinStep(k,dt){
      if(k.spin){
        // Spread the shoulders to stop rotating before wheel contact.
        const unfold=smooth((k.spinPhase-.74)/.26);
        const inertia=(1.22-.47*k.stance+.41*unfold);
        k.spinPhase=Math.min(1,k.spinPhase+dt*k.spinW/inertia);
        k.spinDone=k.spinPhase>=1;
      }
      if(k.flip||k.shove){
        const previous=k.move;
        k.move=Math.min(k.turns,k.move+dt*k.trickW*(1.11-.52*smooth((k.move-k.turns+.22)/.22)));
        const ready=k.move>=k.turns;
        if(ready&&previous<k.turns){
          k.catchT=k.time;
          k.ankleV-=k.flip?2.25:1.66;
        }
        k.catch=damp(k.catch,ready?1:0,20,dt);
      }
    }
    function inLane(x,z){return Math.abs(z-CC(x,z))<CH(x,z);}
    function startBank(k,side){
      const normal=side*k.dx;
      const sign=Math.abs(k.dz)>.5?Math.sign(-side*k.dz):k.steer>.1?-1:1;
      const distance=Math.abs(FX(k.x,k.z))-bankStart;
      const arc=distance<0?distance:rollingR*Math.asin(Math.min(Math.sin(lip),distance/rollingR));

      k.trucks=k.trucksV=0;
      k.curve={side,mode:'up',s:arc,speed:normal,lateral:k.dz,cut:0,carveYaw:0,pushSide:0,edgeLoad:0,wallTap:-1,
        bodyPitch:0,bodyPitchV:0,twist:0,twistV:0,lastYaw:k.yaw+k.yawSlip,
        turn:sign,pump:k.press||k.armed,release:0,saved:k.speed,power:k.armed?Math.max(.45,k.charge):k.charge,entry:side*PI/2,offset:wrap(k.travel-side*PI/2)};
      k.wall=side;k.onPath=true;k.armed=k.press=k.manual=false;
      k.kick=1;k.push=null;k.load=k.charge=0;k.yawRate=0;k.exit=0;k.heelTurn=0;
      k.dragFoot=k.plough=0;k.skid=k.skidV=0;
    }
    // Separate the wheels from the transition. Carry three independent
    // velocity components. Only a load still on the wheels can add a pop.
    function freeBank(k,b,p,up,out,sideSpeed){
      b.mode='flight';b.free=null;b.launch=Math.abs(b.speed);
      b.up=up;b.untilFloor=Math.max(0,2*up/gravity);b.h=p.y;b.d=p.d;b.out=out;b.lateral=sideSpeed;
      b.startPitch=p.a;
      // The ramp gives the rider angular velocity as well as lift.
      b.pitchRate=up>0?cap(b.launch/rollingR,0,4.2):0;
      b.angle=wrap(k.yaw-b.entry);
      if(Math.abs(sideSpeed)>.53)b.turn=-b.side*Math.sign(sideSpeed);
      // Release the trucks with their existing heading. The legs can
      // pull in and speed up a turn, but cannot pivot on an absent wall.
      b.omega=b.turn*(.54+.38*smooth(Math.abs(sideSpeed)/4));
      b.wallInset=.91*(1-Math.sin(p.a));
      b.cos0=Math.cos(p.a);
      k.y=p.y;k.vert=b;k.slope=p.a;k.heelTurn=0;
      launch(k,up);
    }
    function wheelExit(k,b,onFloor,floor=0){
      k.y=floor;k.slope=0;k.curve=k.vert=null;k.onPath=false;
      k.exit=1;k.retreat=b.mode==='rollback';
      k.sideExit=onFloor;
      k.speed=Math.hypot(k.dx,k.dz);
      const dest=k.speed>.03?Math.atan2(k.dx,k.dz):k.yaw;
      k.yawSlip=wrap(k.yaw+k.yawSlip-dest);k.travel=k.yaw=dest;
      k.trucks=k.trucksV=0;k.flatHeight=floor;
      if(onFloor)catchBoard(k,false,true);
      else{
        k.manual=k.manualQueued;k.manualQueued=false;
        k.balance=k.torque=k.balanceAge=0;
        k.compressV-=.6*clamp01(k.speed/11.6);
        k.queuedMove='';k.queuedSpin=false;
        if(k.missed){k.missed=false;fail(k);}
      }
    }
    // Only PRESS has solid walls across the ends of its transition. Resolve
    // the side contact before changing rooms, including during a rollback.
    function bankLateral(k,v,dt){
      if(!OX(k.x,k.z))return v;
      const next=k.z+v*dt;
      return (v<0?next<PRZ[0]+.56:next>PRZ[1]-.56)?0:v;
    }
    // On a diagonal the hips and the board do not trace the same arc.
    // A free body's momentum is fixed at takeoff. Store it in room axes,
    // separately from the orientation of the feet. Only contact may steer it.
    function leaveSide(k,b,point,edge){
      const s=b.side,a=point.a,along=b.lateral;
      if(!edge&&(a<.22||b.up<.4||Math.abs(along)<1e-5))return;
      const height=point.y+.87*Math.cos(a);
      const duration=(b.up+Math.sqrt(b.up*b.up+2*gravity*Math.max(0,height-.6)))/gravity;
      const reach=k.z+along*(duration+tick)-CC(k.x,k.z);
      // A straight air over a wide quarter still has a transition under it.
      // Never use the predicted landing to turn the nose or level the board.
      // A wheel can clear the end before the axle centre. In that last
      // half-truck width test the real contact on each tick of free flight.
      const margin=Math.min(.169,.07*Math.abs(along));
      if(!edge&&Math.abs(reach)<CH(k.x,k.z)-margin)return;
      const turn=-s*Math.sign(along);
      b.turn=turn;
      const rate=cap(b.speed/rollingR,-1.59,1.59);
      const rollRate=rate*(.02+1.03*Math.cos(a)**2);
      const arcSpeed=b.speed/(1+.127*Math.sin(a));
      const leg=.99-.20*k.stance-.115*clamp01((a-.07)/.62);
      const axle=arcSpeed*Math.cos(a);
      const normal=axle-leg*rollRate*Math.cos(a);
      b.free={
        x:point.d-leg*Math.sin(a),y:point.y+leg*Math.cos(a),
        normal,along,rollRate,angle:a,compression:.115*clamp01((a-.07)/.62),
        spin:turn*cap(Math.abs(b.carveRate||0)*.42,.04,.75),
        extent:null
      };
      b.out=-normal;b.cut=1;
      k.dx=s*axle;k.dz=along;
      k.travel=Math.atan2(k.dx,k.dz);
      k.slope=k.contactPitch=a;
    }
    function sideFlight(k,b,dt){
      const a=b.free,s=b.side;
      k.airAge+=dt;
      const t=k.airAge;
      // Integrate the centre in the wall frame. No acceleration along the
      // coping, no input-dependent drag, no steering towards a floor target.
      a.x+=a.normal*dt;
      a.y+=dt*(k.vy-gravity*dt*.5);
      k.vy-=gravity*dt;
      const lat=bankLateral(k,a.along,dt);
      a.along=b.lateral=lat;
      const nextZ=k.z+dt*lat;
      // Angular momentum survives the lip. Bent legs reduce the moment
      // of inertia, and opening the stance slows the rotation on descent.
      const inertia=.92+.32*(1-k.stance);
      a.angle+=dt*a.rollRate/inertia;
      b.angle+=dt*a.spin/inertia;
      k.yaw=b.entry+b.angle;k.slope=a.angle;
      const sn=Math.sin(a.angle),cs=Math.cos(a.angle);
      const leg=.99-.20*k.stance-a.compression;
      const projected=Math.abs(Math.cos(b.angle))*.32+Math.abs(Math.sin(b.angle))*.169;
      const wallClear=Math.max(.012,projected*Math.abs(cs)+.053*(1-sn));
      const low=Math.max(0,projected*sn+.053*(1-cs));
      // A rotating board can put the trucks into the wall even when
      // the hips are already moving away. Resolve the approaching speed
      // of that contact point; the component along the wall is untouched.
      const extent=leg*sn+wallClear;
      const closing=a.normal+(a.extent===null?0:(extent-a.extent)/dt);
      a.extent=extent;
      if(a.x+extent>coveRadius){
        a.x=coveRadius-extent;
        if(closing>0)a.normal-=1.46*closing;
      }
      const axleD=a.x+leg*sn;
      b.out=-a.normal;
      b.d=axleD;
      k.x=OX(k.x,k.z)+s*(bankStart+axleD);
      k.y=Math.max(0,a.y-leg*cs);
      k.dx=s*a.normal;k.dz=lat;
      k.travel=Math.atan2(k.dx,k.dz);
      const time=(k.vy+Math.sqrt(k.vy*k.vy+2*gravity*Math.max(0,k.y-low)))/gravity;
      b.untilFloor=time;
      k.phase=t/(t+time);
      const outside=Math.abs(nextZ-CC(k.x,k.z))>=CH(k.x,k.z);
      if(k.vy>=0)return;
      // A tilted rider can hit the end of a bench while both trucks are
      // still over the aisle. Sweep the hip as well as the wheel contact.
      if(outside&&a.y<1.8){
        const hip=k.x-s*leg*sn;
        for(const box of COL){
          if(!(box[4]>.1&&box[4]<1.65)||box[5]!=null)continue;
          const dx=hip-cap(hip,box[0],box[1]),dz=nextZ-cap(nextZ,box[2],box[3]);
          const dy=Math.max(0,a.y-box[4]);
          if(dx*dx+dy*dy+dz*dz>.22*.22)continue;
          k.z=nextZ;k.flatHeight=0;k.speed=Math.hypot(k.dx,k.dz);
          fail(k);
          // The armrest checks the body but the loose board falls separately.
          if(k.dz*dz<0)k.dz*=-.22;
          if(k.dx*dx<0)k.dx*=-.22;
          return;
        }
      }
      // Behind the toe the bed is flat, even inside the width of PRESS.
      // Projecting a negative offset onto the radius would snap the rider
      // back to its origin in a single frame.
      if(outside||axleD<=0){
        const contactHeight=Math.max(low,.11-.96*cs);
        if(k.y>contactHeight)return;
        const skew=Math.abs(Math.sin(k.yaw+k.yawSlip+k.spin*TAU*k.spinPhase-k.travel));
        const hard=-k.vy>6.5&&Math.hypot(k.dx,k.dz)<-.47*k.vy;
        const missed=k.contactPitch>.49||skew>.59||hard;
        if(!missed&&k.y>0)return;
        k.z=nextZ;
        if(missed){
          // The lower truck or the shoulder hits before the axle centre.
          // Do not move the board to a level floor pose first.
          k.flatHeight=0;k.speed=Math.hypot(k.dx,k.dz);
          fail(k);return;
        }
        wheelExit(k,b,true);return;
      }
      // The real radius can still intercept a glancing launch. Resolve
      // the normal there rather than bending the free path towards it.
      const dist=Math.hypot(axleD,Math.max(0,coveRadius-k.y));
      if(dist<rollingR||k.y>sample(rim).y)return;
      const face=cap(Math.atan2(axleD,coveRadius-k.y),0,lip);
      b.s=face*rollingR;b.mode='down';b.free=null;
      b.speed=-Math.max(.66,Math.abs(a.normal*Math.cos(face)+k.vy*Math.sin(face)));
      b.outYaw=wrap(Math.atan2(-s*b.launch,lat)-(b.entry+b.turn*PI-b.offset));
      k.vert=null;k.phase=0;k.slope=face;
      const to=b.entry+b.turn*PI+(b.outYaw-b.offset)*(1-smooth(face/lip));
      k.yawSlip=wrap(k.yaw+k.yawSlip-to);k.travel=k.yaw=to;
      catchBoard(k);
    }
    function bankStep(k,dt,x,z){
      const b=k.curve,s=b.side;
      let point=sample(b.s);
      if(b.mode!=='flight'){
        // Work against gravity along the arc. The rider extends while pumping.
        if(b.mode==='up'&&b.pump){
          if(held())b.power=clamp01(b.power+dt*3.6);
          else if(!b.release)b.release=Math.max(.001,point.a/lip);
        }
        // The centre of mass takes the shorter, inside radius. The work
        // against gravity therefore depends on leg extension and pitch.
        const rise=Math.sin(point.a),drive=b.mode==='up'&&b.pump;
        const extend=smooth((point.a-.09)/1.16);
        const tuck=(b.mode==='up'?.68-.52*extend:.31+.30*(1-extend));
        const ratio=1-(.95-.23*tuck)/rollingR;
        const motor=drive?(1.28+3.82*b.power)*extend*(1-.42*extend):0;
        const brake=Math.max(0,z)*2.2;
        const accel=motor-gravity*ratio*rise-Math.sign(b.speed)*(.39+brake);
        const distance=dt*(b.speed+.5*accel*dt);
        b.speed+=dt*accel;
        b.s+=distance/(1+.127*rise);
        if(b.mode==='up'&&b.speed<=0){b.mode='rollback';b.speed=-.29;b.rotation=0;}
        // Below walking speed a foot on the ground helps the kickturn.
        // On faster runs only the slope does work on the returning board.
        if(b.mode==='rollback'){
          b.speed-=dt*1.05*(1-smooth((-b.speed-.6)/1.7));
          if(b.speed>-.25)b.speed=-.25;
          k.plant=damp(k.plant,smooth(1+Math.min(0,b.speed)/1.28)*(1-smooth(point.a/.09)),14,dt);
        }
        // Steering right rotates +X motion toward +Z and -X toward -Z.
        // Keep that convention all the way to the lip, also on a touch stick.
        const climb=b.mode==='up';
        const pressure=climb?x*s:-x*s;
        // A wheel can only transfer a load while it is still on the ramp.
        // Avoid a full side impulse from a single input tick at the lip.
        b.edgeLoad=damp(b.edgeLoad,pressure,12.2,dt);
        if(climb&&Math.abs(x)>.32&&point.a<.85)b.turn=-Math.sign(x);
        // Steering the trucks rotates momentum in the tangent plane. There
        // is no sideways motor that can accelerate a stationary rollback.
        const steer=pressure*(climb?1.36+.34*rise:1.45*(1-rise))*dt;
        const fwd=Math.abs(b.speed),cs=Math.cos(steer),sn=Math.sin(steer);
        const projected=fwd*cs-b.lateral*sn;
        b.lateral=bankLateral(k,(fwd*sn+b.lateral*cs)*Math.exp(-dt*(climb?.22:.91)),dt);
        b.speed=(climb?1:-1)*Math.max(0,projected);
        if(climb&&b.speed<.03){b.mode='rollback';b.speed=-.25;b.rotation=0;}
        b.s=Math.min(b.s,rim);
        point=sample(b.s);
        // Spread the lateral push over the loaded arc. By separation
        // the wheels already carry the diagonal, even if steer is released.
        if(climb&&b.pump){
          const weight=smooth((point.a-.06)/.72);
          // At speed the feet spend less time driving across the face.
          // A late press can load only the remaining contact time.
          const load=cap(weight-b.pushSide,0,dt*10);
          const impulse=load*(2.38-.78*smooth((b.saved-8)/3.6))*pressure;
          b.pushSide+=load;
          b.lateral=bankLateral(k,b.lateral+impulse,dt);
        }
        const edge=Math.abs(k.z+dt*b.lateral-CC(k.x,k.z))>=CH(k.x,k.z);
        const kick=b.mode==='up'&&b.pump&&Math.abs(x)>.29&&point.a>.72+.36*smooth((b.speed-3)/2);
        const carve=Math.abs(b.lateral)>2.5&&Math.abs(b.edgeLoad)>.42;
        if(b.mode==='up'&&b.s>=rim&&b.speed<3.25&&!kick&&!edge&&!carve){
          b.mode='rollback';b.speed=-.25;b.rotation=0;
        }else if(b.mode==='up'&&(b.s>=rim||kick)){
          const timing=b.release?.76+.24*smooth(b.release/.58):.94;
          const pop=b.pump?1.75*b.power*timing:0;
          const load=Math.min(13.95,1.19*b.speed+1.01+pop);
          const across=smooth((Math.abs(b.lateral)-.6)/3.4);
          const peel=.039+.035*Math.abs(b.lateral)+across*(.84+.36*Math.cos(point.a));
          const rise=kick?Math.max(5.9,load*(.56+.44*Math.sin(point.a))):load;
          const up=Math.sqrt(Math.max(kick||carve?34:12,rise*rise-.7*peel*peel));
          if(b.pump)hit(k,'pop',.64+.29*b.power);
          freeBank(k,b,point,up,peel,b.lateral);
          leaveSide(k,b,point,false);
        }else if(edge){
          // At the sawn end, contact is lost even without an ollie. Resolve
          // the tangent into a vertical and a horizontal component. Never
          // clamp Z or reflect its velocity into an invisible boundary.
          const normal=b.speed*Math.cos(point.a);
          const sideways=b.lateral;
          const out=-normal;
          const up=b.speed*Math.sin(point.a);
          if(point.y<.016&&up<.85){
            k.z+=dt*sideways;k.x=OX(k.x,k.z)+s*(bankStart+point.d);
            k.dx=-s*out;k.dz=sideways;wheelExit(k,b,false);return;
          }
          freeBank(k,b,point,up,out,sideways);
          leaveSide(k,b,point,true);
        }
        point=sample(b.s);
        k.x=OX(k.x,k.z)+s*(bankStart+point.d);k.y=point.y;k.slope=point.a;
        const blend=smooth(point.a/lip),exit=b.mode==='down';
        const retreat=b.mode==='rollback';
        if(retreat)b.rotation=Math.min(1,b.rotation+dt*(1.72+Math.abs(b.speed)*.135));
        if(retreat)k.heelTurn=Math.sin(Math.PI*b.rotation);
        const pivot=exit?1:retreat?smooth(b.rotation):0;
        k.travel=b.entry+b.turn*PI*pivot+b.offset*(1-2*pivot)*(1-blend);
        if(exit)k.travel+=b.outYaw*(1-blend);
        k.yaw=k.travel;
        k.dx=s*b.speed*Math.cos(point.a);
        if(b.mode==='up'){
          const tangent=wrap(Math.atan2(s*Math.max(.1,b.speed),b.lateral)-b.entry);
          const turnIn=b.pump?.94:1;
          const was=b.carveYaw;
          b.carveYaw=damp(was,(tangent-b.offset)*turnIn+b.offset*blend,20,dt);
          b.carveRate=(b.carveYaw-was)/dt;
          k.yaw+=b.carveYaw;
        }else if(retreat){
          b.carveYaw=damp(b.carveYaw,0,8,dt);k.yaw+=b.carveYaw;
        }else if(exit){
          b.outYaw=wrap(Math.atan2(-s,b.lateral/Math.max(.8,-b.speed))-(b.entry+b.turn*PI-b.offset));
        }else if(b.mode==='flight'){
          k.yaw=b.entry+b.angle;k.dx=s*(b.free?b.free.normal:-b.out);k.travel=Math.atan2(k.dx,b.lateral);
        }
        if(b.s<=-track&&b.mode!=='up'&&b.mode!=='flight'){
          k.x=OX(k.x,k.z)+s*(bankStart-track);k.dx=s*b.speed;k.dz=b.lateral;
          wheelExit(k,b,false);
          if(!k.bail&&(k.retreat||Math.abs(x)>.51))hit(k,'scrub',k.speed/11);
          return;
        }
      }else if(b.free){
        sideFlight(k,b,dt);
        if(!k.curve)return;
      }else{
        // The side axis is fixed to the wall during flight. In particular
        // holding a direction must not cancel itself after the apex.
        k.airAge+=dt;
        b.h+=dt*(k.vy-gravity*dt*.5);k.vy-=gravity*dt;
        // The wheels have left the ramp. A held direction can choose the
        // turn of a straight air, but cannot push against empty space.
        b.lateral=bankLateral(k,b.lateral,dt);
        const reach=b.wallTap>=k.airAge&&Math.abs(b.lateral)>2.5&&
          (Math.abs(k.z+.32*b.lateral-CC(k.x,k.z))>CH(k.x,k.z)||b.h>coveRadius);
        b.d-=dt*b.out;
        const cvH=CH(k.x,k.z),dz=k.z+dt*b.lateral-CC(k.x,k.z);
        // For a return above the transition, use its changing local normal
        // for the half-turn. This path never handles a free side launch.
        const baseD=b.d-.91*Math.sin(b.startPitch);
        const above=b.h-.537*(1-b.cos0);
        const floorTime=(k.vy+Math.sqrt(Math.max(0,k.vy*k.vy+2*gravity*above)))/gravity;
        const ahead=Math.max(0,floorTime);
        const dAim=baseD-ahead*b.out;
        const zAim=dz+ahead*b.lateral;
        const airSide=smooth((Math.abs(zAim)-cvH+.21)/.57);
        const offFace=smooth((.34-dAim)/.36);
        const cross=Math.max(airSide,offFace);
        b.cut=damp(b.cut,cross,16,dt);
        const outside=Math.abs(dz)>cvH;
        // Locate the intersection of the body trajectory and the axle arc.
        // The support point is offset along the board normal, so the inside
        // radius is shorter than the one traced by the wheels.
        const chord=rollingR*Math.asin(cap(baseD/(rollingR-.91),0,Math.sin(lip)));
        const contact=sample(baseD<0?baseD:chord);
        const free=outside||baseD<=0;
        const height=(free?0:contact.y)+.537*((free?1:Math.cos(contact.a))-b.cos0);
        const remaining=Math.sqrt(Math.max(0,k.vy*k.vy+2*gravity*(b.h-height)));
        const left=Math.max(0,(k.vy+remaining)/gravity);
        const merge=smooth((Math.abs(zAim)-cvH+.18)/.32);
        // A tilted deck touches later than a level deck. Include that
        // difference in the extension timing so the pose runs to impact.
        const fallTime=(k.vy+Math.sqrt(Math.max(0,k.vy*k.vy+2*gravity*k.y)))/gravity;
        const eta=free?fallTime:left+(fallTime-left)*Math.max(b.cut,merge);
        b.untilFloor=eta;
        const span=clamp01(k.airAge/Math.max(.01,k.airAge+eta));
        k.phase=span;
        const pitchAtCatch=contact.a*(1-Math.max(b.cut,merge))*smooth((cvH+.008-Math.abs(dz))/.182);

        // Aim the nose down the real run-out. Leaning across the wall
        // requires a quarter turn, a straight return needs a half turn.
        const runOut=Math.atan2(-s*Math.max(.74,b.out),b.lateral);
        k.travel=Math.atan2(-s*b.out,b.lateral);
        const desired=wrap(runOut-b.entry);
        if(span<.19&&Math.abs(x)>.24&&Math.abs(b.lateral)<.94)b.turn=-Math.sign(x);
        else if(span<.21&&Math.abs(b.lateral)>1.04)b.turn=-s*Math.sign(b.lateral);
        const square=b.turn*PI;
        // An explicit wall catch can still override a return to the radius.
        const adrift=b.wallTap>=k.airAge?0:Math.max(b.cut,merge);
        const aim=reach?-s*Math.sign(b.lateral)*PI/2:square+wrap(desired-square)*b.cut;
        const error=span<.33?aim-b.angle:wrap(aim-b.angle);
        const wanted=(Math.abs(error)>2.93?b.turn*Math.abs(error):error)*(1.09+.42*k.stance);
        // A fast approach leaves less time to turn into an explicit wall catch.
        const turnLimit=8.7+(reach?2.7*smooth((b.saved-9)/2.6):0);
        const steerRate=cap(wanted/(reach?.13:Math.max(.071,eta)),-turnLimit,turnLimit);
        const driftRate=b.turn*(.39+.71*k.stance)*(.57+.95*smooth((b.launch-4)/4));
        b.omega=damp(b.omega,steerRate+(driftRate-steerRate)*adrift,17-10*adrift,dt);
        b.angle+=dt*b.omega;
        k.yaw=b.entry+b.angle;
        const extension=Math.sin(PI*span);
        const open=extension*extension*(1.36-.36*extension);
        // Carry rotation through the apex. A tucked rider rotates faster.
        // On descent open the legs toward the predicted landing surface.
        const tuck=1+.12*k.grab+.08*Math.abs(k.spin);
        const momentum=b.pitchRate*tuck*k.airAge*Math.exp(-5.6*k.airAge);
        const airborne=b.startPitch+momentum;
        const unwind=smooth((span-.33)/.67);
        const target=reach?Math.max(.96,pitchAtCatch):pitchAtCatch;
        // Flexion checks the nose as the knees lift. Without a wall
        // catch the takeoff bank remains in the board through impact.
        const check=smooth(span/.54)*(.26+.24*k.stance);
        const pitch=airborne+(target-airborne)*unwind*(1-adrift)
          -adrift*b.startPitch*check;
        k.slope+=cap(pitch-k.slope,-6.9*dt,7.7*dt);
        // The mass travels ballistically. Only the lever from hips to axles
        // changes as the rider tucks and levels the board for the floor.
        const offset=.91*(1-Math.sin(k.slope))+.097*open-b.wallInset;
        k.x=OX(k.x,k.z)+s*(bankStart+b.d-offset);
        k.y=Math.max(0,b.h-.537*(Math.cos(k.slope)-b.cos0));
        k.dx=-s*b.out;
        // Test the actual wheel chord after the rider orients the deck.
        // A partial carve can catch the last centimetres of the radius.
        // Never pull the axles back to a previously predicted contact.
        const axle=Math.abs(FX(k.x,k.z))-bankStart;
        const arcS=axle<=0?axle:rollingR*Math.asin(cap(axle/rollingR,0,Math.sin(lip)));
        const touch=sample(arcS);
        if(k.vy<0&&k.y<=(outside?0:touch.y)){
          if(outside||axle<=0){
            k.dx=-s*b.out;k.dz=b.lateral;k.z+=dt*b.lateral;
            wheelExit(k,b,true);return;
          }
          b.s=arcS;b.mode='down';
          b.speed=-Math.max(.66,Math.min(b.launch*(b.pump?1.07:1.005),Math.hypot(b.out,k.vy)*.82));
          b.outYaw=wrap(Math.atan2(-s*b.launch,b.lateral)-(b.entry+b.turn*PI-b.offset));
          k.x=OX(k.x,k.z)+s*(bankStart+touch.d);k.y=touch.y;k.slope=touch.a;
          const to=b.entry+b.turn*PI+(b.outYaw-b.offset)*(1-smooth(touch.a/lip));
          k.yawSlip=wrap(k.yaw+k.yawSlip-to);
          k.yaw=k.travel=to;k.vert=null;k.phase=0;
          catchBoard(k);
        }
      }
      const forward=b.free?k.dx:b.mode==='flight'?Math.max(b.out,.82*b.launch):b.speed;
      k.speed=Math.hypot(forward,b.lateral);
      k.dz=b.lateral;k.z+=dt*b.lateral;
      if(k.vert&&b.wallTap>=k.airAge&&Math.abs(k.dz)>2.5&&
         (Math.abs(k.z-CC(k.x,k.z))>CH(k.x,k.z)+.08||k.y>coveRadius+.23)){
        // Only the real wall backing this transition can take the wheels.
        const face=OX(k.x,k.z)+s*HX;
        const box=COL.find(w=>w[4]===WH&&Math.abs(w[s>0?0:1]-face)<.01&&k.z>w[2]&&k.z<w[3]);
        if(box)catchWall(k,box,true);
      }
    }
    const startRail={axis:'x',lo:-13.36,hi:13.36,line:railLine,height:ledgeHeight,side:-1};
    function landingEdge(k,oy){
      // Pick the nearest parallel edge at touchdown, not at takeoff.
      const alongX=Math.abs(k.dx)>=Math.abs(k.dz);
      const speed=alongX?k.dx:k.dz;
      if(Math.abs(speed)<=1.55)return null;
      let best=null,dist=.56;
      for(const edge of skateEdges){
        if((edge.axis==='x')!==alongX)continue;
        const reach=k.vy*k.vy+2*gravity*(k.y-edge.height);
        if(reach<0||k.vy<0&&oy<edge.height-.02)continue;
        const eta=Math.max(0,(k.vy+Math.sqrt(reach))/gravity);
        if(eta>.25)continue;
        const along=(alongX?k.x:k.z)+speed*eta;
        if(along<edge.lo-.09||along>edge.hi+.09)continue;
        const offset=(alongX?k.z:k.x)-edge.line;
        const miss=Math.abs(offset+(alongX?k.dz:k.dx)*eta);
        if(miss<dist&&Math.abs(offset)<.75){dist=miss;best=edge;}
      }
      return best;
    }
    function rideEdge(k,rail,dt,oy){
      const reach=k.vy*k.vy+2*gravity*(k.y-rail.height);
      if(reach<0||k.vy<0&&oy<rail.height-.02)return false;
      const eta=Math.max(0,(k.vy+Math.sqrt(reach))/gravity);
      const magnet=smooth(1-eta/.305),alongX=rail.axis==='x';
      const cross=alongX?'z':'x',vCross=alongX?'dz':'dx';
      const speed=alongX?k.dx:k.dz;
      const slide=Math.sign(speed)*rail.side*(alongX?-1:1)*PI/2;
      k[cross]=damp(k[cross],rail.line,magnet*32,dt);
      k[vCross]*=Math.exp(-magnet*dt*32);
      k.slide=damp(k.slide,slide,magnet*21,dt);
      if(k.vy>=0||k.y>rail.height)return false;
      k.y=rail.height;k[cross]=rail.line;k[vCross]=0;k.speed=Math.abs(speed);
      const before=k.yaw+k.slide;
      k.travel=k.yaw=Math.atan2(k.dx,k.dz);k.slide=slide;k.rail=rail;
      k.yawSlip=wrap(before-k.yaw-k.slide);
      catchBoard(k,true);return true;
    }
    // A glancing ollie transfers normal momentum into a brief upward run.
    // The tangential component carries the wheels along the actual wall face.
    function catchWall(k,box,fromRamp=false){
      if(!k.pop||k.wallUsed||(!fromRamp&&k.curve)||k.flip||k.shove||k.spin||
         k.grab>.1||k.stopping||k.y<(fromRamp?.5:.12)||k.y>(fromRamp?WH-1.8:2.25)||k.vy< -4.5||(!fromRamp&&k.speed<3.2)||
         box[4]!==WH||box[5]!=null)return false;
      const alongX=box[1]-box[0]>box[3]-box[2];
      const a=alongX?'x':'z',c=alongX?'z':'x',i=alongX?0:2,j=2-i;
      const lo=box[i],hi=box[i+1],side=k[c]<box[j]?-1:1;
      const line=box[side<0?j:j+1],gap=(k[c]-line)*side;
      const normal=-side*k['d'+c],v=k['d'+a],dir=Math.sign(v);
      // A glancing ground collision may already have cancelled the inward velocity.
      // Accept parallel ollies across the board's full collision radius.
      if(gap<0||gap>(fromRamp?1.12:.63+cap(normal*.31,0,.33))||normal<(fromRamp?-2.15:-.25)||normal>k.speed*.88||Math.abs(v)<2.5||
         k[a]<lo||k[a]>hi||(dir>0?hi-k[a]:k[a]-lo)<1.25||
         (!fromRamp&&!alongX&&Math.abs(k.z-CC(k.x,k.z))<CH(k.x,k.z)+.55))return false;
      const sign=side*dir*(alongX?1:-1);
      const ramp=fromRamp?k.vert:null;
      if(fromRamp){
        if(!ramp?.free&&Math.abs(wrap(k.yaw+k.yawSlip-Math.atan2(0,v)))>.4)return false;
        k.curve=k.vert=null;
        k.wallRoll=sign*k.contactPitch;k.contactPitch=0;
      }
      k.ride={a,c,lo,hi,line,side,dir,sign,box,gap,age:0,fromRamp,ramp,contact:0,roll:k.wallRoll,phase:k.phase};
      k.wallUsed=true;k.lockEdge=false;k.speed=Math.abs(v);k['d'+c]=0;
      k.vy=fromRamp?cap(k.vy*.56,1.85,3.15):cap(k.vy*.64+normal*.58,1.15,5.1);
      const heading=Math.atan2(k.dx,k.dz);
      k.yawSlip=wrap(k.yaw+k.yawSlip-heading);k.travel=k.yaw=heading;
      k.airHold=false;k.grip=k.grab=0;k.slope=0;k.onPath=false;
      hit(k,'ledge',.31+normal*.06);
      return true;
    }
    function leaveWall(k,kick){
      const w=k.ride;
      const previous=k.yaw;
      k.ride=null;k.wallExit=w;w.releaseRoll=k.wallRoll;w.releasePhase=k.phase;w.kicked=kick;
      const overRamp=w.fromRamp&&inLane(k.x,k.z);
      // A passive release from the bank slides down close to the
      // wall. Only the explicit kick pushes out across a narrow lane.
      let out=kick?3.95:overRamp?3.65:w.fromRamp?1.13:2.18;
      if(!kick&&overRamp){
        // In a closed corner, turn the remaining run into the room instead
        // of hitting the perpendicular wall just as the wheels touch down.
        const vy=Math.max(-2.8,k.vy*.55);
        const eta=(vy+Math.sqrt(vy*vy+2*gravity*k.y))/gravity;
        const room=(w.dir>0?w.hi-k[w.a]:k[w.a]-w.lo)-.69;
        const along=cap(room/Math.max(.1,eta),0,k.speed);
        out=Math.sqrt(out*out+k.speed*k.speed-along*along);
        k['d'+w.a]=w.dir*along;
      }
      k['d'+w.c]=w.side*out;
      k.speed=Math.hypot(k.dx,k.dz);
      k.travel=k.yaw=Math.atan2(k.dx,k.dz);
      k.yawSlip=wrap(k.yawSlip+previous-k.yaw);
      if(kick)launch(k,5.6);
      else {
        k.vy=Math.max(-2.8,k.vy*.55);k.phase=w.fromRamp?w.releasePhase:.65;k.h0=k.y;k.airAge=.32;k.impulse=3.5;
        hit(k,'scrub',.48);
      }
    }
    function wallStep(k,dt,steer,brake){
      const w=k.ride;
      w.age+=dt;
      const contact=smooth(w.age/(.115+.12*Math.max(0,w.gap-.63)));
      k.speed=Math.max(0,k.speed-(1.25+.11*k.speed)*dt);
      k['d'+w.a]=w.dir*k.speed;
      const next=k[w.a]+w.dir*k.speed*dt;
      const cross=w.line+w.side*(w.gap+(.115-w.gap)*contact);
      const x=w.a==='x'?next:cross,z=w.a==='z'?next:cross;
      // Release before an end, a ramp, a crossing wall or a solid exhibit.
      const blocked=COL.some(b=>b!==w.box&&x>b[0]-.52&&x<b[1]+.52&&z>b[2]-.52&&z<b[3]+.52&&
        (b[4]==null||b[4]>k.y-.1)&&(b[5]==null||b[5]<k.y+1.8));
      if(blocked||next<w.lo+.26||next>w.hi-.26||bankY(x,z)>.02&&(!w.fromRamp||k.y<coveRadius+.1)||k.stopping||
         brake>.5||k.speed<2||(k.y<.32&&k.vy<=0)||k.vy< -3.6||w.age>(w.fromRamp?.36:.68)||
         (w.age>.12&&(w.fromRamp?-steer:steer)*w.sign>.68))return leaveWall(k,false);
      k.x=x;k.z=z;
      k.vy-=gravity*.65*dt;k.y+=k.vy*dt;
      w.contact=contact;
      k.wallRoll=w.roll+(w.sign*(w.fromRamp?PI/2:1.51)-w.roll)*contact;
      k.phase=w.fromRamp?w.phase+(.62-w.phase)*smooth(w.age/.41):.37+.22*smooth(w.age/.52);
      k.airAge+=dt;
    }
    function surfaces(k,dt,ox,oz,oy,clearOfBank=false){
      const startX=k.x;
      const spill=k.bail&&k.bankCrash;
      const footprint=spill?smooth(k.bail/.29):1;
      const r=k.wallExit&&k.pop?.40-.29*smooth(Math.abs(k.wallRoll)/1.51):.40*footprint;
      const nose=.63*footprint;
      // A jump started before the cove can still meet its sloping face.
      // Project the incoming velocity onto the local tangent instead of
      // colliding with the vertical wall behind it.
      const fxw=FX(k.x,k.z),wall=Math.sign(fxw),along=wall*k.dx,d=Math.abs(fxw)-bankStart;
      if(k.pop&&!k.curve&&inLane(k.x,k.z)&&along>.38&&d>-track&&along>k.speed*.48){
        const a=Math.asin(cap(d/rollingR,0,Math.sin(lip)));
        const mark=d<0?d:rollingR*a,point=sample(mark);
        const clearance=Math.max(0,k.y-point.y);
        const eta=clearance/Math.max(1.5,along*Math.tan(point.a)-k.vy);
        const next=sample(Math.min(rim,mark+Math.min(.92,eta*along)));
        k.slope=next.a*smooth(1-clearance/1.36);
        k.onPath=k.slope>.005;
        if(clearance<=.002||d>=rollingR*Math.sin(lip)){
          // Resolve penetration normal to the face. A vertical projection at
          // the top of a radius can move the rider a foot in a single tick.
          const radial=cap(Math.atan2(d,coveRadius-k.y),0,lip);
          const contact=d<track?mark:rollingR*radial;
          const touch=sample(contact);
          const tangent=along*Math.cos(touch.a)+k.vy*Math.sin(touch.a);
          startBank(k,wall);k.curve.s=contact;
          k.x=OX(k.x,k.z)+wall*(bankStart+touch.d);k.y=touch.y;k.slope=touch.a;
          k.curve.speed=tangent;
          if(tangent<.12){k.curve.mode='rollback';k.curve.speed=Math.min(-.42,tangent);k.curve.rotation=0;}
          catchBoard(k);return;
        }
        return;
      }
      if(k.pop&&!k.curve){k.onPath=false;k.slope=0;}
      let floor=bankY(k.x,k.z),nx=0,nz=0,impact=0;
      const line=k.lockEdge&&k.pop&&Math.abs(k.dx)>1.55&&Math.abs(k.x)<13.3&&Math.abs(k.z-ledgeZ)<.80;
      const rail=line?startRail:k.lockEdge&&k.pop?landingEdge(k,oy):null;
      if(rail&&rideEdge(k,rail,dt,oy))return;
      for(const box of COL){
        // Allow a short reach toward a wall on approach, without widening solid collisions.
        const reach=k.pop && box[4]===WH ? .96 : nose;
        if(k.x<box[0]-reach||k.x>box[1]+reach||k.z<box[2]-reach||k.z>box[3]+reach)continue;
        if(box[5]!=null&&k.y+1.58<=box[5])continue;
        if(box[4]!=null&&Math.max(k.y,oy)>=box[4]-.065){
          if(k.x>box[0]-.1&&k.x<box[1]+.1&&k.z>box[2]-.1&&k.z<box[3]+.1)floor=Math.max(floor,box[4]);
          continue;
        }
        if(!line&&!rail&&catchWall(k,box))return;
        // While peeling away the wheels can be closer than the standing radius.
        if(box===k.wallExit?.box&&k.pop&&Math.abs(k.wallRoll)>.18)continue;
        // Contact at the cabinet is handled by the truck catch above.
        if(line&&box[4]===ledgeHeight&&box[2]>21)continue;
        const cx=cap(k.x,box[0],box[1]),cz=cap(k.z,box[2],box[3]);
        const ax=k.x-cx,az=k.z-cz,d=Math.hypot(ax,az);
        if(d>=nose)continue;
        if(d<1e-6){
          // A rising platform or a warp can leave the centre inside a solid.
          // Project to the closest face once, then re-enter normal contacts.
          const depth=Math.min(k.x-box[0],box[1]-k.x,k.z-box[2],box[3]-k.z);
          if(depth===k.x-box[0])k.x=box[0]-nose;
          else if(depth===box[1]-k.x)k.x=box[1]+nose;
          else if(depth===k.z-box[2])k.z=box[2]-nose;
          else k.z=box[3]+nose;
          k.speed=k.dx=k.dz=0;k.push=null;k.blocked=.16;continue;
        }
        // At a platform corner the velocity turns before the deck does.
        // Keep its collision footprint continuous through that turn.
        const face=k.wallExit?.fromRamp?k.yaw+k.yawSlip:k.yaw;
        const dot=(ax*Math.sin(face)+az*Math.cos(face))/d;
        const reachAtYaw=r+(nose-r)*dot*dot;
        // When the wheels just skim past a platform, the deck clears its
        // top before the rider's shins meet the edge. Widen the contact
        // continuously instead of ejecting the whole body in a single tick.
        const padding=(clearOfBank||k.wallExit?.fromRamp||rail?.box===box)&&box[4]!=null
          ?.1+(reachAtYaw-.1)*smooth((box[4]-k.y-.075)/.49):reachAtYaw;
        if(d>=padding)continue;
        k.x=cx+ax*padding/d;k.z=cz+az*padding/d;
        const closing=-(k.dx*ax+k.dz*az)/d;
        if(closing>impact){impact=closing;nx=ax/d;nz=az/d;}
      }
      if(secIn){k.x=cap(k.x,HX+.6+r,25-r);k.z=cap(k.z,-5+r,5-r);}
      else{
        const door=Math.abs(k.z-PZ)<PG.hw-r&&k.y<PG.h-1.8;
        k.x=cap(k.x,-HX+r,door||PR?.holds(k.x,k.z)?70:Math.abs(k.z)<4.5?24.4:HX-r);
        k.z=cap(k.z,-HZ+r,HZ-r);
      }
      if(impact>.05&&!k.bail){
        const direct=impact/Math.max(.01,k.speed);
        if(impact>7.2&&direct>.89){fail(k,true);}
        else{
          k.dx+=nx*impact;k.dz+=nz*impact;
          k.speed=Math.hypot(k.dx,k.dz);
          if(k.speed<.8||direct>.97){
            k.speed=k.dx=k.dz=0;k.blocked=.18;k.push=null;
           }else {
            // The wheels lose the normal component immediately; the body
            // and trucks finish yawing into the tangent under friction.
            const aim=Math.atan2(k.dx,k.dz);
            k.yawSlip=wrap(k.yawSlip+k.yaw-aim);
            k.travel=k.yaw=aim;
          }
        }
      }
      if(k.y<.1&&k.x>HOLE.x0+.3&&k.x<HOLE.x1-.3&&k.z>HOLE.z0+.3&&k.z<HOLE.z1-.3){
        falling=true;fallVy=-1.5;return;
      }
      if(k.bail){
        k.vy-=gravity*dt;k.y=Math.max(floor,k.y+k.vy*dt);if(k.y===floor)k.vy=0;return;
      }
      if(clearOfBank){
        if(!k.curve)return;
        const b=k.curve;
        // Continue through the normal room contacts beyond the radius.
        // The low walkway and the sofa can both be reached by a fast air.
        b.lateral=k.dz;
        if(b.free){
          b.free.along=k.dz;
          b.free.x+=b.side*(k.x-startX);
          b.free.normal=b.side*k.dx;
        }
        b.out=-b.side*k.dx;
        b.d+=b.side*(k.x-startX);
        b.angle=wrap(k.yaw-b.entry);
        if(k.pop&&k.vy<=0&&k.y<=floor)wheelExit(k,b,true,floor);
        return;
      }
      if(k.pop&&k.vy<=0&&k.y<=floor){
        k.y=floor;catchBoard(k);
      }else if(!k.pop){
        if(k.y>floor+.10){launch(k,.08);}
        else k.y=floor;
      }
      k.flatHeight=floor;
    }
    function integrate(k,dt,x,z,fast){
      k.time+=dt;k.pushAge+=dt;k.blocked=Math.max(0,k.blocked-dt);k.exit=Math.max(0,k.exit-dt*Math.min(1.15,.43+k.speed/8.2));
      k.steer=damp(k.steer,x,15,dt);
      k.yawSlip-=cap(k.yawSlip*12,-5.8,5.8)*dt;
      k.heelTurn=damp(k.heelTurn,0,9,dt);
      k.buffer=Math.max(0,k.buffer-dt);
      if(k.glance){
        k.glance.time+=dt;
        if(k.glance.time>.156||!k.missed)k.glance=null;
      }
      if(k.landing){k.landing+=dt;if(k.landing>.62)k.landing=k.impact=0;}
      if(k.mount<1||k.off){
        // Face the run-out with two stepping feet before committing the nose.
        const windup=Math.abs(k.pivot)*.082;
        if(!k.off&&k.time<windup)k.turnIn=k.time/(windup+.195);
        else{
          k.mount=clamp01(k.mount+dt*(k.off?-1.38:1.24));
          k.turnIn=k.off?1:clamp01(k.time/(windup+.195));
        }
        k.plant=damp(k.plant,0,12,dt);
        k.brake=damp(k.brake,0,9,dt);k.stance=damp(k.stance,.115,8,dt);
        k.dragFoot=damp(k.dragFoot,0,14,dt);
        if(k.mount>=.37&&!k.contact&&!k.off){k.contact=1;hit(k,'set',.66);}
        if(!k.mount&&k.off){releaseGear();return;}
        return;
      }
      if(k.stopping&&k.speed<.24&&!k.curve&&!k.pop&&!k.bail){
        k.off=true;k.speed=k.dx=k.dz=0;return;
      }
      const ox=k.x,oz=k.z,oy=k.y;
      const fx0=FX(k.x,k.z),side=Math.sign(fx0),dist=bankStart-Math.abs(fx0),toward=side*k.dx;
      const lane=toward>.65&&dist>=0&&dist<7&&(zz=>Math.abs(zz-CC(k.x,zz))<CH(k.x,zz))(k.z+dist*k.dz/toward);
      k.approach=!k.pop&&lane?smooth(1-dist/(.55*toward+.55)):0;
      if(k.press){
        k.load=Math.max(0,k.load-dt);
        if(held()){k.charge=Math.min(1,k.charge+dt*3.5);}
        else if(!k.load){
          if(lane&&dist<.24*toward+.29){k.armed=true;k.press=false;}
          else takeoff(k);
        }
      }
      if(!lane&&!k.curve)k.armed=false;
      if(k.bail){
        // The first ground contact triggers the roll. Recovery can be
        // accelerated after contact without shortening the fall itself.
        const stand=(fast||z<-.12)&&k.impactAge>(k.bankCrash?.88:.55);
        k.bail+=dt*(stand?1.43:1);
        k.fallV+=dt*(10.85+.32*k.crashSpeed);k.fall=clamp01(k.fall+k.fallV*dt);
        if(k.fall>=.897&&!k.groundHit&&k.y<=k.flatHeight+.14){
          hit(k,'body',.33+.046*k.crashSpeed+.028*Math.abs(k.vy));k.groundHit=true;
        }
        if(k.groundHit)k.impactAge+=dt*(stand?1.43:1);
        const beforeStand=k.recovery;
        k.recovery=smooth((k.bail-.733)/1.071);
        // A quiet shoe plant as the leading foot takes the bolts again.
        if(beforeStand<.563&&k.recovery>=.563)hit(k,'set',.13+.085*clamp01(k.crashSpeed/11.6));
        k.stance=damp(k.stance,.187+.71*Math.sin(k.recovery*PI),16,dt);
        const deck=k.loose;
        // Once the board has coasted to a stop the skater turns to it.
        // Its paint and wheels keep their world heading through the step up.
        const align=smooth((k.bail-.738)/.621);
        const aim=k.bankCrash?k.bankCrash.travel+wrap(deck.face-k.bankCrash.travel)*smooth((k.bail-.73)/.43):deck.face;
        const angle=wrap(aim+deck.freeAngle*align-k.yaw);
        k.yaw+=cap(angle*(1-Math.exp(-dt*(6.1+6*align))),-6.9*dt,6.9*dt);
        k.travel+=cap(wrap(k.yaw-k.travel)*(1-Math.exp(-dt*4)),-4.55*dt,4.55*dt);
        const stop=Math.min(deck.v,deck.drag*dt);
        const step=(deck.v-stop*.5)*dt;
        deck.v-=stop;deck.x+=step*deck.ux;deck.z+=step*deck.uz;
        if(k.bail<.943){
          const spill=k.bankCrash;
          if(spill){
            const old=smooth((k.bail-dt)/.29),now=smooth(k.bail/.29);
            const inward=Math.max(0,.85-spill.fromWall);
            k.x-=spill.side*inward*(now-old);
          }
          const drag=spill?2.85:4.85;
          k.dx*=Math.exp(-dt*drag);k.dz*=Math.exp(-dt*drag);
        }else {
          const rate=Math.min(17,1.61/Math.max(.086,1.548-k.bail))*smooth((k.bail-.943)/.192);
          const dx=deck.x-k.x,dz=deck.z-k.z;
          k.dx=damp(k.dx,dx*rate,21,dt);k.dz=damp(k.dz,dz*rate,21,dt);
        }
        k.x+=k.dx*dt;k.z+=k.dz*dt;k.speed=Math.hypot(k.dx,k.dz);
        surfaces(k,dt,ox,oz,oy);
        // Rolling off a ledge gives the deck its own ballistic fall. Both
        // the loose wheels and the rider stop at the floor independently.
        const bed=bankY(deck.x,deck.z);
        deck.vy-=gravity*dt;deck.y+=deck.vy*dt;
        if(deck.y<bed){
          deck.y=bed;
          if(deck.vy<-.68&&deck.bounces<3){
            // One recorded tumble already contains the rebounds of a hard fall.
            // For a small hop only the first two wheel contacts make a sound.
            if(!deck.bounces){
              // The first sideways hit scrubs speed. The board still
              // follows its own momentum while the rider regains balance.
              deck.drag*=1.56;
              deck.hard=-deck.vy>4.25;
              hit(k,'loose',-deck.vy/7.2);
            }else if(!deck.hard&&deck.bounces===1)hit(k,'rattle',-deck.vy/2.2);
            deck.vy*=-.357;deck.angular*=-.42;deck.tiltSpeed*=-.54;deck.bounces++;
          }else deck.vy=0;
        }
        const near=deck.bounces>0||!deck.vy;
        deck.tiltSpeed-=dt*((near?191:43)*deck.tip+(near?15:2.2)*deck.tiltSpeed);
        deck.tip+=deck.tiltSpeed*dt;
        deck.angular-=dt*((near?186:32)*deck.roll+(near?14:2.09)*deck.angular);
        deck.roll+=deck.angular*dt;
        deck.freeAngle+=deck.spin*dt;
        deck.spin*=Math.exp(-dt*(near?6:1.26));
        // Express free yaw in the moving rider frame. During the last step
        // a little shoe pressure brings the deck precisely under the bolts.
        const drift=wrap(deck.face-k.yaw)*smooth((k.bail-.138)/.31);
        deck.angle=(deck.freeAngle+drift)*(1-smooth((k.recovery-.578)/.4));
        deck.drop=k.y-deck.y;
        if(k.bail>=timeToFail){
          k.bail=k.fall=k.fallV=k.speed=k.dx=k.dz=k.vy=k.recovery=k.impact=0;
          k.travel=k.yaw;k.loose=null;k.fallStyle=k.impactAge=0;k.bankCrash=null;k.mount=1;k.stance=.174;k.plant=0;
          k.compress=k.compressV=k.carve=k.carveV=k.brake=k.stepForce=k.approach=0;
        }
        return;
      }
      if(k.curve){
        bankStep(k,dt,x,z);
        if(k.vert&&!inLane(k.x,k.z)&&Math.abs(FX(k.x,k.z))<HX-.65){
          surfaces(k,dt,ox,oz,oy,true);
        }
      }
      else if(k.ride)wallStep(k,dt,x,z);
      else if(k.grind){
        balanceStep(k,dt,x);
        if(!k.bail){
          const {axis,lo,hi}=k.rail,v=axis==='x'?'dx':'dz';
          k.speed=Math.max(0,k.speed-1.04*dt);k[v]=Math.sign(k[v])*k.speed;
          k[axis]+=dt*k[v];
          if((k[v]>0?k[axis]>hi:k[axis]<lo)||k.speed<1.3)jumpOff(k,false);
        }
      }else{
        if(k.pop){
          k.airAge+=dt;
          k.y+=dt*(k.vy-.5*gravity*dt);k.vy-=gravity*dt;
          const duration=(k.impulse+Math.sqrt(k.impulse*k.impulse+2*gravity*Math.max(0,k.h0-k.flatHeight)))/gravity;
          k.phase=clamp01(k.airAge/Math.max(.01,duration));
          // Air steering only bends the velocity vector. Rotations need a trick input.
          const turn=k.wallExit?.fromRamp?0:-x*(.75-.32*smooth(k.phase))*dt;
          k.travel+=turn;k.yaw+=turn;
          k.dx=Math.sin(k.travel)*k.speed;k.dz=Math.cos(k.travel)*k.speed;
        }else wheels(k,dt,x,z,fast);
        if(k.bail)return;
        k.x+=k.dx*dt;k.z+=k.dz*dt;
        const bank=!k.pop&&inLane(k.x,k.z)&&Math.abs(FX(k.x,k.z))>=bankStart-track&&k.y<.15;
        const normal=side*k.dx;
        if(bank&&normal>.12&&normal>k.speed*.54){
          startBank(k,side);
        }else{
          if(bank&&normal>0&&Math.abs(FX(k.x,k.z))>bankStart-track){
            // Shallow glancing lines run along the foot of the wall. A
            // steeper angle rolls up from the first axle, even at low speed.
            k.x=OX(ox,oz)+side*Math.max(bankStart-track,Math.abs(FX(ox,oz)));
            if(Math.abs(k.dz)>.25){
              const dest=k.dz>0?0:PI;
              k.yawSlip=wrap(k.yawSlip+k.yaw-dest);
              k.yaw=k.travel=dest;k.speed=Math.abs(k.dz);k.dx=0;
            }else if(!k.push)k.speed=k.dx=k.dz=0;
          }
          if(!k.pop&&Math.abs(FX(k.x,k.z))>bankStart&&bankY(k.x,k.z)>oy+.08&&Math.abs(oz-CC(k.x,k.z))>CH(k.x,k.z)){
            k.z=oz;k.dz=0;
          }
          surfaces(k,dt,ox,oz,oy);
        }
      }
      // Suspension settles across the last few degrees when one truck
      // crosses an end before the other. Never alter the trajectory for it.
      if(!k.ride){
        const exit=k.wallExit;
        if(exit?.fromRamp&&k.pop){
          // Keep the wall lean until the board has actually peeled away.
          exit.elapsed=(exit.elapsed||0)+dt;
          const left=(k.vy+Math.sqrt(k.vy*k.vy+2*gravity*Math.max(0,k.y-k.flatHeight)))/gravity;
          const phase=exit.elapsed/Math.max(.01,exit.elapsed+left);
          k.wallRoll=exit.releaseRoll*(1-smooth(phase));
          if(!exit.kicked)k.phase=exit.releasePhase+(1-exit.releasePhase)*phase;
        }else k.wallRoll-=cap(k.wallRoll*18,-10,10)*dt;
      }
      k.contactPitch+=cap(k.slope-k.contactPitch,-10.1*dt,9.7*dt);
      if(k.pop){
        spinStep(k,dt);
        // Holding a second jump in flight draws the board to the trailing hand.
        // A locked grip is incompatible with a rotating deck, not a body spin.
        const clean=(!k.flip&&!k.shove)||k.move>=k.turns;
        const hold=!k.ride&&clean&&(k.airHold&&held()||keys.v)&&k.phase<.76&&k.impulse>3.5;
        k.grip=damp(k.grip,hold?1:0,hold?23:26,dt);
        k.grab=k.grip*smooth((k.phase-.092)/.23)*(1-smooth((k.phase-.7)/.24));
      }else{k.grab=k.grip=0;}
      if(k.curve||k.pop||k.grind){
        k.brake=damp(k.brake,0,17,dt);k.stepForce=damp(k.stepForce,0,16,dt);
        spring(k,'skid',0,21,1,dt);
        k.dragFoot=damp(k.dragFoot,0,24,dt);
      }
      if(!k.grind&&(!k.lockEdge||!k.pop))k.slide-=cap(k.slide*13,-7.8,7.8)*dt;
      k.stride+=dt*k.speed;
      // Anticipation, compression, extension and the grounded recovery
      // are separate. Hold the impact briefly before letting the legs rebound.
      const wall=k.curve;
      const timeUp=k.impulse/gravity;
      const foldIn=smooth((k.airAge-.015)/Math.max(.116,.58*timeUp));
      const releaseTime=wall?.24:.158;
      const eta=k.pop?(wall?wall.untilFloor:(k.vy+Math.sqrt(Math.max(0,k.vy*k.vy+2*gravity*(k.y-k.flatHeight))))/gravity):0;
      const airFold=k.pop?foldIn*smooth(eta/releaseTime):0;
      const brace=k.landing?(.29+.71*smooth(k.landing/.091))*(1-smooth((k.landing-.127)/.255))*k.impact:0;
      spring(k,'compress',0,14,.59,dt);
      spring(k,'ankle',0,31,.64,dt);
      const speed=clamp01(k.speed/11.6);
      const carve=cap(-k.yawRate*k.speed/19,-1,1);
      spring(k,'carve',carve,17,.86,dt);
      const tuck=k.press||k.armed?.78+.22*k.charge:.89*k.approach;
      spring(k,'preload',tuck,31,.87,dt);
      const coasting=(1-k.drive)*(1-k.preload)*(1-Math.abs(k.lean));
      const settle=coasting*Math.sin(k.stride*1.05-1.8)*(.1+.9*speed);
      spring(k,'settle',settle,17,.86,dt);
      spring(k,'loadBias',cap(.9*k.stepForce-.65*k.brake-.21*brace,-1,1),16,.75,dt);
      if(k.pop)spring(k,'airborneLean',k.curve?.free?0:-.37*x,11,.82,dt);
      else spring(k,'airborneLean',0,18,.86,dt);
      spring(k,'winding',k.pop&&k.spin?k.spin*Math.sin(k.spinPhase*TAU)*.79:0,26,.84,dt);
      let crouch=.038+.407*smooth((speed-.14)/.94)+Math.abs(k.carve)*.274+.065*k.stepForce+.106*k.brake+.048*k.settle;
      if(k.press||k.armed)crouch=.665+.335*k.charge;
      if(k.approach)crouch=Math.max(crouch,k.approach*.942);
      if(wall&&!k.pop)crouch=wall.mode==='up'?.148+.82*(1-smooth((k.slope-.09)/1.14)):
        wall.mode==='rollback'?.28+.30*(Math.cos(k.slope)):.26+.47*Math.cos(k.slope);
      if(k.pop)crouch=.128+.74*airFold+.145*k.grab+.085*k.catch;
      if(k.vert){
        const fold=smooth(k.phase/.39)*(1-smooth((k.phase-.54)/.44));
        crouch=.19+.79*fold+.08*k.grab+.08*k.catch;
      }
      // The tuck starts under load. A skater leaving the side of a
      // transition holds it until contact, even on a missed catch.
      const diagonal=wall?.free?1:wall?.mode==='up'?
        smooth((Math.abs(wall.lateral)-.78)/2.25)*smooth((k.slope-.07)/.59):0;
      if(diagonal){
        const tuck=.81+.16*Math.sin(PI*k.phase);
        crouch+=diagonal*(tuck-crouch);
      }
      if(k.manual)crouch=.083+.286*Math.abs(k.balance);
      if(k.missed)crouch=.99;
      if(k.ride)crouch=.52+.3*smooth(k.ride.age/.42);
      if(k.grind)crouch=.182+.215*Math.abs(k.balance);
      // Limit the unfolding speed of the legs. The board can leave on the
      // release tick without also extending the whole torso in that tick.
      const load=clamp01(Math.max(crouch,1.12*brace)+.33*k.compress);
      const extend=k.pop&&!wall?smooth(k.airAge/.122):1;
      const rate=k.pop?11+14*extend:k.press?23:17;
      k.stance=damp(k.stance,load,rate,dt);
      // Inertia of the mass above the feet. Track the support angle
      // independently of wheel rotation, then let the shoulders unwind.
      const suspension=wall||k.ride?.ramp||k.wallExit?.ramp;
      if(suspension){
        const airLoad=k.vert?Math.sin(PI*k.phase):0;
        const release=k.wallExit?.ramp?smooth(k.phase):0;
        const bank=wall?k.contactPitch*(.69-.39*airLoad+diagonal*(.38+.39*airLoad)):.54*Math.abs(k.wallRoll)*(1-release);
        spring(suspension,'bodyPitch',bank,19+12*release,.91,dt);
        // Use the actual change of heading, including the last degrees of
        // slip at the wall, so that the shoulders settle after the feet.
        const face=k.yaw+k.yawSlip;
        const yawRate=wrap(face-suspension.lastYaw)/dt;
        suspension.lastYaw=face;
        spring(suspension,'twist',cap(-.095*yawRate,-.4,.4),16,.86,dt);
      }
      const tiltGoal=k.manual||k.grind?k.balance:0;
      spring(k,'rollBias',tiltGoal,21,.75,dt);
      // Anticipate the carve with the chin, then transfer weight through hips.
      spring(k,'armDrift',k.steer*k.speed/11.6,12,.78,dt);
      const wallLoad=k.curve&&!k.pop?Math.sin(k.slope)*clamp01(k.speed/9):0;
      spring(k,'rideLoad',wallLoad,24,.9,dt);
      spring(k,'truckLoad',k.grind?1:0,25,.83,dt);
      // The rider shifts weight around the rear axle instead of snapping
      // the pelvis backwards the instant the balance button is pressed.
      spring(k,'tail',k.manual?1:0,k.manual?28:31,.935,dt);
      k.tail=clamp01(k.tail);
      k.lean=k.missed?damp(k.lean,.95,17,dt):k.pop?k.airborneLean:k.carve;
      k.drive=damp(k.drive,k.push?1:0,19,dt);
      spring(k,'rollAngle',k.manual?(.43+.128*k.rollBias+.022*k.torque):0,24,.76,dt);
    }
    function update(dt,ix,iy){
      const k=skate,p=me.position;
      // External movement (doors, platforms) is authoritative between frames.
      if(Math.hypot(p.x-k.x,p.z-k.z)>.001||Math.abs(p.y-k.y)>.001){
        k.x=p.x;k.z=p.z;k.y=p.y;
      }
      k.acc=Math.min(k.acc+Math.max(0,dt),.07);
      const fast=!!keys.shift||jy<-.87;
      while(k.acc>=tick&&gear==='board'&&!falling){
        k.acc-=tick;integrate(k,tick,cap(ix,-1,1),cap(iy,-1,1),fast);
      }
      if(gear!=='board')return;
      p.set(k.x,k.y,k.z);roll=spd=k.speed;heading=k.yaw;
      vx=k.dx;vz=k.dz;air=k.pop;jvy=k.vy;
      me.rotation.y=k.yaw+k.slide+k.yawSlip+k.skid+k.spin*TAU*k.spinPhase+k.pivot*(1-smooth(k.turnIn));
      meter.hidden=!(k.manual||k.grind);
      if(!meter.hidden){
        balanceTitle.textContent=k.grind?'A   SLIDE   D':DESK?'W   MANUAL   S':'↑   MANUAL   ↓';
        needle.style.left=50+46*cap(k.balance,-1,1)+'%';
      }
      let label=k.bail?'WIPEOUT':k.stopping?'STOP':k.grind?'BOARDSLIDE':k.manual?'MANUAL':k.lockEdge?'BALANCE…':k.press?'OLLIE':k.brake>.5?'BRAKE':k.push?'PUSH':'';
      if(k.pop){
        const trick=k.flip?(k.turns===2?'DOUBLE FLIP':'KICKFLIP'):k.shove?(k.turns===2?'360 SHOVE-IT':'SHOVE-IT'):'';
        label=[k.spin?'360°':'',k.grab>.4?'INDY':trick].filter(Boolean).join(' + ')||(k.lockEdge?'BALANCE…':k.vert?'AIR':'OLLIE');
      }
      if(k.ride)label='WALLRIDE';
      if(label!==k.show){trickName.textContent=k.show=label;}
      if(!DESK){
        const canGrab=!k.ride&&k.pop&&k.impulse>3.5&&k.phase<.76&&(!(k.flip||k.shove)||k.move>=k.turns);
        const touch=canGrab?'GRAB':'JUMP';
        if(jb.textContent!==touch)jb.textContent=touch;
      }
    }
    function collide(x,z){
      const k=skate;
      if(!canMove(k)||k.pop||k.grind||k.curve||k.speed<.65||
        Math.abs(k.y)>.17||!(Math.hypot(x-k.x,z-k.z)<3.6))return;
      fail(k,true);
      sendPose(true);
    }
    return {reset,button,balance,update,timeToFail,startHeading,collide};
  })();
  const balanceMode=()=>boardPhysics.balance();

  // This driver owns the skeleton only while the board is equipped. It does not
  // read tracks. Targets are in metres in the rider's frame, +Z towards the nose.
  function boardRig(root,rider,board){
    const bone=n=>root.getObjectByName('mixamorig'+n);
    const pelvis=bone('Hips'),spine=bone('Spine'),middle=bone('Spine1'),chest=bone('Spine2');
    const neck=bone('Neck'),head=bone('Head'),ring=root.children.find(n=>n.isLineSegments);
    const vec=()=>new T.Vector3(),quat=()=>new T.Quaternion(),tau=Math.PI*2;
    const local=vec(),world=vec(),a=vec(),b=vec(),c=vec(),dir=vec(),side=vec(),dest=vec(),hintV=vec();
    const target=vec(),knee=vec(),prior=vec(),axis=vec(),plane=vec(),tangent=vec(),up=vec().set(0,1,0),across=vec().set(1,0,0);
    const turn=quat(),bank=quat(),bodyFrame=quat(),surface=quat(),footQ=quat(),bend=quat(),inverse=quat(),flick=quat(),base=quat();
    const feet=[vec(),vec()],arms=[vec(),vec()],poles=[vec(),vec()];
    const followV=[vec(),vec()],limb=[vec(),vec()],torso=[pelvis,spine,middle,chest,neck,head];
    const recoveryQ=torso.map(()=>quat()),recoveryP=vec();
    const lastFeet=[vec(),vec()],releaseFeet=[vec(),vec()];
    const palmQ=quat(),worldQ=quat();
    const sizes=pelvis.parent.getWorldScale(vec()).x;
    const bones=[];
    root.traverse(node=>{if(node.isBone)bones.push(node);});
    // Save the ordinary avatar's state at pickup for a clean handoff to walking.
    const saved=bones.map(n=>[n,n.position.clone(),n.quaternion.clone()]);
    const chains=['Left','Right'].map(s=>{
      const pair=(i,j,k)=>{
        const upper=bone(s+i),lower=bone(s+j),end=bone(s+k);
        return {upper,lower,end,l1:lower.position.length()*sizes,l2:end.position.length()*sizes};
      };
      return {leg:pair('UpLeg','Leg','Foot'),arm:pair('Arm','ForeArm','Hand'),shoulder:bone(s+'Shoulder')};
    });
    function aim(joint,from,to){
      joint.parent.getWorldQuaternion(inverse).invert();
      from.applyQuaternion(inverse).normalize();to.applyQuaternion(inverse).normalize();
      joint.quaternion.premultiply(bend.setFromUnitVectors(from,to));
    }
    // Solve a two-link chain with an explicit bend plane. Stop at anatomical reach.
    function reach(chain,goal,pole,ground=null){
      const {upper,lower,end,l1,l2}=chain;
      upper.getWorldPosition(a);lower.getWorldPosition(b);end.getWorldPosition(c);
      rider.localToWorld(dest.copy(goal));
      dir.subVectors(dest,a);
      const d=Math.min(l1+l2-.0002,Math.max(Math.abs(l1-l2)+.0002,dir.length()));
      dir.normalize();
      const along=(l1*l1-l2*l2+d*d)/(2*d);
      side.copy(pole).applyQuaternion(rider.quaternion).projectOnPlane(dir);
      if(side.lengthSq()<1e-6)side.set(1,.1,0).projectOnPlane(dir);
      const radius=Math.sqrt(Math.max(0,l1*l1-along*along));
      knee.copy(side).setLength(radius).addScaledVector(dir,along);
      if(ground!=null&&a.y+knee.y<ground){
        // The ankle and hip constrain the knee to a circle. Pick the nearest
        // point on that circle above the floor without stretching the thigh.
        plane.copy(up).projectOnPlane(dir).normalize();
        tangent.crossVectors(dir,plane);
        const h=Math.max(-radius,Math.min(radius,(ground-a.y-dir.y*along)/Math.max(.001,plane.y)));
        const w=Math.sqrt(Math.max(0,radius*radius-h*h))*(side.dot(tangent)>=0?1:-1);
        knee.copy(dir).multiplyScalar(along).addScaledVector(plane,h).addScaledVector(tangent,w);
      }
      aim(upper,prior.subVectors(b,a),knee);
      lower.getWorldPosition(b);end.getWorldPosition(c);
      aim(lower,prior.subVectors(c,b),target.subVectors(dest,b));
    }
    // Wrist follow-through in shoulder space. A soft stop preserves elbow
    // bend even on the outside of a carve, without weakening hand contacts.
    const recoilVector=vec();
    function carryArm(i,arm,rate,dt,fresh){
      const q=limb[i],vel=followV[i],chain=chains[i].arm;
      const full=chain.l1+chain.l2;
      if(fresh){q.copy(arm);vel.set(0,0,0);}
      const t=Math.min(.065,dt),damp=Math.exp(-rate*t);
      // Exact damped response. Same time constant at 30, 60 and 120 Hz.
      recoilVector.subVectors(q,arm);
      vel.addScaledVector(recoilVector,rate);
      q.copy(arm).addScaledVector(recoilVector,damp).addScaledVector(vel,t*damp);
      vel.multiplyScalar(damp).addScaledVector(recoilVector.subVectors(q,arm),-rate);
      arm.copy(q);
      const d=arm.length(),low=.825*full,zone=.138*full;
      if(d>low)arm.setLength(low+zone*(1-Math.exp(-(d-low)/zone)));
    }
    // A handhold is a constraint on the edge. If the wrist would be out
    // of reach, first lower the collarbone and then bend the trunk. Solve the
    // minimum angle, leaving slack in the elbow instead of scaling the arms.
    const gripPoint=vec(),handWorld=vec(),qHold=quat();
    const thumb=bone('RightHandThumb1');
    const digits=['Index','Middle','Ring','Pinky'].map(n=>[1,2,3].map(j=>bone('RightHand'+n+j)));
    function dropShoulder(joint,maxAngle,amount){
      const hand=chains[1].arm,reach=(hand.l1+hand.l2)*.977;
      const origin=joint.getWorldPosition(prior);
      hand.upper.getWorldPosition(a);
      if(a.distanceTo(handWorld)<=reach)return;
      a.sub(origin);b.subVectors(handWorld,origin);
      const r=a.length(),d=b.length(),angle=a.angleTo(b);
      const end=Math.acos(Math.max(-1,Math.min(1,(r*r+d*d-reach*reach)/(2*r*d))));
      if(angle<=end||angle<.001)return;
      joint.parent.getWorldQuaternion(inverse).invert();
      a.applyQuaternion(inverse).normalize();b.applyQuaternion(inverse).normalize();
      qHold.setFromUnitVectors(a,b);
      joint.quaternion.premultiply(turn.identity().slerp(qHold,amount*Math.min(maxAngle,angle-end)/angle));
    }
    const support=vec(),outward=vec(),probe=vec(),bedNormal=vec();
    const contactPoints=[];
    // The trucks span a chord on the cove. During a kickturn, a grab or a
    // late flip the wheel edges also need clearance from the curved wall.
    for(const end of [-1,1]){
      for(const x of [-.169,-.117,.117,.169])contactPoints.push([vec().set(x,.053,end*.32),.053]);
      for(const face of [.107,.145]){
        for(const x of [-.167,.167])contactPoints.push([vec().set(x,face+.009,end*.41),.001]);
        for(const x of [-.12,0,.12])contactPoints.push([vec().set(x,face+(x?.074:.091),end*(x?.537:.585)),.004]);
      }
    }
    function solveRadius(side){
      const pos=rider.position;
      outward.set(side*Math.cos(rider.rotation.y),0,side*Math.sin(rider.rotation.y));
      for(const [vertex,pad] of contactPoints){
        probe.copy(vertex).applyQuaternion(board.quaternion).add(board.position).add(support);
        const u=Math.max(0,Math.abs(FX(pos.x,pos.z))-bankStart+probe.dot(outward));
        const z=pos.z+probe.z*Math.cos(rider.rotation.y)-probe.x*Math.sin(rider.rotation.y);
        const onRadius=Math.abs(z-CC(pos.x,pos.z))<=CH(pos.x,pos.z);
        if(!onRadius){
          // The end is open. Outside its true width only the wall and the
          // flat floor can touch a wheel, even when a nose is still over it.
          if(u>coveRadius-pad)support.addScaledVector(outward,coveRadius-u-pad);
          support.y+=Math.max(0,pad-pos.y-probe.y);
          continue;
        }
        const v=Math.max(0,coveRadius-pos.y-probe.y);
        const d=Math.hypot(u,v);
        // Leave a small margin for the rounded deck ends between probes.
        const margin=u>.15?.007:0;
        if(d<=coveRadius-pad-margin)continue;
        bedNormal.copy(outward).multiplyScalar(-u);bedNormal.y=v;
        support.addScaledVector(bedNormal,(d+pad+margin-coveRadius)/d);
      }
    }
    // A rider can fall over the leading shoulder, slip backwards, lose the
    // edge sideways or recoil from an obstacle. Solve each contact in metres.
    // The release pose comes from the last frame, including a half-flipped deck.
    const releaseHands=[vec(),vec()],releaseQ=[quat(),quat()],releasePalm=[quat(),quat()];
    const lastHands=[vec(),vec()],lastFootQ=[quat(),quat()],lastPalm=[quat(),quat()];
    const releaseBoard=quat(),releasePos=vec(),impactQ=quat();
    // The trailing sole bears the skater's weight during the step out.
    // Keep it fixed in room space while the hips and camera change heading.
    const standAnchor=vec(),palmAnchor=vec(),stepAnchor=vec(),risePivot=vec(),footAim=vec();
    const upright=quat(),plantFrame=quat(),kneeFrame=quat(),balanceQ=quat(),riseE=new T.Euler();
    const upBones=bones.filter(n=>n===pelvis||/Spine|Neck|Head|Leg|Arm|Shoulder|Hand$|Foot$/.test(n.name));
    const landQ=upBones.map(quat),landP=vec(),deckP=vec(),deckQ=quat();
    let planted=false,plantYaw=0,handSide=1;
    const savedPole=[vec(),vec()],legs=[vec(),vec()],handGoals=[vec(),vec()];
    const zAxis=vec().set(0,0,1),origin=vec(),boardNormal=vec(),fallAxis=quat();
    const bodyPoints=[];
    // Local support samples for the rigid mannequin. A small support hull is
    // computed once, so a diagonal shoulder roll can clear the actual head.
    function collectSupport(){
      const buckets=new Map(),mat=new T.Matrix4();
      root.traverse(m=>{
        if(!m.isSkinnedMesh)return;
        const s=m.skeleton,attr=m.geometry.attributes,index=attr.skinIndex;
        for(let i=0;i<s.bones.length;i++){
          const n=s.bones[i];
          if(!/Hips|Spine|Head|Neck|Shoulder/.test(n.name))continue;
          const xyz=buckets.get(n)||[];
          buckets.set(n,xyz);
          mat.multiplyMatrices(s.boneInverses[i],m.bindMatrix);
          for(let j=0;j<index.count;j++){
            if(index.getX(j)!==i||attr.skinWeight.getX(j)<.72)continue;
            a.fromBufferAttribute(attr.position,j).applyMatrix4(mat);
            xyz.push(a.x,a.y,a.z);
          }
        }
      });
      for(const [n,pts] of buckets)if(pts.length)bodyPoints.push([n,new Float32Array(pts)]);
    }
    function bodyHeight(){
      if(!bodyPoints.length)collectSupport();
      pelvis.updateWorldMatrix(true,true);
      let m=Infinity;
      for(const [n,pts] of bodyPoints){
        const w=n.matrixWorld.elements;
        for(let j=0;j<pts.length;j+=3)m=Math.min(m,w[1]*pts[j]+w[5]*pts[j+1]+w[9]*pts[j+2]+w[13]);
      }
      return m;
    }
    function impactPose(k){
      const age=k.bail,stage=k.fall,down=k.impactAge,stand=k.recovery;
      const side=k.crashSide,style=k.fallStyle,over=style===1,back=style===2,sideways=style===3;
      const pace=sat(k.crashSpeed/11.6);

      const spill=over&&k.bankCrash;
      const progress=wasRiding?smooth(age/(spill?.268:.228)):1;
      // In a bank spill the rider is already horizontal at first impact.
      // Tuck a shoulder from the saved pose without an upright wind-up.
      const grip=spill?1:smooth(.49*stage+.51*sat(age/.32));
      const hit=smooth(down/.211);
      const arc=over?smooth(down/(spill?.67-.09*pace:.526-.095*pace)):0;
      const swing=Math.sin(arc*Math.PI);

      const force=clamp01(grip+.07*hit);
      const flex=smooth(stand/.67);
      const drop=spill?1:smooth(.49*smooth((stage-.08)/.92)+.51*sat(age/.315));

      // Momentum travels from the shoulder into the lower back, then the
      // planted elbow. The knees keep moving after the pelvis has stopped.
      const rock=smooth((down-.184)/.342)*(1-smooth((stand-.094)/.41));
      const recoil=Math.sin(Math.PI*sat((down-.097)/.639));
      const sit=smooth((down-.295)/.36)*(1-smooth((stand-.13)/.39));
      const wind=Math.sin(Math.PI*sat((down-.375)/.527));
      const reachUp=smooth((stand-.096)/.448)*(1-smooth((stand-.56)/.338));


      const loose=k.loose;
      // Ground contacts are fixed in the room. Face the stopped deck,
      // roll onto one hip and bring the far foot under the pelvis before
      // trying to stand. Facing and the ground targets are frozen once.
      const gather=smooth((age-(spill?.895:over?.633:.538))/(spill?.261:over?.345:.437));
      const drawIn=spill?gather:smooth((age-.696)/.30);
      const pushUp=smooth((age-.957)/.469);
      const turnUp=smooth((age-1.043)/.541);
      const stepOn=smooth((age-1.029)/.33);
      const footSwing=smooth((age-1.192)/.421);
      const liftHand=smooth((age-1.011)/.241);
      const balance=Math.sin(Math.PI*sat((age-1.105)/.579));
      const palmDown=smooth((age-.726)/.202)*(1-liftHand);
      if(!gather)planted=false;
      else if(!planted){
        const dx=loose.x-k.x,dz=loose.z-k.z;
        const reach=Math.hypot(dx,dz);
        plantYaw=reach<.18?rider.rotation.y:Math.atan2(dx,dz);
        const si=Math.sin(plantYaw),co=Math.cos(plantYaw);
        const mark=(p,x,h,z)=>p.set(rider.position.x+co*x+si*z,
          rider.position.y+h,rider.position.z-si*x+co*z);
        handSide=side;
        mark(standAnchor,-.171,.094,.243);
        mark(stepAnchor,.202,.099,Math.min(.316,.18*reach+.112));
        mark(palmAnchor,.312*handSide,.077,.371);
        planted=true;
      }
      const yawToFeet=plantYaw-rider.rotation.y;
      plantFrame.setFromAxisAngle(up,yawToFeet);

      const x=loose.x-k.x,z=loose.z-k.z;
      const cs=Math.cos(rider.rotation.y),sn=Math.sin(rider.rotation.y);
      const bx=x*cs-z*sn,bz=x*sn+z*cs;
      const boardUp=-loose.drop;
      board.position.set(bx,boardUp,bz);
      board.quaternion.setFromAxisAngle(up,loose.angle+(switched?Math.PI:0))
        .multiply(turn.setFromAxisAngle(across,-loose.tip))
        .multiply(bank.setFromAxisAngle(zAxis,loose.roll));
      if(wasRiding){
        const away=smooth(age/.17);
        board.position.y+=releasePos.y*(1-away);
        board.quaternion.slerp(releaseBoard,1-away);
      }
      // Support the freely rotating board on the lowest wheel or deck corner.
      let floor=0;
      for(const [pt,r] of contactPoints)floor=Math.max(floor,r-local.copy(pt).applyQuaternion(board.quaternion).y);
      board.position.y=Math.max(board.position.y,boardUp+floor);
      const slide=over?.14:sideways?.21:.12;
      // Initial angular impulse, a short ground reaction, then the body rolls
      // onto the opposite shoulder. The head is tucked before the hips rise.
      const tip=over?1.47*grip+3.21*arc+(spill?.255*(1-arc):0):back?-1.32*grip:sideways?.95*grip:-.73*grip;
      let angle=tip;
      // Keep the direction of the shoulder roll. After contact the
      // remaining rotation belongs to the pelvis, not a second somersault.
      angle+=(over?.176:-.072)*recoil+(.184+.119*pace)*sit;
      const roll=(over?-.346*grip-.25*swing:back?.32*grip:sideways?1.29*grip:.96*grip);
      const twist=spill?-.16+.18*arc:over?-.48*grip+.53*arc:back?-.22*grip:sideways?-.91*grip:-.64*grip;
      const sink=spill?.455-.32*arc+.094*swing:over?.469-.422*arc+.11*swing:back?.138:sideways?.122:.157;
      const weight=over?1-smooth((down-.08)/.26):0;
      const bounce=hit?Math.sin(Math.PI*sat(down/.27))*.033:0;

      const centerY=.997*(1-drop)+sink*drop+bounce-(spill?.086*weight:0);
      const acrossH=side*slide*drop;
      const centerZ=spill?.064+.22*arc:-.182-.255*grip+(over?.466*arc:-.04*hit);
      origin.set(acrossH,centerY+(sideways?.012*force:0),centerZ);
      if(wasRiding){
        prior.copy(recoveryP).multiplyScalar(sizes);
        if(spill){
          // Offset the changing contact point in the release frame, then
          // let the roll take over when the trailing foot clears the deck.
          const step=spill.side*Math.max(0,.85-spill.fromWall)*smooth(age/.29);
          const distance=Math.min(.42,k.crashSpeed*.076);
          prior.x+=step*cs+distance*Math.sin(spill.travel-rider.rotation.y)*progress;
          prior.z+=step*sn+distance*Math.cos(spill.travel-rider.rotation.y)*progress;
        }
        origin.lerp(prior,1-progress);
      }
      const through=spill?Math.atan2(Math.sin(spill.travel-rider.rotation.y),Math.cos(spill.travel-rider.rotation.y))*(1-gather):0;
      fallAxis.setFromAxisAngle(up,twist*side+through);
      impactQ.setFromAxisAngle(across,angle);
      pelvis.quaternion.copy(fallAxis).multiply(impactQ)
        .multiply(turn.setFromAxisAngle(zAxis,side*(roll-.236*swing-.183*rock)));
      const curl=(over?.43*weight+.886*swing:back?.29:.17)*grip+.245*sit;
      spine.rotation.set(.041+curl*.31,0,-.07*side*force);
      middle.rotation.set(.036+curl*.35,0,0);
      chest.rotation.set(.047+curl*.34,0,-.16*side*force);
      neck.rotation.set(-.06+.39*curl+.25*swing,-.23*rock*side-.271*side*swing,.076*recoil+.26*side*swing);
      head.rotation.set(-.054+.38*curl,0,0);
      if(gather){
        // Heel, palm, front truck, rear truck. Let the hips lead the
        // shoulders out of the lunge and settle as the second shoe arrives.
        const press=Math.sin(Math.PI*sat((age-.876)/.479));
        const settle=smooth((age-1.477)/.229);
        const crouch=.354+.363*pushUp+.253*turnUp-.059*balance+.045*settle;
        const aim=risePivot.set(-.018-.055*press+.042*turnUp,crouch,-.073+.075*press+.025*turnUp)
          .applyQuaternion(plantFrame);
        aim.z+=.092*balance;
        origin.lerp(aim,gather);
        const forward=.76-.409*pushUp-.316*turnUp+.095*press;
        upright.copy(plantFrame).multiply(turn.setFromAxisAngle(across,forward))
          .multiply(turn.setFromAxisAngle(zAxis,-.249*handSide*(1-pushUp)));
        const current=kneeFrame.setFromAxisAngle(across,.053+.131*balance)
          .multiply(turn.setFromAxisAngle(up,-1.41));
        upright.slerp(current,turnUp);
        pelvis.quaternion.slerp(upright,gather);
        const tilt=.275+.223*(1-pushUp)+.175*press+.136*balance;
        const look=.12*(1-pushUp)-.16*turnUp;
        const reach=.183*handSide*(1-liftHand);
        const towards=(bone,rx,ry,rz)=>bone.quaternion.slerp(balanceQ.setFromEuler(riseE.set(rx,ry,rz)),gather);
        towards(spine,.29*tilt,.121*turnUp,-.062*reach);
        towards(middle,.25*tilt,.137*turnUp+.63*reach,-.061*reach);
        towards(chest,.26*tilt,.192*turnUp+.64*reach-.133*balance,.116*balance-.072*reach);
        towards(neck,-.167-.143*press+.07*turnUp,.431*turnUp-.23*reach,.114*balance);
        towards(head,look-.096*press,.421*turnUp-.102*balance,0);
      }
      pelvis.position.copy(origin).multiplyScalar(1/sizes);
      if(progress<1)torso.forEach((n,i)=>n.quaternion.slerp(recoveryQ[i],1-progress));
      const bed=rider.position.y;
      const contactBed=spill?Math.max(0,bed-k.y):bed;
      const lowest=bodyHeight()-contactBed;
      const pad=sideways?.021:over?.017:back?.0135:.026;
      if(lowest<pad)pelvis.position.y+=(pad-lowest)/sizes;
      // Make room under the outer thigh as the bracing leg folds after
      // a wall rebound. Keep the weight on the supporting hand.
      if(style===4)pelvis.position.y+=.024*Math.sin(Math.PI*drawIn)**2/sizes;
      if(sideways)pelvis.position.y+=.012*Math.sin(Math.PI*sat((age-.48)/.305))**2/sizes;
      origin.copy(pelvis.position).multiplyScalar(sizes);
      boardNormal.copy(up).applyQuaternion(board.quaternion);
      // For each shoe, clear the projected turning board as it comes loose.
      // The leading shoe finds the bolts first on remount.
      const clearBoard=(goal,radius,pad)=>{
        const dz=goal.z-bz,dx=goal.x-bx,ca=Math.cos(loose.angle),sa=Math.sin(loose.angle);
        const along=Math.abs(dz*ca+dx*sa),cross=Math.abs(dx*ca-dz*sa);
        const keep=smooth((.85+radius-along)/.24)*smooth((.425+radius-cross)/.167);
        if(keep<=0)return;
        const y=boardNormal.y,tilt=boardNormal.x*dx+boardNormal.z*dz;
        const plane=board.position.y+(.151-tilt)/Math.max(.56,y);
        const brim=board.position.y+.161+.42*Math.abs(loose.tip)+.17*Math.abs(loose.roll);
        const edge=Math.min(plane+.164*smooth((along-.235)/.32),brim+.063);
        const height=edge+(brim-edge)*smooth((.935-y)/.442);
        const departure=smooth(age/.111);
        goal.y=Math.max(goal.y,keep*(height+pad+.032*Math.abs(boardNormal.z))*departure);
      };
      for(let i=0;i<2;i++){
        const leg=chains[i].leg,lead=i===0,sg=lead?1:-1;
        const step=lead?stepOn:footSwing;
        const raise=Math.sin(Math.PI*step);
        const q=legs[i],pole=savedPole[i];
        if(spill){
          // Feet trail the hips until the shoulder takes the load.
          // Keep the legs long on first contact, then pull them through.
          const fold=smooth((down-.035)/.28);
          const extend=(lead?.705:.77)-.24*swing;
          q.set(sg*(.114+.10*swing),-extend,.33-.49*fold)
            .applyQuaternion(impactQ).applyQuaternion(fallAxis).add(origin);
          pole.set(sg*.23,.17,.89).applyQuaternion(impactQ).applyQuaternion(fallAxis);
        }else if(over){
          // A scissoring pair of legs carries momentum over the shoulder.
          const long=(lead?.634:.49)-(lead?.186:.045)*swing;
          q.set(sg*.189,-long,lead?-.135:-.346).applyQuaternion(impactQ).applyQuaternion(fallAxis).add(origin);
          q.x+=side*.046*swing;
          pole.set(sg*.19,.36,.89).applyQuaternion(impactQ).applyQuaternion(fallAxis);
        }else if(back){
          q.set(sg*.174,.146+(lead?.51:.32)*Math.sin(Math.PI*sat((age-.028)/.615)),lead?.31:.156);
          pole.set(sg*.51,1,.35);
        }else{
          q.set(sg*.227-side*.087*grip,.105+(lead?.19:.35)*(1-hit),sideways?lead?-.033:-.831:lead?.158:-.68);
          pole.set(sg*.82,.48,1);
        }
        // Follow the release before drawing both knees under the body.
        q.z+=.194*recoil-.18*rock*(lead?1:.45)-.09*wind*(lead?0:1);
        q.y+=(lead?.049:.103)*recoil+.053*wind;
        if(progress<1)q.lerp(releaseFeet[i],1-progress);
        const toeOff=sat(age/.342);
        q.y+=(spill?.033:lead?.223:.252)*Math.sin(Math.PI*Math.pow(toeOff,.953))
          +.004*(1-progress)+Math.max(0,boardUp)*(1-smooth(toeOff));
        const kneeled=gather;
        if(gather){
          const pull=lead?gather:drawIn;
          q.lerp(rider.worldToLocal(local.copy(lead?stepAnchor:standAnchor)),pull);
          q.y+=(lead?.126:.108)*Math.sin(Math.PI*pull);
          const boltZ=lead?.245:-.292;
          footAim.set(bx+(lead?.018:.054)+boltZ*Math.sin(loose.angle),lead?.237:.235,bz+boltZ*Math.cos(loose.angle));
          q.lerp(footAim,step);
          q.x+=sg*(lead?.065:.106)*raise;
          q.y+=(lead?.202:.234)*raise;
          const lunge=local.set(sg*(lead?.55:.89),.096,.94).applyQuaternion(plantFrame);
          pole.lerp(lunge,gather);
          pole.lerp(local.set(-.87,.23,lead?.88:-.58),smooth((age-(lead?1.083:1.264))/(lead?.351:.35)));
        }
        // The leading toe points along the deck before the shoe turns
        // sideways. Include its projected length as the ankle lifts.
        if(step<.96)clearBoard(q,lead?.091+.075*smooth((age-.976)/.15)*(1-smooth((step-.31)/.31)):.065,.114+(lead?.04:.057)*raise);
        if(over&&!spill&&age<.325){
          const avoid=Math.sin(Math.PI*sat(age/.325))**2;
          q.x-=side*(lead?.183:.097)*avoid;
          q.y+=.065*avoid;
          pole.x-=side*.43*avoid;
        }
        q.y=Math.max(.098,q.y);
        reach(leg,q,pole,bed+.091);
        footQ.setFromAxisAngle(up,sg*.249*(1-step)+(lead?-1.10:-1.60)*step);
        if(gather)footQ.slerp(turn.setFromAxisAngle(up,yawToFeet+.175*sg),gather*(1-step));
        if(!lead&&footSwing>0&&footSwing<1){
          // The heel lifts first and the toe follows, before the sole
          // flattens over the rear bolts.
          footQ.multiply(turn.setFromAxisAngle(across,.205*Math.sin(Math.PI*footSwing)));
        }
        if(over&&step<.01){
          const tuck=smooth((q.y-.176)/.27)*(1-kneeled);
          footQ.slerp(turn.setFromAxisAngle(across,angle).multiply(base.setFromAxisAngle(up,sg*.23)),tuck);
        }
        if(progress<1)footQ.slerp(releaseQ[i],1-progress);
        leg.end.quaternion.copy(leg.lower.getWorldQuaternion(inverse).invert()).multiply(rider.quaternion).multiply(footQ);
        const arm=chains[i].arm;
        const wrist=handGoals[i];
        const sh=rider.worldToLocal(arm.upper.getWorldPosition(world));
        const support=lead===(side>0);
        const catchH=over?(spill?smooth(age/.146):smooth((stage-.35)/.48))*(1-smooth((arc-(support?.311:.435))/.335)):back?
          smooth((stage-.19)/.741)*(1-smooth((down-.008)/.24)):support?grip:grip*hit;
        const plant=catchH*(1-(support?0:.728)*wind);
        const flare=(spill?.055:.34)*Math.sin(stage*Math.PI);
        if(over){
          wrist.set(sg*(.232+.19*arc),-.257+.327*swing,.317-.275*arc);
        }else if(back){
          wrist.set(sg*(.271+flare),.221*(1-hit)-.128, .291);
        }else{
          wrist.set(sg*.339,-.22+flare,.269);
        }
        wrist.add(sh);
        wrist.x+=sg*.134*recoil-side*.085*wind;
        wrist.z+=.186*reachUp+.115*rock;
        wrist.y+=(support?.038:.218)*wind;
        const dirZ=spill?.36-.25*rock:back?-.176+.424*flex:.248-.16*rock;
        wrist.lerp(local.set(sh.x+sg*(.124+.134*arc),.076,sh.z+dirZ),plant);
        if(progress<1)wrist.lerp(releaseHands[i],1-progress);
        pole.set(sg*.96,.138,-.56);
        if(gather){
          // One palm stays put while the other arm leads the step. The
          // shoulders turn first, then the elbows open to catch the weight.
          const brace=local.set(sg*(support?.202:.154),support?-.305:-.266,support?.126:.317)
             .applyQuaternion(plantFrame).add(sh);
          const sweep=footAim.set(lead?-.205-.087*balance:-.104+.204*balance,
            (lead?-.45:-.514)+(lead?.30:.241)*balance,
            sg*((lead?.183:.142)+.235*balance)).add(sh);
          brace.lerp(sweep,smooth((age-(support?1.088:.947))/.416));
          wrist.lerp(brace,gather);
          if(support)wrist.lerp(rider.worldToLocal(local.copy(palmAnchor)),palmDown);
          pole.lerp(local.set(sg*.72,.068,-.82).applyQuaternion(plantFrame),gather);
          pole.lerp(local.set(.91,-.47,-sg*.39),turnUp);
        }
        const opening=pushUp*(1-palmDown);
        local.subVectors(wrist,sh);
        const full=arm.l1+arm.l2;
        if(local.length()>full*.903)wrist.lerp(local.setLength(full*.903).add(sh),opening);
        wrist.y=Math.max(.078+contactBed-bed,wrist.y);
        clearBoard(wrist,.092,.154);
        reach(arm,wrist,pole,contactBed+.089);
        const flatHand=Math.max(plant*(1-gather),support?palmDown:0,smooth((.27-wrist.y)/.193));
        palmQ.copy(arm.lower.getWorldQuaternion(inverse).invert()).multiply(rider.quaternion)
          .multiply(worldQ.setFromAxisAngle(up,-sg*1.315)).multiply(turn.setFromAxisAngle(zAxis,-.056*sg));
        arm.end.rotation.set(-.12,.08*sg,-.09*sg);
        arm.end.quaternion.slerp(palmQ,flatHand);
        if(progress<1)arm.end.quaternion.slerp(releasePalm[i],1-progress);
        limb[i].subVectors(wrist,sh);followV[i].set(0,0,0);
      }
    }
    // The player's label is attached to the ground pivot. It would float
    // metres above a fall or sit across the board on an overhead camera.
    // Only hide our own. Other visitors see it follow the actual rider.
    let activeTag=null,tagY=0;
    const markHead=vec(),markHips=vec(),markFoot=vec(),markHome=vec();
    function followName(tag,dt){
      if(!tag)return;
      if(activeTag!==tag){
        activeTag=tag;markHome.copy(tag.position);tagY=tag.position.y;
      }
      rider.worldToLocal(head.getWorldPosition(markHead));
      rider.worldToLocal(pelvis.getWorldPosition(markHips));
      let high=Math.max(markHead.y+.347,markHips.y+.39);
      for(const chain of chains){
        rider.worldToLocal(chain.leg.end.getWorldPosition(markFoot));
        high=Math.max(high,markFoot.y+.245);
      }
      const f=1-Math.exp(-dt*(high>tagY?20:12));
      tagY+=(high-tagY)*f;
      markHips.lerp(markHead,.28).multiplyScalar(.77);
      tag.position.lerp(markHips,f);tag.position.y=tagY;
    }
    function restore(){
      if(rider._tag)rider._tag.visible=true;
      if(activeTag)activeTag.position.copy(markHome);
      activeTag=null;
      for(const [n,pos,q] of saved){n.position.copy(pos);n.quaternion.copy(q);}
      root.position.set(0,0,0);root.quaternion.identity();
      if(ring)ring.visible=true;
    }
    const sat=clamp01;
    let switched=false,lastShove=0,age=0,crashing=false,wasRiding=false;
    function pose(k,dt,tag){
      if(rider._tag)rider._tag.visible=false;
      // The bind axes are those of the gallery mannequin. Reset the whole chain
      // before solving so a previously playing emote can never contaminate a leg.
      if(ring)ring.visible=false;
      const fresh=k.time<=age||!age;
      const impactFrame=!!k.bail&&!crashing&&!fresh;
      if(fresh)wasRiding=false;
      if(impactFrame){
        wasRiding=true;
        torso.forEach((node,i)=>recoveryQ[i].copy(node.quaternion));
        recoveryP.copy(pelvis.position);
        releaseBoard.copy(board.quaternion);releasePos.copy(board.position);
        for(let i=0;i<2;i++){
          releaseFeet[i].copy(lastFeet[i]);releaseQ[i].copy(lastFootQ[i]);
          releaseHands[i].copy(lastHands[i]);releasePalm[i].copy(lastPalm[i]);
        }
      }
      if(!k.bail||impactFrame)planted=false;
      crashing=!!k.bail;age=k.time;
      for(const n of bones)n.quaternion.identity();
      // Solve the actual riding stance for the end of the step-up. This
      // prevents a cut to a different spine, elbow and wrist on the first
      // controllable frame. Blend local rotations, never limb lengths.
      const resume=k.bail?smooth((k.bail-1.477)/.318):0;
      if(k.bail){
        impactPose(k);
        if(!resume){followName(tag,dt);return;}
        landP.copy(pelvis.position);deckP.copy(board.position);deckQ.copy(board.quaternion);
        upBones.forEach((n,i)=>landQ[i].copy(n.quaternion));
        for(const n of bones)n.quaternion.identity();
        k={...k,speed:0,stance:.174+.229*(1-resume),lean:0,steer:0,brake:0,impact:0,
          armDrift:0,rollAngle:0,stepForce:0,compress:0,onPath:false,approach:0,preload:0,
          drive:0,kick:1,rideLoad:0,skid:0,plant:0,heelTurn:0,grind:false,manual:false,
          loadBias:0,tail:0,truckLoad:0,slide:0,grab:0,balance:0};
      }
      const v=sat(k.speed/11.6),m=k.mount,t=k.phase;
      const step=smooth((m-.13)/.49),second=smooth((m-.56)/.41);
      const weight=k.stance,brace=k.impact;
      const pressure=k.compress||0,stepForce=k.stepForce||0,grab=k.grab||0,skid=k.skid||0;
      const headingLook=k.armDrift??k.steer,load=k.rideLoad||0;
      const anticipation=k.pop?smooth((t-.57)/.36):0;
      const power=k.loadBias??stepForce;
      const undulation=k.settle??0,windUp=k.winding||0;
      const preparation=k.preload??(k.approach||0);
      const soft=1-sat(Math.max(k.tail,grab,k.truckLoad||0));
      const cruise=v*soft*(1-k.drive)*(1-k.brake)*(k.pop||k.onPath?0:1);
      const hum=undulation*cruise,carving=k.lean*(1-k.tail);
      // Small opposing shoulder and wrist corrections between pushes.
      // Head and rib cage settle first. Roll rate and the direction of
      // wheel load control the amplitude on moving ground.
      const rest=(1-smooth(v/.36))*soft*(1-k.drive)*(1-k.plant)*(1-k.brake)*smooth((m-.72)/.28)*(k.pop||k.onPath?0:1);
      const breathe=Math.sin(k.time*2.18+.8);
      const scan=Math.sin(k.time*1.64-.37)*.68+.32*Math.sin(k.time*2.71+.1);
      const sway=rest*scan;
      const road=k.stride*.576+k.time*.71;
      const floatLoad=cruise*(.67*Math.sin(road)+.33*Math.sin(road*.53+.49));
      // On the flat, alternating wheel load turns the rib cage first. The
      // free forearm follows on a longer arc, and the trailing wrist lags.
      // Unload the arc into a turn, a push, a stop or a prepared jump.
      const loose=cruise*(1-sat(Math.abs(carving)*1.5))*(1-preparation);
      const arc=k.stride*.294+k.time*.88;
      const opening=loose*(.71*Math.sin(arc+.38)+.29*Math.sin(arc*.56-.86));
      const trailing=loose*(.66*Math.sin(arc-.61)+.34*Math.cos(arc*.62-.37));
      const crossLoad=rest*(.055*breathe+.028*scan)+.045*floatLoad+.133*opening;
      const wobble=Math.min(1,Math.abs(k.lean)*1.43+Math.abs(k.yawRate||0)*.146);
      const elast=clamp01(Math.abs(k.armDriftV||0)/6.7);
      const lock=k.catch||0;
      const punch=k.catchT&&k.pop?Math.sin(Math.PI*sat((k.time-k.catchT)/.134)):0;
      const braking=k.dragFoot||0;
      const start=1-smooth(m/.46),palm=1-smooth((m-.04)/.27);
      const transfer=k.ride?.ramp?k.ride:k.wallExit?.ramp?k.wallExit:null;
      const ramp=k.curve||transfer?.ramp;
      const wallRoll=k.wallRoll||0,wallWeight=sat(Math.abs(wallRoll)/1.51)*(transfer?transfer.contact:1);
      const ridingPitch=transfer?Math.abs(wallRoll):k.contactPitch??k.slope;
      const path=!!transfer||k.onPath||ridingPitch>.001,fly=k.pop,wall=path?Math.sign(FX(rider.position.x,rider.position.z)):0;
      const floating=fly?smooth(t/.295)*(1-smooth((t-.63)/.335)):0;
      // A toss into the air leads with the shoulders. On descent the pelvis
      // catches up and the free arm opens to spot the landing.
      const sweep=fly?Math.sin(t*tau)*floating:0;
      const wind=path?Math.sign(ramp?.turn||1):1;
      const spot=fly?Math.sin(t*Math.PI):0;
      const prepare=path?smooth(ridingPitch/1.35)*(fly?
        1-smooth(t/.123)+smooth((t-.878)/.122):1):0;
      // A board can latch to the wall in one tick. The shoulders and knees
      // take longer to open. A kick off the wall continues that same release.
      const slipping=ramp?.free?transfer?1-smooth((transfer.age+(transfer.elapsed||0))/.204):1:0;
      const fold=path&&fly?smooth(t/.36)*(1-smooth((t-.52)/.44)):0;
      const tuck=fold+slipping*(.49+.51*spot-fold);
      const twist=ramp?.twist||0;
      const sidewaysLoad=slipping|| (k.curve?.mode==='up'?
        smooth((Math.abs(k.curve.lateral)-.78)/2.25)*smooth((ridingPitch-.07)/.59):0);
      const guard=sidewaysLoad*(.76+.24*smooth((t-.04)/.42));
      const sweepOut=path&&fly?smooth((t-.28)/.24)*(1-smooth((t-.69)/.3)):0;
      const wheelLoad=k.landing?Math.sin(Math.PI*sat(k.landing/.30))*brace:0;
      // A late flick should not teleport the shoes to the grip at the lip.
      const edgeMiss=k.glance;
      const kickflip=k.flip||edgeMiss?.flip,shoving=k.shove||edgeMiss?.shove;
      const flip=kickflip||shoving;
      const dropped=edgeMiss?edgeMiss.angle%1:0;
      const rotation=edgeMiss?dropped+(Math.round(dropped)-dropped)*smooth(edgeMiss.time/.156):
        flip?Math.min(k.turns,k.move):0;
      const gap=flip?Math.min(rotation,k.turns-rotation):0;
      const flickClear=flip?Math.pow(Math.sin(Math.PI*.5*sat(gap/.197)),.9):0;
      const flickFront=flip?Math.sin(Math.PI*sat(rotation/.66)):0;
      // Land a shove-it switch. Keep the same end of the deck facing forward
      // after the catch so the hardware never snaps through a half-turn.
      if(!shoving&&lastShove>.90&&lastShove<1.5)switched=!switched;
      lastShove=shoving?rotation:0;
      const shove=(Number(switched)+lastShove)*Math.PI;
      const rollAngle=kickflip?rotation*tau:0;
      const pump=fly&&!path?smooth(t/.085)*(1-smooth((t-.07)/.42)):0;
      // Pitch the nose before the rear knee rises. When the board is caught
      // the front ankle checks its rotation, then the trucks level together.
      const lift=fly&&!path?(.496-.31*grab)*Math.sin(Math.PI*Math.pow(sat(t/.45),.834))
        -.146*Math.sin(Math.PI*sat((t-.437)/.541))+(k.ankle||0):0;
      const balance=k.rollBias??k.balance,tail=k.tail;
      const truck=k.truckLoad||0;
      const teeter=truck*(.117+.113*balance+.016*Math.sin(k.stride*2.8));
      const wheelie=k.rollAngle??tail*(.43+.128*balance);
      const rise=teeter+Math.max(0,wheelie)+tail*.012*Math.sin(5.7*k.time)+.16*(k.heelTurn||0);
      const push=k.drive,cycle=k.kick;
      const reachFoot=smooth(cycle/.305)*(1-smooth((cycle-.72)/.28));
      const drive=reachFoot*second;
      const footDown=Math.max(k.plant,drive,braking);
      const follow=smooth((cycle-.4)/.29)*(1-smooth((cycle-.75)/.25))*push;
      const shift=Math.sin(tau*(cycle-.215))*push;
      // Set the pelvis back as the planted foot passes the bolts. The
      // shoulder continues over the front truck while the leg extends.
      // Starting from the shoe position also handles a shortened push.
      const extension=drive*smooth((.273-k.footZ)/.781);
      const tuckFoot=extension*(1-smooth((cycle-.637)/.272));
      const off=1-step;
      const bendKnee=Math.sin(Math.PI*m);
      const slide=Math.min(1,Math.abs(k.slide)*.64);
      // The pitch axis belongs to the wall, even when the rider rotates over it.
      const relative=rider.rotation.y-wall*Math.PI/2;
      axis.set(Math.cos(relative),0,Math.sin(relative));
      bank.setFromAxisAngle(axis,path?-ridingPitch:0);
      // Keep the same wall axis through the catch, including any yaw
      // still left to unwind. Only a regular flat ollie uses local roll.
      if(transfer)bank.setFromAxisAngle(axis,-Math.abs(wallRoll));
      else if(wallWeight)bank.setFromAxisAngle(zAxis,wallRoll*.53);
      // The board turns on the axle chord. The upper body follows
      // a separately integrated angle, with the pelvis between the two.
      bodyFrame.copy(bank);
      if(path&&ramp){
        // Counterbalance across the downhill edge. The pelvis does part
        // of the work, with a delayed bend through the upper spine.
        const tuckAngle=.34*guard*(1-.65*smooth((ridingPitch-1.15)/.55));
        bodyFrame.setFromAxisAngle(axis,-ramp.bodyPitch-tuckAngle);
      }
      const edge=(transfer?0:wallRoll*.47)+.137*k.lean*(1-.57*floating)*(transfer?1-wallWeight:1)+.103*balance*slide+.074*skid-.308*grab+.055*flickFront;
      const tweak=.145*grab-.051*windUp*floating;
      surface.copy(bank).multiply(turn.setFromAxisAngle(across,-rise-lift*(1-wallWeight)-tweak)).multiply(turn.setFromAxisAngle(local.set(0,0,1),edge));
      // Set the tail down outside the leading ankle. The rear foot remains
      // weighted until both axles settle and the front foot has found the bolts.
      const handoff=1-smooth((m-.19)/.34);
      const boardX=.435*handoff,boardZ=.13*handoff;
      const boardY=.32*Math.sin(rise)+.053*(1-Math.cos(rise))+.155*Math.abs(Math.sin(edge))+
        .177*grab+.061*floating-.025*flickClear-.027*punch;
      const dropAngle=1.15*start;
      const placed=.59*Math.sin(dropAngle)-.19*Math.cos(dropAngle);
      const dropY=Math.max(placed,.32*Math.sin(dropAngle)+.053*(1-Math.cos(dropAngle)));
      board.position.set(boardX,boardY+dropY+.11*palm,boardZ);
      board.quaternion.copy(surface);
      board.quaternion.multiply(turn.setFromAxisAngle(across,-dropAngle));
      board.quaternion.multiply(turn.setFromAxisAngle(up,.055*handoff));
      // Rotate the graphic and wheels about the deck's thickness, not the origin at the floor.
      const pivot=.126;
      board.position.add(local.set(0,pivot,0).applyQuaternion(board.quaternion));
      if(shove)board.quaternion.multiply(turn.setFromAxisAngle(up,shove));
      board.quaternion.multiply(flick.setFromAxisAngle(local.set(0,0,1),rollAngle));
      board.position.sub(local.set(0,pivot,0).applyQuaternion(board.quaternion));
      const boardYaw=-1.41+.836*footDown+.176*v-.052*tail-.13*skid;
      const drift=.019*Math.sin(1.95*k.time+k.stride*.28)*v*(1-floating)+.025*hum;
      // Feet stay on the contact plane while the board rolls or spins under them.
      for(let i=0;i<2;i++){
        const front=!i;
        const h=front?.237+.007*footDown+.023*pump+(fly&&!path?.01:0):.235;
        const foot=feet[i].set(front?.018:.054,h+(.266+(front?.024:0))*flickClear+.046*(front?flickFront:0),
          (front?.245:-.292)+(path?(front?-.026:.047)*tuck:(front?.064:-.03)*floating)+(front?.074:0)*pump);
        if(kickflip&&front)foot.x-=.171*flickClear+.147*flickFront;
        if(shoving){foot.z+=(front?-.14:.169)*flickClear;foot.x+=(front?.105:-.087)*flickFront;}
        if(kickflip&&!front)foot.z-=.103*flickFront;
        foot.applyQuaternion(surface);foot.y+=boardY;
        if(front){
          const u=Math.sin(Math.PI*step);
          foot.lerp(local.set(.085,.091,.065),off);foot.y+=.244*u;
        }else{
          const tap=Math.sin(Math.PI*k.stepPhase)**2*Math.min(1,Math.abs(k.steer));
          const standing=1-second;
          const driveOn=cycle<1;
          const shoeZ=driveOn?k.footZ:-.12+.082*Math.sin(k.stepPhase*tau)-.277*braking*smooth(k.speed/3);
          const liftH=driveOn?k.footH:.105*tap;
          const stepLift=.207*Math.sin(Math.PI*second)*(1-k.plant)+.16*Math.sin(k.plant*Math.PI)
            +.113*Math.sin(Math.PI*drive)+.149*Math.sin(Math.PI*braking)*(1-drive)*(1-k.plant);
          foot.lerp(local.set(standing?-.096-.211*smooth(m/.41):k.footX,.091+liftH,standing?-.156:shoeZ),Math.max(standing,footDown));
          foot.y+=stepLift;
        }
        if(k.pivot&&k.turnIn<1){
          const u=Math.min(1,Math.max(0,k.turnIn*2-Number(front===(k.pivot>0))));
          const step=Math.sin(Math.PI*u)*Math.min(1,Math.abs(k.pivot)/1.25);
          foot.y+=.103*step;foot.z+=.068*step;
        }
        lastFeet[i].copy(foot);
      }
      // Load the inside leg in a carve. During a manual keep the hips above
      // the back truck. On a push, the centre moves over the supporting foot.
      const bias=smooth((m-.08)/.88);
      const lowered=.135*guard+.334*weight+.050*drive+.119*bendKnee+.040*wheelLoad+.028*spot+.052*tuckFoot+
        .046*preparation+.023*follow-.020*punch+.009*hum+
        .069*pressure+.055*stepForce+.021*Math.abs(skid)+.029*grab;
      const hx=-.135*(1-bias)+.068*weight-.21*k.lean-.041*push+.051*balance+drift-.051*grab+.044*windUp+.04*sweepOut;
      const hz=-.045+.137*footDown-.251*tail-.187*truck-.208*tuckFoot+.027*weight-.105*k.brake+.055*shift+.078*sweep-.056*wheelLoad+
        .057*power-.077*preparation-.033*cruise-.041*punch+
        .04*v+.045*stepForce-.072*load-.058*grab-.068*tail*balance;
      const hips=local.set(hx+.017*sway,1.115-lowered+.026*drift+.009*breathe*rest,hz+.034*sway);
      hips.lerp(world.set(-.13*smooth(m/.31),1.015-.13*bendKnee,-.055),1-bias);
      if(path||wallWeight)hips.applyQuaternion(turn.copy(bank).slerp(bodyFrame,.34));
      // Find the highest attainable hip centre for both planted ankles, in the
      // support frame. This keeps shin length constant on a moving board.
      const pelvisYaw=boardYaw*bias+.27*guard-.16*k.lean+.148*shift-.097*tail-.17*grab-.079*windUp+.07*hum+.039*sway;
      base.setFromAxisAngle(up,pelvisYaw);
      const lean=.36*guard+.179*weight*(1-wallWeight)+.143*push+.135*tuckFoot-.117*k.brake+.058*stepForce+.077*v+.137*grab+.062*tuck+.089*cruise+.133*follow+.048*wheelLoad;
      pelvis.quaternion.copy(bodyFrame).multiply(turn.setFromAxisAngle(across,lean))
        .multiply(turn.setFromAxisAngle(up,.31*twist)).multiply(base);
      {
        const chain=chains[0].leg;
        const reachLimit=(chain.l1+chain.l2)*.985;
        let lower=-Infinity,upperBound=Infinity;
        // Keep room for the calf between a raised board and the pelvis.
        // Both legs share the same hip height, even halfway through a flip.
        const closed=(chain.l1+chain.l2)*.347;
        hips.applyQuaternion(inverse.copy(bank).invert());
        for(let i=0;i<2;i++){
          const ankle=world.copy(feet[i]).applyQuaternion(inverse);
          // The pelvis can now lag the deck. Project the actual hip
          // socket into the support plane before limiting leg extension.
          const joint=ramp?target.copy(chains[i].leg.upper.position).multiplyScalar(sizes)
            .applyQuaternion(pelvis.quaternion).applyQuaternion(inverse):
            target.set(i?-.082:.082,-.067,-.016).applyQuaternion(base);
          const dx=ankle.x-hips.x-joint.x,dz=ankle.z-hips.z-joint.z;
          const span=dx*dx+dz*dz;
          if(fly&&span<closed*closed)lower=Math.max(lower,ankle.y-joint.y+Math.sqrt(closed*closed-span));
          upperBound=Math.min(upperBound,ankle.y-joint.y+Math.sqrt(Math.max(.045,reachLimit*reachLimit-span)));
        }
        const zone=.065;
        if(hips.y<lower+zone)hips.y=lower+Math.max(0,hips.y-lower+zone)**2/(4*zone);
        // A small soft limit lets the hips sink before a straight knee
        // reaches the end of its travel on the fastest push.
        const range=.092*drive;
        const space=upperBound-hips.y;
        if(range>.001&&Math.abs(space)<range)hips.y-=(range-space)**2/(4*range);
        else hips.y=Math.min(hips.y,upperBound);
        hips.applyQuaternion(bank);
      }
      pelvis.position.copy(hips).multiplyScalar(1/sizes);
      const upper=-.48*guard+.113+.912*weight*(1-.73*wallWeight)+.168*push+.41*bendKnee-.123*tail+.18*wheelLoad+.147*sweep+
        .069*cruise+.056*hum+.179*preparation+.106*follow+.097*tuckFoot+.065*punch+.146*sweepOut+
        .085*v+.14*stepForce+.61*grab+.053*anticipation+.052*pressure;
      const wrapArm=.62*guard+.202*shift-.397*headingLook+.269*slide+.136*tail*Math.sin(k.time*3.5)+truck*(.26*balance+.179*Math.sin(k.time*4.2))+wind*(.487*sweep+.317*prepare)+.50*windUp
        -.109*hum-.15*preparation+.69*twist+.154*follow-.10*flickFront+.08*lock+crossLoad
        -.51*skid-.37*grab+.22*anticipation+.112*balance;
      const open=.415*bias+.122*weight+.092*tail+.29*slide-.229*footDown+.082*cruise;
      spine.rotation.set(.29*upper,open*.28+.31*guard,-.09*k.lean+.13*tail);
      middle.rotation.set(.25*upper,open*.30+wrapArm*.46,-.10*k.lean);
      chest.rotation.set(.26*upper,open*.42+wrapArm*.54,-.178*k.lean+.104*balance-.036*sway-.122*floating-.131*sweepOut+.078*hum-.136*follow-.079*opening);
      if(guard){
        // Apply a side bend in the ramp's frame, independent of the
        // skater's stance and of any rotation across the board.
        const sideBend=guard*(.68+.085*spot)*(1-.65*smooth((ridingPitch-1.15)/.55));
        local.copy(axis).applyQuaternion(inverse.copy(pelvis.quaternion).invert());
        spine.quaternion.premultiply(turn.setFromAxisAngle(local,-sideBend*.54));
        local.applyQuaternion(inverse.copy(spine.quaternion).invert());
        middle.quaternion.premultiply(turn.setFromAxisAngle(local,-sideBend*.46));
      }
      // Look through the line; the head does not spin at the same instant
      // as the hips, nor does it stare down at the grip through a carve.
      neck.rotation.set(-.401*upper+.135*spot,.378*bias-.12*shift-.132*sweep-.154*k.lean-.232*footDown+.112*windUp-.138*carving,.091*carving);
      head.rotation.set(-.394*upper+.033*breathe*rest+.098*weight+.113*anticipation,.426*bias-.18*k.steer-.09*sway-.122*shift-.198*skid-.305*footDown-.141*hum-.186*slide-.128*windUp,.054*carving);
      for(let i=0;i<2;i++){
        const sg=i?-1:1;
        const scapula=chains[i].shoulder;
        scapula.rotation.z=sg*(.06*(floating+tail)-.066*rest+.074*wheelLoad)+.063*carving+crossLoad*.51;
        scapula.rotation.y=-.066*shift+.042*floatLoad+.068*headingLook;
      }
      if(grab){
        gripPoint.set(-.221,.241,-.035).applyQuaternion(surface);
        gripPoint.y+=boardY;
        rider.localToWorld(handWorld.copy(gripPoint));
        dropShoulder(chains[1].shoulder,.39,smooth(grab));
        dropShoulder(middle,.37,smooth(grab));
        const curl=smooth((grab-.76)/.225);
        if(thumb)thumb.rotation.z=.59*smooth(grab);
        for(const finger of digits){
          if(finger[0])finger[0].rotation.z=.11*curl;
          if(finger[1])finger[1].rotation.z=.65*curl;
          if(finger[2])finger[2].rotation.z=.91*curl;
        }
      }
      for(let i=0;i<2;i++){
        const lead=i===0,sign=lead?1:-1;
        const chain=chains[i];
        const foot=feet[i];
        const planted=lead?off:Math.max(1-second,footDown);
        const footYaw=(lead?-1.10+.88*footDown:-1.60)*(1-planted);
        hintV.set(-.87,.23+.24*tuck,lead?.88-.55*tuck:-.58+.49*tuck+.34*guard).lerp(world.set(-.07,.24,1),planted);
        hintV.applyQuaternion(bank);
        reach(chain.leg,foot,hintV,slipping?.09:null);
        footQ.copy(surface).multiply(turn.setFromAxisAngle(up,footYaw));
        footQ.slerp(base.identity(),planted);
        footQ.multiply(turn.setFromAxisAngle(across,(lead?-.19:.26)*flickClear+(lead?0:.33*drive*smooth((cycle-.61)/.17))));
        chain.leg.end.quaternion.copy(chain.leg.lower.getWorldQuaternion(inverse).invert()).multiply(rider.quaternion).multiply(footQ);
        // Hands are solved relative to the shoulders. Keep a distinct leading arm
        // and trailing arm, with elbow bend and counter-rotation on each stroke.
        rider.worldToLocal(chain.arm.upper.getWorldPosition(world));
        const arm=arms[i],pole=poles[i];
        const counter=sign*shift,rollWeight=Math.max(tail,slide);
        const spread=.127+.129*v+.087*weight+.136*Math.abs(k.lean)+.108*wheelLoad;
        const wave=.078*hum+.074*floatLoad;
        const reachOut=.062*cruise+.078*wheelLoad;
        arm.set(lead?-.214-.076*weight-.074*cruise:-.124+.171*cruise-.116*weight,
          -.456+.129*v+.125*weight+.079*counter+sign*wave+(lead?.041:-.031)+drift,
          sign*(spread+.162*counter+reachOut)+.101*k.lean+.038*pressure+.104*power);
        arm.x+=sign*.083*floatLoad+(lead?.084:-.058)*sway+.033*rest*breathe;
        arm.y+=sign*(.059*sway+.023*rest*breathe)+.055*wheelLoad;
        arm.z+=.062*floatLoad+rest*(.055*scan+.023*breathe)+.051*sign*wheelLoad;
        const pendulum=lead?opening:trailing;
        arm.x+=sign*(.106*pendulum-.052*trailing)+.036*opening;
        arm.y+=sign*.167*pendulum-(lead?.059:.031)*loose;
        arm.z+=.154*pendulum-.053*sign*loose;
        if(preparation){
          arm.lerp(target.set(lead?-.295:.064,lead?-.371:-.371,lead?.146:-.408),sat(preparation));
        }
        const carve=Math.abs(k.lean)*(1-floating);
        const inside=k.lean*sign;
        if(carve>.01)arm.lerp(target.set(-.119+inside*.253+.057*floatLoad,
          -.127-.302*inside+sign*(.086*floatLoad+.063*elast),sign*.392-.127*k.lean+.08*wobble*hum),carve);
        if(k.brake)arm.lerp(target.set((lead?-.196:.113)+.054*scan,
          -.273+sign*skid*.315+.047*breathe,sign*(.41-.212*braking)+.047*scan),k.brake);
        arm.lerp(target.set(lead?.05:-.05,-.52,sign*.097),off);
        if(push>.01){
          const swing=Math.sin(tau*(cycle-.305));
          // Left leg leads. As the right shoe sweeps back, the right arm
          // comes forward; switch the shoulders first, then let the wrist follow.
          const forward=sign*swing;
          arm.lerp(target.set(sign*(.174+.067*swing)-.071,-.401-.067*forward+.075*Math.abs(swing)+.055*power,
            sign*.026-.423*forward+.003*stepForce),push);
        }
        if(prepare)arm.lerp(target.set(lead?-.219:-.18,lead?.003:-.248,sign*.416),prepare);
        if(fly){
          const raise=smooth(t/(path?.132:.176))*(1-smooth((t-.68)/.294));
          if(path){
            // Lead hand rises first, the rear arm counters through
            // the apex and both open to brace for the return.
            const swing=Math.sin(t*tau-(lead?0:.64));
            const fan=.46-.12*tuck+.075*anticipation;
            target.set((lead?-.21:.09)+.18*swing+sign*.21*twist,
              (lead?.11:-.09)+sign*.25*swing-.14*anticipation,
              sign*fan+.095*swing-.09*headingLook);
          }else{
            const flick=k.flip?.18*flickClear:k.shove?-.12*flickClear:0;
            target.set(-.086+sign*.244*sweep+.196*windUp,(lead?.198:-.069)+sign*.197*sweep+flick-.103*punch,sign*(.427-.09*sweep));
          }
          if(windUp)target.lerp(local.set(-.247+sign*.149,-.215+sign*.094,sign*.18),.82*Math.abs(windUp));
          arm.lerp(target,raise);
        }
        if(rollWeight){
          const sway=Math.sin(k.time*3.49)*.097+.117*truck*Math.cos(k.time*4.5);
          const high=lead?.179+.364*balance+sway:-.077-.34*balance-sway;
          arm.lerp(target.set(lead?-.267:.193,high,sign*(lead?.412:slide>.4?.398:.451)),rollWeight);
        }
        if(wallWeight)arm.lerp(target.set(lead?-.17:.16,lead?.22:-.07,sign*.53),wallWeight);
        if(grab&&lead)arm.lerp(target.set(-.22,.236,.40),grab);
        if(sidewaysLoad){
          // Reach ahead of the leading knee. The other arm extends
          // behind the hip to oppose the rotation of the shoulders.
          const reach=smooth((t-.35)/.50),trail=Math.sin(t*Math.PI);
          const downhill=lead===(wind>0);
          const reachAcross=downhill?.435+.19*reach:-.085-.14*trail;
          const reachAlong=downhill?.21+.14*trail:-.24+.12*reach;
          target.set(Math.sin(relative)*reachAcross+Math.cos(relative)*wind*reachAlong,
            (downhill?-.28:-.21)+sign*.08*trail,
            -Math.cos(relative)*reachAcross+Math.sin(relative)*wind*reachAlong);
          arm.lerp(target,sidewaysLoad);
        }
        const speed=fly?(path?32:43):push>.2?39:29;
        carryArm(i,arm,speed*(lead?1.06:.92),dt,fresh);
        arm.applyQuaternion(bodyFrame).add(world);
        if(grab&&!lead){
          arm.lerp(gripPoint,smooth(grab));
        }
        if(lead&&palm){
          target.set(switched?.243:-.243,.13,switched?-.414:.414).applyQuaternion(board.quaternion).add(board.position);
          arm.lerp(target,palm);
        }
        pole.set(.90+.075*sign*headingLook,-.42-.19*rollWeight,-sign*.39-.072*floatLoad+.144*pendulum)
          .lerp(local.set(sign*.81,-.46,-.76),footDown)
          .lerp(local.set(sign*.97,.06,-.45),1-bias).applyQuaternion(bodyFrame);
        if(lead&&palm)pole.lerp(local.set(-.21,-.37,-1),palm);
        if(slipping)arm.y=Math.max(.08-rider.position.y,arm.y);
        reach(chain.arm,arm,pole,slipping?.09:null);
        chain.arm.end.rotation.set(-.12+.103*wheelLoad+.079*floatLoad+.062*sway-.159*pendulum,
          sign*(.097+.128*headingLook-.083*wave),-sign*(.123+.103*power-.077*scan*rest));
        if(grab&&!lead){
          palmQ.copy(chain.arm.lower.getWorldQuaternion(inverse).invert()).multiply(rider.quaternion).multiply(surface)
            .multiply(worldQ.setFromAxisAngle(local.set(0,0,1),1.555));
          chain.arm.end.quaternion.slerp(palmQ,smooth(grab));
        }
      }
      for(let i=0;i<2;i++){
        rider.worldToLocal(chains[i].arm.end.getWorldPosition(lastHands[i]));
        lastFootQ[i].copy(inverse.copy(rider.quaternion).invert()).multiply(chains[i].leg.end.getWorldQuaternion(footQ));
        lastPalm[i].copy(chains[i].arm.end.quaternion);
      }
      if(resume){
        pelvis.position.lerp(landP,1-resume);
        // The knee arcs slightly below a straight blend between the two
        // foot plants. Compensate at mid-transfer; neither end is offset.
        pelvis.position.y+=.0029*4*resume*(1-resume)/sizes;
        board.position.lerp(deckP,1-resume);board.quaternion.slerp(deckQ,1-resume);
        upBones.forEach((n,i)=>n.quaternion.slerp(landQ[i],1-resume));
      }
      if(path&&wall){
        support.set(0,0,0);
        if(transfer){
          // The collision pivot keeps its safety gap. Move the entire
          // rig by the same amount so the tyres actually run on the wall.
          const contact=transfer.contact*(1-smooth((transfer.elapsed||0)/.10));
          support.set(wall*Math.cos(rider.rotation.y),0,wall*Math.sin(rider.rotation.y)).multiplyScalar(.115*contact);
        }
        solveRadius(wall);
        board.position.add(support);
        pelvis.position.addScaledVector(support,1/sizes);
      }
      followName(tag,dt);
    }
    return {pose,restore};
  }
  let riderPose;

  // A small local projection makes the distance between the wheels and
  // the ground readable when the chase camera rolls into a bank. One mask
  // for the pose and the loose deck, shared by the floor and curved bed.
  let rampShade;
  function rampShadow(){
    const bitmap=document.createElement('canvas'),size=192,span=6,px=size/span;
    bitmap.width=bitmap.height=size;
    const ctx=bitmap.getContext('2d'),map=new T.CanvasTexture(bitmap);
    map.flipY=false;map.generateMipmaps=false;map.minFilter=T.LinearFilter;
    const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,
      polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,color:0x040526});
    const vertices=[],uv=[],indices=[],ray=.67;
    function section(x,h,z){
      for(const end of [-z,z]){
        vertices.push(x,h,end);
        uv.push((x-ray*h)/span,end/span);
      }
    }
    section(8,.004,10);section(HX,.004,10);
    // Where the curve turns its back to the light, the same ray would
    // otherwise paint a second, mirrored silhouette higher up the wall.
    const lit=Math.floor(Math.atan(1/ray)*96/Math.PI);
    for(let i=0;i<=lit;i++){
      const t=i*Math.PI/96;
      section(bankStart+coveRadius*Math.sin(t),coveRadius*(1-Math.cos(t)),coveHalf);
    }
    for(let i=0;i<vertices.length/3-2;i+=2){
      if(i!==2)indices.push(i,i+1,i+2,i+1,i+3,i+2);
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);
    const mesh=new T.Mesh(geo,mat);
    mesh.visible=false;sc.add(mesh);
    const joint=n=>gearRoot.getObjectByName('mixamorig'+n);
    const lines=[['Hips','Spine2',.31],['Spine2','Head',.20],['Head','Head',.224]];
    for(const s of ['Left','Right']){
      lines.push(['Spine2',s+'Arm',.17],[s+'Arm',s+'ForeArm',.112],[s+'ForeArm',s+'Hand',.093],
        [s+'UpLeg',s+'Leg',.172],[s+'Leg',s+'Foot',.124],[s+'Foot',s+'ToeBase',.116]);
    }
    const bones=lines.map(([u,v,w])=>[joint(u),joint(v),w]).filter(([u,v])=>u&&v);
    const a=new T.Vector3(),b=new T.Vector3();
    ctx.lineCap='round';ctx.strokeStyle='white';
    function draw(k){
      const [side,cz,half,ox]=coveOf(k.x,k.z);
      const x=side*(k.x-ox),z=k.z-cz;
      const w=smooth((x-10.4)/2.35)*smooth((half+5.2-Math.abs(z))/2.6)*smooth(k.mount);
      mesh.visible=w>.005;
      if(!mesh.visible)return;
      mesh.position.set(ox,0,cz);mesh.scale.set(side,1,half/coveHalf);
      // Keep the same slope projection in the wider press room.
      map.repeat.y=half/coveHalf;
      const u=.5-(x-.72-ray*k.y)/span,v=.5-z/span;
      map.offset.set(u,v);
      const stroke=(p,q,d)=>{
        ctx.lineWidth=px*d;ctx.beginPath();
        ctx.moveTo(size*u+px*(side*(p.x-ox)-ray*p.y),size*v+px*(p.z-cz));
        ctx.lineTo(size*u+px*(side*(q.x-ox)-ray*q.y),size*v+px*(q.z-cz));
        ctx.stroke();
      };
      ctx.clearRect(0,0,size,size);me.updateWorldMatrix(true,true);
      for(const [m,n,w] of bones)stroke(a.setFromMatrixPosition(m.matrixWorld),b.setFromMatrixPosition(n.matrixWorld),w);
      stroke(a.set(0,.12,-.37).applyMatrix4(deck.matrixWorld),b.set(0,.12,.37).applyMatrix4(deck.matrixWorld),.26);
      for(const edge of [0,size-1]){ctx.clearRect(0,edge,size,1);ctx.clearRect(edge,0,1,size);}
      map.needsUpdate=true;mat.opacity=w*(.56-.18*smooth(k.y/2.7));
    }
    return {mesh,draw};
  }

  // Chase the trajectory, never the board's spin. The wall camera has three
  // independent controls: focus, boom elevation and azimuth along the wall.
  function skateLens(k,dt,now){
    const PI=Math.PI,b=k.curve,fly=b?.mode==='flight',down=b?.mode==='down';
    const hand=lkId!==null||now-lookAt<1550;
    const ease=r=>1-Math.exp(-r*dt),turn=a=>Math.atan2(Math.sin(a),Math.cos(a));
    const v=clamp01(k.speed/11.6),portrait=cam.aspect<1;
    const c=k.camera??={y:k.y,dx:0,dz:0,inset:0,az:0,tilt:0,bank:0,follow:1,walk:0,manual:0,lensSlide:0,length:k.mount<1?(portrait?1.06:2.80):0,shoulder:0,wall:0};
    const arc=k.onPath?smooth(k.slope/1.48):0;
    // Anticipate the chosen line before the wheels reach the transition.
    // Keep some space for the player to look around at any speed.
    const pre=k.approach*(b?0:1), heading=turn(k.yaw-k.travel);
    const bend=.12*(k.armDrift||0)+.39*heading;
    // Pitch leads the body by the response time of the boom. Vertical velocity
    // determines the crest. A short kickturn never asks for an overhead shot.
    const apex=fly?k.phase:down?1:0;
    const lift=fly||down?smooth((b.up-3)/6):0;
    // Climb with the hips as the rider throws the trucks over the lip.
    // On steep, fast launches the wheels crest before the centre of mass.
    const above=fly?smooth((apex+.047+.084*lift)/.612):down?1:0;
    const showPush=(1-pre)*(1-arc)*(1-k.tail)*smooth(k.speed/2)*(1-smooth((v-.44)/.52));
    let elev=.181+.078*v-.028*pre,azimuth=k.travel+PI+.094+.253*showPush-bend;
    if(!b&&!k.bail){
      azimuth+=.38*Math.abs(k.skid)+.17*k.grab+.086*k.lean;
      elev+=.07*Math.abs(k.skid)+.054*k.press-.022*k.grab;
    }
    // Open a three-quarter view as the nose lifts. The rear wheels and
    // counterweight arm would overlap from directly behind.
    // The camera has its own manual blend. Do not cross the cabinet
    // as the front wheels rise, or whip past the player when they lower.
    c.manual+=(k.tail-c.manual)*ease(k.tail>c.manual?9.4:7.2);
    azimuth+=.673*c.manual+.59*(1-smooth((k.mount-.2)/.8));
    // Keep the loose deck in the shot. At the first ground contact the
    // eye follows the torso, then the nearer shoe, without following spin.
    const spill=k.bail?smooth(k.bail/.25)*(1-smooth((k.recovery-.08)/.84)):0;
    if(spill){
      const speed=clamp01(k.crashSpeed/11.6);
      const side=k.fallStyle===1?-.92*k.crashSide:.74*k.crashSide;
      azimuth+=side*spill;
      elev+=(k.fallStyle===2?.249:.139+.064*speed)*spill;
    }
    elev-=.08*c.manual;
    if(k.wallRoll){
      azimuth+=k.wallRoll*.43;
      elev+=Math.abs(k.wallRoll)*.095;
    }
    // Stay on the room side of the START cabinet on approach, while sliding
    // and after jumping out, regardless of which end the player started at.
    const nearStart=smooth((k.z-15.92)/3.61)*smooth(Math.abs(Math.sin(k.travel))/.72);
    c.lensSlide+=(nearStart-c.lensSlide)*ease(nearStart>c.lensSlide?17:9);
    const cabinet=c.lensSlide;
    const towards=Math.sign(Math.sin(k.travel));
    if(cabinet){
      const tangent=towards*PI/2+PI;
      azimuth=lerpA(azimuth,tangent-towards*(.47+.15*Math.abs(k.slide)),cabinet);
      elev+=cabinet*.052;
    }
    if(b){
      const rollback=b.mode==='rollback';
      const sweep=fly?smooth((apex+.038)/.902):down?1:rollback?smooth(b.rotation):0;
      const start=b.entry+PI+b.offset;
      const extent=rollback?1.73:1.805;
      const leadAngle=.232+.251*smooth(arc+k.approach);
      azimuth=start+b.turn*(leadAngle*(1-sweep)+extent*sweep)-b.offset*sweep;
      if(fly){
        const path=Math.atan2(-b.side*Math.max(.55,b.out),b.lateral);
        const lead=path+PI-b.turn*.29;
        azimuth=lerpA(azimuth,lead,b.cut*smooth((apex-.13)/.57));
      }
      c.wall=b.side;c.shoulder=b.turn;
      elev=fly?-.066+above*(.596+.363*lift)-b.cut*smooth((apex-.42)/.58)*.44:down?.534+.354*arc:
        rollback?.18+.345*sweep:.21-.28*arc;
    }else if(k.exit>0){
      const still=k.sideExit?0:smooth((k.exit-.18)/.82);
      const alongside=c.wall*PI/2+PI+c.shoulder*1.81;
      azimuth=lerpA(k.travel+PI-c.shoulder*.17,alongside,still);
      elev+=(k.sideExit?.17:k.retreat?.24:.313)*smooth((k.exit-.37)/.63);
    }
    // Look along the wall while the loaded wheels carve across it.
    // A sideways miss keeps its takeoff shoulder through first contact.
    const sideLine=b?.free?b:k.ride?.ramp?.free?k.ride.ramp:k.wallExit?.ramp?.free?k.wallExit.ramp:null;
    const crash=k.bail&&k.bankCrash;
    const sideWeight=sideLine?1:crash?1-smooth((k.bail-.13)/.68):
      b?.mode==='up'?smooth((Math.abs(b.lateral)-.34)/1.8):0;
    const sideSign=sideLine?.turn||crash?.turn||(b?-b.side*Math.sign(b.lateral):0);
    if(sideWeight){
      const normal=sideLine?.side||crash?.side||b.side;
      const coast=sideLine&&b?smooth(k.phase):crash?1:0;
      const follow=normal*PI/2+PI+sideSign*(1.39+.317*coast);
      azimuth=lerpA(azimuth,follow,sideWeight);
      const descent=fly?smooth(-k.vy/7):crash?1:.05;
      elev+=sideWeight*(.097+.208*descent+(crash?.225*smooth(k.bail/.38):0)-elev);
    }
    // The external walls carve out forbidden directions for the boom. Keep
    // the same shoulder while facing directly away from a wall. A change of
    // side is then a continuous sweep through the room, not a mirror jump.
    const inRoom=!hand&&!secIn&&Math.abs(k.x)<=HX&&Math.abs(k.z)<=HZ;
    const width=portrait?4.63:3.46;
    if(inRoom){
      const radius=(width+c.length)*camZ*Math.max(.35,Math.cos(pitch));
      const guard=(normal,gap)=>{
        const q=Math.max(-.66,(gap-.59)/Math.max(.1,radius));
        if(q>=1.2)return;
        const a=turn(yaw-normal),delta=turn(azimuth-normal);
        const edge=q>.82?Math.max(0,(1.2-q)*1.74):Math.acos(q)+.055;
        const sign=Math.sign(Math.abs(a)>.01?a:delta)||1;
        if(Math.abs(delta)<edge||Math.abs(delta-a)<PI&&delta*sign<0){
          azimuth=normal+sign*edge;
        }
      };
      if(k.x<0)guard(-PI/2,HX+k.x+(c.inset<0?-c.inset:0));
      else if(Math.abs(k.z-PZ)>PG.hw)guard(PI/2,HX-k.x+Math.max(c.inset,0));
      if(k.z<0)guard(PI,HZ+k.z);else guard(0,HZ-k.z);
    }
    // Stay three-quarter side-on until the pickup pedestal clears both shoes.
    const px=boardCenter[0]-k.x,pz=boardCenter[1]-k.z;
    const gap=Math.hypot(px,pz);
    if(gap<3.25){
      const bearing=Math.atan2(px,pz),diff=turn(azimuth-bearing);
      const spread=1.02*(1-smooth((gap-1.34)/1.91));
      const side=Math.sign(Math.abs(diff)>.1?diff:turn(yaw-bearing))||1;
      if(Math.abs(diff)<spread)azimuth=bearing+side*spread;
    }
    if(hand){c.az=0;c.tilt=0;c.follow=0;}
    else{
      c.follow+=(1-c.follow)*ease(7);
      const tracking=b||k.exit>.48;
      const rate=turn(azimuth-yaw)*(tracking?13.5:k.speed>.3?8.7:5.7);
      const limit=k.mount<1?2.73:b?3.47:k.bail?2.81:c.manual>.12?2.85:3.71;
      c.az+=(Math.max(-limit,Math.min(limit,rate))-c.az)*ease(tracking?19:16);
      c.tilt+=(Math.max(-2.63,Math.min(3.47,(elev-pitch)*(b?16.3:10)))-c.tilt)*ease(b?24:16);
      yaw+=c.az*dt*c.follow;pitch+=c.tilt*dt*c.follow;
    }
    const rise=k.pop&&!b?Math.max(0,k.y-k.h0):0;
    const sink=k.bail?k.fall*(1-k.recovery):0;
    // Leave room underneath the skater to read the catch, even on the
    // highest line. Base it on clearance, never on a replay timer.
    const frameLift=fly?.124*smooth((k.y-1.68)/1.96):0;
    const catchUp=smooth(k.exit/.40);
    // Frame the centre of mass. Keep both feet visible through the return
    // arc even when the world-space up axis is almost along the deck.
    // When falling fast on flat ground the eye otherwise settles a
    // few ticks behind the tail. Lead by the damper lag, clamped so a
    // drop from the cabinet never drags the horizon to the floor.
    const landFocus=k.pop&&!b&&k.vy<0?Math.min(.222,-.029*k.vy):0;
    let aim=k.y-.508*rise-(down?.561:.773)*arc-.61*sink-frameLift-.074*k.grab-landFocus;
    if(b&&sideWeight){
      const centre=k.y-.85*(1-Math.cos(k.slope))-.035;
      aim+=sideWeight*(centre-aim);
    }
    if(crash){
      // Keep looking at the travelling shoulders while the support
      // point changes from the wheel to the hand on the ground.
      const catchY=k.y-.85*(1-Math.cos(crash.roll))-.035;
      aim+=(catchY-aim)*(1-smooth(k.bail/.39));
    }
    c.y+=(aim-c.y)*ease(b?23:k.pop&&k.vy>0?10:15);
    const offset=crash?crash.side*(.782*Math.sin(crash.roll)+.068)*(1-smooth(k.bail/.29)):
      (b?.side||Math.sign(k.x))*(.782*Math.sin(k.slope)+(fly?.068:0));
    c.inset+=(offset-c.inset)*ease(23);
    const lead=crash?.31*smooth(k.bail/.32)*(1-smooth((k.bail-.71)/.49)):b||k.bail?0:(.073+.63*v)*c.follow*(1-k.approach)*(1-.78*catchUp);
    const forward=crash?crash.travel:k.travel+.077*k.yawRate;
    const away=spill&&!hand&&k.loose?.x!=null?(portrait?.32:.217)*spill:0;
    const shiftX=away?away*(k.loose.x-k.x):0,shiftZ=away?away*(k.loose.z-k.z):0;
    c.dx+=(Math.sin(forward)*lead+shiftX-c.dx)*ease(9);
    c.dz+=(Math.cos(forward)*lead+shiftZ-c.dz)*ease(9);
    // Give control back to the walking camera as the board is picked up.
    const walking=k.off?1-smooth(k.mount/.86):1-smooth(k.mount/.375);
    c.walk=walking;
    const riderY=(portrait?1.10:1.202)-.121*k.stance-.086*k.preload
      -(portrait?.031:.135)*k.tail*(1-.65*c.manual)-.051*k.stepForce;
    tgt.set(me.position.x+c.dx-c.inset,c.y+riderY+walking*(1.55-riderY),me.position.z+c.dz);
    // Let the chase camera coast into a spill and ease back for pickup.
    const close=crash?smooth((k.bail-.025)/.36)*(1-smooth((k.bail-.62)/.69)):0;
    c.length+=((.515*v-.99*close-.262*above-.56*frameLift+.27*sink+.131*Math.abs(k.lean)-.109*k.tail)-c.length)*ease(6);
    const dd=((width+c.length)*(1-walking)+(portrait?5.6:6.4)*walking)*camZ;
    // The gallery has no roof. Let the camera rise above the blue fascia
    // while keeping the eye on the room side of its vertical plane.
    const angle=Math.max(-.60,pitch);
    const cp=Math.cos(angle);
    dir.set(Math.sin(yaw)*cp,Math.sin(angle),Math.cos(yaw)*cp);
    if(inRoom){
      // A second, geometrical bound protects the near plane during the lag
      // of the chase spring. It also handles a pickup next to a corner.
      let az=yaw;
      const confine=(normal,gap)=>{
        const u=(gap-.37)/Math.max(.01,dd*cp);
        if(u>=1)return;
        const offset=turn(az-normal);
        const edge=Math.acos(Math.max(-.28,u));
        if(Math.abs(offset)<edge)az=normal+(Math.sign(offset)||1)*edge;
      };
      if(tgt.x<0)confine(-PI/2,HX+tgt.x);
      else if(Math.abs(tgt.z-PZ)>PG.hw)confine(PI/2,HX-tgt.x);
      if(tgt.z<0)confine(PI,HZ+tgt.z);else confine(0,HZ-tgt.z);
      if(az!==yaw){yaw=az;c.az*=.6;dir.set(Math.sin(yaw)*cp,Math.sin(angle),Math.cos(yaw)*cp);}
    }
    // Follow the actual bank, independently of the board's heading.
    // Keep the horizon tilted through the miss and unwind on impact.
    let bank=fly?b.turn*(.277-.15*b.cut)*Math.sin(PI*apex)**1.44:
      k.bail?-.137*k.crashSide*Math.sin(Math.PI*smooth((k.bail-.06)/.623)):.061*k.lean-.068*k.skid;
    if(sideWeight){
      const lean=crash?crash.roll*(1-smooth((k.bail-.05)/.47)):
        b?k.contactPitch:Math.abs(k.wallRoll);
      bank+=sideWeight*(sideSign*Math.min(1.21,lean*(.80+.17*smooth((k.airAge-.02)/.29)))-bank);
    }
    c.bank+=((hand?0:bank)-c.bank)*ease(13);
    return dd;
  }

  // Retain the room protocol. Body and board are solved locally on both ends.
  function encodeBoard(packet,f,k){
    const kind=k.bail?6:k.grind?5:k.manual?4:k.pop?(k.flip?2:k.shove?3:1):0;
    // During a bail the ordinary push/stance channels are unused. Share
    // the release, the contact side and the independently moving board
    // within the existing server-validated packet shape.
    if(kind===6&&k.loose){
      const d=k.loose,pack=n=>f(clamp01(n*.5+.5));
      packet.board=[6,f(clamp01(k.bail/boardPhysics.timeToFail)),k.crashSide*k.fallStyle*.25,
        f(clamp01(k.impactAge/1.65)),f(clamp01(k.crashSpeed/12)),1];
      packet.stance=[f(Math.max(-1.5,Math.min(1.5,(d.x-k.x)/2))),pack((d.z-k.z)/3),
        pack(d.drop/1.5),pack(d.tip),0,pack(d.roll),f(Math.max(-1,Math.min(1,d.angle/2)))];
      return;
    }
    // Negative is reserved for an over-vertical air. Keep the same
    // bounded channel through older rooms without clipping a shoulder roll.
    packet.stance=[f(k.slope>1.56?-k.slope*.50:k.slope),f(k.stance),f(k.plant),f(k.tail),Number(k.onPath),f(k.brake),f(k.slide*2/Math.PI)];
    // An ordinary flat ollie has no ramp angle. Send the lateral tilt there.
    if(kind===1&&!k.onPath&&k.wallRoll)packet.stance[0]=f(k.wallRoll);
    if((kind===2||kind===3)&&k.turns===2)packet.stance.push(1);
    packet.board=[kind,f(k.bail?clamp01(k.bail/boardPhysics.timeToFail):k.pop?k.phase:k.stepPhase),
      f(k.grind||k.manual?Math.max(-1,Math.min(1,k.balance)):k.steer),f(k.pop?k.move/k.turns:k.kick),f(k.pop?k.grab:k.drive),f(k.mount)];
  }
  function showBoard(p,dt){
    if(!p.board||!gearRoot){
      if(p.skater){
        GLS.drop(p.skater.deck);p.grp.remove(p.skater.deck);p.skater.rig.restore();p.skater=null;
      }
      return false;
    }
    if(!p.skater){
      const copy=deck.clone();copy.name="Skateboard";copy.scale.setScalar(1);p.grp.add(copy);GLS.scan(copy);
      p.skater={deck:copy,rig:boardRig(p.mx.getRoot(),p.grp,copy),time:0,stride:0,lean:0,crashSide:1,crashSpeed:5,impact:0};
    }
    const k=p.skater,[kind,phase,side,kick,push,mount]=p.board;
    const [slope=0,bend=.14,plant=0,tail=0,onPath=0,brake=0,slide=0,double=0]=p.stance||[];
    const blend=(key,value)=>k[key]=k[key]==null?value:k[key]+(value-k[key])*(1-Math.exp(-18*dt));
    k.speed=p.cs;k.time+=dt;k.stride+=k.speed*dt;
    k.grind=kind===5;k.manual=kind===4;k.pop=kind>=1&&kind<=3;
    const previous=k.bail;
    if(kind===6){
      const raw=phase*boardPhysics.timeToFail;
      const packed=side!==0&&p.stance?.length===7;
      k.bail=Math.max(.001,raw);
      if(previous>0&&Math.abs(previous-raw)<.21)k.bail=previous+(raw-previous)*(1-Math.exp(-22*dt));
      k.fallStyle=packed?Math.max(1,Math.round(Math.abs(side)*4)):1;
      k.crashSide=side<0?-1:1;k.crashSpeed=packed?12*push:6;
      k.fall=clamp01(k.bail*(1.04+.043*k.crashSpeed+k.bail*(5.425+.16*k.crashSpeed)));
      k.recovery=smooth((k.bail-.733)/1.071);
      blend('impactAge',packed?kick*1.65:Math.max(0,k.bail-.3));
      const d=k.loose??={x:0,z:0,drop:0,tip:0,roll:0,angle:0};
      const lerp=(key,v)=>d[key]+=(v-d[key])*(previous?1-Math.exp(-24*dt):1);
      k.x=k.z=0;
      lerp('x',packed?2*slope:0);lerp('z',packed?6*(bend-.5):1.36*k.fall*(1-k.recovery));
      lerp('drop',packed?3*(plant-.5):0);lerp('tip',packed?2*tail-1:0);
      lerp('roll',packed?2*brake-1:0);lerp('angle',packed?2*slide:0);
      k.stance=.21;k.rig.pose(k,dt,p.tag);return true;
    }
    k.bail=k.fall=k.recovery=k.impactAge=0;k.loose=null;
    k.steer=k.manual||k.grind?0:side;k.balance=k.manual||k.grind?side:0;
    k.onPath=!!onPath;k.stepPhase=phase;
    k.flip=kind===2;k.shove=kind===3;k.turns=double?2:1;
    const lateral=kind===1&&!onPath;
    blend('wallRoll',lateral?slope:0);
    blend('slope',lateral?0:slope<0&&onPath?-2*slope:slope);blend('stance',bend);blend('plant',plant);blend('tail',tail);
    blend('mount',mount);blend('drive',k.pop?0:push);blend('grab',k.pop?push:0);blend('slide',slide*Math.PI/2);
    blend('brake',brake);blend('lean',k.steer*clamp01(k.speed/10));
    blend('armDrift',k.steer*clamp01(k.speed/11.6));
    blend('dragFoot',brake*(1-smooth((k.speed-1.55)/3.68)));
    blend('rollBias',k.balance);blend('truckLoad',k.grind?1:0);
    blend('stepForce',!k.pop&&kick>.31&&kick<.63?push:0);
    blend('rideLoad',onPath&&!k.pop?Math.sin(slope)*clamp01(k.speed/9):0);
    if(k.pop){
      if(k.phase>phase+.4)k.phase=0;
      blend('phase',phase);blend('move',kick*k.turns);k.kick=1;
    }else{
      k.move=k.phase=0;
      if(k.kick>kick+.45)k.kick=kick;
      blend('kick',kick);
    }
    const reach=smooth(k.kick/.31),stroke=clamp01((k.kick-.31)/.30),back=clamp01((k.kick-.61)/.39);
    k.footZ=-.28+.65*reach-.87*stroke+.20*smooth(back)-.20*Math.sin(Math.PI*back);
    k.footX=-.31+.035*back;
    k.footH=.16*Math.sin(Math.PI*reach)+.36*Math.sin(Math.PI*Math.pow(back,.80))+.14*back;
    blend('preload',!k.pop&&!onPath&&!k.manual&&!k.grind?smooth((bend-.6)/.38):0);
    blend('loadBias',.88*k.stepForce-.63*k.brake);
    blend('settle',Math.sin(k.stride*1.05-1.8)*clamp01(k.speed/11.6));
    k.rig.pose(k,dt,p.tag);return true;
  }

  // The board changes parent on pickup. Never register its meshes
  // as architecture or a wall ray can turn them into wireframe.
  deck.traverse(m=>{if(m.isMesh)m.userData.equippedBoard=true;});
  const glowMap=ctex(128,128,c=>{
    const grad=c.createRadialGradient(64,64,0,64,64,64);
    grad.addColorStop(0,'#eaff8d');grad.addColorStop(.33,'#c8ff16ad');grad.addColorStop(1,'#c8ff1600');
    c.fillStyle=grad;c.fillRect(0,0,128,128);
  });
  const glowDir=new T.Vector3(),boardStand=new T.Group();sc.add(boardStand);
  for(const [g,loc,item] of [[stand,guitarCenter,'guitar'],[boardStand,boardCenter,'board']]){
    const glow=new T.Sprite(new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false}));
    glow.scale.set(2.35,2.65,1);sc.add(glow);
    const ring=new T.Mesh(new T.RingGeometry(.44,.48,48),new T.MeshBasicMaterial({color:LIME,side:T.DoubleSide,transparent:true,depthWrite:false}));
    ring.rotation.x=-Math.PI/2;ring.position.set(loc[0],.812,loc[1]);sc.add(ring);
    g.position.set(loc[0],0,loc[1]);
    PUSH.push({g,item,ring,glow,standParts:item==='board'?boardPlinth:null,bx:loc[0],by:0,bz:loc[1],ox:0,oy:0,oz:0,vx:0,vy:0,vz:0,sp:0});
  }
  const rack=()=>{
    stand.add(guitar);guitar.scale.setScalar(1.45);guitar.position.set(-.15,1.62,0);guitar.rotation.set(0,0,1.24);
    boardStand.add(deck);deck.position.set(0,1.96,0);deck.rotation.set(-1.28,0,.29,'YZX');deck.scale.setScalar(1.52);
  };
  rack();
  // The holder is independent of avatar culling, visibility and pose batching.
  let guitarOwner=null,guitarWait=0,resumeGuitar=false;
  const pads=document.createElement('div');
  const gearStyle=document.createElement('style');
  gearStyle.textContent=`
    .jl-tool{position:absolute;z-index:23;left:50%;transform:translateX(-50%);bottom:calc(60px + env(safe-area-inset-bottom));width:min(390px,96%);padding:4px;box-sizing:border-box;background:#c0c0c0;color:#111;font:bold 12px Tahoma,Arial,sans-serif;box-shadow:inset 1px 1px white,inset -1px -1px black,inset -2px -2px #808080;touch-action:none;user-select:none}
    ${DESK?'@media(min-width:960px){.jl-tool{left:auto;right:14px;bottom:14px;transform:none;width:clamp(330px,35%,390px)}}':''}
    ${matchMedia('(pointer:fine)').matches?'@media(max-width:959px){.jl-tool.jl-skate{left:auto;right:10px;bottom:10px;transform:none;width:min(315px,39%)}.jl-tool.jl-skate .jl-row button{font-size:10px;padding:0 1px;white-space:normal}.jl-tool.jl-skate .jl-row button strong{display:block}}@media(max-width:739px){.jl-tool.jl-skate .jl-row{display:grid;grid-template-columns:repeat(3,1fr)}.jl-tool.jl-skate .jl-row button{height:32px}.jl-tool.jl-skate .jl-row button:last-child{grid-column:span 2}}':''}
    .jl-tool[hidden]{display:none!important}
    .jl-tool .jl-title,.jl-tool .jl-row{display:flex;align-items:center;justify-content:space-between;gap:3px;margin-bottom:3px}
    .jl-tool .jl-title{background:#000080;color:white;padding:0 6px;height:24px}
    .jl-tool .jl-title a{color:white;font:12px Arial,sans-serif;line-height:24px}
    .jl-tool button{appearance:none;box-sizing:border-box;border:0;border-radius:0;padding:0 5px;height:44px;background:#c0c0c0;color:#111;font:bold 12px Tahoma,Arial,sans-serif;cursor:pointer;touch-action:none;box-shadow:inset 1px 1px #fff,inset -1px -1px #111,inset 2px 2px #dfdfdf,inset -2px -2px #808080}
    .jl-tool button:active,.jl-tool button.is-down,.jl-tool button[aria-pressed=true]{background:#c8ff16;box-shadow:inset 1px 1px #111,inset -1px -1px white,inset 2px 2px #808080;padding-top:2px}
    .jl-tool>button{width:calc(100% / 7);padding:0;font-size:14px;vertical-align:top}
    .jl-tool strong[hidden]{display:none}.jl-tool strong{display:block;font:bold 11px/15px Tahoma,Arial;color:#000080}
    .jl-tool .jl-row button{min-width:76px;height:${DESK?32:40}px}
    .jl-tool.jl-skate .jl-row{margin:0}
    .jl-tool.jl-skate button{flex:auto;height:44px;min-width:0;padding:0 3px;font-size:clamp(10px,3vw,12px)}
  `;
  pads.append(gearStyle);
  function toolWindow(el,title,exit){
    el.classList.add('jl-tool');
    const head=document.createElement('div'),row=document.createElement('div'),leave=document.createElement('button');
    head.className='jl-title';head.textContent=title;row.className='jl-row';
    leave.type='button';leave.textContent=(DESK?'E · ':'')+exit;leave.setAttribute('aria-keyshortcuts','E');
    leave.onclick=()=>{leave.blur();if(gear&&!chatOn)takeGear(gear)};
    row.append(leave);el.append(head,row);return {head,row};
  }
  pads.className='jl-chords';
  const {head,row:strip}=toolWindow(pads,'GUITAR.EXE','RETURN');
  pads.hidden=true;box.appendChild(pads);
  const caption=document.createElement('div');pads.appendChild(caption);
  const chords=['B5','D5','E5','F5','F♯5','G5','A5'];
  const recordings=['heavy-c','D2','E2','F2','Fs2','G2','A2'];
  const chordBuffers=new Map(),localHits=new Uint32Array(chords.length);
  const voices=new Set();
  // Measured K-weighted levels of the seven recordings, relative to their common target.
  // Keep the pick transient intact and compensate the quieter upper-string sustain separately.
  const chordTrim=[
    [-.85,-.10,-.01,-.58,-.81,.11],[-.70,.19,-.10,-.63,-.55,1.29],
    [0,-.33,0,-.14,.08,-.39],[-.25,.21,-.12,-.54,-.66,-.69],
    [.24,-.16,-.57,.40,1.29,1.76],[.14,-.20,-.62,.33,1.44,1.86],
    [-.25,-.33,-.17,-.53,-.45,.11]
  ];
  const chordTimes=[.24,.84,1.85,3.12,4.8,6.85];
  let guitarBus;
  let guitarMuted=false,chordRequest=0,palm=false,lastFret=0;
  const padButtons=[];
  const chordKey=e=>/^(Digit|Numpad)[1-7]$/.test(e.code)?+e.code.slice(-1)-1:
    /^[1-7]$/.test(e.key)?+e.key-1:-1;
  const keyOwner=e=>e.code||e.key;
  const held=new Map(),takes=new Uint8Array(14);
  const mode=document.createElement('button');
  mode.type='button';mode.setAttribute('aria-keyshortcuts','V');
  const credit=document.createElement('a');
  credit.href=o.base+'chords/drop-b/session.txt';credit.target='_blank';credit.rel='noopener';
  credit.textContent='♪ MusicRadar';head.append(credit);
  caption.style.cssText='overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0';
  strip.prepend(mode,caption);
  function refreshKeys(){
    const notes=[...new Set(held.values())];
    padButtons.forEach((b,j)=>b.setAttribute('aria-pressed',String(notes.includes(j))));
    mode.textContent=(DESK?'V · ':'')+(palm?'CHUG':'OPEN');
    mode.setAttribute('aria-pressed',String(palm));
    caption.textContent=notes.length?notes.map(i=>chords[i]).join('+'):(DESK?'KEYS 1–7':'POWER CHORDS');
    fretLight.visible=!!notes.length;
    if(notes.length){
      lastFret=notes[notes.length-1];
      fretLight.position.x=.755-.94*(1-Math.pow(2,-[0,3,5,6,7,8,10][lastFret]/12));
    }
  }
  mode.onclick=()=>{palm=!palm;refreshKeys();mode.blur()};
  function releaseChord(owner){
    const note=held.get(owner);
    if(!held.delete(owner))return;
    refreshKeys();
    if([...held.values()].includes(note))return;
    if(LV)raw({t:'chordOff',i:note});
    // Releasing a key only releases the fret display. The recording keeps ringing.
  }
  function fadeVoice(v,delay,decay){
    const t=actx.currentTime+delay;
    if(v.level.gain.cancelAndHoldAtTime)v.level.gain.cancelAndHoldAtTime(t);else v.level.gain.cancelScheduledValues(t);
    v.level.gain.setTargetAtTime(0,t,decay);
    v.src.stop(Math.min(v.endAt??Infinity,t+decay*7));
  }
  function dampStrings(all=false){
    chordRequest++;
    for(const v of voices)if(all||!v.player)fadeVoice(v,0,.025);
  }
  function loadChord(i){
    if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
    if(!chordBuffers.has(i)){
      const sample=fileData(o.base+'chords/drop-b/'+recordings[i]+'.mp3').then(r=>{
        if(!r.ok)throw Error('guitar audio unavailable');
        return r.arrayBuffer();
      }).then(data=>actx.decodeAudioData(data)).catch(()=>{chordBuffers.delete(i);return null});
      chordBuffers.set(i,sample);
    }
    return chordBuffers.get(i);
  }
  // A remote pickup warms the same bank used locally. Don't preload it for
  // empty rooms, or create a suspended context until the visitor interacts.
  function warmGuitar(){
    if(guitarMuted||!actx||chordBuffers.size===recordings.length)return;
    recordings.forEach((_,i)=>loadChord(i));
  }
  const guitarGain=player=>+volume.value/100*(player?
    .87*Math.max(.36,1/(1+me.position.distanceTo(player.grp.position)*.064)):1);
  async function playChord(i,player=null,muted=false,take=0){
    if(guitarMuted||document.hidden||(player&&!actx))return;
    const id=chordRequest;
    const hits=player?(player.hits??=new Uint32Array(chords.length)):localHits;
    const seq=++hits[i];
    try{
      const ready=loadChord(i);
      if(actx.state!=='running'){
        if(player)return; // Never play a backlog of notes after unlocking the browser.
        await actx.resume();
      }
      const buffer=await ready;
      if(seq!==hits[i]||!alive||guitarMuted||document.hidden||(player?!player.guitar||OTH.get(player.q.id)!==player:
        gear!=='guitar'||id!==chordRequest))return;
      if(!buffer)throw Error('missing sample');
      for(const v of voices)if(v.player===player&&v.note===i&&!v.fading){
        v.fading=true;fadeVoice(v,.008,.023);
      }
      if(voices.size>=32){const oldest=voices.values().next().value;fadeVoice(oldest,0,.01);voices.delete(oldest);}
      const src=actx.createBufferSource(),level=actx.createGain(),mix=actx.createGain();
      src.buffer=buffer;src.connect(level);level.connect(mix);if(!guitarBus){
        guitarBus=actx.createDynamicsCompressor();
        guitarBus.threshold.value=-5;guitarBus.knee.value=4;guitarBus.ratio.value=12;
        guitarBus.attack.value=.003;guitarBus.release.value=.13;guitarBus.connect(actx.destination);
      }
      mix.connect(guitarBus);
      const v={src,level,mix,player,note:i};voices.add(v);
      src.onended=()=>{voices.delete(v);mix.disconnect();};
      mix.gain.value=guitarGain(player);
      // Every key plays its own recorded attack and decay at the original file rate.
      const at=actx.currentTime,length=muted?[.22,.235,.205][take]:buffer.duration;
      const trim=chordTrim[i],peak=(muted?.47:.39)*10**(trim[0]/20);
      level.gain.setValueAtTime(0,at);
      level.gain.linearRampToValueAtTime(peak,at+.001);
      if(muted){
        level.gain.setValueAtTime(peak,at+.105);
      }else{
        for(let j=0;j<chordTimes.length;j++){
          const t=chordTimes[j],ring=Math.exp(-.24*Math.max(0,t-.82));
          level.gain.exponentialRampToValueAtTime(.39*ring*10**(trim[j]/20),at+t);
        }
      }
      level.gain.exponentialRampToValueAtTime(.0001,at+length);
      v.endAt=at+length;src.start(at,0);src.stop(v.endAt);
    }catch(e){if(!player&&alive&&gear==='guitar'&&id===chordRequest)caption.textContent='AUDIO UNAVAILABLE';}
  }
  const silenceGuitar=()=>{
    if(LV)for(const i of new Set(held.values()))raw({t:'chordOff',i});
    dampStrings();held.clear();refreshKeys()
  };
  on(window,'blur',silenceGuitar);
  on(document,'visibilitychange',()=>{if(document.hidden)silenceGuitar()});
  const strike=(i,owner)=>{
    if(gear!=='guitar'||chatOn||dcb)return;
    held.set(owner,i);refreshKeys();
    const ix=i+(palm?7:0),take=takes[ix];
    takes[ix]=(take+1)%3;
    activeChord=chords[i];playChord(i,null,palm,take);
    if(LV)raw({t:'chord',i,palm,take});
    hitTime=.38;
  };
  chords.forEach((c,i)=>{
    const b=document.createElement('button');b.type='button';
    const key=document.createElement('strong');key.textContent=i+1;
    b.append(key);b.setAttribute('aria-keyshortcuts',String(i+1));
    b.append(c);padButtons.push(b);pads.appendChild(b);
    b.onpointerdown=e=>{
      if(e.button!==0)return;
      e.preventDefault();b.setPointerCapture(e.pointerId);strike(i,e.pointerId);
    };
    b.onlostpointercapture=b.onpointercancel=b.onpointerup=e=>releaseChord(e.pointerId);
    b.onclick=e=>{if(e.detail===0&&!e.pointerType){strike(i,b);releaseChord(b)}};
  });
  on(window,'keyup',e=>{if(gear==='guitar')releaseChord(keyOwner(e))},true);
  // Only field recordings. One lossless sprite keeps the four seamless loops
  // gapless across browsers. Region boundaries are seconds, not output samples.
  const wheelClips={},surfaceCuts={"creep":[0.0,2.435],"cruise":[2.467,5.111],"rush":[5.143,7.543],"slide":[7.575,8.552],"slamA":[8.584,9.095],"slamB":[9.127,9.663],"toss":[9.695,10.856],"tap":[10.888,11.145],"wheels":[11.177,11.376],"scrub":[11.408,11.822],"skid":[11.854,12.954],"shoeD":[12.986,13.321],"shoeB":[13.353,13.688]};
  let boardMix;
  function primeBoardAudio(){
    try{
      if(!actx)actx=new (window.AudioContext||window.webkitAudioContext)();
      if(actx.state==='suspended')actx.resume().catch(()=>{});
      for(const file of ['surface.wav','pop.mp3','land.mp3']){
        const name=file.split('.')[0];
        if(wheelClips[name])continue;
        wheelClips[name]=true;
        fileData(o.base+'skate/'+file)
          .then(r=>{if(!r.ok)throw Error('missing skate clip');return r.arrayBuffer()})
          .then(bytes=>actx.decodeAudioData(bytes))
          .then(buffer=>{if(alive)wheelClips[name]=buffer})
          .catch(()=>{wheelClips[name]=null});
      }
    }catch(e){}
  }
  function createBoardMix(ctx){
    const bus=ctx.createGain(),limit=ctx.createDynamicsCompressor();
    bus.gain.value=0;
    limit.threshold.value=-5;limit.knee.value=5;limit.ratio.value=8;
    limit.attack.value=.002;limit.release.value=.092;
    bus.connect(limit);limit.connect(ctx.destination);
    const beds=new Map(),sources=new Set();
    let master=-1,stepIndex=0,falls=0,skidVoice,lastSkid=-1,lastPush=-1;
    function source(name,gain,rate,at,loop=false){
      const cut=surfaceCuts[name],buffer=wheelClips[cut?'surface':name];
      if(!buffer?.duration)return null;
      const node=ctx.createBufferSource(),level=ctx.createGain();
      node.buffer=buffer;node.playbackRate.value=rate;
      level.gain.value=gain;node.connect(level);level.connect(bus);
      const voice={node,level,rate,gain};
      sources.add(voice);
      node.onended=()=>{sources.delete(voice);level.disconnect();node.disconnect()};
      if(loop){
        node.loop=true;node.loopStart=cut[0];node.loopEnd=cut[1];
        // Stagger restarts so that a push never reveals the same seam.
        node.start(at,cut[0]+(cut[1]-cut[0])*((at*.317)%1));
      }else if(cut)node.start(at,cut[0],cut[1]-cut[0]);
      else node.start(at);
      return voice;
    }
    function fade(voice,at){
      voice.level.gain.setTargetAtTime(0,at,.011);
      if(sources.has(voice))voice.node.stop(at+.073);
    }
    function stop(at){
      for(const voice of sources)fade(voice,at);
      beds.clear();sources.clear();skidVoice=null;
      master=-1;
    }
    function update(k,volume,at){
      if(volume!==master){bus.gain.setTargetAtTime(volume,at,.011);master=volume;}
      const speed=clamp01(k.speed/11.6),ride=!k.pop&&!k.grind&&!k.bail&&!k.off&&k.mount>=1;
      const force=ride?(.25+.67*Math.sqrt(speed))*smooth(k.speed/.87)*(1-.18*k.tail)*(1-.56*k.plough):0;
      const load=1+.095*Math.abs(k.lean)-.09*k.stepForce+.20*k.compress+.095*k.rideLoad;
      // Release the slide with the brake pedal. A tap doesn't play a full stop.
      if(skidVoice&&(!ride||k.plough<.035||k.speed<2)){
        fade(skidVoice,at);skidVoice=null;
      }
      // Keep the tire chatter continuous under a crossfade between concrete passes.
      const low=smooth((k.speed-1.15)/4.18)*Math.PI/2,high=smooth((k.speed-5.35)/4.75)*Math.PI/2;
      function bed(name,gain,rate){
        let voice=beds.get(name);
        if(!voice){
          if(gain<.003)return;
          voice=source(name,0,rate,at,true);
          if(!voice)return;
          beds.set(name,voice);
        }
        if(gain<.001){
          if(voice.idle==null)voice.idle=at;
          if(at-voice.idle>.24){fade(voice,at);beds.delete(name);return;}
          gain=0;
        }else voice.idle=null;
        if(Math.abs(voice.rate-rate)>.003){
          voice.node.playbackRate.setTargetAtTime(rate,at,.04);voice.rate=rate;
        }
        if(Math.abs(voice.gain-gain)>.002||gain===0&&voice.gain!==0){
          voice.level.gain.setTargetAtTime(gain,at,gain===0?.012:.031);voice.gain=gain;
        }
      }
      bed('creep',force*load*(.71+.38*Math.cos(low)),.77+.45*speed);
      bed('cruise',force*load*.64*Math.sin(low)*Math.cos(high),.81+.33*clamp01(k.speed/9.8));
      bed('rush',force*load*.63*Math.sin(high),.86+.226*speed);
      bed('slide',k.ride?.31+.22*speed:k.grind?.59+.30*speed+.075*Math.abs(k.balance):0,.82+.27*speed);
      for(const {name,strength:v,fall,hard} of k.sounds){
        switch(name){
          case 'set':source('tap',.22+.32*v,.89,at);break;
          case 'pop':source('pop',.68*v,1.09+.1*speed,at);break;
          case 'land':
            source('land',.46+.47*v,1.05-.11*speed,at);
            source('wheels',.21+.164*v,1.19,at);break;
          case 'reentry':
            source('land',.40+.36*v,.94-.035*v,at);
            source('wheels',.30+.19*v,1.06,at);break;
          case 'ledge':source('tap',.78,.91,at);break;
          case 'push':
            if(at-lastPush>.19){source(++stepIndex%2?'shoeD':'shoeB',.29+.25*v,.956+.195*speed,at);lastPush=at;}
            break;
          case 'brake':
            if(at-lastSkid>.39){skidVoice=source('skid',.48+.37*v,1.04-.18*v,at);lastSkid=at;}
            break;
          case 'scrub':
            if(at-lastSkid>.32){source('scrub',.16+.185*v,1.06-.17*v,at);lastSkid=at;}
            break;
          case 'slip':
            if(fall===4)source('tap',.32+.26*v,.94+.075*v,at);
            else source('scrub',.13+.24*v,1.15-.23*v,at);
            break;
          case 'body':
            source((falls+++(fall===4||fall===2?1:0))%2?'slamB':'slamA',.49+.37*v,1.057-.139*v,at);
            break;
          case 'loose':{
            if(hard){
              source('toss',.31+.37*v,1.095-.13*v,at);
            }else{
              // A kicked-out deck skitters away on its wheels on a flat miss.
              // The rolling take tails off as the deck comes to rest.
              source(fall===2?'tap':'wheels',.34+.46*v,.91+.28*v,at);
              const drift=source('creep',.22+.25*v,1.03+.34*v,at);
              if(drift){
                drift.node.playbackRate.setTargetAtTime(.79,at+.10,.17);
                drift.level.gain.setTargetAtTime(0,at+.16+.28*v,.106);
                drift.node.stop(at+1.08);
              }
            }
            break;
          }
          case 'rattle':source('wheels',.075+.27*v,1.16-.128*v,at);break;
        }
      }
    }
    return {stop,update};
  }
  function boardAudioTick(){
    const gain=guitarMuted?0:Number(volume.value)/100;
    if(gear!=='board'||!gain||document.hidden||actx?.state!=='running'){
      if(boardMix)boardMix.stop(actx.currentTime);
    }else{
      if(!boardMix)boardMix=createBoardMix(actx);
      boardMix.update(skate,gain,actx.currentTime);
    }
    if(skate.sounds)skate.sounds.length=0;
  }
  on(document,'visibilitychange',()=>{if(document.hidden)boardAudioTick()});
  const releaseGear=()=>{
    if(!gear)return;
    if(gear==='guitar'){
      silenceGuitar();localLayer=null;
      if(LV&&guitarOwner?.id===me._id)raw({t:'guitar',op:'return'});
      fretLight.visible=false;
    }
    if(gear==='board'){meter.hidden=true;trickBar.hidden=true;vx=vz=0;hint.style.top=hint.style.bottom='';hint.hidden=true;}
    if(gear==='board'){riderPose?.restore();riderPose=null;me.rotation.y=heading;if(!me._q&&body)body.color.setHex(0x7d7d7d);}
    gear='';roll=0;gearRoot.position.x=gearRoot.position.y=gearRoot.position.z=0;activeChord='';hitTime=0;
    if(!DESK){jb.style.bottom='';jb.textContent='JUMP';}
    pads.hidden=true;db.hidden=DESK;rack();
    if(LV)sendPose(true);
  };
  const takeGear=(k,granted=false)=>{
    if(gear==='board'){
      if(skate.grind)balanceMode();
      skate.stopping=true;skate.manual=skate.manualQueued=skate.press=skate.lockEdge=false;
      skate.charge=skate.load=0;return;
    }
    if(gear){releaseGear();return;}
    if(!gearRoot||k==='guitar'&&!gearReady||RN||seat||pendingSeat||air||falling)return;
    if(k==='guitar'&&o.net&&!granted){
      if(!LV||guitarOwner||guitarWait)return;
      // Order the latest position before the request. Wait for the room's
      // decision before attaching the guitar or enabling its sound and keys.
      stopDance();warmGuitar();sendPose(true);
      guitarWait=setTimeout(()=>{guitarWait=0;raw({t:'guitar',op:'return'});},6000);
      raw({t:'guitar',op:'take'});return;
    }
    stopDance();dWant=false;emote=null;if(k==='board')vx=vz=0;db.hidden=true;gear=k;if(k==='board')primeBoardAudio();
    if(k==='guitar'){
      if(!DESK)jb.style.bottom='calc(194px + env(safe-area-inset-bottom))';
      me.attach(guitar);localLayer=guitarLayer(gearRoot,guitar);
      if(LV)sendPose(true);
      pads.hidden=false;refreshKeys();if(window.AudioContext||window.webkitAudioContext)recordings.forEach((_,i)=>loadChord(i));


    }else{
      // Leave the pedestal facing open floor even when approached head-on.
      const away=Math.atan2(me.position.x-boardCenter[0],me.position.z-boardCenter[1]);
      heading=boardPhysics.startHeading(Math.cos(yaw+Math.PI-away)<.2?away:yaw+Math.PI);
      boardPhysics.reset();riderPose=boardRig(gearRoot,me,deck);
      if(!me._q&&body)body.color.setHex(0x514b67);
      trickName.textContent='';lookAt=-9999;
      if(!DESK)jb.style.bottom='calc(148px + env(safe-area-inset-bottom))';
      me.add(deck);deck.rotation.order='XYZ';deck.scale.setScalar(1);trickBar.hidden=false;if(LV)sendPose(true);

      hint.style.top='calc(86px + env(safe-area-inset-top))';hint.style.bottom='auto';
      note(DESK?'SHIFT PUSH · S BRAKE · SPACE → Z/X/C · V GRAB':'↑ PUSH · ↓ BRAKE · JUMP → TRICK');
    }
  };
  const syncGuitar=(owner,rejoined=false)=>{
    const requested=!!guitarWait;
    clearTimeout(guitarWait);guitarWait=0;
    guitarOwner=owner||null;
    for(const [id,p] of OTH){
      const playing=id===owner?.id;
      if(p.guitar&&!playing){
        p.heldNotes?.clear();p.strumUntil=0;
        if(p.hits)p.hits.fill(0);
        for(const v of voices)if(v.player===p)fadeVoice(v,0,.045);
      }
      p.guitar=playing;
    }
    if(!owner||owner.id!==me._id){
      if(gear==='guitar')releaseGear();
      if(owner)warmGuitar();
      return;
    }
    if(gear==='guitar')return;
    if(!gear&&(rejoined||(requested&&secIn&&!chatOn&&!photoOpen&&Math.hypot(me.position.x-guitarCenter[0],me.position.z)<2.1)))takeGear('guitar',true);
    if(gear!=='guitar')raw({t:'guitar',op:'return'});
  };
  const loadGear=async g=>{
    gearRoot=g;
    try{
      const clips=await fileData(o.base+'guitar.json').then(r=>r.json());if(!alive)return;
      for(const [k,c] of Object.entries(clips)){
        const tracks=c.tr.map(t=>new (/quaternion$/.test(t.n)?T.QuaternionKeyframeTrack:T.VectorKeyframeTrack)(t.n,t.t,t.v));
        A[k]=mixer.clipAction(new T.AnimationClip(k,c.d,tracks)).setEffectiveWeight(0);
      }
      gearReady=true;
    }catch(e){console.warn('Gallery gear unavailable',e);}
  };
  let falling = false, fallVy = 0, errShown = false, respT = 0;
  const respawn = () => {if(fork.inside)crossFolder(false);dropPass();secIn=false;releaseGear();abortRun(); clearTimeout(respT); falling = false; fallVy = 0; air = false; jvy = 0; vx = vz = 0; errShown = false; errBox.style.display = 'none'; me.position.set(0, 0, 17); me.rotation.y = Math.PI; yaw = 0; pitch = .2; };
  errBox.querySelector('.gresp').onclick = respawn;
  const WALK = 1.6, RUN = 5.0, RUNCLIP = 4.3, WALKCLIP = 1.6, CPH = { walk: 0, run: 0 }; let gph = 0;
  const gait = (a, wk, rn, sp, ph, dt) => { const wr = rn / Math.max(.001, rn + wk), dw = a.walk.getClip().duration, dr = a.run.getClip().duration, cyc = (1 - wr) * dw / Math.max(.55, sp / WALKCLIP) + wr * dr / Math.max(.7, sp / RUNCLIP); ph = (ph + dt / cyc) % 1; a.walk.timeScale = 0; a.run.timeScale = 0; a.walk.time = ((ph + CPH.walk) % 1) * dw; a.run.time = ((ph + CPH.run) % 1) * dr; return ph; };
  Promise.all([loadModel('xbot.glb',e=>{if(e.total)hint.textContent='LOADING '+Math.round(e.loaded/e.total*100)+'%';}), fileData(o.base + 'anims.json').then(r => r.json()), Promise.resolve(null), fileData(o.base + 'air.json').then(r => r.json())]).then(r => { if (!alive) return;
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
      const l = new T.LineSegments(geo, new T.LineBasicMaterial({ color: new T.Color(w.c[0], w.c[1], w.c[2]), depthTest: false, transparent: true })); l.userData.jlJoint=true; l.renderOrder = 9; l.frustumCulled = false;
      const b = B[w.b]; if (!b) { g.add(l);return; } mm.copy(b.matrixWorld).invert().multiply(gi); l.applyMatrix4(mm); b.add(l); }); };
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
  let DNC = null, DNK = [], ND = 0, dnLoad = null, intent=0,pendingSeat=false,seats=[null,null,null,null],seat = null, dance = -1, dLast = -1, dAct = null, dW = 0, dWant = false;
  const loadDances = () => dnLoad || (dnLoad = Promise.all([fileData(o.base + 'dances.json').then(r => r.json()), fileData(o.base + 'sits.json').then(r => r.json())]).then(([j0, j1]) => { ND = Object.keys(j0).length; const j = Object.assign({}, j0, j1); DNK = Object.keys(j); DNC = DNK.map(k => { const c = j[k], clip = new T.AnimationClip('dn_' + k, c.d, c.tr.map(t => /quaternion$/.test(t.n) ? new T.QuaternionKeyframeTrack(t.n, t.t, t.v) : new T.VectorKeyframeTrack(t.n, t.t, t.v))); clip.tracks.forEach(t => t.setInterpolation(T.InterpolateLinear));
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
    if(LV)raw({t:'seat',phase:'cancel',intent});else seats=[null,null,null,null];intent++;pendingSeat=false;seat=null;stopDance();
  };
  const syncSeats=list=>{
    seats=list;const a=list.find(q=>q&&q.id===me._id&&q.intent===intent);
    if(a&&pendingSeat){pendingSeat=false;seat={x:a.x,z:a.z??18.8,side:a.side,ph:'walk',t:0,last:Infinity,stuck:0};}
    if(!a&&seat)cancelSeat();
  };
  const sitDown=async(side=false)=>{
    if(!ready||falling||air||chatOn||seat||pendingSeat||RN)return;
    const id=++intent;pendingSeat=true;stopDance();
    if(!DNC)await loadDances();
    if(!alive||id!==intent)return;
    if(!DNC||air||falling||me.position.y>.08||Math.hypot(me.position.x-(side?sideSeat.x:11.6),me.position.z-(side?sideSeat.z:18.82))>2.1)return cancelSeat();
    if(LV){sendPose(true);raw({t:'seat',phase:'walk',intent,side});}
    else {
      const list=Array(4).fill(null),i=side?me.position.z<sideSeat.z?2:3:me.position.x<11.6?0:1;
      list[i]={id:me._id,intent,side,x:side?sideSeat.x:10.9+i*1.4,z:side?sideSeat.z+(i-2.5)*1.4:18.8};
      syncSeats(list);
    }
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
  const seatedPose=(g,slot,ph,t)=>{
    const step=seatZ(ph,t)-18.8;
    g.position.set(slot.x+(slot.side?step:0),0,(slot.z??18.8)+(slot.side?0:step));
    g.rotation.y=slot.side?-Math.PI/2:Math.PI;
  };
  const seatTick=(dt,mag)=>{
    if(!seat)return;
    const a=seat,p=me.position;a.t+=dt;
    if(a.ph==='walk'){
      const dx=a.x-p.x,dz=a.z-p.z,d=Math.hypot(dx,dz);
      a.stuck=d<a.last-.002?0:a.stuck+dt;a.last=d;
      if(mag||falling||air||a.stuck>=.35||a.t>=4)return cancelSeat();
      if(d>.08){const v=Math.min(WALK,d*5+.1);return [dx/d*v,dz/d*v];}
      a.z0=p.z;a.x0=p.x;a.r0=me.rotation.y;phase('turn');
    }
    vx=vz=spd=0;
    if(a.ph==='turn'){
      const t=smooth(a.t/.16);p.x=a.x0+(a.x-a.x0)*t;p.z=a.z0+(a.z-a.z0)*t;me.rotation.y=lerpA(a.r0,a.side?-Math.PI/2:Math.PI,t);
      if(t===1)phase('down');return;
    }
    seatedPose(me,a,a.ph,a.t);
    if(a.ph==='down'&&a.t>=.36&&dance===ND+3)playD(ND,.12);
    if(a.ph==='down'&&a.t>=.5)phase('sit');
    if(a.ph==='sit'&&a.rise)phase('up');
    if(a.ph==='up'&&a.t>=.45)cancelSeat();
  };
  // Cache indices, never world positions. Re-skin only the contact regions after
  // the mixer has evaluated the real blended pose, for both visitor and curator.
  const probe=new T.Vector3(),contactSets=new WeakMap();
  const bindSeat=(mx,active,side=false)=>{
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
        const z=side?18.8+probe.x-sideSeat.x:probe.z;
        if(z>=19.32&&z<=20.03)thigh=Math.min(thigh,probe.y);
      }
    }
    const dy=Math.max(.001-foot,.434-thigh);
    if(Number.isFinite(dy))root.position.y=Math.max(-.08,Math.min(.10,dy));
  };
  const startDance = () => { if (gear || !ready || falling || air || chatOn || seat) return; if (!DNC) { dWant = true; loadDances(); return; } seat = null; let i = Math.floor(Math.random() * ND); if (ND > 1 && i === dLast) i = (i + 1 + Math.floor(Math.random() * (ND - 1))) % ND;
    playD(i,.25); };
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
    const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.userData.inkWidth=Math.min(1,(t.image.getContext('2d').measureText(txt).width+8)/512);
    s.scale.set(2 * LS, .25 * LS, 1); s.position.y = 1.98; s.renderOrder = 10; return s; };
  const ncol = q => '#fff', flag = cc => /^[A-Z]{2}$/.test(cc || '') ? ' ' + String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)) : '', nk = q => q.nick + (q.st ? ' ★' : '') + flag(q.cc);
  const isGh = id => typeof id === 'string' && id.slice(0, 2) === 'gh', onl = () => { let n = 1; OTH.forEach((v, id) => { if (!isGh(id)) n++; }); hudO.textContent = ws && ws.readyState === 1 ? '● ' + n + ' online' : ''; };
  const tint = q => q.admin ? new T.Color(LIME) : new T.Color().setHSL(q.hue / 360, .7, .55), tag = q => (q.admin ? '★ ' : '') + q.nick;
  const addOther = q => { if (!proto || OTH.has(q.id) || OTH.size >= 30) return; if(q.guitar)warmGuitar(); mark('player joined'); const g = T.SkeletonUtils.clone(proto), grp = new T.Group(), mat = new T.MeshLambertMaterial({ color: tint(q), skinning: true, wireframe: !!wireOn });
    g.traverse(m => { if (m.isMesh) { m.material = mat; m.frustumCulled = false; } }); if (!isGh(q.id)) rigOn(g); const bub = bubble(); grp.add(g); const tag = label(nk(q), ncol(q)); grp.add(tag); grp.add(bub); grp.position.set(q.x, q.y, q.z); grp.rotation.y = q.r; sc.add(grp);
    const mx = new T.AnimationMixer(g), a = {}; ['idle', 'walk', 'run'].forEach(k => { a[k] = mx.clipAction(CL[k]); a[k].play(); a[k].setEffectiveWeight(k === 'idle' ? 1 : 0); });
    OTH.set(q.id, { grp, board:q.board,stance:q.stance, guitar:!!q.guitar, tag, q: { id:q.id,nick: q.nick, cc: q.cc, st: q.st }, mx, a, bub, ar: mkAir(mx), as: { runw: 0, lt: -1, w: 0, tf: 0 }, nick: q.nick, hue: q.hue, admin: q.admin, air: 0, aw: 0, x: q.x, y: q.y, z: q.z, r: q.r, s:Math.max(0,q.s||0),dn:q.s<0?-q.s-1:-1,epoch:q.epoch,cs:0 }); onl(); };
  // Labels are unique canvases. Sprite geometry, the base avatars, instruments
  // and decks are shared, so removing a visitor must never dispose those.
  function disposeLabel(sprite){
    if(!sprite)return;
    sprite.endSpeech?.();
    sprite.parent?.remove(sprite);
    sprite.material.map?.dispose();
    sprite.material.dispose();
  }
  const dropOther = id => {
    const p=OTH.get(id);if(p?.skater)GLS.drop(p.skater.deck);if(p?.instrument)GLS.drop(p.instrument);
    if(!p)return;
    sc.remove(p.grp);OTH.delete(id);
    for(const voice of voices)if(voice.player===p)fadeVoice(voice,0,.055);
    disposeLabel(p.tag);disposeLabel(p.bub);
    const root=p.mx.getRoot(),skins=new Set(),materials=new Set();
    root.traverse(part=>{
      if(part.userData?.jlJoint){part.geometry.dispose();part.material.dispose();}
      if(part.isMesh)materials.add(part.material);
      if(part.skeleton)skins.add(part.skeleton);
    });
    p.mx.stopAllAction();p.mx.uncacheRoot(root);
    for(const m of materials)m.dispose();
    for(const sk of skins)if(sk.dispose)sk.dispose();else sk.boneTexture?.dispose();
    onl();
  };
  // One conservative bound per avatar includes the speech bubble and gear.
  // Test after the camera has moved, never against the gallery view in PHOTO.EXE.
  const crowdView=new T.Frustum(),crowdVP=new T.Matrix4(),avatarBound=new T.Box3();
  function cullPeople(){
    if(!OTH.size)return;
    cam.updateMatrixWorld();
    crowdView.setFromProjectionMatrix(crowdVP.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
    OTH.forEach(p=>{
      const group=p.grp;
      if(!group.visible)return;
      const {x,y,z}=group.position;
      const radius=p.board?3.2:p.bub.visible?2.1:p.guitar||p.dn>=0?1.7:1.28;
      avatarBound.min.set(x-radius,y-.5,z-radius);
      avatarBound.max.set(x+radius,y+(p.bub.visible?4.1:2.55),z+radius);
      group.visible=crowdView.intersectsBox(avatarBound);
    });
  }
  /* admission: ask the gate for a seat (layer) before opening the socket; queue ticket when full; old server = direct socket */
  let qT = 0, qTk = '', qFail = 0, qLimit=6,qEl = null, qGen = 0, LV = false;
  const setLive = v => { LV = v;hudDraw();cbtn.hidden = !v; if (!v) { if (chatOn) closeChat(); replyUntil=0;clearTimeout(questionPendingTimer);questionPending=retryDraft=null; failDraft(); near = undefined; } };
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
    const hello=setTimeout(()=>{if(ws===sock&&!LV)sock.close();},10000);sock.onopen = () => { if (ws !== sock) return; sock.send(JSON.stringify({ t: 'hi', nick: myNick, guitarV:1, resumeGuitar })); };
    sock.onmessage = e => { if(ws!==sock||!alive)return; let m; try { m = JSON.parse(e.data); } catch (x) { return; }
      if(m.t==='tally'){paintLog(m);return;}
      if(m.t==='clock'){skew=m.serverNow-(Date.now()+m.sent)/2;nextRoute=m.routeId;return;}
      if(m.lb)boards[m.routeId]=m.lb;if(m.t==='route'){nextRoute=m.routeId;return;}
      if(m.t==='guitar'){syncGuitar(m.owner);return;}
      if(m.t==='rename'){
        if(!m.ok)return note('NAME TAKEN OR INVALID');
        if(guitarOwner?.id===m.id)guitarOwner.nick=m.nick;
        if(m.id===me._id){saveNick(m.nick);me._nick=me._q.nick=m.nick;disposeLabel(me._tag);me.add(me._tag=label(nk(me._q),'#fff'));hideNick();}
        else{const p=OTH.get(m.id);if(p){p.nick=p.q.nick=m.nick;disposeLabel(p.tag);p.grp.add(p.tag=label(nk(p.q),'#fff'));}}return;
      }
      if(m.t==='music'){syncMusic(m.music);return;}
      if(m.t==='owner'){ownTag=m.i;refreshBoard();return;}
      if(m.t==='busy'){if(m.intent===intent){cancelSeat();note('OCCUPIED');}return;}
      if(m.t==='booth'){syncPortrait(m);return;}
      if(m.t==='noPhoto'){stopPortrait();note(m.busy?'BOOTH IN USE':'MOVE CLOSER');return;}
      if(m.t==='seats'){syncSeats(m.seats);return;}
      if(m.t==='bump'){boardPhysics.collide(m.x,m.z);return;}
      if(m.t==='chordOff'){
        const p=OTH.get(m.id);
        p?.heldNotes?.delete(m.i);
        return;
      }
      if(m.t==='chord'){
        const p=OTH.get(m.id);
        if(p&&Number.isInteger(m.i)&&m.i>=0&&m.i<chords.length){
          (p.heldNotes??=new Set()).add(m.i);p.fret=m.i;p.strumUntil=performance.now()+380;playChord(m.i,p,m.palm===true,[1,2].includes(m.take)?m.take:0);
        }
        return;
      }
      if(m.t==='poses'){m.poses.forEach(pose);return;}
      if(m.t==='rs'){if(RN&&RN.online){RN.id=m.id;switchRoute(m.routeId);raw({t:'gh',routeId:m.routeId,tok:tokOf()});}return;}
      if(['rr','gh','lb'].includes(m.t)&&(m.rulesVersion!==2||m.routeId!==routeId)&&m.t!=='rr')return;
      if (m.t === 'you') { clearTimeout(hello);qFail=0;qLimit=6;skew=m.serverNow-Date.now();nextRoute=m.routeId;
        if(!RN&&me.position.y<.1)switchRoute(nextRoute);
        if(seat||pendingSeat)cancelSeat();seats=m.seats;if(m.booth)syncPortrait(m.booth);syncMusic(m.music);raw({t:'clock',sent:Date.now()});
        if(/^GUEST_/.test(m.nick)){if(myNick&&!npill)showNick();saveNick('');}else if(!m.admin)saveNick(m.nick);else hideNick();
 if (m.npc) npcT = m.npc; setResting(m.npc?.resting); if(m.tally)paintLog(m.tally);if (m.tags){WF.total=m.marks??m.tags.length;drawTags(m.tags);paintLog({marks:WF.total});} if (body) body.color.copy(tint(m)); if (m.lb&&m.routeId===routeId) { LB = m.lb; drawLb(); } if (me._tag) disposeLabel(me._tag); me._q = { nick: m.nick, cc: m.cc, st: m.st }; me._tag = label(nk(m), ncol(m)); me._admin = m.admin; me.add(me._tag); me._nick = m.nick; me._id = m.id; me._hue = m.hue; if (!me._bub) { me._bub = bubble(); me.add(me._bub); } m.all.forEach(addOther); qShow(''); setLive(true); syncGuitar(m.guitarOwner,resumeGuitar);resumeGuitar=false;onl();sendPose(true); }
      else if (m.t === 'n') { npcT=m; setResting(m.resting); if(Math.hypot(me.position.x-m.x,me.position.z-m.z)>=9){replyUntil=0;if(chatOn&&toNpc)closeChat();} } else if (m.t === 'c') { if (m.npc) { if(m.replyTo===me._id){finishQuestion(m);replyUntil=performance.now()+60000;} typing(0); npcThinking=false; clearTimeout(npcThinkT); npcLineAt=performance.now(); line('JILROCK.EXE', '#5CFF3B', m.m);
        if(m.stop&&!beforeTip&&cur?.paired&&cur.art?.w.k===m.work&&cur.mesh.visible&&Math.random()<.32){
          beforeTip=true;
          line('JILROCK.EXE','#5CFF3B',/[а-яё]/i.test(m.m)?'Посмотри на ролик секунду и зажми BEFORE. Увидишь, что я снял без эффектов.':'Face the film for a second and hold BEFORE to see my original footage.');
        } if (NPC) NPC.bub.say(m.m); } else { line(nk(m.id === me._id && me._q ? me._q : (OTH.get(m.id) || {}).q || m), '#fff', m.m); if(m.pose)pose(m.pose);if(m.gesture)gesture(m.id);const sp = m.id === me._id ? me._bub : (OTH.get(m.id) || {}).bub; if (sp) sp.say(m.m); } } else if(m.t==='retry')finishQuestion(m);else if (m.t === 'ty') { typing(m.on); npcThinking = !!m.on; clearTimeout(npcThinkT); if (npcThinking) npcThinkT = setTimeout(() => { npcThinking = false; }, 4000); } else if (m.t === 'gh') onGhosts(m.g || []); else if (m.t === 'lb') { LB = m.lb || []; drawLb(); } else if(m.t==='rr'&&m.rulesVersion===2&&pendingRuns.get(m.id)===m.routeId){
        pendingRuns.delete(m.id);if(m.best){try{localStorage.setItem('jl-best:v2:'+m.routeId,String(m.ms));}catch{}if(routeId===m.routeId){myBest=m.ms;hudDraw();}}
        note(fmt(m.ms)+(m.rank?' · #'+m.rank:''));
      } else if (m.t === 'tags'){WF.total=m.marks??m.tags.length;drawTags(m.tags);paintLog({marks:WF.total});} else if(m.t==='tagr'&&m.rid===draft.rid){if(m.ok){ownTag=m.i;wallPrint().catch(()=>note('ON THE WALL'));clearDraft();closePad();note('ON THE WALL');}else failDraft(m.why);}
      else if (m.t === 'st') { if (m.id === me._id && me._q) { me._q.st = 1; disposeLabel(me._tag); me._tag = label(nk(me._q), '#fff'); me.add(me._tag); } else { const p = OTH.get(m.id); if (p && p.q) { p.q.st = 1; disposeLabel(p.tag); p.tag = label(nk(p.q), '#fff'); p.grp.add(p.tag); } } }
      else if (m.t === 'in') addOther(m); else if (m.t === 'out') dropOther(m.id);
      else if(m.t==='p')pose(m);};
    sock.onclose = e => {clearTimeout(hello); if (ws !== sock) return; ws = null;abortRun();cancelSeat();stopPortrait();portraits.people=[];seats=[null,null,null,null];failDraft(); [...OTH.keys()].forEach(dropOther); setLive(false); onl(); if (!alive) return;
      resumeGuitar=gear==='guitar'&&e?.code!==4001;
      syncGuitar(null);
      if (e && e.code === 4001) { qShow('OPEN IN ANOTHER TAB · TAP TO PLAY HERE', 1); return; } retry(backoff()); }; };

  /* ---------- resident character, speech, dialogs ---------- */
  let NPC = null, npcT = { x: 0, z: 15, r: 0, s: 0, a: 'idle' }, noteT = 0;
  const note = t => { hint.hidden = false; hint.classList.add('tip'); hint.textContent = t; clearTimeout(noteT); clearTimeout(hint._t); hint._t = 1; noteT = setTimeout(() => { hint.hidden = true; }, 2600); };
  const bubble = () => { const c = document.createElement('canvas'); c.width = 512; c.height = 256; const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; const s = new T.Sprite(new T.SpriteMaterial({ map: t, depthTest: false, transparent: true })); s.scale.set(3.2 * BS, 1.6 * BS, 1); s.position.y = DESK ? 2.66 : 2.95; s.renderOrder = 11; s.visible = false;
    let pageTimer;s.endSpeech=()=>clearTimeout(pageTimer);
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
  const loadNpc = () => Promise.all([loadModel('jilrock.glb'), fileData(o.base + 'jr_sit.json').then(r => r.json()),
    fileData(o.base+'jr_gestures.json').then(r=>r.json()).catch(()=>({}))]).then(([gl, SJ, gestures]) => { if (!alive) return; const g = gl.scene, grp = new T.Group();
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
    for(const [key,c] of Object.entries(gestures)){
      const tracks=c.tr.map(t=>t.n.endsWith('.position')?
        new T.VectorKeyframeTrack(t.n,c.t,t.v):new T.QuaternionKeyframeTrack(t.n,c.t,t.v));
      clips[key]=new T.AnimationClip(key,-1,tracks);
    }
    const CLS = { idle: byN('Idle'), walk: byN('Walk'), talk:byN('Dialogue'),...clips};
    for (const k in CLS) { const c = CLS[k]; if (!c) continue; c.tracks.forEach(t => t.setInterpolation(T.InterpolateLinear)); a[k] = mx.clipAction(c); a[k].play(); a[k].setEffectiveWeight(k === 'idle' ? 1 : 0); }
    const bub = bubble(); grp.add(g); grp.add(label('JILROCK.EXE', '#5CFF3B')); grp.add(bub); grp.position.set(npcT.x, 0, npcT.z); grp.rotation.y = npcT.r; sc.add(grp); NPC = { grp, head:g.getObjectByName('Head'), mx, a, bub, w: { idle: 1, walk:0,sit:0,down:0,up:0,talk:0,point:0,dance:0 } }; }).catch(e => console.warn('npc', e));
  const dlg = document.createElement('div'); Object.assign(dlg.style, { position: 'absolute', inset: 0, zIndex: 26, display: 'none', alignItems: 'flex-start', justifyContent: 'center', background: 'rgba(0,6,96,.35)', padding: '86px 16px 0' });
  dlg.innerHTML = '<div style="width:100%;max-width:330px;background:#D6D6CB;color:#10110E;border:2px solid #fff;outline:1.5px solid #10110E;box-shadow:5px 5px 0 #10110E"><div class="dt" style="background:#000660;color:#fff;padding:7px 10px;font:800 14px Archivo,sans-serif"></div><div style="padding:12px"><input class="di" autocomplete="off" autocapitalize="off" style="width:100%;box-sizing:border-box;height:46px;padding:0 10px;border:2px solid;border-color:#8a8a80 #fff #fff #8a8a80;outline:1px solid #10110E;background:#fff;color:#10110E;font:700 16px Archivo,sans-serif;-webkit-user-select:text;user-select:text"><div style="display:flex;gap:8px;margin-top:10px"><button class="dok" style="flex:1;height:44px;border:2px solid #10110E;background:#C8FF16;color:#10110E;font:900 15px Archivo,sans-serif;box-shadow:3px 3px 0 #10110E">OK</button><button class="dno" style="flex:1;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif;box-shadow:inset 1.5px 1.5px 0 #fff,inset -1.5px -1.5px 0 #8a8a80">Cancel</button></div></div></div>';
  box.appendChild(dlg); const di = dlg.querySelector('.di'); let dcb = null;
  const closeDlg = () => { dlg.style.display = 'none'; di.blur(); dcb = null; };
  const openDlg = (title, ph, max, cb) => { if (locked) document.exitPointerLock(); dlg.querySelector('.dt').textContent = title; di.value = ''; di.placeholder = ph; di.maxLength = max; dcb = cb; dlg.style.display = 'flex'; jx = jy = 0; for (const k in keys) keys[k] = 0; setTimeout(() => di.focus(), 30); };
  dlg.querySelector('.dno').onclick = closeDlg; dlg.querySelector('.dok').onclick = () => { const v = di.value.trim(), cb = dcb; closeDlg(); if (v && cb) cb(v); };
  di.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter') dlg.querySelector('.dok').click(); else if (e.key === 'Escape') closeDlg(); }); di.addEventListener('keyup', e => e.stopPropagation());
  const ev = k => { if (ws && ws.readyState === 1) ws.send(JSON.stringify({ t: 'ev', k })); }; let topSent = false, dropSent = false;
  const send = m => { if (ws && ws.readyState === 1) { ws.send(JSON.stringify(m)); return true; } note('NO CONNECTION'); return false; };
  const pad = document.createElement('div'); Object.assign(pad.style, { position: 'absolute', inset: 0, zIndex: 28, display: 'none', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,6,96,.45)', padding: '12px' });
  pad.innerHTML = '<div style="width:100%;max-width:420px;max-height:96%;overflow:auto;background:#D6D6CB;color:#10110E;border:2px solid #fff;outline:1.5px solid #10110E;box-shadow:5px 5px 0 #10110E"><div style="background:#000660;color:#fff;padding:7px 10px;font:800 14px Archivo,sans-serif">✎ PAINT.EXE · your spot on the wall</div><div style="padding:10px"><canvas class="pc" width="288" height="160" style="display:block;width:100%;background:#D6D6CB;border:2px solid;border-color:#8a8a80 #fff #fff #8a8a80;outline:1px solid #10110E;touch-action:none"></canvas><div style="font:13px Tahoma;color:black;margin-top:6px">Tap or drag to place your drawing</div><canvas class="board" width="2048" height="1024" style="width:100%;touch-action:none;display:block"></canvas><div style="display:flex;gap:6px;font:13px Arial;color:black"><span class="status" style="flex:1"></span><button class="hideTag">Hide</button><button class="reportTag">Report</button></div><div class="pp"  style="display:flex;gap:6px;margin-top:8px"></div><div style="display:flex;gap:8px;margin-top:10px"><button class="pk" style="flex:1.3;height:44px;border:2px solid #10110E;background:#C8FF16;color:#10110E;font:900 15px Archivo,sans-serif;box-shadow:3px 3px 0 #10110E">PUT ON THE WALL</button><button class="paintClear" style="flex:.7;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif">Clear</button><button class="pn" style="flex:.7;height:44px;border:1.5px solid #10110E;background:#D6D6CB;color:#10110E;font:700 14px Archivo,sans-serif">Cancel</button></div></div></div>'; box.appendChild(pad);
  const pc = pad.querySelector('.pc'), pcx = pc.getContext('2d'); let pcol = '#10110E', pdown = null, pused = false;
  ['#10110E', '#ffffff', '#FF4D1F', '#182BFF', '#C8FF16', '#FF00FF', '#FFD84A'].forEach((c, k) => { const b = document.createElement('button'); b.style.cssText = 'flex:1;height:34px;border:2px solid #10110E;background:' + c + (k ? '' : ';outline:3px solid #C8FF16'); b.onclick = () => { pcol = c; [...pad.querySelectorAll('.pp button')].forEach(q => { q.style.outline = q === b ? '3px solid #C8FF16' : 'none'; }); }; pad.querySelector('.pp').appendChild(b); });
  const ppos = e => { const r = pc.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 288, (e.clientY - r.top) / r.height * 160]; };
  pc.addEventListener('pointerdown', e => { e.preventDefault(); try { pc.setPointerCapture(e.pointerId); } catch (x) {} pdown = ppos(e); pcx.fillStyle = pcol; pcx.beginPath(); pcx.arc(pdown[0], pdown[1], 3, 0, 7); pcx.fill(); pused = true;saveDraft(); });
  pc.addEventListener('pointermove', e => { if (!pdown) return; const q = ppos(e); pcx.strokeStyle = pcol; pcx.lineWidth = 6; pcx.lineCap = 'round'; pcx.lineJoin = 'round'; pcx.beginPath(); pcx.moveTo(pdown[0], pdown[1]); pcx.lineTo(q[0], q[1]); pcx.stroke(); pdown = q;saveDraft(); });
  ['pointerup', 'pointercancel'].forEach(ev => pc.addEventListener(ev, () => { pdown = null; }));
  const rect=g=>g.x==null?[14.75+253.5*(g.i%8),258.75+253.5*(g.i%8),172.5+140*Math.floor(g.i/8),307.5+140*Math.floor(g.i/8)]:g.small?[g.x-90,g.x+90,g.y-50,g.y+50]:[g.x-120,g.x+120,g.y-66,g.y+66];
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
  const wet=()=>WF.tags.filter(g=>g.i!==ownTag).slice(-23);
  const conflict=()=>{const rows=[...wet(),{...draft,small:1}];return rows.some((a,i)=>covered(a,rows.slice(i+1)));};
  refreshBoard=()=>{
    if(pad.style.display==='none')return;
    const c=board.getContext('2d'),{x,y}=draft;
    if(ownTag!=null)drawTags(null,board,ownTag);else c.drawImage(WF.c,0,0);c.drawImage(pc,x-90,y-50,180,100);
    c.strokeStyle=conflict()?'#f32':'#182BFF';c.lineWidth=10;c.strokeRect(x-90,y-50,180,100);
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
  const closePad=()=>{pad.style.display='none';dcb=null;};
  const openPad=()=>{wakeWall();loadPortraits();raw({t:'owner',tok:tokOf()});
    // Start on an open patch, preferring older layers on a busy wall.
    if(!pused){
      let score=Infinity;
      const rows=WF.tags.slice().reverse().map(rect);
      for(let j=0;j<70;j++){
        const x=142+(j%10)*196,y=248+Math.floor(j/10)*116;
        let cost=.001*Math.hypot(x-1024,y-572);
        rows.forEach(([l,r,t,b],k)=>cost+=Math.max(0,Math.min(x+90,r)-Math.max(x-90,l))*Math.max(0,Math.min(y+50,b)-Math.max(y-50,t))/(1+k));
        if(cost<score){score=cost;draft.x=x;draft.y=y;}
      }
    }
    if(locked)document.exitPointerLock();pad.style.display='flex';dcb=1;resetInput();refreshBoard();};
  pad.querySelector('.pn').onclick=closePad;pad.querySelector('.paintClear').onclick=clearDraft;
  try{const saved=JSON.parse(localStorage.getItem('jl-draft'));if(saved?.d){draft=saved;const img=new Image();img.onload=()=>{if(draft!==saved)return;pcx.drawImage(img,0,0);pused=true;place.textContent='RETRY';refreshBoard();};img.src=saved.d;}}catch{}
  place.onclick=()=>{
    if(!pused||pending)return;
    if(conflict()){status.textContent='Move the drawing a bit';return;}
    if(draft.d.length>22000){status.textContent='Too detailed';return;}
    try{localStorage.setItem('jl-draft',JSON.stringify(draft));}catch{}
    pending=place.disabled=true;place.textContent='SENDING…';
    if(!send({t:'draw',tok:tokOf(),...draft,small:1}))return failDraft('Offline');
    draftTimer=setTimeout(()=>failDraft('No reply'),8000);
  };
  let hiY = 0;

  /* shared chat: log on the left, one button, a slim input bar at the bottom */
  const clog = document.createElement('div'); Object.assign(clog.style, { position: 'absolute', left: '10px', top: 'calc(52px + env(safe-area-inset-top))', width: '64%', height: '80px', zIndex: 3, padding: '0', margin: '0', border: '0', background: 'transparent', boxSizing: 'border-box', pointerEvents: 'none', font: '700 11px/1.25 Archivo,sans-serif', color: '#fff', textShadow:'0 1px 2px rgba(0,0,80,.6)' }); if(!DESK)clog.style.marginTop='31px'; clog.classList.add('jl-clog'); const cscr = document.createElement('div'), cstk = document.createElement('div'); cscr.className = 'jl-cscr'; cstk.className = 'jl-cstk'; cscr.appendChild(cstk); clog.appendChild(cscr); box.appendChild(clog); if (!document.getElementById('jl-clog-css')) { const st = document.createElement('style'); st.id = 'jl-clog-css'; st.textContent = '.jl-clog .jl-cscr{position:absolute;left:0;right:0;top:0;bottom:16px;margin:0;padding:0;border:0;background:transparent;overflow-x:hidden;overflow-y:hidden;overflow-anchor:none;overscroll-behavior:contain;scrollbar-width:none;pointer-events:none}.jl-clog .jl-cscr::-webkit-scrollbar{display:none}.jl-clog .jl-cstk{min-height:100%;display:flex;flex-direction:column;justify-content:flex-end;overflow-anchor:none}.jl-clog .jl-row{flex:none;margin:0;padding:2px 0 0;line-height:14px;overflow-wrap:anywhere;transition:opacity .45s ease;pointer-events:none;overflow-anchor:none}.jl-clog .jl-ty{position:absolute;left:0;right:0;bottom:0;height:16px;line-height:16px;white-space:nowrap;overflow:hidden;opacity:.85;font-style:italic;pointer-events:none}.jl-clog.jl-hz .jl-cscr{overflow-y:auto}.jl-clog.jl-hz .jl-row:not([data-expired]),.jl-clog.jl-hz.jl-hov .jl-row,.jl-clog.jl-hz .jl-row:nth-last-child(-n+2){pointer-events:auto}'; document.head.appendChild(st); } clogTop = () => { const t = fsOn ? 'calc(10px + env(safe-area-inset-top))' : 'calc(52px + env(safe-area-inset-top))'; if (!DESK) clog.style.top = t; hud.style.top = t; hud.style.right = fsOn ? 'calc(52px + env(safe-area-inset-right))' : 'calc(10px + env(safe-area-inset-right))'; };
  let tyEl = null, tyT = 0; const typing = on => { clearInterval(tyT); if (tyEl) { tyEl.remove(); tyEl = null; } if (NPC && NPC.bub._ty) { NPC.bub.visible = false; NPC.bub._ty = false; } if (!on) return;
    tyEl = document.createElement('div'); tyEl.className = 'jl-ty'; const b = document.createElement('b'); b.style.color = '#5CFF3B'; b.textContent = 'JILROCK.EXE'; const sp = document.createElement('span'); tyEl.append(b, sp); clog.appendChild(tyEl); let k = 0; const tick = () => { k = (k + 1) % 4; sp.textContent = ' is thinking' + '.'.repeat(k); if (NPC) { NPC.bub.say('.'.repeat(k || 1)); NPC.bub._ty = true; NPC.bub.until = performance.now() + 9e9; } }; tick(); tyT = setInterval(tick, 420); setTimeout(() => { if (tyEl && tyEl.isConnected) typing(0); }, 15000); };
  const HIST = [], hrow = h => { const d = document.createElement('div'), b = document.createElement('b'); b.textContent = h[0] + ': '; b.style.color = h[1]; d.appendChild(b); d.appendChild(document.createTextNode(h[2])); d.style.marginTop = '3px'; chist.appendChild(d); chist.scrollTop = 1e6; };
  const line = (nick, col, txt) => { mark('chat message'); HIST.push([nick, col, txt]); if (HIST.length > 60) HIST.shift(); if (chatOn && !DESK) { hrow(HIST[HIST.length - 1]); chist.style.display = 'block'; cbarPos(); } clogAdd(nick, col, txt); };
  // Static chat log: fixed box, rows only ever appended at the bottom and faded in place (opacity), never rebuilt, never resized.
  // Last 40 rows stay in the DOM; a row fades 25 s after it arrives (or when more than 4 newer rows are live). Hover (desktop) shows them all again in place.
  let clogHover = false, clogLeaveT = 0; const clogHov = DESK && !!(window.matchMedia && matchMedia('(hover: hover)').matches);
  const clogShown = () => clog.classList.contains('jl-hov');
  const clogExpire = r => { clearTimeout(r._ft); r.dataset.expired = '1'; if (!clogShown()) r.style.opacity = '0'; };
  const clogAdd = (nick, col, txt) => { const atEnd = !clogShown() || cscr.scrollHeight - cscr.scrollTop - cscr.clientHeight < 4; const d = document.createElement('div'), b = document.createElement('b'); d.className = 'jl-row'; b.textContent = nick + ': '; b.style.color = col; d.append(b, document.createTextNode(txt)); d.style.opacity = '1'; cstk.appendChild(d);
    while (cstk.children.length > 40) { const f = cstk.firstChild, h = f.offsetHeight; clearTimeout(f._ft); f.remove(); if (!atEnd) cscr.scrollTop -= h; }
    let live = 0; for (let r = cstk.lastChild; r; r = r.previousSibling) if (!r.dataset.expired && ++live > 4) clogExpire(r);
    if (atEnd) cscr.scrollTop = cscr.scrollHeight; d._ft = setTimeout(() => clogExpire(d), 25000); };
  const clogEnter = () => { clearTimeout(clogLeaveT); clogLeaveT = 0; if (clogHover || !cstk.firstChild) return; clogHover = true; clog.classList.add('jl-hov'); for (const r of cstk.children) r.style.opacity = '1'; };
  const clogRelease = () => { clearTimeout(clogLeaveT); clogLeaveT = setTimeout(() => { clogLeaveT = 0; if (clogHover || chatOn) return; clog.classList.remove('jl-hov'); for (const r of cstk.children) if (r.dataset.expired) r.style.opacity = '0'; if (cscr.scrollHeight - cscr.scrollTop - cscr.clientHeight > 2) cscr.scrollTo({ top: cscr.scrollHeight, behavior: 'smooth' }); }, 3000); };
  const clogLeave = () => { if (!clogHover) return; clogHover = false; clogRelease(); };
  // Desktop chat open = same reveal as hover: the one log stays put, rows just turn visible.
  const clogReveal = () => { clearTimeout(clogLeaveT); clogLeaveT = 0; clog.classList.add('jl-hov'); for (const r of cstk.children) r.style.opacity = '1'; };
  if (clogHov) { clog.style.userSelect = 'text'; clog.classList.add('jl-hz');
    on(clog, 'mouseover', e => { if (!clog.contains(e.relatedTarget)) clogEnter(); }); on(clog, 'mouseout', e => { if (!clog.contains(e.relatedTarget)) clogLeave(); });
    on(cscr, 'wheel', e => { if (clogShown() || cscr.scrollHeight > cscr.clientHeight) e.stopPropagation(); }, { passive: true }); }
  const cbtn = document.createElement('button'); cbtn.textContent = 'say something...'; cbtn.hidden = true; Object.assign(cbtn.style, { position: 'absolute', left: 'calc(12px + env(safe-area-inset-left))', bottom: 'calc(20px + env(safe-area-inset-bottom))', width: '46%', maxWidth: '210px', height: '32px', border: '1.5px solid rgba(238,238,228,.55)', background: 'rgba(16,17,14,.28)', color: 'rgba(255,255,255,.8)', font: '700 12px Archivo,sans-serif', textAlign: 'left', padding: '0 14px', zIndex: 4, touchAction: 'manipulation' }); box.appendChild(cbtn);
  let chatOn = false, myNick = '', toNpc = false;
  const cbar = document.createElement('div'); Object.assign(cbar.style, { position: 'absolute', left: '8px', right: '8px', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 27, display: 'none', alignItems: 'center', gap:'4px', height: '38px', boxSizing: 'border-box', padding: '0 3px 0 8px', border: '1.5px solid rgba(238,238,228,.7)', background: 'rgba(16,17,14,.55)' });
  cbar.innerHTML = '<style>.ci::placeholder{color:rgba(255,255,255,.72);font-size:12px}</style><input class="ci" maxlength="120" placeholder="say something..." autocomplete="off" enterkeyhint="send" style="flex:1;min-width:0;height:36px;padding:0;border:0;outline:0;background:transparent;color:#fff;font:700 16px Archivo,sans-serif;-webkit-user-select:text;user-select:text"><button class="cx" aria-label="Close" style="flex:none;border:1.5px solid rgba(238,238,228,.6);background:transparent;color:#fff;font:900 18px Archivo,sans-serif;padding:0">×</button><button class="cs" aria-label="Send" style="flex:none;border:0;background:#C8FF16;color:#10110E;font:900 18px Archivo,sans-serif;padding:0">↑</button>'; box.appendChild(cbar);
  const ci = cbar.querySelector('.ci');
  const chist = document.createElement('div'); Object.assign(chist.style, { position: 'absolute', left: '8px', right: '8px', zIndex: 27, display: 'none', boxSizing: 'border-box', overflowY: 'auto', WebkitOverflowScrolling: 'touch', touchAction: 'pan-y', overscrollBehavior: 'contain', padding:'0 0 3px',color:'#fff',font:clog.style.font,textShadow:clog.style.textShadow,scrollbarWidth:'none', wordBreak: 'break-word' }); box.appendChild(chist); on(chist, 'mousedown', e => e.preventDefault());
  if (DESK) { Object.assign(cbar.style, { left: '50%', right: 'auto', top: 'auto', bottom: 'calc(20px + env(safe-area-inset-bottom))', transform: 'translateX(-50%)', width: 'min(368px, 74%)',height:'32px' }); Object.assign(chist.style, { left: '12px', right: 'auto', top: 'auto', bottom: '62px', width: 'min(316px, 34%)', maxHeight: '106px' }); Object.assign(cbtn.style, { left: '50%', transform: 'translateX(-50%)', textAlign: 'center', width: '230px' }); Object.assign(clog.style, { top: 'auto', bottom: '62px', left: '14px', width: 'min(316px, 46%)', height: '226px' }); cbtn.textContent = 'press ENTER to chat'; cbtn.style.maxWidth = '230px'; }
  if(DESK)Object.assign(ci.style,{height:'26px',fontSize:'12px'});
  else{
    cbar.style.maxWidth=chist.style.maxWidth='340px';
    ci.style.height='32px'; // Keep the native iOS input size to avoid focus zoom.
  }
  // Both conversations use the original game feed and bottom input.
  const answerStatus=document.createElement('div');
  answerStatus.setAttribute('role','status');
  answerStatus.style.cssText='position:absolute;bottom:100%;left:0;max-width:100%;background:rgba(16,17,14,.76);color:#c8ff16;font:700 12px/1.45 Archivo,sans-serif;padding:0 5px;pointer-events:none';
  cbar.appendChild(answerStatus);
  const vv=window.visualViewport;
  const cbarPos=()=>{
    if(!chatOn||DESK)return; // desktop bar sits in a fixed CSS slot
    const r=box.getBoundingClientRect(),top=Math.max(0,(vv?.offsetTop||0)-r.top),
      bottom=Math.min(r.bottom,(vv?.offsetTop||0)+(vv?.height||innerHeight))-r.top;
    const ct=Math.max(top+3,bottom-cbar.offsetHeight-16);
    cbar.style.top=ct+'px';
    if(chist.style.display!=='none'){
      const gap=Math.max(6,answerStatus.offsetHeight+3);
      const h=Math.max(0,ct-gap-top-54);
      // Fit complete messages at the bottom. Older messages remain scrollable.
      const cap=Math.min(DESK?106:76,h,Math.round((bottom-top)*(DESK?.25:.22)));
      let fit=0;
      const end=chist.lastElementChild?.getBoundingClientRect().bottom;
      for(let row=chist.lastElementChild;row;row=row.previousElementSibling){
        const next=Math.ceil(end-row.getBoundingClientRect().top)+4;
        if(next>cap)break;
        fit=next;
      }
      chist.style.maxHeight=(fit||cap)+'px';
      chist.style.bottom=(r.height-ct+gap)+'px';
      chist.scrollTop=chist.scrollHeight;
    }
  };
  if(vv){on(vv,'resize',cbarPos);on(vv,'scroll',cbarPos);}on(window,'resize',cbarPos);
  let beforeTip=false,replyUntil=0,questionPending=null,retryDraft=null,questionPendingTimer;
  // The server sends the curator to the sofa when the model budget is out. Room chat stays open.
  let npcResting=false;
  // Scripted curator: [T] ASK pokes him, he thinks ("..."), says one line. No text box for him.
  let npcThinking=false,npcThinkT=0,npcLineAt=0;
  const restText=()=>chatLang?'Куратор устал и отдыхает на диване':'Curator is taking a break on the sofa';
  const closeResting=()=>{
    if(!chatOn||!toNpc)return;
    const v=ci.value.trim();if(v)retryDraft={t:'c',m:v,ai:1};
    closeChat();note(restText());
  };
  const setResting=v=>{
    npcResting=!!v;
    if(npcResting){replyUntil=0;closeResting();}
  };
  function finishQuestion(m){
    if(!questionPending)return;
    clearTimeout(questionPendingTimer);
    if(m.reason){
      retryDraft=questionPending;
      if(chatOn&&toNpc&&!ci.value)ci.value=retryDraft.m;
      answerStatus.textContent=m.reason==='resting'?restText():m.reason==='distance'?(chatLang?'Подойди ближе и повтори':'Move closer and retry'):(chatLang?'Попробуй ещё раз через пару секунд':'Try again in a few seconds');
    }else{
      answerStatus.textContent='';
      retryDraft=null;
    }
    questionPending=null;refreshPrompt();
    if(m.reason==='resting'){replyUntil=0;if(chatOn&&toNpc)closeResting();else note(restText());}
  }
  const closeChat=(sent=false)=>{
    if(chatOn&&toNpc&&!sent){
      replyUntil=0;send({t:'talk',off:1});
    }
    answerStatus.textContent='';
    if(!DESK&&chatOn)db.style.visibility=jb.style.visibility='';
    const was=chatOn;chatOn=false;toNpc=false;cbar.style.display=chist.style.display='none';
    if(DESK){cbtn.style.visibility='';if(was&&!clogHover)clogRelease();}else clog.style.visibility=cbtn.style.visibility='';ci.blur();
  };
  const openChat=to=>{
    if(chatOn||to===1&&npcResting)return;
    if(compareInput!=null)revealPlate(null);
    chatOn=true;toNpc=to===1;
    if(!DESK)db.style.visibility=jb.style.visibility='hidden';
    if(toNpc)refreshPrompt();
    if(!toNpc)ci.placeholder='say something...';
    cbar.style.display='flex';
    if(DESK){cbtn.style.visibility='hidden';clogReveal();}
    else{cbtn.style.visibility=clog.style.visibility='hidden';chist.textContent='';HIST.forEach(hrow);chist.style.display=HIST.length?'block':'none';}
    ci.value=toNpc&&retryDraft?retryDraft.m:'';jx=jy=0;for(const k in keys)keys[k]=0;
    cbarPos();ci.focus({preventScroll:true});
    setTimeout(()=>{if(chatOn&&document.activeElement!==ci)ci.focus({preventScroll:true});cbarPos();},60);
    if(!DESK){setTimeout(cbarPos,350);setTimeout(cbarPos,800);}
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
  const pose=m=>{const p=OTH.get(m.id);if(p&&m.guitar&&!p.guitar)warmGuitar();if(p)Object.assign(p,{x:m.x,y:m.y,z:m.z,r:m.r,s:Math.max(0,m.s),dn:m.s<0?-m.s-1:-1,epoch:m.epoch,air:m.a,board:m.board,stance:m.stance,guitar:!!m.guitar});};
  let npill=null,nickRemaining=0,nickAt=0;
  const saveNick=v=>{myNick=v;try{localStorage.setItem('jl-nick',v);}catch{}};
  const hideNick=()=>{npill?.remove();npill=null;};
  const showNick=()=>{
    hideNick();nickRemaining=20000;nickAt=performance.now();
    npill=document.createElement('div');
    npill.style.cssText='position:absolute;left:50%;transform:translateX(-50%);z-index:26;background:silver;color:black;border:2px outset white;display:flex;align-items:center;gap:5px;padding:4px;font:13px Tahoma,Arial;max-width:94%';
    npill.innerHTML='<span>Name</span><input class="ni" placeholder="Enter name" maxlength="14" autocomplete="off" style="font:16px Arial;width:112px;height:28px;background:white;color:black;border:2px inset white;user-select:text;-webkit-user-select:text"><button>OK</button><button aria-label="Dismiss">×</button>';
    box.appendChild(npill);const ni=npill.querySelector('input'),go=()=>{
      const nick=ni.value.trim();
      if(nick&&nick===myNick)return hideNick();
      if(nick)send({t:'rename',nick});
    };
    ni.value=myNick;
    npill.querySelectorAll('button').forEach((b,i)=>{b.style.cssText='font:bold 14px Tahoma;color:black;background:silver;border:2px outset white;height:30px;min-width:30px';b.onclick=i?hideNick:go;});
    ni.onkeydown=e=>{if(e.key==='Enter')go();if(e.key==='Escape')hideNick();};
    ni.onfocus=()=>resetInput();
  };
  const guestTick=now=>{
    if(!npill)return;
    const typing=npill.contains(document.activeElement),hidden=RN||chatOn||dcb||gear==='board';
    npill.style.display=hidden?'none':'flex';
    const kb=typing&&vv?Math.max(0,box.getBoundingClientRect().bottom-vv.height-vv.offsetTop):0;
    npill.style.bottom='calc('+Math.max(kb+6,DESK?60:56)+'px + env(safe-area-inset-bottom))';
    if(!typing&&!hidden)nickRemaining-=Math.max(0,now-nickAt);
    nickAt=now;if(nickRemaining<=0)hideNick();
  };
  const beginGuest=()=>{try{myNick=localStorage.getItem('jl-nick')||'';}catch{}if(o.net){showNick();connect();}};
  const rename=document.createElement('button');rename.textContent='Name';rename.onclick=()=>{closeChat();showNick();};cbar.appendChild(rename);
  let chatLang=+(/^ru/i.test(o.lang||document.documentElement.lang||navigator.language));
  function refreshPrompt(){
    if(!chatOn||!toNpc)return;
    ci.placeholder=DESK?(chatLang?'JILROCK.EXE · Видно всем':'JILROCK.EXE · Public'):(chatLang?'JILROCK · Всем':'JILROCK · Public');
    cbarPos();
  }
  rename.style.cssText='background:silver;color:black;border:2px outset white;padding:2px;font:700 11px Archivo,sans-serif';
  for(const b of cbar.querySelectorAll('button')){
    Object.assign(b.style,{boxSizing:'border-box',flex:'none',display:'grid',placeItems:'center',
      padding:'0',margin:'0',width:DESK?'40px':'42px',height:DESK?'24px':'30px',
      lineHeight:'1',fontSize:b===rename?'11px':'15px'});
  }
  const sendChat=()=>{
    if(toNpc&&questionPending){
      answerStatus.textContent=chatLang?'Дождись ответа и отправь ещё раз':'Wait for the reply, then send again';
      cbarPos();return;
    }
    const v=ci.value.trim();
    if(!v){closeChat();return;}
    if(/[а-яё]/i.test(v))chatLang=1;else if(/[a-z]/i.test(v))chatLang=0;
    sendPose(true);
    if(!toNpc){send({t:'c',m:v});ci.value='';closeChat();return;}
    questionPending={t:'c',m:v,ai:1,look:(artNear&&artNear.w&&artNear.w.k)||null};
    ci.value='';answerStatus.textContent=chatLang?'Куратор отвечает…':'Waiting for the curator…';
    refreshPrompt();
    if(!send(questionPending))return finishQuestion({reason:'offline'});
    questionPendingTimer=setTimeout(()=>finishQuestion({reason:'timeout'}),14000);
    replyUntil=performance.now()+60000;
    closeChat(true);
  };
  const continueChat=()=>performance.now()<replyUntil&&NPC&&me.position.y<3&&Math.hypot(me.position.x-NPC.grp.position.x,me.position.z-NPC.grp.position.z)<8.5;
  const talkNow=()=>{if(LV&&!chatOn&&!npcResting&&!npcThinking&&!talkBtn.hidden&&performance.now()-npcLineAt>600){if(send({t:'poke',look:(artNear&&artNear.w&&artNear.w.k)||null})){npcThinking=true;clearTimeout(npcThinkT);npcThinkT=setTimeout(()=>{npcThinking=false;},4000);}}};
  cbtn.onclick = () => openChat(); cbar.querySelector('.cs').onclick = sendChat; cbar.querySelector('.cx').onclick = () => closeChat(); on(cv, 'pointerdown', () => { if (chatOn) closeChat(); });
  // Cancelling a touch pointerdown suppresses the send click on WebKit.
  on(cbar.querySelector('.cs'), 'mousedown', e => e.preventDefault());
  ci.addEventListener('keydown', e => { e.stopPropagation(); if(e.isComposing||e.repeat)return; if (e.key === 'Enter') sendChat(); else if (e.key === 'Escape') closeChat(); }); ci.addEventListener('keyup', e => e.stopPropagation()); ci.addEventListener('blur', () => setTimeout(() => { if (chatOn && !toNpc && document.activeElement !== ci) closeChat(); }, 400));

  const talk = openChat;
  const writeTag = () => openDlg('✎ Your tag on the wall', 'One word, up to 14 letters', 14, v => { let tok = ''; try { tok = localStorage.getItem('jl-tok') || ''; if (!tok) { tok = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', tok); } } catch (e) { tok = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36); } send({ t: 'tag', text: v, tok }); });

  /* ---------- run timer, best times board, ghosts of other runs, lost files ---------- */
  const tokOf = () => { let t = ''; try { t = localStorage.getItem('jl-tok') || ''; if (!t) { t = Math.random().toString(36).slice(2) + Date.now().toString(36); localStorage.setItem('jl-tok', t); } } catch (e) { t = tokOf.t || (tokOf.t = 'x' + Math.random().toString(36).slice(2) + Date.now().toString(36)); } return t; };
  const raw = m => { if (ws && ws.readyState === 1) ws.send(JSON.stringify(m)); }, fmt = ms => { const s2 = ms / 1000, m = Math.floor(s2 / 60); return String(m).padStart(2, '0') + ':' + (s2 - m * 60).toFixed(1).padStart(4, '0'); };
  let RN = null, LB = [], GH = [], myBest = 0, FN = 0, fmask = 0; try { myBest = +localStorage.getItem('jl-best:v2:'+routeId) || 0; fmask = +localStorage.getItem('jl-files') || 0; } catch (e) {}
  const hud = document.createElement('div'); Object.assign(hud.style, { position: 'absolute', right: 'calc(10px + env(safe-area-inset-right))', top: 'calc(52px + env(safe-area-inset-top))', zIndex: 3, pointerEvents: 'none', textAlign: 'right', font: "700 11px/1.4 'JetBrains Mono',monospace", color: '#fff', textShadow:'0 1px 2px rgba(0,0,80,.6)' }); hud.innerHTML = '<b style="color:#C8FF16;font-size:14px"></b><div></div><div style="font-size:10px;opacity:.85"></div>'; box.appendChild(hud);
  // Keep the online counter in its original slot, even off the course.
  const hudT=hud.firstChild,hudS=hud.children[1],hudO=hud.lastChild;
  const hudDraw=()=>{
    hudT.style.visibility=RN?'visible':'hidden';
    hudT.textContent=RN?fmt(RN.t*1000)+(LV?'':' · PRACTICE'):'\u00a0';
    hudS.style.visibility='hidden';
    hudS.textContent=myBest&&!RN?'\u00a0':'';
  };
  const lbC = document.createElement('canvas'); lbC.width = 512; lbC.height = 400; const lbT = new T.CanvasTexture(lbC); lbT.encoding = T.sRGBEncoding; lbT.anisotropy = ANI;
  const drawLb = () => { const c = lbC.getContext('2d'); c.fillStyle = '#10110E'; c.fillRect(0, 0, 512, 400); c.fillStyle = '#D6D6CB'; c.fillRect(5, 5, 502, 390); c.fillStyle = '#000660'; c.fillRect(10, 10, 492, 44); c.fillStyle = '#fff'; c.font = '800 24px Archivo, sans-serif'; c.textBaseline = 'middle'; c.fillText('▣ '+courseName()+' · BEST_TIMES.TXT', 22, 33);
    c.fillStyle = '#10110E'; if (!LB.length) { c.font = '700 22px Archivo, sans-serif'; c.fillText('NO ONE CLIMBED YET.', 26, 130); c.fillText('BE THE FIRST.', 26, 164); } else { c.font = "700 22px 'JetBrains Mono', monospace"; LB.slice(0, 10).forEach((r, i) => { const y = 82 + i * 31; if (i === 0) { c.fillStyle = '#C8FF16'; c.fillRect(14, y - 15, 484, 30); c.fillStyle = '#10110E'; } c.textAlign = 'left'; c.fillText(String(i + 1).padStart(2, ' ') + ' ' + r.n.slice(0, 19), 22, y); c.textAlign = 'right'; c.fillText(fmt(r.ms), 490, y); }); c.textAlign = 'left'; } lbT.needsUpdate = true; stC._r = LB.length ? fmt(LB[0].ms) : ''; drawStart(stC._r); };
  { const m = new T.Mesh(new T.PlaneGeometry(3.2, 2.5), new T.MeshBasicMaterial({ map: lbT })); m.position.set(-7.4, 3.1, -HZ + .04); sc.add(m); drawLb(); hudDraw(); }
  const clearGh = () => { GH.forEach((g, i) => dropOther('gh' + i)); GH = []; };
  const clockTimer=setInterval(()=>{if(alive&&LV&&!document.hidden)raw({t:'clock',sent:Date.now()});},30000);
  const pendingRuns=new Map(),boards={};let wasStart=false,lastPose='',lastSent=0;
  const switchRoute=id=>{
    if(id!=='A'||id===routeId)return;
    clearGh();buildCourse(id);dressLounge();LB=boards[id]||[];myBest=0;
    try{myBest=+localStorage.getItem('jl-best:v2:'+id)||0;}catch{}
    drawLb();hudDraw();
  };
  const sendPose=(sync=false)=>{
    const f=v=>Math.round(v*100)/100,p=me.position;
    const packet={t:'p',guitar:gear==='guitar',x:f(p.x),y:f(p.y),z:f(p.z),r:f(me.rotation.y),s:dance>=0?-(dance+1):f(spd),a:air||falling?1:0};
    if(gear==='board')encodeBoard(packet,f,skate);
    const key=JSON.stringify(packet),now=performance.now();
    if(!sync&&key===lastPose&&now-lastSent<2000)return;
    lastPose=key;lastSent=now;raw({...packet,sync});
  };
  const startRun=()=>{
    releaseGear();switchRoute(nextRoute);RN={start:performance.now(),online:LV,t:0,acc:0,p:[]};clearGh();
    if(LV){sendPose(true);raw({t:'rs'});}
    hudDraw();hint.hidden=true;
  };
  const abortRun=()=>{if(!RN)return;raw({t:'cancel'});RN=null;clearGh();resetInput();hudDraw();note('RUN ENDED · CROSS START TO RETRY');};
  const finishRun=()=>{
    if(RN.id&&LV){sendPose(true);pendingRuns.set(RN.id,routeId);raw({t:'rf',id:RN.id,tok:tokOf(),p:RN.p});}
    else note('PRACTICE '+fmt(RN.t*1000));
    RN=null;clearGh();hudDraw();
  };
  const onGhosts = list => { if (!RN || !proto) return; clearGh(); list.forEach((g, i) => { if (!g.p || g.p.length < 10) return; const id = 'gh' + GH.length; addOther({ id, nick: (g.n === 'you' ? 'your best' : g.n) + ' ' + fmt(g.ms), hue: 0, x: RS.x, y: RS.y, z: RS.z, r: 0, s: 0 }); const p = OTH.get(id); if (!p) return;
      const mat = new T.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .26, skinning: true, depthWrite: false }); p.grp.traverse(m => { if (m.isSkinnedMesh) m.material = mat; else if (m.isSprite && m !== p.bub) m.material.opacity = .5; }); GH.push({ p: g.p, n: g.p.length / 5 }); }); };
  const runTick=dt=>{
    const mp=me.position,inside=!air&&Math.abs(mp.y-RS.y)<.08&&Math.abs(mp.x-RS.x)<.75&&Math.abs(mp.z-RS.z)<.75;
    if(!wallNear&&mp.y>8)wakeWall();
    if(!LV)nextRoute=calendar();
    if(!RN&&!air&&!falling&&mp.y<.1)switchRoute(nextRoute);
    if(inside&&!wasStart&&!RN)startRun();wasStart=inside;
    if(!RN)return;
    if(falling||(!air&&mp.y<.1))return abortRun();
    RN.t=(performance.now()-RN.start)/1000;if(RN.t-RN.acc>=.2){RN.acc=RN.t-RN.t%.2; hudDraw(); if (RN.p.length < 6000) RN.p.push(Math.round((fork.inside?fork.x:mp.x)*10), Math.round(mp.y * 10), Math.round((fork.inside?fork.z:mp.z)*10), Math.round(me.rotation.y * 10), air ? 1 : 0); }
    GH.forEach((g, i) => { const p = OTH.get('gh' + i); if (!p) return; const f = RN.t / .2, i0 = Math.min(g.n - 1, Math.floor(f)), i1 = Math.min(g.n - 1, i0 + 1), u = f - i0, Q = g.p, a = i0 * 5, b = i1 * 5; p.x = (Q[a] + (Q[b] - Q[a]) * u) / 10; p.y = (Q[a + 1] + (Q[b + 1] - Q[a + 1]) * u) / 10; p.z = (Q[a + 2] + (Q[b + 2] - Q[a + 2]) * u) / 10; p.r = Q[a + 3] / 10; p.air = Q[a + 4]; p.s = i1 === i0 ? 0 : Math.hypot(Q[b] - Q[a], Q[b + 2] - Q[a + 2]) / 2; });
    if(!air&&Math.abs(mp.y-15)<.08&&Math.abs(mp.x-exitX(routeId))<=4.5&&Math.abs(mp.z+31.6)<=1.7) finishRun(); };

  /* ---------- input ---------- */
  const PMIN = -1.3, PMAX = 1.45; /* look almost straight up / down; orbit itself stops at -.12 so the camera never sinks into the floor */
  let jx = 0, jy = 0, yaw = 0, pitch = .2, mvId = null, lkId = null, mo = null, lk = null; const keys = {};
  const ray = new T.Raycaster(), v2 = new T.Vector2();
  const saveData=!!navigator.connection?.saveData,eligible=new Map(),sight=new T.Raycaster(),eye=new T.Vector3(),toward=new T.Vector3();
  const sightHits=[],cameraHits=[];
  const clearRay=(x,y,z,skip)=>{
    eye.copy(me.position);eye.y+=1.45;toward.set(x,y,z).sub(eye);sight.far=toward.length()-.08;sight.set(eye,toward.normalize());
    sightHits.length=0;return !sight.intersectObjects(SOLID,true,sightHits).some(hit=>{if(skip)for(let m=hit.object;m;m=m.parent)if(m===skip)return false;return true;}); // nested outlines of the target do not hide it
  };
  let nextSight=0,sightRoom;
  const screenOK=a=>{
    if(a.sightStamp===nextSight)return a.inSight;
    a.sightStamp=nextSight;
    const m=a.m,p=m.position,r=m.rotation.y;
    return a.inSight=m.visible&&!!a.room===!!PR?.inside&&(me.position.x-p.x)*Math.sin(r)+(me.position.z-p.z)*Math.cos(r)>0&&clearRay(p.x,p.y,p.z);
  };
  // Dwell belongs to one artwork. Start over after movement, changing focus
  // or interrupting the view. Camera pitch matters even when yaw is unchanged.
  const filmCentre=new T.Vector3();
  let watchedArt=null,watchSince=0;
  const watchingFilm=(moving)=>{
    if(moving||spd>.12||air||falling||me.position.y>=2||!tools.hidden||
       !cur?.paired||!cur.mesh.visible||(cur.v.paused&&cur.v!==pausedPlate)||!screenOK(cur.art))return false;
    const p=cur.art.m.position,dx=p.x-me.position.x,dz=p.z-me.position.z;
    const range=Math.hypot(dx,dz),held=watchedArt===cur.art;
    if(range>(held?4.65:4.4)||adist(cur.art)>3.4||
       -Math.sin(yaw)*dx-Math.cos(yaw)*dz<(held?.87:.91)*range)return false;
    cam.updateMatrixWorld();
    filmCentre.copy(p).project(cam);
    return filmCentre.z>=-1&&filmCentre.z<=1&&Math.abs(filmCentre.x)<(held?.62:.55)&&
      Math.abs(filmCentre.y)<(held?.72:.64);
  };
  const choose=moving=>{
    eligible.clear();
    if(fork.inside&&!air&&Math.abs(me.position.x-fileX)<3.5){
      if(me.position.z<.5&&Math.cos(yaw)>.53&&Math.abs(me.position.x-fileX)<2.56)return 'retryFile';
      if(me.position.z>1&&Math.cos(yaw)<-.1)return 'backFile';
    }
    if(RN||fork.inside||posing||photoOpen)return null;
    if(gear)return gear==='guitar'?'return':'dismount';
    if(PR?.inside)return null;if(seat)return 'sofa';
    if(gearRoot&&!air&&!falling&&!pendingSeat&&me.position.y<.3){
      const close=g=>{const [x,z]=g===stand?guitarCenter:boardCenter;return Math.hypot(x-me.position.x,z-me.position.z)<1.85};
      if(gearReady&&secIn&&close(stand)&&(!o.net||LV)&&!guitarOwner&&!guitarWait)return 'guitar';
      if(!secIn&&close(boardStand))return 'board';
    }
    if(secIn)return null;
    const add=(k,x,y,z,reach)=>{
      const dx=x-me.position.x,dz=z-me.position.z,d=Math.hypot(dx,dz),dot=d<.01?1:-(Math.sin(yaw)*dx+Math.cos(yaw)*dz)/d;
      if(d<=reach&&dot>=0&&clearRay(x,y,z,k==='player'?mpGroup:null))eligible.set(k,.6*dot+.4*(1-d/reach));
    };
    if(LV&&NPC&&me.position.y<2){
      const {x,z}=NPC.grp.position,d=Math.hypot(x-me.position.x,z-me.position.z);
      if((d<=(!talkBtn.hidden?4.9:4.5)||continueChat())&&clearRay(x,1.3,z))eligible.set('npc',0);
    }
    if(watchingFilm(moving))return 'compare';
    if(me.position.y>14.7&&me.position.z< -29.8&&LV)add('tag',exitX(routeId),15.65,-32.49,5.5);
    if(me.position.y<2){
      
      if(me.position.y<.1){add('sofa',11.6,.8,18.82,2.1);add('wing',sideSeat.x,.8,sideSeat.z,2.1);add('booth',studioX+.32,1.25,studioZ-.86,2.40);}
      add('player',PLX,1.4,PLZ,5.5);add('contact',0,3.2,-HZ+.03,5.5);
    }
    const best=[...eligible].filter(([key])=>key!=='npc').sort((a,b)=>b[1]-a[1])[0];
    return best?(eligible.has(near)&&best[1]-eligible.get(near)<=.08?near:best[0]):null;
  };
  const tap = e => { const r = cv.getBoundingClientRect(); v2.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(v2, cam); ray.far = 30;
    const hits=ray.intersectObjects([contact,mpGroup,sofaMesh,wing,boothMesh,wallTerminal,...(NPC?[NPC.grp]:[]),...SOLID,...P.map(a=>a.m)],true);
    const h=hits.find(h=>!h.object.isSprite&&h.object.visible);if(!h)return;
    const belongs=o=>{for(let m=h.object;m;m=m.parent)if(m===o)return true;return false;};
    if(saveData&&artNear&&belongs(artNear.m)){cur=slotFor(artNear);gv=cur.v;gv.play().catch(()=>{});return;}
    if(RN)return;
    const key=belongs(contact)?'contact':belongs(mpGroup)?'player':belongs(sofaMesh)?'sofa':belongs(wing)?'wing':belongs(boothMesh)?'booth':belongs(wallTerminal)?'tag':NPC&&belongs(NPC.grp)?'npc':null;
    if(key==='npc')return talkNow();
    if(key&&eligible.has(key)){const old=near;near=key;btn.click();near=old;}
  };
  const endLook = () => {
    lkId=null; lk=null; cv.style.cursor='';
    if(document.pointerLockElement===cv)document.exitPointerLock();
  };
  on(cv, 'pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {}
    const r = cv.getBoundingClientRect(), left = e.pointerType !== 'mouse' && e.clientX - r.left < r.width * .5;
    const d = { x: e.clientX, y: e.clientY, t: performance.now(), far: 0 };
    if (left && mvId === null) { mvId = e.pointerId; mo = d; joy.classList.add('on'); joy.style.left = e.clientX + 'px'; joy.style.top = e.clientY + 'px'; knob.style.transform = ''; }
    else if (lkId === null) { lkId = e.pointerId; lk = d; lk.px = e.clientX; lk.py = e.clientY; if (e.pointerType === 'mouse') {
      cv.style.cursor = 'none';
      if(ready && cv.requestPointerLock) {
        try { cv.requestPointerLock()?.catch(()=>{}); } catch {}
      }
    } } });
  on(cv, 'pointermove', e => { if (e.pointerId === mvId) { let dx = (e.clientX - mo.x) / 48, dy = (e.clientY - mo.y) / 48; const m = Math.hypot(dx, dy); mo.far = Math.max(mo.far, m * 48); if (m > 1) { dx /= m; dy /= m; } jx = dx; jy = dy; knob.style.transform = `translate(${dx * 30}px,${dy * 30}px)`; }
    else if (e.pointerId === lkId) {
      const mouse=e.pointerType==='mouse', relative=mouse && document.pointerLockElement===cv;
      lk.relative=relative;
      const dx=relative?e.movementX:e.clientX-lk.px, dy=relative?e.movementY:e.clientY-lk.py;
      const ms=mouse ? .68 : 1;
      yaw-=dx*.0062*ms; pitch=Math.max(PMIN,Math.min(PMAX,pitch+dy*.0045*ms));
      lookAt=performance.now(); lk.px=e.clientX; lk.py=e.clientY;
      lk.far=relative?lk.far+Math.abs(dx)+Math.abs(dy):Math.max(lk.far,Math.hypot(e.clientX-lk.x,e.clientY-lk.y));
      if(lk.far>4){
        const r=cv.getBoundingClientRect(), edge=mouse?10:28;
        lk.edge=relative?0:e.clientX<=r.left+edge && dx<=0?-1:e.clientX>=r.right-edge && dx>=0?1:0;
      }
    } });
  const up = e => { let d = null; if (e.pointerId === mvId) { d = mo; mvId = null; jx = jy = 0; joy.classList.remove('on'); joy.style.left = joy.style.top = ''; knob.style.transform = ''; } else if (e.pointerId === lkId) { if(e.type==='lostpointercapture' && document.pointerLockElement===cv)return; d=lk; endLook(); } if (d && e.type === 'pointerup' && d.far < 9 && performance.now() - d.t < 350) tap(e); };
  on(cv, 'pointerup', up); on(cv, 'pointercancel', up); on(cv, 'lostpointercapture', up); on(window, 'pointerup', up); on(window, 'pointercancel', up);
  const relAll = () => { if (mvId !== null) { mvId = null; jx = jy = 0; joy.classList.remove('on'); joy.style.left = joy.style.top = ''; knob.style.transform = ''; } endLook(); };
  const tchk = e => { if (![...e.touches].some(t => t.target === cv)) relAll(); }; on(window, 'touchend', tchk, { passive: true }); on(window, 'touchcancel', tchk, { passive: true }); on(window, 'blur', relAll); on(document, 'visibilitychange', relAll);
  { let okF = true; try { const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d', { willReadFrequently: true }); x.font = '18px sans-serif'; x.fillStyle = '#000'; x.textBaseline = 'top'; x.fillText(String.fromCodePoint(127468, 127466), 0, 2); const p = x.getImageData(0, 0, 24, 24).data; okF = false; for (let k = 0; k < p.length; k += 4) if (p[k + 3] > 80 && (Math.abs(p[k] - p[k + 1]) > 40 || Math.abs(p[k + 1] - p[k + 2]) > 40)) { okF = true; break; } } catch (e) {}
    if ((!okF || window.JL_FLAGS) && window.FontFace) new FontFace('JLFlags', 'url(' + o.base + 'flags.woff2)' + (mirror?', url('+mirror+'flags.woff2)':''), { unicodeRange: 'U+1F1E6-1F1FF' }).load().then(f => { if (!alive) return; document.fonts.add(f); FLF = 'JLFlags, '; for (const el of [clog, chist, hud]) el.style.fontFamily = 'JLFlags, Archivo, sans-serif';
      if (me._q) { disposeLabel(me._tag); me._tag = label(nk(me._q), '#fff'); me.add(me._tag); } OTH.forEach(p => { if (p.q && p.tag) { disposeLabel(p.tag); p.tag = label(nk(p.q), '#fff'); p.grp.add(p.tag); } }); }).catch(() => {}); }
  const kk = e => /^Key[A-Z]$/.test(e.code || '') ? e.code.slice(3).toLowerCase() : (e.key || '').toLowerCase();
  // One disclosure in the window title, shared by mouse and touch.
  on(box,'contextmenu',e=>e.preventDefault());
  const menuButton=document.createElement('button'),tools=document.createElement('div');
  menuButton.className='jl-menu-button';
  menuButton.type='button';
  menuButton.setAttribute('aria-controls','jl-gallery-options');
  menuButton.setAttribute('aria-expanded','false');
  const originalTitle=gt?.firstChild;
  menuButton.textContent=originalTitle?.textContent.trim()||'▣ GALLERY.EXE';
  if(originalTitle)originalTitle.replaceWith(menuButton);
  tools.id='jl-gallery-options';tools.hidden=true;
  tools.setAttribute('role','group');tools.setAttribute('aria-label','Gallery options');
  box.appendChild(tools);
  const menuStyle=document.createElement('style');
  tools.appendChild(menuStyle);
  menuStyle.textContent=`
    .g3 .jl-menu-button{display:flex;align-items:center;gap:8px;font:800 15px Archivo,Arial,sans-serif;font-stretch:85%;height:34px;border:0;padding:0 9px 0 0;background:transparent;color:#10110e;cursor:pointer;touch-action:manipulation}
    .g3 .jl-menu-button:after{content:'';border:5px solid transparent;border-top:6px solid currentColor;margin-top:6px}
    .g3 .jl-menu-button[aria-expanded=true]:after{border-color:transparent transparent currentColor;margin:0 0 6px}
    .g3 .jl-menu-button[aria-expanded=true]{background:#bcbcb1}
    .g3>.jl-menu-button{position:absolute;z-index:5;left:calc(8px + env(safe-area-inset-left));top:calc(8px + env(safe-area-inset-top));padding:0 8px;background:#d6d6cb;border:1px solid #10110e}
    #jl-gallery-options{position:absolute;left:calc(6px + env(safe-area-inset-left));top:calc(43px + env(safe-area-inset-top));width:min(210px,94%);max-height:calc(100% - 52px - env(safe-area-inset-top) - env(safe-area-inset-bottom));overflow:auto;overscroll-behavior:contain;box-sizing:border-box;z-index:24;background:#d6d6cb;border:1.5px solid #10110e;padding:5px;box-shadow:inset -2px -2px #8f8f85,inset 2px 2px white,3px 3px #10110e;color:#10110e;font:750 14px/1.2 Archivo,Arial,sans-serif;font-stretch:85%}
    #jl-gallery-options [hidden],#jl-gallery-options[hidden]{display:none!important}
    #jl-gallery-options button{width:100%;display:flex;align-items:center;gap:12px;height:42px;box-sizing:border-box;border:0;border-radius:0;background:transparent;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;padding:0 9px}
    #jl-gallery-options button:is(:hover,:focus-visible,:active,[aria-expanded=true]){background:#060960;color:#fff;outline:none}
    #jl-gallery-options svg{height:16px;width:16px;fill:currentColor}
    #jl-gallery-options small{margin-left:auto;font:bold 12px monospace}
    #jl-gallery-options hr{height:2px;background:linear-gradient(#95958b 50%,#fff 50%);margin:4px 5px;border:0}
    #jl-gallery-options .jl-bindings{padding:6px 9px;font:600 13px/1.65 Archivo,Arial,sans-serif;background:#eeeee4;box-shadow:inset 1px 1px #949487}
    #jl-gallery-options .jl-bindings div{display:flex;justify-content:space-between}
    #jl-gallery-options input{display:block;appearance:none;-webkit-appearance:none;box-sizing:border-box;width:calc(100% - 24px);height:32px;background:transparent;cursor:pointer;margin:0 12px 4px;padding:0;border:none;touch-action:none}
    #jl-gallery-options input::-webkit-slider-runnable-track{background:#a9a99e;height:5px;box-shadow:inset 1px 1px #222,1px 1px white}
    #jl-gallery-options input::-moz-range-track{background:#a9a99e;height:5px;box-shadow:inset 1px 1px #222,1px 1px white}
    #jl-gallery-options input::-webkit-slider-thumb{-webkit-appearance:none;margin-top:-7px;width:12px;height:19px;border:1px solid #10110e;background:#eeeee4;box-shadow:inset -2px -2px #989890}
    #jl-gallery-options input::-moz-range-thumb{width:12px;height:19px;border-radius:0;border:1px solid #10110e;background:#eeeee4;box-shadow:inset -2px -2px #989890}
  `;
  const tool=(text,action,path)=>{
    const b=document.createElement('button');b.type='button';
    b.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16"><path fill-rule="evenodd" d="'+path+'"/></svg>';
    b.append(text);b.onclick=action;tools.appendChild(b);return b;
  };
  const viewPath='M7 0H9V3H11V4H13V7H16V9H13V12H11V13H9V16H7V13H5V12H3V9H0V7H3V4H5V3H7ZM5 5V11H11V5Z M7 7H9V9H7Z';
  const resetView=tool('Reset view',()=>{camZt=1;pitch=.2;yaw=me.rotation.y-Math.PI;setOptions(false);},viewPath);
  const controls=tool('Controls',()=>setControls(bindings.hidden),'M3 2H5V1H11V2H13V7H11V8H9V11H6V8H8V6H10V4H6V6H3ZM6 13H9V16H6Z');
  const bindings=document.createElement('div');bindings.className='jl-bindings';bindings.id='jl-bindings';
  controls.setAttribute('aria-controls',bindings.id);
  const tips=DESK?[['Move','WASD'],['Look','Drag'],['Jump','Space'],['Interact','E'],['Before','Hold E'],['Talk','T'],['Dance','F'],['Chat','Enter']]:
    [['Move','Left stick'],['Look','Swipe right side'],['Jump','Tap Jump'],['Interact','Tap prompt'],['Dance','Tap Dance']];
  for(const [name,key] of tips){
    const row=document.createElement('div'),value=document.createElement('b');
    value.textContent=key;row.append(name,value);bindings.appendChild(row);
  }
  tools.append(bindings,document.createElement('hr'));
  const mute=tool('Sound',()=>armSound(!musicOn),'M0 5H3V4H5V2H7V14H5V12H3V11H0ZM9 5H11V11H9ZM12 3H14V5H15V11H14V13H12V11H13V5H12Z');
  const soundState=document.createElement('small');soundState.textContent='OFF';mute.append(soundState);
  mute.setAttribute('aria-label','Sound');mute.setAttribute('aria-pressed','false');
  const volume=document.createElement('input');volume.type='range';volume.min=0;volume.max=100;volume.value=55;volume.setAttribute('aria-label','Personal volume');volume.hidden=true;
  tools.append(volume);
  function setControls(open){
    bindings.hidden=!open;controls.setAttribute('aria-expanded',String(open));
  }
  setControls(false);
  function setOptions(open,keyboard=false){
    tools.hidden=!open;menuButton.setAttribute('aria-expanded',String(open));
    if(open){
      resetInput();
      if(keyboard)resetView.focus({preventScroll:true});
    }else{
      setControls(false);tools.scrollTop=0;
      // Return Space and Enter to the game as soon as the menu closes.
      if(tools.contains(document.activeElement)||document.activeElement===menuButton)document.activeElement.blur();
    }
  }
  menuButton.onclick=e=>setOptions(tools.hidden,e.detail===0);
  const outsideOptions=e=>{
    if(!tools.hidden&&!tools.contains(e.target)&&!menuButton.contains(e.target))setOptions(false);
  };
  on(document,'pointerdown',outsideOptions,true);
  on(document,'focusin',outsideOptions,true);
  on(window,'blur',()=>setOptions(false));
  on(window,'keydown',e=>{
    if(e.key==='Escape'&&!tools.hidden){
      e.preventDefault();e.stopImmediatePropagation();setOptions(false);
    }
  },true);
  on(menuButton,'keydown',e=>{
    if(e.key==='ArrowDown'){e.preventDefault();setOptions(true,true);}
    if(['ArrowDown','Enter',' '].includes(e.key))e.stopPropagation();
  });
  on(tools,'keydown',e=>{
    e.stopPropagation();
    if(e.key==='?'){e.preventDefault();setOptions(false);return;}
    if(e.target===volume)return;
    if(e.key==='ArrowUp'||e.key==='ArrowDown'){
      e.preventDefault();
      const list=[...tools.querySelectorAll('button:not([hidden])')];
      list[(list.indexOf(e.target)+(e.key==='ArrowUp'?-1:1)+list.length)%list.length].focus();
    }
  });
  // Three frames from the live WebGL canvas. Nothing is sent to the server.
  let burst=null,photoOpen=false;
  // One live lens in the booth. The shutter is local to each visitor.
  const portraits={people:[]},portraitCam=new T.PerspectiveCamera(30,1,.1,70);
  let portraitData=null,portraitLoad=null,posing=false,boothPending=false;
  let boothWait=0,photoTarget=null,shootPending=false;
  const portraitAspect=1.18,photoClock=()=>Date.now()+(LV?skew:0);
  boothMesh.userData.noOcl=1;
  const photoStage=document.createElement('div');
  photoStage.style.cssText='display:none;position:absolute;inset:0;z-index:32;overflow:hidden;font:bold 14px Tahoma,Arial;color:#10110e;touch-action:none;user-select:none';
  photoStage.innerHTML='<div style="position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);box-shadow:0 0 0 2px black,0 0 0 7px #cdcdc4,0 0 0 9px #111,0 0 0 200vw #111130"><div style="position:absolute;bottom:100%;left:-7px;right:-7px;height:32px;margin-bottom:5px;background:navy;border:4px solid #cdcdc4;outline:2px solid #111;color:white;display:flex;align-items:center;box-sizing:border-box;padding-left:5px">▣ PHOTO.EXE<span style="font:bold 12px monospace;color:#c8ff16;margin-left:auto"></span><button type="button" aria-label="Leave booth" style="margin-left:8px;width:34px;height:24px">×</button></div><div style="position:absolute;top:100%;left:-7px;right:-7px;margin-top:4px;background:#cdcdc4;outline:2px solid #111;display:flex;padding:6px;gap:6px"><button type="button" style="flex:1;height:40px"></button><button type="button" style="flex:1;height:40px;background:#c8ff16"></button></div><canvas style="display:block;width:100%;height:100%;pointer-events:none"></canvas></div>';
  photoStage.className='jl-studio';
  const photoStyle=document.createElement('style');
  photoStyle.textContent='.jl-posing > :not(canvas):not(.jl-studio){visibility:hidden!important}.jl-posing>.jl-studio{visibility:visible!important}';
  box.append(photoStage,photoStyle);
  const aperture=photoStage.firstChild,photoCount=aperture.querySelector('span'),names=aperture.querySelector('canvas');
  const [photoExit,photoDance,photoTake]=aperture.querySelectorAll('button');
  photoDance.textContent=DESK?'[F] DANCE':'DANCE';
  const photoJump=photoDance.cloneNode();
  photoJump.textContent='JUMP';
  if(!DESK)photoDance.after(photoJump);
  for(const b of [photoExit,photoDance,photoJump,photoTake]){
    b.style.cssText+=';color:#10110e;font:bold 13px Tahoma,Arial;padding:0;cursor:pointer;touch-action:manipulation;border:2px outset white;border-radius:0';
    if(b!==photoTake)b.style.background='#d3d3cb';
  }
  photoTake.textContent=DESK?'[E] SHOOT':'SHOOT';
  const photoID=()=>LV?me._id:'solo';
  function loadPortraits(){
    if(!portraitLoad)portraitLoad=fileData(o.base+'photo_poses.json').then(r=>{if(!r.ok)throw Error();return r.json();})
      .then(data=>{portraitData=data;return true;}).catch(()=>{portraitLoad=null;return false;});
    return portraitLoad;
  }
  function studioRequest(op){
    if(LV){raw({t:'booth',op,live:true,free:true});return;}
    if(op==='leave')return syncPortrait({people:[],at:0});
    if(op==='enter')return syncPortrait({people:[{id:'solo',pose:0,live:true}],at:0});
  }
  function enterStudio(){
    if(boothPending||posing||seat||pendingSeat||falling||air||chatOn||RN||gear||photoOpen||burst||!ready||near!=='booth')return;
    boothPending=true;
    resetInput();if(locked)document.exitPointerLock();stopDance();dWant=false;
    if(LV)sendPose(true);
    boothWait=setTimeout(()=>{if(boothPending){boothPending=false;note('TRY AGAIN');studioRequest('leave');}},5000);
    studioRequest('enter');
  }
  function stopPortrait(){
    clearTimeout(boothWait);boothPending=false;
    if(!posing)return;
    posing=false;shootPending=false;stopDance();box.classList.remove('jl-posing');photoStage.style.display='none';resetInput();
    if(!photoOpen&&burst?.kind==='studio'){burst=null;}
    // Leave exactly where the shutter caught us, including a jump in progress.
    vx=vz=spd=0;
    if(LV)sendPose(true);
    if(photoTarget){photoTarget.dispose();photoTarget=null;}
  }
  function leaveStudio(){
    if(!posing&&!boothPending)return;
    studioRequest('leave');stopPortrait();
  }
  function syncPortrait(m){
    const self=m.people.some(a=>a.id===photoID());
    portraits.people=m.people;

    if(!self){if(posing)stopPortrait();return;}
    if(!posing){
      if(!boothPending)return;
      clearTimeout(boothWait);boothPending=false;posing=true;
      box.classList.add('jl-posing');photoStage.style.display='block';resetInput();vx=vz=spd=0;
      enterFrame();
      if(LV)sendPose(true);
      if(locked)document.exitPointerLock();
    }
  }
  photoExit.onclick=leaveStudio;
  photoJump.onpointerdown=e=>{e.preventDefault();if(posing&&!burst)jump();};
  photoDance.onclick=()=>{if(posing&&!burst)startDance();};
  photoTake.onclick=()=>{if(posing&&!burst)shootPending=true;};

  const shotW=1062,shotH=900;
  names.width=shotW;names.height=shotH;
  // Camera faces -Z. Bound only the floor footprint, using the same projection
  // for the preview, the exported picture and name positions.
  const markX=studioX+.09,lensZ=studioZ+1.62,lensY=1.365;
  const farMark=15.55,nearMark=17.39,lensSlope=.46;
  const frameWidth=z=>(lensZ-z)*lensSlope*portraitAspect-.57;
  function enterFrame(){
    // Only the arriving visitor steps in. Leave everyone already posing alone.
    const p=me.position;
    const others=portraits.people.filter(a=>a.id!==photoID()).map(a=>OTH.get(a.id)?.grp.position).filter(Boolean);
    const clear=x=>others.every(q=>Math.hypot(q.x-x,q.z-p.z)>.72);
    p.z=Math.min(nearMark,Math.max(farMark,p.z));
    const span=frameWidth(p.z);
    p.x=Math.max(markX-span,Math.min(markX+span,p.x));
    if(!clear(p.x))p.x=[markX,markX-.94,markX+.94,-span+markX,span+markX].find(clear)??p.x;
    manualTurn=false;me.rotation.y=lensHeading();
  }
  const lensHeading=()=>Math.atan2(markX-me.position.x,lensZ-me.position.z);
  function moveInFrame(){
    const self=portraits.people.find(a=>a.id===photoID());
    if(self&&!self.live){self.live=true;studioRequest('move');}
    if(dance>=0||dWant)stopDance();
  }
  // Drag on the left to walk, on the right to turn. A second finger is
  // independent, so the shutter and jump stay available while moving.
  const photoStick=joy.cloneNode(true);
  photoStick.hidden=false;photoStick.style.pointerEvents='none';
  photoStage.append(photoStick);
  let walkFinger=null,spinFinger=null,manualTurn=false;
  function resetFrameInput(){
    walkFinger=spinFinger=null;photoStick.classList.remove('on');
  }
  on(photoStage,'pointerdown',e=>{
    if(!posing||photoOpen||e.target.closest('button')||e.button!==0)return;
    const r=photoStage.getBoundingClientRect();
    if(e.pointerType!=='mouse'&&e.clientX<r.left+r.width/2&&!walkFinger){
      walkFinger={id:e.pointerId,x:e.clientX,y:e.clientY};
      Object.assign(photoStick.style,{left:e.clientX+'px',top:e.clientY+'px'});
      photoStick.firstElementChild.style.transform='';photoStick.classList.add('on');
    }else if(!spinFinger)spinFinger={id:e.pointerId,x:e.clientX,start:e.clientX};
    else return;
    e.preventDefault();photoStage.setPointerCapture(e.pointerId);
  });
  on(photoStage,'pointermove',e=>{
    if(e.pointerId===walkFinger?.id){
      const dx=e.clientX-walkFinger.x,dy=e.clientY-walkFinger.y,d=Math.max(44,Math.hypot(dx,dy));
      jx=dx/d;jy=dy/d;
      photoStick.firstElementChild.style.transform='translate('+jx*28+'px,'+jy*28+'px)';
    }else if(e.pointerId===spinFinger?.id){
      if(Math.abs(e.clientX-spinFinger.start)>3)manualTurn=true;
      me.rotation.y+=(e.clientX-spinFinger.x)*.012;
      spinFinger.x=e.clientX;
    }
  });
  for(const type of ['pointerup','lostpointercapture','pointercancel'])on(photoStage,type,e=>{
    if(e.pointerId===walkFinger?.id){walkFinger=null;jx=jy=0;photoStick.classList.remove('on');}
    if(e.pointerId===spinFinger?.id){
      const delta=me.rotation.y-lensHeading();
      if(Math.abs(e.clientX-spinFinger.start)<4||Math.cos(delta)>.92)manualTurn=false;
      spinFinger=null;
    }
  });
  function portraitTick(){
    const group=portraits.people;
    for(let i=0;i<group.length;i++){
      const a=group[i],self=a.id===photoID(),other=self?null:OTH.get(a.id);
      if(self&&!posing||!self&&!other)continue;
      const actor=self?me:other.grp;
      actor.visible=true;
    }
  }
  let lastLabels='';
  function labelPortrait(people){
    const list=[];
    for(const {id} of people){
      const self=id===photoID(),other=OTH.get(id);
      const p=(self?me:other?.grp)?.position;
      if(!p)continue;
      const q=self?me._q:other?.q;
      const name=q?nk(q):(me._nick||myNick||'GUEST');
      const scale=shotH/(2*lensSlope*Math.max(1,lensZ-p.z));
      const x=Math.round(shotW/2+(p.x-markX)*scale);
      const y=Math.max(42,Math.round(shotH/2-(p.y+1.99-lensY)*scale));
      list.push({name,x,y});
    }
    const key=FLF+JSON.stringify(list);
    if(key===lastLabels)return;
    lastLabels=key;
    const c=names.getContext('2d');
    c.clearRect(0,0,shotW,shotH);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.fillStyle='#fff';c.strokeStyle='#10110e';c.lineWidth=8;
    c.font='900 41px '+FLF+'Archivo,Arial,sans-serif';
    // Stack only colliding tags, even when two players swap sides.
    const drawn=[];
    for(const item of list.sort((a,b)=>b.y-a.y)){
      const w=Math.min(list.length>1?300:440,Math.ceil(c.measureText(item.name).width));
      const x=Math.max(w/2+14,Math.min(shotW-w/2-14,item.x));
      const crowded=y=>drawn.some(n=>Math.abs(x-n.x)<(w+n.w)/2+16&&Math.abs(y-n.y)<54);
      let y=item.y;
      while(y>40&&crowded(y))y-=54;
      if(y<40){y=item.y;while(crowded(y))y+=54;}
      drawn.push({x,y,w});
      c.strokeText(item.name,x,y,w);c.fillText(item.name,x,y,w);
    }
  }
  function drawPortrait(people,scale,aspect){
    portraitCam.aspect=aspect;
    portraitCam.fov=2*Math.atan(lensSlope*scale)*180/Math.PI;
    portraitCam.position.set(markX,lensY,lensZ);
    portraitCam.lookAt(markX,lensY,lensZ-1);portraitCam.updateProjectionMatrix();
    const hidden=[],solid=[];
    const hide=m=>{if(m?.visible){hidden.push(m);m.visible=false;}};
    try{
      hide(boothMesh);hide(NPC?.grp);GL.m.forEach(hide);
      OTH.forEach((p,id)=>{if(!people.some(a=>a.id===id))hide(p.grp);});
      for(const {id} of people){
        // Only the nameplate is redrawn, to keep names inside the print.
        hide(id===photoID()?me._tag:OTH.get(id)?.tag);
      }
      if(!wireOn)WG.forEach(g=>g.m.forEach(m=>{
        const mt=m.material;
        for(const q of Array.isArray(mt)?mt:[mt])if(q?.wireframe){solid.push(q);q.wireframe=false;}
      }));
      rd.render(sc,portraitCam);
    }finally{
      for(const m of hidden)m.visible=true;
      for(const q of solid)q.wireframe=true;
    }
  }
  function renderPortrait(){
    const w=cv.clientWidth,h=cv.clientHeight,crop=Math.min((w-38)/portraitAspect,h-144,530);
    const cssW=Math.round(crop*portraitAspect)+'px',cssH=Math.round(crop)+'px';
    if(aperture.style.width!==cssW||aperture.style.height!==cssH){aperture.style.width=cssW;aperture.style.height=cssH;}
    const people=portraits.people;
    labelPortrait(people);
    drawPortrait(people,h/crop,w/h);
    const count=DESK?(crop>356?'WASD MOVE   ·   SPACE JUMP   ·   DRAG TO TURN':'WASD · SPACE'):(crop>192?'← MOVE  ·  TURN →':'');
    if(photoCount.textContent!==count)photoCount.textContent=count;
    if(shootPending&&!photoOpen){
      shootPending=false;
      const W=shotW,H=shotH;
      if(!photoTarget){
        const Target=rd.capabilities.isWebGL2&&!WEAK&&T.WebGLMultisampleRenderTarget||T.WebGLRenderTarget;
        photoTarget=new Target(W,H,{magFilter:T.LinearFilter,minFilter:T.LinearFilter,encoding:rd.outputEncoding});
        if(photoTarget.isWebGLMultisampleRenderTarget)photoTarget.samples=Math.min(4,rd.capabilities.maxSamples||4);
        photoTarget.texture.generateMipmaps=false;
      }

      const pixels=new Uint8Array(W*H*4),pic=document.createElement('canvas');
      pic.width=W;pic.height=H;
      const c=pic.getContext('2d'),img=c.createImageData(W,H);
      const previous=rd.getRenderTarget();
      try{
        rd.setRenderTarget(photoTarget);drawPortrait(people,1,portraitAspect);
        rd.readRenderTargetPixels(photoTarget,0,0,W,H,pixels);
      }finally{rd.setRenderTarget(previous);}
      for(let i=0;i<H;i++)img.data.set(pixels.subarray(i*W*4,(i+1)*W*4),(H-1-i)*W*4);
      c.putImageData(img,0,0);
      c.drawImage(names,0,0);
      burst={kind:'studio',date:new Date(),frames:[pic]};
      feedBoothPhoto(pic);showPrint();
    }
  }

  const photoBox=document.createElement('div');
  photoBox.hidden=true;
  photoBox.style.cssText='position:absolute;inset:0;z-index:35;background:#0008;place-items:center;font:bold 14px Tahoma,Arial;color:#10110e';
  photoBox.innerHTML='<div role="dialog" aria-label="Photo" style="width:min(520px,92%);padding:5px;background:silver;border:2px outset white;box-shadow:4px 4px #10110e"><div style="display:flex;align-items:center;justify-content:space-between;background:#000080;color:white;padding:3px 4px 3px 8px">PHOTO.EXE<button type="button" aria-label="Close photo">×</button></div><div class="jl-print" style="margin:6px auto;display:flex;justify-content:center;background:#333"></div><div style="display:flex;gap:4px"><button type="button">1</button><button type="button">2</button><button type="button">3</button><button type="button">ALL</button><button type="button" style="margin-left:auto">SAVE PNG</button></div></div>';
  photoBox.className='jl-studio';
  box.append(photoBox);
  const [closePhoto,...photoActions]=photoBox.querySelectorAll('button');
  for(const b of [closePhoto,...photoActions])b.style.cssText='min-width:32px;min-height:32px;padding:4px 7px;border:2px outset white;background:silver;color:black;font:bold 13px Tahoma,Arial;touch-action:manipulation';
  photoActions[4].style.marginLeft='auto';
  photoActions[4].style.whiteSpace='nowrap';
  const print=photoBox.querySelector('.jl-print');
  function startBurst(){
    if(RN){note('FINISH THE RUN FIRST');return}
    if(!ready||photoOpen||burst||chatOn||dcb||posing||boothPending||document.hidden)return;
    burst={frames:[],next:0,date:new Date()};
  }
  function dismissPhoto(retake=false){
    if(posing&&retake!==true)leaveStudio();
    photoBox.hidden=true;photoBox.style.display='none';photoOpen=false;burst=null;
    print.replaceChildren();
  }
  closePhoto.onclick=dismissPhoto;
  photoBox.onclick=e=>{if(e.target===photoBox)dismissPhoto()};
  // A one-off print from the confirmed paint canvas and the visitor's actual
  // model/tint. No desktop screenshot, username or photo is sent with the tag.
  async function wallPrint(){
    const ink=document.createElement('canvas');
    ink.width=pc.width;ink.height=pc.height;ink.getContext('2d').drawImage(pc,0,0);
    const name=me._nick||'GUEST',route=courseName(),stamp=new Date();
    if(!await loadPortraits()||!alive||!proto||burst||photoOpen||chatOn||posing||dcb)return;
    const W=1350,H=810,card=document.createElement('canvas');
    card.width=W;card.height=H;
    const c=card.getContext('2d'),black='#10110e',paper='#eeeee4',accent='#c8ff16',navy='#000660';
    const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    rect(0,0,W,H,'#2025df');
    for(let i=0;i<130;i++){
      const x=(i*133+Math.floor(i*i*.87))%W,y=(i*137+Math.floor(i*i*.28))%H;
      if(i%7)rect(x,y,3,3,paper);else{rect(x-7,y-1,17,3,accent);rect(x,y-8,3,17,accent);}
    }
    rect(0,662,W,148,'#1521a4');
    c.strokeStyle='#636bff';c.lineWidth=2;c.beginPath();
    for(const y of [662,689,735,805]){c.moveTo(0,y);c.lineTo(W,y);}
    for(let i=-6;i<=6;i++){c.moveTo(675+142*i,662);c.lineTo(675+228*i,810);}
    c.stroke();
    const x=447,y=107;
    rect(x+13,y+13,824,552,black);rect(x,y,824,552,black);rect(x+5,y+5,814,542,'#d5d5ca');
    rect(x+16,y+16,792,74,navy);
    c.fillStyle=accent;c.font='900 44px Arial, sans-serif';c.fillText('★  WALL OF FAME',x+39,y+70);
    for(let i=0;i<3;i++){
      const l=x+610+i*63;rect(l,y+25,54,54,'#78786e');rect(l,y+25,50,50,paper);
      c.fillStyle=black;c.font='bold 37px Arial';c.fillText(['_','□','×'][i],l+14,y+62);
    }
    rect(x+21,y+106,782,365,black);rect(x+25,y+110,774,357,'#c2c2b8');
    // Use original pixels even while the server image is still downloading.
    c.drawImage(ink,x+99,y+115,626,348);
    c.fillStyle=black;c.font='900 33px monospace';c.fillText(name.toUpperCase(),x+35,y+523,352);
    c.textAlign='right';c.fillText(route.toUpperCase(),x+788,y+523,340);c.textAlign='left';
    const model=T.SkeletonUtils.clone(proto),studio=new T.Scene();
    const mat=new T.MeshLambertMaterial({color:body.color.clone(),skinning:true});
    model.traverse(m=>{if(m.isSkinnedMesh)m.material=mat;});
    const pose=portraitData.poses[4];
    portraitData.keys.forEach((k,i)=>{
      const bone=model.getObjectByName(k);
      if(i)bone.quaternion.fromArray(pose,i*4-1).normalize();else bone.position.fromArray(pose);
    });
    model.rotation.y=.21;studio.add(model);
    sc.children.forEach(m=>{if(m.isLight)studio.add(m.clone());});
    const lens=new T.OrthographicCamera(-.75,.75,2.06,-.1,.1,20);
    lens.position.set(0,0,4);
    const target=new T.WebGLRenderTarget(500,720,{encoding:rd.outputEncoding,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
    const bg=rd.getClearColor(new T.Color()).clone(),alpha=rd.getClearAlpha(),prev=rd.getRenderTarget();
    try{
      rd.setClearColor(0,0);rd.setRenderTarget(target);rd.render(studio,lens);
      const pixels=new Uint8Array(500*720*4);rd.readRenderTargetPixels(target,0,0,500,720,pixels);
      const tmp=document.createElement('canvas');tmp.width=500;tmp.height=720;
      const ctx=tmp.getContext('2d'),rgba=ctx.createImageData(500,720);
      for(let i=0;i<720;i++)rgba.data.set(pixels.subarray(i*2000,(i+1)*2000),(719-i)*2000);
      ctx.putImageData(rgba,0,0);c.drawImage(tmp,0,46);
    }finally{rd.setRenderTarget(prev);rd.setClearColor(bg,alpha);target.dispose();mat.dispose();}
    burst={kind:'wall',date:stamp,frames:[card]};
    showPrint();
  }
  function printStudio(){
    const page=document.createElement('canvas'),border=38,top=82,footer=143;
    page.width=shotW+border*2;page.height=top+shotH+footer;
    const c=page.getContext('2d'),ink='#10110e',lime='#c8ff16',end=page.width-border;
    const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
    rect('#f6f5ec',0,0,page.width,page.height);
    c.font='bold 33px monospace';c.textBaseline='middle';c.fillStyle=ink;
    c.fillText('PHOTO.EXE',border,43);
    const date=burst.date.toLocaleDateString('sv-SE');
    c.textAlign='right';c.fillText(date,end,43);
    rect(ink,border-3,top-3,shotW+6,shotH+6);
    c.drawImage(burst.frames[0],border,top);
    const y=page.height-footer;
    c.textAlign='left';c.font='900 96px Archivo,Arial,sans-serif';c.textBaseline='alphabetic';
    c.save();c.translate(border,y+104);c.scale(503/c.measureText('JILROCK').width,1);c.fillText('JILROCK',0,0);c.restore();
    const flag=end-84;
    rect(ink,flag,y+29,84,84);rect(lime,flag+5,y+34,74,74);
    rect(ink,flag+20,y+53,10,11);rect(ink,flag+53,y+53,10,11);
    rect(ink,flag+19,y+78,9,9);rect(ink,flag+56,y+78,9,9);rect(ink,flag+28,y+86,28,8);
    c.font='bold 33px monospace';c.fillText('JILROCKPROD.COM',flag-330,y+83);
    page.style.cssText='display:block;flex:none;width:auto;height:auto;max-width:100%;max-height:calc(100% - 12px);object-fit:contain;box-shadow:2px 2px 0 #10110e66';
    const dlg=photoBox.firstChild;
    dlg.style.width='min(660px,94%,calc(100dvh - 140px),'+Math.max(140,cv.clientHeight-126)+'px)';
    dlg.style.maxWidth='calc(100% - 24px)';
    print.style.cssText='margin:6px auto;display:flex;justify-content:center;background:#999990;padding:6px;box-shadow:inset 2px 2px #494941,1px 1px white';
    page.style.width='100%';
    print.replaceChildren(page);
    photoActions.forEach((b,i)=>{
      b.style.display=i===4||i===0&&posing?'':'none';
      b.style.background=i===4?'#c8ff16':'#d6d6cb';
      b.style.color='#10110e';b.style.borderStyle='outset';
    });
    photoActions[0].textContent='RETAKE';
  }
  const defaultPrintStyle=print.style.cssText;
  function printPhoto(n){
    if(burst.kind==='studio')return printStudio();
    photoActions[0].textContent='1';
    print.style.cssText=defaultPrintStyle;
    photoBox.firstChild.style.width='min(520px,92%)';
    photoActions.forEach(b=>{b.style.color='black';b.style.borderStyle='outset';});
    const frames=burst.frames,all=n===3,vertical=frames[0].width>=frames[0].height;
    const nx=all&&!vertical?frames.length:1,ny=all&&vertical?frames.length:1;
    const w=frames[0].width,h=frames[0].height,gap=Math.max(6,Math.round(w*.014));
    const page=document.createElement('canvas'),width=w*nx+gap*(nx+1);
    const font=Math.max(12,Math.round(width/30)),bar=font*2;
    page.width=width;page.height=h*ny+gap*(ny+1)+bar;
    const c=page.getContext('2d');
    c.fillStyle='#eeeee4';c.fillRect(0,0,width,page.height);
    c.fillStyle='#000080';c.fillRect(0,0,width,bar);
    c.font='bold '+font+'px monospace';c.textBaseline='middle';c.fillStyle='white';
    c.fillText('▣ JILROCK GALLERY',gap,bar/2);
    c.textAlign='right';c.fillStyle='#c8ff16';
    c.fillText(burst.date.toLocaleDateString('sv-SE'),width-gap,bar/2);
    (all?frames:[frames[n]]).forEach((frame,i)=>c.drawImage(frame,gap+i%nx*(w+gap),bar+gap+Math.floor(i/nx)*(h+gap),w,h));
    page.style.cssText='display:block;max-width:100%;max-height:min(60vh,calc(100dvh - 175px));object-fit:contain';
    print.replaceChildren(page);
    photoActions.forEach((b,i)=>{
      b.style.display=i<4&&frames.length===1?'none':'';
      b.style.background=i===n||i===4?'#c8ff16':'silver';
    });
  }
  photoActions.forEach((b,i)=>b.onclick=()=>{
    if(i===0&&burst.kind==='studio'){dismissPhoto(true);return;}
    if(i<4){printPhoto(i);return}
    const a=document.createElement('a');a.download='JILROCK-'+burst.date.getTime()+'.png';
    a.href=print.firstChild.toDataURL('image/png');a.click();
  });
  function captureFrame(now){
    if(!burst||photoOpen||now<burst.next)return;
    const frame=document.createElement('canvas'),ratio=Math.min(1,1440/Math.max(cv.width,cv.height));
    frame.width=Math.round(cv.width*ratio);frame.height=Math.round(cv.height*ratio);
    frame.getContext('2d').drawImage(cv,0,0,frame.width,frame.height);
    burst.frames.push(frame);burst.next=now+240;
    if(burst.frames.length<3)return;
    showPrint();
  }
  function showPrint(){
    resetInput();if(locked)document.exitPointerLock();
    photoOpen=true;photoBox.hidden=false;photoBox.style.display='grid';printPhoto(3);closePhoto.focus({preventScroll:true});
  }
  function armSound(on){
    setMusic(on);
    soundState.textContent=musicOn?'ON':'OFF';
    mute.setAttribute('aria-pressed',String(musicOn));
    if(on&&(gear==='guitar'||[...OTH.values()].some(q=>q.guitar)))warmGuitar();
  }
  function unlockSound(e){
    if(!alive||document.hidden||guitarMuted||mute.contains(e.target)||!e.isTrusted)return;
    if(!musicOn)armSound(true);
    else if(actx&&(actx.state==='suspended'||actx.state==='interrupted'))actx.resume().catch(()=>{});
  }
  // The incoming socket message is not a user gesture. Unlock on the
  // listener's own input. Touchend also covers older iOS WebKit.
  for(const ev of ['pointerdown','touchend','keydown','click'])on(window,ev,unlockSound,true);
  on(document,'pointerlockchange',()=>{
    const was=locked; locked=document.pointerLockElement===cv;
    if(locked && lkId===null)document.exitPointerLock();
    if(was&&!locked && lk?.relative)endLook();
  });
  if (DESK) {
    on(window, 'blur', () => { for (const k in keys) keys[k] = 0; }); }
  on(window, 'keydown', e => { if(e.target.closest?.('input,textarea,[contenteditable]'))return;if (e.key === 'F2') { e.preventDefault(); dgToggle(); return; } if (dcb || chatOn || e.metaKey || e.ctrlKey) return; if(photoOpen){if(e.key==='Escape'){e.preventDefault();e.stopImmediatePropagation();dismissPhoto()}return}
    if(posing||boothPending){
      e.preventDefault();e.stopImmediatePropagation();
      if(posing&&/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright|shift)$/.test(kk(e)))keys[kk(e)]=1;
      if(!e.repeat){
        if(e.key==='Escape')leaveStudio();
        else if(e.code==='KeyF')photoDance.click();
        else if(e.code==='Space'&&posing)jump();
        else if(e.code==='KeyE')photoTake.click();
      }
      return;
    }
    const k = kk(e);if(k==='p'&&!e.repeat&&!e.altKey){startBurst();return} if(gear==='guitar'&&k==='v'){e.preventDefault();if(!e.repeat)mode.click();return;}if(gear==='guitar'&&chordKey(e)>=0){e.preventDefault();if(!e.repeat)strike(chordKey(e),keyOwner(e));return;} if (e.key === 'Alt') { e.preventDefault(); keys.alt = 1; return; } if (e.altKey && !/^(w|a|s|d|arrowup|arrowdown|arrowleft|arrowright| )$/.test(k)) return;
    if(gear==='board'&&!e.repeat&&!skate.manual&&!skate.grind&&!e.altKey){
      if(k==='w'||k==='arrowup')skate.lastForward=performance.now();
      if((k==='s'||k==='arrowdown')&&performance.now()-skate.lastForward<260&&roll>1&&!keys.w&&!keys.arrowup){
        skate.lastForward=-1000;balanceMode();
      }
    }
    // Equipment has its own toolbar even when the proximity prompt is hidden.
    if(k==='e'&&gear&&!RN){e.preventDefault();if(!e.repeat)takeGear(gear);return;}
    if(gear==='board'&&e.code==='KeyG'&&!e.altKey){e.preventDefault();if(!e.repeat)balanceMode();return}
    if(gear==='board'&&!e.altKey&&['KeyZ','KeyX','KeyC'].includes(e.code)){
      e.preventDefault();if(!e.repeat)jump(e.code==='KeyC'?'shove':e.code==='KeyZ'?'flip':'spin');return;
    }
    if (errShown && (k === 'enter' || k === ' ' || k === 'e')) { e.preventDefault(); respawn(); return; }
    if ((k === 't' || k === 'enter') && LV) { e.preventDefault(); if(!e.repeat){if(k==='t')talkNow();else openChat();} return; } if(k==='?'&&!e.repeat){setOptions(true,true);setControls(true);return;} if(k===' '){e.preventDefault();if(!e.repeat&&!keys[k])jump();}keys[k]=1; if (k === 'f' && !e.repeat) startDance();
    if ((!RN||fork.inside)&&k === 'e' && near&&!btn.hidden) { e.preventDefault(); if(!e.repeat){
      if(near==='compare')revealPlate('key');else btn.click();
    } } if (!RN&&k === 'q' && !btn2.hidden) btn2.click(); });
  on(window, 'keyup', e => { if(kk(e)==='e'&&compareInput==='key')revealPlate(null);keys[kk(e)] = 0; if (e.key === 'Shift') keys.shift = 0; if (e.key === 'Alt') { keys.alt = 0; e.preventDefault(); /* Alt walks slowly; keep Windows from jumping to the browser menu */ } });
  const jump=trick=>{
    if(gear==='board'){boardPhysics.button(trick);return;}
    if(seat&&seat.ph!=='walk'){standUp();return;}
    if(!ready||falling||air)return;
    if(seat||pendingSeat)cancelSeat();
    if(posing)moveInFrame();else forkJump();
    stopDance();air=true;jvy=posing?5.3:6.6;emote=null;AST.runw=spd>2.6?1:0;
  };
  /* DANCE button above JUMP (touch layouts; on desktop the key is F) */
  const db = document.createElement('button'); db.type = 'button'; db.textContent = 'DANCE'; db.hidden = true;
  Object.assign(db.style, { position: 'absolute', right: 'calc(18px + env(safe-area-inset-right))', bottom:'calc(10px + env(safe-area-inset-bottom))',width:'60px',height:'34px',borderRadius:'0', border: '2px solid rgba(238,238,228,.75)', background: 'rgba(16,17,14,.3)', color: '#fff', font: '900 11px Archivo', letterSpacing: '.03em', touchAction: 'manipulation', zIndex: 3, padding: '0' });
  if(!DESK){db.style.left='calc(48% + 18px)';db.style.right='auto';db.style.bottom='calc(19px + env(safe-area-inset-bottom))';}box.appendChild(db); on(db, 'pointerdown', e => { e.preventDefault(); e.stopPropagation(); startDance(); });
  const trickBar=document.createElement('div');
  trickBar.hidden=true;
  trickBar.className='jl-skate';
  const skateTools=toolWindow(trickBar,'SKATE.EXE','DISMOUNT');
  const trickName=document.createElement('span');
  trickName.style.cssText='color:#c8ff16;font: bold 12px monospace';
  skateTools.head.append(trickName);
  for(const [id,label,key] of [['flip','FLIP','Z'],['spin','360','X'],['shove','SHOVE-IT','C']]){
    const b=document.createElement('button'),shortcut=document.createElement('strong');
    shortcut.textContent=key;shortcut.hidden=!DESK;b.type='button';b.append(shortcut,label);
    b.setAttribute('aria-label',label);b.setAttribute('aria-keyshortcuts',key);
    on(b,'pointerdown',e=>{e.preventDefault();e.stopPropagation();if(gear==='board')jump(id);});
    on(window,'keydown',e=>{if(gear==='board'&&!chatOn&&!dcb&&e.code==='Key'+key&&!e.altKey&&!e.ctrlKey&&!e.metaKey)b.classList.add('is-down')});
    on(window,'keyup',e=>{if(e.code==='Key'+key)b.classList.remove('is-down')});
    on(window,'blur',()=>b.classList.remove('is-down'));
    skateTools.row.insertBefore(b,skateTools.row.lastChild);
  }
  const balanceButton=document.createElement('button');
  balanceButton.textContent=DESK?'G · BAL':'BAL';
  balanceButton.title='Manual · W/S balance · A/D turn · Link on landing · Grind START or a pedestal';
  on(balanceButton,'pointerdown',e=>{e.preventDefault();e.stopPropagation();balanceMode()});
  skateTools.row.insertBefore(balanceButton,skateTools.row.lastChild);
  const meter=document.createElement('div'),needle=document.createElement('div');
  meter.hidden=true;
  meter.style.cssText='position:absolute;top:18%;left:50%;transform:translateX(-50%);width:min(48%,310px);height:14px;box-sizing:content-box;z-index:16;pointer-events:none;border:3px solid #101017;box-shadow:0 0 0 2px white,3px 4px #1119;background:linear-gradient(90deg,#ff5034 10%,#ffb541 10% 22%,#eee 22% 40%,#c8ff16 40% 60%,#eee 60% 78%,#ffb541 78% 90%,#ff5034 90%)';
  const balanceTitle=document.createElement('div');
  balanceTitle.style.cssText='position:absolute;left:50%;bottom:calc(100% + 6px);transform:translateX(-50%);background:#101017;color:white;font:bold 12px/19px monospace;white-space:pre;padding:0 9px';
  needle.style.cssText='position:absolute;top:-5px;height:24px;width:7px;transform:translateX(-50%);background:#111;outline:2px solid white;box-shadow:1px 1px 3px #111';
  meter.append(balanceTitle,needle);box.appendChild(meter);
  box.appendChild(trickBar);
  let jumpId=null;
  on(jb,'pointerdown',e=>{e.preventDefault();if(jumpId!==null)return;jumpId=e.pointerId;try{jb.setPointerCapture(jumpId);}catch{}jump();});
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])on(jb,ev,e=>{if(e.pointerId===jumpId){jumpId=null;if(ev==='pointercancel'){skate.press=skate.armed=false;skate.load=skate.charge=0;}}});
  const resetInput=()=>{resetFrameInput();watchedArt=null;revealPlate(null);jumpId=null;skate.press=skate.armed=skate.queuedSpin=false;skate.queuedMove='';skate.buffer=skate.load=skate.charge=0;relAll();jx=jy=0;for(const k in keys)keys[k]=0;};
  on(window,'blur',resetInput);
  on(window,'pagehide',()=>{resetInput();abortRun();});
  on(document,'visibilitychange',()=>{nickAt=performance.now();resetInput();if(document.hidden){abortRun();leaveStudio();}else{mNext=0;raw({t:'clock',sent:Date.now()});}});

  /* ---------- loop ---------- */
  const obstructing=[];
  const OCC = new Set(), v3 = new T.Vector3(), v3b = new T.Vector3();
  let near = null, last = performance.now(), spd = 0, dist = 5.8, tm = 0, w = { idle: 1, walk: 0, run: 0 };
  btn.onclick = () => {
    if(near==='compare')return;
    if(fork.inside){
      if(near==='retryFile')fork.room.retry();
      else if(near==='backFile')crossFolder(false);
      return;
    }
    if(RN||!near)return;if(near==='booth'){enterStudio();return;}if(gear||near==='guitar'||near==='board'){takeGear(near);return;} if (near === 'tag' && !LV) return; if (near === 'sofa'||near==='wing') { if (seat) standUp(); else sitDown(near==='wing'); } else if (near === 'tag') openPad(); else if (near === 'contact') o.onContact(); else if ((near === 'press' || near === 'pressout') && PR) { const t = PR.act(near); me.position.set(t.x, 0, t.z); me.rotation.y = t.r; yaw = t.yaw; pitch = .2; vx = vz = 0; air = false; jvy = 0; dist = 1; } else if (near === 'player') { if(!musicOn)armSound(true);changeMusic(transport.playing?(trk+1)%TRK.length:trk,true); } };
  // TALK has its own input and hit target, even when a film starts or ends.
  const talkBtn=btn.cloneNode(false);
  talkBtn.hidden=true;talkBtn.textContent=DESK?'[T] ASK':'ASK';
  btn.parentNode.appendChild(talkBtn);talkBtn.onclick=talkNow;
  const btn2 = btn.cloneNode(false); btn2.textContent = (DESK ? '[Q] ' : '') + '■ STOP'; btn2.hidden = true; btn.parentNode.appendChild(btn2); btn2.onclick=()=>changeMusic(trk,false);
  // Use the same projection and avoidance rules for touch and keyboard.
  const promptPoint=new T.Vector3(),promptView=new T.Vector3();
  let pressedPrompt=null;
  const actionLayout={},talkLayout={};
  for(const el of [btn,btn2,talkBtn]){
    el.style.bottom='auto';el.style.top=el.style.left='0';
    if(!DESK){el.style.minWidth='64px';el.style.height='42px';el.style.padding='0 10px';el.style.maxWidth='calc(100% - 16px)';}
    on(el,'pointerdown',e=>{
      if(el===btn&&near==='compare'){
        if(e.button!==0||compareInput!=null)return;
        e.preventDefault();el.setPointerCapture(e.pointerId);revealPlate(e.pointerId);
      }
      pressedPrompt={id:e.pointerId,key:el===talkBtn?'npc':near};
    });
  }
  const releasePrompt=e=>{if(compareInput===e.pointerId)revealPlate(null);if(pressedPrompt?.id===e.pointerId)pressedPrompt=null;};
  on(btn,'lostpointercapture',releasePrompt);on(window,'pointerup',releasePrompt,true);on(window,'pointercancel',releasePrompt,true);
  on(window,'blur',()=>{pressedPrompt=null;if(compareInput!=null)revealPlate(null);});
  function positionPrompt(dt,button,key,layout,second){
    const btn=button,near=key,btn2=second;
    if(btn.hidden){layout.pos=null;return;}
    const promptPos=layout.pos,promptSide=promptPos?.key===near?layout.side:0;
    const cw=cv.clientWidth,ch=cv.clientHeight;
    if(pressedPrompt?.key===near&&promptPos?.cw===cw&&promptPos.ch===ch)return;
    const npc=near==='npc'&&NPC,actor=npc?npc.grp:me;
    cam.updateMatrixWorld();
    if(npc&&npc.head){
      npc.head.getWorldPosition(promptPoint);promptPoint.y+=.15;
    }else{
      promptPoint.copy(actor.position);promptPoint.y+=1.62;
    }
    const depth=-promptView.copy(promptPoint).applyMatrix4(cam.matrixWorldInverse).z;
    promptPoint.project(cam);
    const visible=depth>.12&&Math.abs(promptPoint.x)<1.12&&Math.abs(promptPoint.y)<1.12;
    const sx=visible?(1+promptPoint.x)*cw/2:cw/2;
    const sy=visible?(1-promptPoint.y)*ch/2:.58*ch;
    const bw=Math.max(btn.offsetWidth,!btn2||btn2.hidden?0:btn2.offsetWidth);
    const bh=btn.offsetHeight,secondY=bh+8,height=bh+(!btn2||btn2.hidden?0:secondY+btn2.offsetHeight);
    const right=cw-bw-9, bottom=Math.max(9,ch-height-(npill?105:DESK?62:72));
    const scale=ch*cam.projectionMatrix.elements[5]/(2*Math.max(depth,.5));
    const off=npc?Math.max(20,Math.min(cw*.20,.21*scale+9)):Math.max(34,ch*.055*5.8/Math.max(2,cam.position.distanceTo(actor.position)));
    const obstacles=[];
    function avoid(group){
      for(const sprite of group.children){
        if(!sprite.isSprite||!sprite.visible)continue;
        sprite.getWorldPosition(promptPoint);
        const d=-promptView.copy(promptPoint).applyMatrix4(cam.matrixWorldInverse).z;
        if(d<.3)continue;
        promptPoint.project(cam);
        const x=(1+promptPoint.x)*cw/2,y=(1-promptPoint.y)*ch/2,f=ch*cam.projectionMatrix.elements[5]/(2*d);
        const hw=sprite.scale.x*f*.5*(sprite.userData.inkWidth||1)+4,hh=sprite.scale.y*f*.5*(sprite.userData.inkWidth ? .65 : 1)+4;
        obstacles.push([x-hw,y-hh,x+hw,y+hh]);
      }
    }
    avoid(me);if(NPC)avoid(NPC.grp);
    if(near==='compare'&&cur){
      promptPoint.copy(cur.art.m.position);
      const depth=-promptView.copy(promptPoint).applyMatrix4(cam.matrixWorldInverse).z;
      if(depth>.3){
        promptPoint.project(cam);
        const x=(1+promptPoint.x)*cw/2,y=(1-promptPoint.y)*ch/2;
        const f=ch*cam.projectionMatrix.elements[5]/(2*depth);
        obstacles.push([x-f*PW*.5-6,y-f*PH*.5,x+f*PW*.5+6,y+f*PH*.5]);
      }
    }
    if(near==='guitar'||near==='board'){
      const item=near==='guitar'?guitar:deck;
      item.getWorldPosition(promptPoint);
      const d=-promptView.copy(promptPoint).applyMatrix4(cam.matrixWorldInverse).z;
      if(d>.3){
        promptPoint.project(cam);
        const x=(1+promptPoint.x)*cw/2,y=(1-promptPoint.y)*ch/2;
        const f=ch*cam.projectionMatrix.elements[5]/(2*d);
        obstacles.push([x-f*.34,y-f*.88,x+f*.34,y+f*.88]);
      }
    }
    if(!DESK)obstacles.push([cw-87,ch-157,cw,ch]);
    if(npc&&me.visible){
      promptPoint.copy(me.position);promptPoint.y+=1.55;promptPoint.project(cam);
      const x=(1+promptPoint.x)*cw/2,y=(1-promptPoint.y)*ch/2;
      obstacles.push([x-24,y-22,x+24,y+38]);
    }
    const y0=sy-bh/2;
    let best=Infinity,X=0,Y=0,side=0;
    // Keep the curator anchored. Route the film or object prompt around it.
    const talk=key!=='npc'&&talkLayout.pos;
    if(talk)obstacles.push([talk.x-8,talk.y-8,talk.x+talkBtn.offsetWidth+8,talk.y+talkBtn.offsetHeight+8]);
    for(const dir of [1,-1])for(const extra of (near==='compare'?[0,14,26,38,50,68,86]:npc?[0,12,24,40]:[0])){
      const x0=dir===1?sx+off+extra:sx-off-bw-extra;
      const x=Math.max(8,Math.min(right,x0));
      for(const shift of [0,12,-12,28,-28,52,-52]){
        const y=Math.max(8,Math.min(bottom,y0+shift));
        let cost=Math.abs(x-x0)*3+extra*.48+Math.abs(y-y0)+(dir===promptSide?0:9);
        for(const [l,t,r,b] of obstacles){
          const w=Math.min(x+bw,r)-Math.max(x,l),h=Math.min(y+height,b)-Math.max(y,t);
          if(w>0&&h>0)cost+=w*h*.35;
        }
        if(cost<best){best=cost;X=x;Y=y;side=dir;}
      }
    }
    const p=promptPos;
    if(!talk&&p&&p.key===near&&promptSide===side&&cw===p.cw&&ch===p.ch&&Math.hypot(X-p.x,Y-p.y)<90){
      const k=1-Math.exp(-dt*24);X=p.x+(X-p.x)*k;Y=p.y+(Y-p.y)*k;
    }
    layout.side=side;
    layout.pos={key:near,x:X,y:Y,cw,ch};
    const x=Math.round(X),y=Math.round(Y+cv.offsetTop);
    btn.style.transform='translate('+x+'px,'+y+'px)';
    if(btn2&&!btn2.hidden)btn2.style.transform='translate('+x+'px,'+(y+secondY)+'px)';
  }
  /* mouse wheel moves the camera closer or further */
  let camZ = 1, camZt = 1; on(cv, 'wheel', e => { e.preventDefault(); camZt = Math.max(.3, Math.min(1.5, camZt * Math.exp(Math.max(-120, Math.min(120, e.deltaY)) * .0016))); }, { passive: false });
  const tgt = new T.Vector3(), dir = new T.Vector3(), lerpA = (a, b, t) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * t;
  let secDone = false; const CF = { n: 90, life: 0 }; { const g = new T.BufferGeometry(); CF.p = new Float32Array(CF.n * 3); CF.v = new Float32Array(CF.n * 3); const col = new Float32Array(CF.n * 3), PAL = [[.78, 1, .09], [1, .85, .29], [1, 1, 1], [1, .3, .12]]; for (let k = 0; k < CF.n; k++) { const c = PAL[k % 4]; col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2]; } g.setAttribute('position', new T.BufferAttribute(CF.p, 3)); g.setAttribute('color', new T.BufferAttribute(col, 3)); CF.m = new T.Points(g, new T.PointsMaterial({ size: Math.round(5 * rd.getPixelRatio()), sizeAttenuation: false, vertexColors: true })); CF.m.frustumCulled = false; CF.m.visible = false; sc.add(CF.m); }
  
  const secFound = () => { secDone = true; note('★ SECRET ROOM FOUND');  ev('secret'); CF.life = 3.2; CF.m.visible = true; for (let k = 0; k < CF.n; k++) { const a = Math.random() * 6.283, sp = 1.5 + Math.random() * 3.5; CF.p[k * 3] = 21.2; CF.p[k * 3 + 1] = 2.7; CF.p[k * 3 + 2] = 0; CF.v[k * 3] = Math.cos(a) * sp; CF.v[k * 3 + 1] = 3 + Math.random() * 5; CF.v[k * 3 + 2] = Math.sin(a) * sp; } };
  const secTick = dt => { if (CF.life <= 0) return; CF.life -= dt; for (let k = 0; k < CF.n; k++) { const i = k * 3; CF.v[i + 1] -= 9 * dt; CF.p[i] += CF.v[i] * dt; CF.p[i + 1] += CF.v[i + 1] * dt; CF.p[i + 2] += CF.v[i + 2] * dt; if (CF.p[i + 1] < .05) { CF.p[i + 1] = .05; CF.v[i] *= .6; CF.v[i + 2] *= .6; CF.v[i + 1] = 0; } } CF.m.geometry.attributes.position.needsUpdate = true; if (CF.life <= 0) CF.m.visible = false; };
  /* camera only collides with the outer walls; inner walls and props that hide the player turn to wireframe */
  const outside = m => { const b = new T.Box3().setFromObject(m), c = b.getCenter(new T.Vector3()); return Math.abs(c.x) >= HX || Math.abs(c.z) >= HZ; };
  sc.updateMatrixWorld(true); const CAMSOLID = SOLID.filter(m => m.parent === staticW || outside(m)), OCL = [], WG = new Set(), IW = [{ m: [], o: 0, on: 0, cm: new Map() }, { m: [], o: 0, on: 0, cm: new Map() }];
  /* PRESS.EXE room (game/press.js): door on the north wall, exhibits visible through the doorway */
  let PR=null,pressBusy=false;const pressOCL=[];
  const guard=[HX,HX+.65,PZ-PG.hw,PZ+PG.hw,WH];COL.push(guard);
  const loadPress=()=>{
    if(!alive||pressBusy||PR||JT.nopress)return;
    pressBusy=true;
    const fail=()=>{pressBusy=false;if(alive)pressRetry.hidden=false;};
    const mk=()=>{if(!alive)return;try{
      PR=window.JLPress({sc,COL,registerPlinth,CAMSOLID,batchGroup,GLS,prepareTexture:t=>rd.initTexture(t),base:o.base,fileData,alternate,CDN,box,ANI,P,PV,PG,NAVY});
      if(!PR.ready)throw Error('PRESS');
      COL.splice(COL.indexOf(guard),1);pressRetry.hidden=true;
      if(PR.ocl){const pg={m:[],o:0,on:0,cm:new Map()};const cl=q=>{let r=pg.cm.get(q);if(!r){r=q.clone();pg.cm.set(q,r);}return r;};for(const root of PR.ocl)root.traverse(m=>{if(!m.isMesh||m.isSkinnedMesh||!m.material)return;m.material=Array.isArray(m.material)?m.material.map(cl):cl(m.material);m._wg=pg;pg.m.push(m);OCL.push(m);pressOCL.push(m);});}
    }catch{PR=null;fail();}};
    if(window.JLPress)return mk();
    const script=document.createElement('script');script.src=edition+'press.js?v=21';script.onload=mk;
    script.onerror=()=>{
      const next=alternate(script.src);
      if(!alive||!next)return fail();
      const retry=document.createElement('script');
      retry.src=next;retry.onload=mk;retry.onerror=fail;
      document.head.appendChild(retry);
    };
    document.head.appendChild(script);
  };
  const pressRetry=tool('Retry PRESS',()=>{pressRetry.hidden=true;loadPress();setOptions(false);},viewPath);pressRetry.hidden=true;loadPress();
  sc.children.forEach(root => { if (root.userData.noOcl || root === me || root === staticW || root === staticP || root.isPoints || root.isLine || root.isLineSegments || PLM.indexOf(root) >= 0 || GL.m.indexOf(root) >= 0) return; const bb = new T.Box3().setFromObject(root); if (bb.isEmpty() || bb.max.y < .1 || (outside(root) && !root.userData.occ)) return;
    const c = bb.getCenter(new T.Vector3()), iw = Math.abs(c.x) < 4.9 && Math.abs(Math.abs(c.z) - 7) < .5 && bb.max.z - bb.min.z < .8, g = iw ? IW[c.z > 0 ? 0 : 1] : { m: [], o: 0, on: 0, cm: new Map() };
    const cl = q => { let r = g.cm.get(q); if (!r) { r = q.clone(); g.cm.set(q, r); } return r; };
    root.traverse(m => { if (!m.isMesh || m.isSkinnedMesh || !m.material || m.userData.equippedBoard) return; m.material = Array.isArray(m.material) ? m.material.map(cl) : cl(m.material); m._wg = g; g.m.push(m); OCL.push(m); }); });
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
  
  // Minimize only the local view. The room, seat and avatar stay connected.
  let resumeVideo=null;
  box.galleryPause=hidden=>{
    if(!alive||minimized===hidden)return;
    minimized=hidden;
    resetInput();
    if(hidden){
      if(locked)document.exitPointerLock();
      if(fsOn)setFs(false);
      setOptions(false);vx=vz=spd=0;stopDance();
      if(LV)sendPose(true);
      resumeVideo=gv&&!gv.paused?gv:null;
      resumeVideo?.pause();
      silenceGuitar();
      if(actx)actx.suspend().catch(()=>{});
    }else{
      size();last=performance.now();mNext=0;
      if(actx)actx.resume().catch(()=>{});
      if(resumeVideo&&resumeVideo===cur?.v)resumeVideo.play().catch(()=>{});
      resumeVideo=null;
      if(LV)raw({t:'clock',sent:Date.now()});
    }
  };
  const loop = now => { if (!alive) return; requestAnimationFrame(loop); const tA = DG.on ? performance.now() : 0; if (minimized||document.hidden) { last = now; return; }
    { let act = now - lookAt < 400 || CF.life > 0 || jx || jy || mvId !== null || lkId !== null || air || falling || chatOn; if (!act) for (const k in keys) if (keys[k]) { act = 1; break; } if (act) idleAt = now; if (!DESK && now - idleAt > 1500) { if (now - last < 30) return; } else if (minFrame && now - last < minFrame) return; }
    const dt = Math.min(.05, (now - last) / 1000); last = now; tm += dt; if (document.hidden) return;guestTick(now);
    let ix = jx + ((keys.d || keys.arrowright) ? 1 : 0) - ((keys.a || keys.arrowleft) ? 1 : 0), iy = jy + ((keys.s || keys.arrowdown) ? 1 : 0) - ((keys.w || keys.arrowup) ? 1 : 0);
    if(lk?.edge && !locked){yaw-=lk.edge*dt*3.6;lookAt=performance.now();lk.far=10;}
    if(falling&&gear)releaseGear();
    let mag = Math.min(1, Math.hypot(ix, iy)); if (mag < .12 || falling) mag = 0; if(boothPending||posing&&photoOpen)mag=0;if (!jx && !jy && keys.alt) mag = Math.min(mag, .5); if (seat && seat.ph !== 'walk') { if (mag && seat.ph !== 'up') standUp(); mag = 0; }
    if(mag&&pendingSeat)cancelSeat();if (mag && hint.classList.contains('tip') && !hint._t) hint._t = setTimeout(() => { hint.hidden = true; }, 1600);
    const want = !mag ? 0 : ((keys.shift&&!jx&&!jy)||Math.hypot(jx,jy)>=.95) ? SPRINT : mag < .55 ? WALK : WALK + (RUN - WALK) * Math.min(1, (mag - .55) / .35); let dvx = 0, dvz = 0;
    { const sv = seatTick(dt, mag); if (sv) { dvx = sv[0]; dvz = sv[1]; } }
    if(posing&&mag){
      moveInFrame();if(!spinFinger)manualTurn=false;
      const speed=(keys.shift?3.8:WALK)*mag/Math.hypot(ix,iy);
      dvx=ix*speed;dvz=iy*speed;
    }else if (mag) {
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw), rx = Math.cos(yaw), rz = -Math.sin(yaw), mx = (rx * ix - fx * iy), mz = (rz * ix - fz * iy);
      const l = Math.hypot(mx, mz) || 1; dvx = mx / l * want; dvz = mz / l * want; }
    if(gear==='board'){
      boardPhysics.update(dt,ix,iy);
    }else { const ac = Math.min(1, dt * (air ? 4 : mag ? 11 : 15)); vx += (dvx - vx) * ac; vz += (dvz - vz) * ac; spd = Math.hypot(vx, vz); if (spd > .25&&!spinFinger&&(!posing||mag)) me.rotation.y = lerpA(me.rotation.y, Math.atan2(vx, vz), Math.min(1, dt * 14)); }
    if(posing&&!mag&&!spinFinger&&!manualTurn&&!air)
        me.rotation.y=lerpA(me.rotation.y,lensHeading(),1-Math.exp(-dt*13));
    const onBoard=gear==='board';
    if (!falling&&!onBoard) { const X = me.position.x, Z = me.position.z; let gy = 0;
      gy=bankY(X,Z);
      for (let k = 0; k < COL.length; k++) { const c = COL[k]; if(seat&&c[4]===.433)continue;if (c[4] != null && c[4] > gy && c[4] <= me.position.y + .45 && X > c[0] - .2 && X < c[1] + .2 && Z > c[2] - .2 && Z < c[3] + .2) gy = c[4]; }
      if (air) { jvy -= 19 * dt; me.position.y += jvy * dt; if (jvy <= 0 && me.position.y <= gy) { me.position.y = gy; air = false; } }
      else if (me.position.y > gy + .05) { air = true; jvy = 0; AST.runw = 0; } else me.position.y = gy;
      if (!air && me.position.y < .05 && !(PR && PR.holds(X, Z)) && (Math.abs(Z) > HZ + .7 || X < -HX - .7 || X > (Math.abs(Z) < 5.7 ? 25.7 : HX + .7))) { falling = true; fallVy = -1.5; } }
    if (!falling && !onBoard && spd > .02) { const px = me.position.x, pz = me.position.z; let x = px + vx * dt, z = pz + vz * dt; const R = .42;
      for (let k = 0; k < COL.length; k++) { const c = COL[k]; if (c[4] != null && (me.position.y >= c[4] - .35 || (c[5] != null && me.position.y + 1.7 <= c[5]))) continue; const cx = Math.max(c[0], Math.min(c[1], x)), cz = Math.max(c[2], Math.min(c[3], z)), dx = x - cx, dz = z - cz, d2 = dx * dx + dz * dz;
        if (d2 < R * R) { if (d2 > 1e-6) { const d = Math.sqrt(d2); x = cx + dx / d * R; z = cz + dz / d * R; } else { x = px; z = pz; } } }
      const dr = Math.abs(z - PZ) < PG.hw - .42 && me.position.y < PG.h - 1.8, maxX = Math.abs(z) < 4.5 ? 24.4 : dr ? 70 : HX - R, inn = me.position.y < WH - .9 && Math.abs(pz) <= HZ - R + .02 && px >= -HX + R - .02 && px <= (Math.abs(pz) < 4.5 ? 24.4 : HX - R) + .02;
      if(fork.inside){x=Math.max(fileX-6.05,Math.min(fileX+6.05,x));z=Math.max(-5.04,Math.min(4.95,z));}
      else if(secIn){x=Math.max(HX+.6+R,Math.min(25-R,x));z=Math.max(-5+R,Math.min(5-R,z));}
      else if (inn) { x = Math.max(-HX + R, Math.min(maxX, x)); z = Math.max(-HZ + R, Math.min(HZ - R, z)); } else { x = Math.max(-70, Math.min(70, x)); z = Math.max(-70, Math.min(70, z)); }
      if(posing){
        z=Math.max(farMark,Math.min(nearMark,z));
        const span=frameWidth(z);
        x=Math.max(markX-span,Math.min(markX+span,x));
        vx=dt?(x-px)/dt:0;vz=dt?(z-pz)/dt:0;spd=Math.hypot(vx,vz);
      }
      const st = Math.hypot(x - px, z - pz); me.position.x = x; me.position.z = z;
      /* #1: check if player stepped into unloaded floor hole */
      if (me.position.y < .1 && x > HOLE.x0 + .3 && x < HOLE.x1 - .3 && z > HOLE.z0 + .3 && z < HOLE.z1 - .3) { falling = true; fallVy = -1.5; air = false; }
      // A flat end is a solid side, not a second ramp.
      if(!air&&Math.abs(FX(x,z))>bankStart&&Math.abs(FX(x,z))<=HX){
        const centre=CC(x,z),cH=CH(x,z);
        if(Math.abs(pz-centre)>cH&&Math.abs(z-centre)<=cH&&bankY(x,z)>me.position.y+.07){
          z=me.position.z=centre+Math.sign(pz-centre)*(cH+.001);
        }
      }
      const before=bankY(px,pz),after=bankY(x,z);
      if(!air&&!falling&&me.position.y<=before+.08){
        if(before||after)me.position.y=after;
      }
      if(gear!=='board')fpd += st; if (gear!=='board'&&fpd > (spd > 3 ? 1.05 : .6)) { fpd = 0; fps = -fps; const f = FP[fpi++ % FP.length], a = me.rotation.y; f.position.x = x + Math.cos(a) * .14 * fps; f.position.z = z - Math.sin(a) * .14 * fps; f.rotation.z = a; } }
    if (falling) {
      fallVy -= 20 * dt; me.position.y += fallVy * dt;
      if (me.position.y < -9.5 && !errShown) { errShown = true; ev('fall'); errBox.style.display = 'flex'; respT = setTimeout(respawn, 3200); }
    }
    for (let k = 0; k < FP.length; k++) { const f = FP[k]; if (f.visible) { f.material.opacity -= dt * .07; if (f.material.opacity <= 0) f.visible = false; } }

    /* #5: pushable exhibits with spring-back */
    if(gear!=='guitar'){guitar.position.y=1.62+.065*Math.sin(tm*1.6);}
    for (let k = 0; k < PUSH.length; k++) {
      const p = PUSH[k], dx = p.bx + p.ox - me.position.x, dz = p.bz + p.oz - me.position.z, d = Math.hypot(dx, dz);
      if(p.item){
        if(p.item==='guitar')stand.visible=!guitarOwner&&(!o.net||LV);
        p.ring.visible=p.glow.visible=gear!==p.item&&p.g.visible;
        if(!p.glow.visible)continue;
        p.ring.material.opacity=.72+.22*Math.sin(tm*3);
        p.glow.material.opacity=.66+.14*Math.sin(tm*3);
        p.glow.position.set(p.bx+p.ox,1.96+p.oy,p.bz+p.oz);
        p.glow.position.addScaledVector(glowDir.subVectors(p.glow.position,cam.position).normalize(),.44);
        if(p.item==='board')deck.position.y=1.96+.09*Math.sin(tm*1.6);
      }
      if (!falling && me.position.y < 1.2 && d < 1.38 && spd > .3 && (!p.item||me.position.y>.45)) { const f = (1.38 - d) * 14 + spd * 2.2; p.vx += (dx / (d || 1)) * f; p.vz += (dz / (d || 1)) * f; p.vy += 3.2; p.sp = 9; }
      p.vx += -p.ox * 5.5 * dt; p.vz += -p.oz * 5.5 * dt; p.vy += -p.oy * 7 * dt;
      const damp = Math.pow(.18, dt); p.vx *= damp; p.vz *= damp; p.vy *= damp; p.sp *= Math.pow(.25, dt);
      p.ox += p.vx * dt; p.oz += p.vz * dt; p.oy = Math.max(0, p.oy + p.vy * dt);
      p.g.position.set(p.bx + p.ox, p.by + p.oy + (p.isCube ? Math.sin(tm * 1.6) * .08 : 0), p.bz + p.oz); if (p.isCube) p.g.userData.core.rotation.set(tm * .9, tm * 1.3, 0);
      if(p.item){
        // Show the hardware from the approach; spin only when bumped.
        const home=p.item==='guitar'?-Math.PI/2+.32*Math.sin(tm*.92):.92+.32*Math.sin(tm);
        p.g.rotation.y=p.sp>.5?p.g.rotation.y+p.sp*dt:lerpA(p.g.rotation.y,home,1-Math.exp(-dt*4));
      }else p.g.rotation.y += (.5 + p.sp) * dt; p.g.rotation.x = p.item?0:p.oz * .25; p.g.rotation.z = p.item?0:-p.ox * .25;
    }
    /* #4: floating sky icons */
    for (let k = 0; k < FLOAT.length; k++) { const fl = FLOAT[k]; fl.g.position.y = fl.by + Math.sin(tm * 1.1 + fl.ph) * .35; fl.g.rotation.y = tm * fl.rs + fl.ph; }
    /* #3: music player proximity & bouncing equalizer */
    const dPlayer=Math.hypot(me.position.x-PLX,me.position.z-PLZ,me.position.y);
    boardAudioTick(dt);
    const u=Math.min(1,Math.max(0,(dPlayer-5)/25));
    const reach=1-u*u*(3-2*u);
    if(mIn)mIn.gain.setTargetAtTime(musicOn&&transport.playing?(+volume.value/100)*1.1*reach:0,actx.currentTime,.06);
    const eqActive=transport.playing&&reach>0;
    for (let k = 0; k < EQ.length; k++) {
      const h = eqActive ? (.18 + Math.abs(Math.sin(tm * (5.5 + k * .7) + k * 1.3)) * .85) : .12;
      EQ[k].scale.y += (h - EQ[k].scale.y) * Math.min(1, dt * 14);
      EQ[k].position.y = 1.36 + EQ[k].scale.y * .34;
    }

    mpTime=transport.playing?(transport.offset+Date.now()+skew-transport.epoch)/1000:0; lcd(Math.floor(mpTime)); mpKnob.position.x = -1.55 + ((mpTime % 30) / 30) * 3.1; { const pu = eqActive ? 1 + Math.abs(Math.sin(tm * 9)) * .16 : 1; for (let k = 0; k < CONE.length; k++) CONE[k].scale.set(1, pu * pu, 1); }
    if(rampShade)rampShade.mesh.visible=false;
    if(mixer&&gear==='board'){
      riderPose.pose(skate,dt);
      if(!wireOn&&!falling&&Math.abs(FX(skate.x,skate.z))>10.4){
        rampShade??=rampShadow();
        rampShade.draw(skate);
      }
    }else if (mixer) { const tw = { idle: Math.max(0, 1 - spd / 1.2), run: Math.max(0, Math.min(1, (spd - WALK) / (RUN - WALK - 1.2))) }; tw.walk = Math.max(0, 1 - tw.idle - tw.run);
      eW += ((emote ? 1 : 0) - eW) * Math.min(1, dt * 10); if (emote && spd > 1 && emote !== A.jump) { emote = null; }
      if (dance >= 0 && (spd > .6 || air || falling)) stopDance(); dW += ((dance >= 0 ? 1 : 0) - dW) * Math.min(1, dt * (seat ? 14 : 8));
      if(dAct){blendTo(mixer,dAct,dW,dt);if(dance<0&&dW<.02){dAct.setEffectiveWeight(0).stop();dAct=null;dW=0;}}
      talkWeight(me,!emote&&!seat&&!air&&!falling&&spd<.15&&dance<0);for (const k in w) { w[k] += (tw[k] - w[k]) * Math.min(1, dt * 10); A[k].setEffectiveWeight(w[k] * (1 - eW * .92) * (1 - aW * .88) * (1 - dW * .98)); }
      aW = poseAir(AIR, AST, air, jvy, falling, dt);
      ['jump', 'wave'].forEach(k => { if (A[k]) A[k].setEffectiveWeight(emote === A[k] ? eW : Math.min(A[k].getEffectiveWeight(), eW)); });
      if(localLayer&&hitTime>0)hitTime=Math.max(0,hitTime-dt);
      gph=gait(A,w.walk,w.run,spd,gph,dt);mixer.update(dt);bindSeat(mixer,ND&&dance>=ND,seat?.side);localLayer?.(dt,hitTime,lastFret);
    }
    if(LV&&now-netT>100){netT=now;sendPose();}
    OTH.forEach(p => { const k = Math.abs(p.grp.position.x-p.x)>23?1:Math.min(1, dt * 10), g = p.grp;
      g.visible=fork.inside===(p.x< -38); g.position.x += (p.x - g.position.x) * k; g.position.y += (p.y - g.position.y) * k; g.position.z += (p.z - g.position.z) * k; g.rotation.y = lerpA(g.rotation.y, p.r, k); p.cs += (p.s - p.cs) * k;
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
        seatedPose(g,slot,slot.phase,t);
      }
      const gnd = (1 - p.aw * .88) * (1 - (p.dw || 0) * .98); p.a.idle.setEffectiveWeight(wi * gnd); p.a.run.setEffectiveWeight(wr * gnd); p.a.walk.setEffectiveWeight(Math.max(0, 1 - wi - wr) * gnd); if (p.bub.visible && now > p.bub.until) p.bub.visible = false;
      if(!p.guitar&&p.instrument){GLS.drop(p.instrument);g.remove(p.instrument);p.instrument=p.layer=null;}
      if(showBoard(p,dt))return;
      p.ph = gait(p.a, Math.max(0, 1 - wi - wr), wr, p.cs, p.ph || 0, dt); p.mx.update(dt);bindSeat(p.mx,ND&&p.dn>=ND,slot?.side);
      if(p.guitar&&gearReady){
        if(!p.instrument){
          p.instrument=guitar.clone();p.instrument.children[guitar.children.indexOf(fretLight)].visible=false;
          p.instrument.name='Guitar';g.add(p.instrument);GLS.scan(p.instrument);
          p.layer=guitarLayer(p.mx.getRoot(),p.instrument);
        }
        p.layer(dt,Math.max(0,((p.strumUntil||0)-now)/1000),p.fret||0);
      }
    });
    for(const v of voices)if(!guitarMuted)v.mix.gain.setTargetAtTime(guitarGain(v.player),actx.currentTime,.05);
    if (NPC) { const g = NPC.grp, t = npcT, ddx = t.x - g.position.x, ddz = t.z - g.position.z, dd = Math.hypot(ddx, ddz), st = (dd > 4 ? 99 : 1.45 * (dd > .6 ? 1.25 : 1)) * dt; if (dd > .02) { const m2 = Math.min(1, st / dd); g.position.x += ddx * m2; g.position.z += ddz * m2; } NPC.mv = dd > .12; g.rotation.y = lerpA(g.rotation.y, NPC.mv ? Math.atan2(ddx, ddz) : t.r, Math.min(1, dt * 5));
      const slot=seats.find(a=>a?.id==='npc'),sitting=slot&&slot.phase!=='walk';
      const tw={sit:0,down:0,up:0,walk:NPC.mv?1:0};
      if(sitting){
        const phase=slot.phase,elapsed=Math.max(0,(Date.now()+skew-slot.epoch)/1000);
        g.position.set(slot.x,0,seatZ(phase,elapsed,'curator'));g.rotation.y=Math.PI;tw.walk=0;
        if(phase!=='turn'){tw[phase]=1;if(phase==='down'&&elapsed>.32){tw.sit=smooth((elapsed-.32)/.12);tw.down=1-tw.sit;}const act=NPC.a[phase];if(phase!=='sit'){act.paused=true;act.time=Math.min(act.getClip().duration-.001,elapsed);}}
      }
      tw.point=tw.dance=0;
      const motion=t.motion;
      if(!sitting&&!tw.walk&&motion&&NPC.a[motion.clip]){
        const action=NPC.a[motion.clip], age=Math.max(0,(Date.now()+skew-motion.epoch)*.001);
        const length=action.getClip().duration;
        action.paused=true;action.time=Math.min(length-.001,age);
        tw[motion.clip]=smooth(age/.12)*smooth((length-age)/.23);
      }
      const free=Math.max(0,1-tw.point-tw.dance-tw.walk);
      tw.talk=!sitting&&NPC.bub.visible&&!NPC.bub._ty&&NPC.a.talk?free:0;
      tw.idle=free-tw.down-tw.up-tw.sit-tw.talk;
      for (const q in tw) { if (!NPC.a[q]) continue; NPC.w[q] += (tw[q] - NPC.w[q]) * Math.min(1,dt*(sitting?18:8)); NPC.a[q].setEffectiveWeight(NPC.w[q]); } NPC.a.walk.timeScale = 1.45 / 1.35; NPC.mx.update(dt);bindSeat(NPC.mx,sitting); if (NPC.bub.visible && now > NPC.bub.until) NPC.bub.visible = false; }
    if (me._bub && me._bub.visible && now > me._bub.until) me._bub.visible = false;
    for (let k = 0; k < BLINK.length; k++) BLINK[k].visible = Math.sin(tm * 3.2 + k) > -.45;
    for (let k = 0; k < INVIS.length; k++) { const q = INVIS[k]; q.m.visible = Math.hypot(q.x - me.position.x, q.z - me.position.z, q.y - me.position.y) < 3.6; }
    for (let k = 0; k < MOVE.length; k++) { const q = MOVE[k], v = q.b + Math.sin(tm * q.sp + k) * q.amp, c = q.c, on2 = !air && Math.abs(me.position.y - c[4]) < .12 && me.position.x > c[0] - .2 && me.position.x < c[1] + .2 && me.position.z > c[2] - .2 && me.position.z < c[3] + .2;
      if (q.ax === 'y') { q.m.position.y = v - .15; c[4] = v; c[5] = v - .3; if (on2) me.position.y = v; }
      else { const dv = v - q.m.position[q.ax]; q.m.position[q.ax] = v; if (q.ax === 'x') { c[0] += dv; c[1] += dv; } else { c[2] += dv; c[3] += dv; } if (on2) me.position[q.ax] += dv; } }
    if (!air && !falling && ready) { for (let k = 0; k < BOOST.length; k++) { const c = BOOST[k]; if (Math.abs(me.position.y - c[4]) < .12 && me.position.x > c[0] - .1 && me.position.x < c[1] + .1 && me.position.z > c[2] - .1 && me.position.z < c[3] + .1) { air = true; jvy = 10.6; emote = null; AST.runw = 1;  break; } } }
    { const onPad = me.position.y < .3 && Math.abs(me.position.x - WPAD[0]) < .8 && Math.abs(me.position.z - WPAD[1]) < .8; if (onPad && !WPAD.on) setWire(!wireOn); WPAD.on = onPad; }
    if (ready) { fileTick();runTick(dt); glitchTick(); sbTick(dt); secTick(dt); }
    if (!air) { const y = me.position.y; if (y > hiY) hiY = y; else if (y < hiY - 4) { if(hiY>5&&y>.5){ev('drop');abortRun();} hiY = y; } }
    // Map the same lateral offset between the two faces. Walking never opens the wall.
    const jumping=air && me.position.y>.25 && me.position.y<4.6;
    if (!secIn && jumping && vx>.4 && me.position.x>HX-.95 && Math.abs(me.position.z-hallZ)<PW/2) {
      secIn=true; me.position.x=HX+1.5; me.position.z+=roomZ-hallZ; mark('secret'); const f = document.createElement('div'); f.style.cssText = 'position:absolute;inset:0;top:' + cv.offsetTop + 'px;z-index:26;background:#fff;pointer-events:none;transition:opacity .35s'; box.appendChild(f); requestAnimationFrame(() => { f.style.opacity = 0; }); setTimeout(() => f.remove(), 420); }
    else if(secIn && jumping && (vx<-.4 || (gear==='board' && roll<.1 && Math.sin(heading)<-.45)) && me.position.x<HX+1.55 && Math.abs(me.position.z-roomZ)<PW/2){
      secIn=false; me.position.x=HX-1.5; me.position.z+=hallZ-roomZ;
    }
    // Position is the truth for the BONUS room. Dropping in over the walls opens it like the window does
    // (guitar and the way back work at once); being anywhere outside its walls closes it again.
    { const p=me.position, within=p.x>HX+.6&&p.x<25&&Math.abs(p.z)<5&&p.y>-.5&&p.y<WH-.35;
      if(!secIn&&within&&!falling&&!fork.inside){secIn=true;mark('secret drop');}
      else if(secIn&&!within&&!fork.inside)secIn=false; }
    if (secIn && !secDone && me.position.x > HX + 1.6) secFound();
    let dd,up=0;
    camZ+=(camZt-camZ)*Math.min(1,dt*9);
    if(gear==='board')dd=skateLens(skate,dt,now);
    else{
      tgt.set(me.position.x,me.position.y+1.55,me.position.z);
      const opi=Math.max(-.63,pitch),cp=Math.cos(opi);
      up=-.12-Math.min(-.12,pitch);
      dir.set(Math.sin(yaw)*cp,Math.sin(opi),Math.cos(yaw)*cp);
      dd=(cam.aspect<1?5.6:6.4)*camZ;
    }
    ray.set(tgt, dir); ray.far = dd + .3; cameraHits.length=0;const hit = ray.intersectObjects(CAMSOLID,true,cameraHits)[0]; if (hit && !falling) dd = Math.max(.9, hit.distance - .3);
    // Keep the lens on the player's side even at contact with the recessed window.
    if(fork.inside){
      if(Math.abs(dir.x)>.01)dd=Math.min(dd,(fileX+Math.sign(dir.x)*6.26-tgt.x)/dir.x);
      if(Math.abs(dir.z)>.01)dd=Math.min(dd,(Math.sign(dir.z)*5.18-tgt.z)/dir.z);
      if(dir.y<-.02)dd=Math.min(dd,(fork.y+.22-tgt.y)/dir.y);
      dd=Math.max(.38,dd);
    }
    if(secIn){
      if(dir.x<-.01)dd=Math.min(dd,(HX+.72-tgt.x)/dir.x);
      if(dir.x>.01)dd=Math.min(dd,(24.88-tgt.x)/dir.x);
      if(Math.abs(dir.z)>.01)dd=Math.min(dd,(Math.sign(dir.z)*4.88-tgt.z)/dir.z);
    }
    if (!secIn && tgt.x<HX && dir.x>.01 && Math.abs(tgt.z-hallZ)<2) dd=Math.min(dd,(HX-.14-tgt.x)/dir.x);
    if (now - oclT > 90) { oclT = now;
      { ray.far = dd; const hs = ray.intersectObjects(PLM); v3.set(me.position.x, me.position.y + .4, me.position.z); ray.set(v3, v3b.copy(tgt).addScaledVector(dir, dd).sub(v3).normalize()); const hs2 = ray.intersectObjects(PLM); OCC.forEach(m => { m._o = 0; }); hs.concat(hs2).forEach(h => { h.object._o = 1; OCC.add(h.object); }); OCC.forEach(m => { m.material.wireframe = wireOn || !!m._o; if (!m._o) OCC.delete(m); }); }
      { ray.set(tgt, dir); ray.far = dd; const h1 = ray.intersectObjects(OCL); ray.set(v3, v3b.copy(tgt).addScaledVector(dir, dd).sub(v3).normalize()); const h2 = ray.intersectObjects(OCL); WG.forEach(g => { g.o = 0; });
        for (const h of h1) { h.object._wg.o = 1; WG.add(h.object._wg); } for (const h of h2) { h.object._wg.o = 1; WG.add(h.object._wg); }
        if(PR&&PR.inside&&pressOCL.length){const toTvX=32-tgt.x,toTvZ=-13-tgt.z;if(dir.x*toTvX+dir.z*toTvZ<0){v3b.set(toTvX,0,toTvZ).normalize();let hf;for(const yo of [0,.8,-.5]){ray.set(v3.set(tgt.x,tgt.y+yo,tgt.z),v3b);ray.far=15;hf=ray.intersectObjects(pressOCL);if(hf.length)break;}if(hf)for(const h of hf){h.object._wg.o=1;WG.add(h.object._wg);}}}
        WG.forEach(g => { if (g.on !== g.o) { g.on = g.o; mark('wall to wireframe'); for (const m of g.m) { const w = m.userData && m.userData.art ? !!g.o : (!!g.o || wireOn), mt = m.material; if (Array.isArray(mt)) mt.forEach(q => { q.wireframe = w; }); else mt.wireframe = w; } } if (!g.o) WG.delete(g); }); } }
    dist = dd < dist ? dd : dist + (dd - dist) * Math.min(1, dt * 5); cam.position.copy(tgt).addScaledVector(dir, dist); if (!falling && cam.position.y < .35) cam.position.y = .35;
    if(gear==='board'&&!falling){
      // The curved ramp is outside CAMSOLID. Reserve space for the near plane.
      const p=cam.position;
      if(Math.abs(FX(p.x,p.z))>bankStart-.22&&Math.abs(p.z-CC(p.x,p.z))<CH(p.x,p.z)+.22){
        const po=OX(p.x,p.z),pf=p.x-po;p.x=po+Math.sign(pf)*Math.min(HX-.22,Math.abs(pf));
        p.y=Math.max(p.y,.28+bankY(p.x,CC(p.x,p.z)));
      }
    }
    { const ly = tgt.y + (gear==='board'?.01+.19*skate.camera.walk:.2) - cam.position.y, lh = Math.max(.01, Math.hypot(tgt.x - cam.position.x, tgt.z - cam.position.z)), la = Math.min(1.45, Math.atan2(ly, lh) + up); cam.lookAt(cam.position.x + (tgt.x - cam.position.x) / lh, cam.position.y + Math.tan(la), cam.position.z + (tgt.z - cam.position.z) / lh); }
    if(gear==='board')cam.rotateZ(skate.camera.bank);
    me.visible = dist > 1.5;
    /* snow */
    for (let k = 0; k < SN; k++) { const i = k * 3; sp[i + 1] -= sv[k] * dt; sp[i] += Math.sin(tm * .7 + k) * dt * .25; if (sp[i + 1] < 0) sp[i + 1] += 20;
      let dx = sp[i] - cam.position.x, dz = sp[i + 2] - cam.position.z; if (dx > 22) sp[i] -= 44; else if (dx < -22) sp[i] += 44; if (dz > 22) sp[i + 2] -= 44; else if (dz < -22) sp[i + 2] += 44; }
    sg.attributes.position.needsUpdate = true; if (PR) PR.tick(me.position);
    /* nearest window / contact / player */
    const inside=!!PR?.inside;
    for(const q of VP)if(q.art&&!!q.art.room!==inside){
      q.art=null;q.mesh.visible=false;q.mesh.removeFromParent?.();q.v.pause();q.v.removeAttribute('src');q.v.load();q.tex.dispose();if(q===cur){compareInput=null;pausedPlate=null;cur=null;}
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
      if(cur){revealPlate(null);cur.v.pause();cur.mesh.visible=false;}
      artNear=best;cur=null;
      if(best&&!saveData){cur=slotFor(best);gv=cur.v;gv.preload='auto';gv.play().catch(()=>{});showVid();}
    }else if(cur&&!cur.mesh.visible)showVid();
    if(!isMob&&!saveData&&!JT.novid&&now-vpT>300&&me.position.y<6.5){
      vpT=now;
      // Protect already buffered neighbours from eviction by the next candidate.
      const neighbours=P.filter(a=>a!==artNear&&!!a.room===inside&&adist(a)<12&&screenOK(a))
        .sort((a,b)=>adist(a)-adist(b)).slice(0,VP.length-(cur?1:0));
      const next=neighbours.find(a=>!VP.some(q=>q.art===a));
      if(next)slotFor(next,neighbours);
    }
    if (near === 'sofa'||near==='wing') { const t = KE + (seat?'STAND UP':(near==='wing'?seats.slice(2):seats.slice(0,2)).every(Boolean)?'OCCUPIED':'SIT DOWN'); if (btn.textContent !== t) btn.textContent = t; }
    { const pm = near === 'player'; if (btn2.hidden === (pm && transport.playing)) btn2.hidden = !(pm && transport.playing); if (pm) { const t = KE + (transport.playing ? '⏭ NEXT TRACK' : '♪ PLAY MUSIC'); if (btn.textContent !== t) btn.textContent = t; } }
    let nn=chatOn||dcb?null:choose(mag);
    const watching=nn==='compare'?cur.art:null;
    if(watching!==watchedArt){
      watchedArt=watching;watchSince=now;
      if(compareInput!=null)revealPlate(null);
    }
    if(watching&&(now-watchSince<1000||!canCompare(cur))){
      if(compareInput!=null)revealPlate(null);
      nn=null;
    }
    if(RN||chatOn||dcb)btn2.hidden=true;
    if (me.position.y > 14.7 && me.position.z < -29.8 && !topSent) { topSent = true; ev('top'); }
    if (nn !== near) {
      if(near==='compare')revealPlate(null);
      near = nn;
      const gearLabel={guitar:'TAKE GUITAR',board:'RIDE SKATEBOARD'}[near];
      if(gearLabel){btn.hidden=false;btn.textContent=KE+gearLabel;}
      else if(near==='retryFile'||near==='backFile'){btn.hidden=false;btn.textContent=KE+(near==='retryFile'?'RENDER AGAIN':'BACK TO ROUTE');}
      else if(near==='compare'){btn.hidden=false;btn.textContent=DESK?'HOLD [E] · BEFORE':'HOLD · BEFORE';}
      else if (near === 'booth') { btn.hidden=false;btn.textContent=KE+'PHOTO BOOTH'; }
      else if (near === 'contact') { btn.hidden = false; btn.textContent = KE + 'OPEN CONTACT ↗'; }
      else if (near === 'press' || near === 'pressout') { btn.hidden = false; btn.textContent = KE + PR.label(near); }
      else if(near==='player'){btn.hidden=false;btn.textContent=KE+(transport.playing?'⏭ NEXT TRACK':'♪ PLAY MUSIC');}else if(near==='sofa'||near==='wing'){btn.hidden=false;btn.textContent=KE+(seat?'STAND UP':(near==='wing'?seats.slice(2):seats.slice(0,2)).every(Boolean)?'OCCUPIED':'SIT DOWN');}
      else if (near === 'tag') { btn.hidden = false; btn.textContent = KE + '✎ DRAW ON THE WALL'; }
      else btn.hidden = true; }
    // Decorative pop-ups may drift across the balcony exactly as the
    // glove reaches the drone. Don't cover the comparison for this viewer.
    if(watchedArt?.w.k==='pizza'&&GL.n)for(const m of GL.m)m.visible=false;
    // Hide only plinths which actually stand between this viewer and a paired film.
    // Occlusion follows the camera independently of button timing. Starting a
    // step should not immediately bring a pedestal back in front of the lens.
    const inspecting=cur?.paired&&cur.mesh.visible&&me.position.y<3&&adist(cur.art)<3.6;
    for(const prop of PUSH)if(prop.standParts){
      let clear=true;
      if(inspecting){
        const a=cur.art.m.position,dx=a.x-cam.position.x,dz=a.z-cam.position.z;
        const px=prop.bx-cam.position.x,pz=prop.bz-cam.position.z;
        const f=(px*dx+pz*dz)/Math.max(.001,dx*dx+dz*dz);
        clear=f<-.04||f>1||Math.hypot(px-dx*f,pz-dz*f)>1.55;
      }
      prop.g.visible=clear;
      if(prop.item==='board')prop.ring.visible=prop.glow.visible=clear&&gear!=='board';
      for(const m of prop.standParts)m.visible=clear;
    }
    talkBtn.hidden=npcResting||npcThinking||!eligible.has('npc')||!LV||!NPC||RN||chatOn||dcb||photoOpen||gear||posing||seat;
    positionPrompt(dt,talkBtn,'npc',talkLayout,null);
    positionPrompt(dt,btn,near,actionLayout,btn2);
    updateBooth();
    if(portraits.people.length)portraitTick();
    if(posing){renderPortrait();return;}
    cullPeople();
    // No intervening wire geometry over the comparison. Keep intentional wire mode.
    if(inspecting&&!wireOn)for(const wall of WG)if(wall.on)for(const mesh of wall.m){
      if(mesh.visible){mesh.visible=false;obstructing.push(mesh);}
    }
    { if (DG.on) { const tB = performance.now(); GLS.draw(false); dgFrame(now, tA, tB, performance.now()); } else GLS.draw(false); } if(burst&&!photoOpen)captureFrame(now);
    for(const mesh of obstructing)mesh.visible=true;
    obstructing.length=0;
  };
  requestAnimationFrame(loop);
  if (o.debug) o.debug({ DG,glass:GLS,sc,glassPads:()=>glassPads.map(c=>c.slice()),course,route:()=>routeId,exitX, dgToggle, gpu: GPUN, weak: WEAK, me, cam, P, rd, gv, vidMesh, VP, sit: () => btn.onclick(), state: () => ({ archive:fork.inside,studio:posing,people:portraits.people,counts,photoOpen,gear,guitarOwner:guitarOwner?.nick||'',guitarOnStand:stand.visible&&guitar.parent===stand,gearReady,activeChord,roll,skating:gear==='board'?{...skate}:null,running:!!RN,secIn,seat: seat ? seat.ph : '', route: ROUTE_N, chat: [...cstk.children].map(d => d.textContent).concat(tyEl ? [tyEl.textContent] : []), chatRows: () => [...cstk.children], oair: [...OTH.values()].map(p => p.air), motion:npcT.motion, npc: NPC && [+NPC.grp.position.x.toFixed(1), +NPC.grp.position.z.toFixed(1), npcT.a], tags: WF.tags.map(g => g.s), nick: me._nick, others: [...OTH.values()].map(p => [+p.grp.position.x.toFixed(1), +p.grp.position.z.toFixed(1)]), air, x: me.position.x, y: me.position.y, z: me.position.z, spd, yaw, ready, wireOn, musicOn, falling, near: near && (near.w ? near.w.t : near), dance, dW, odance: [...OTH.values()].map(p => [p.dn, +(p.dw || 0).toFixed(2)]), art: artNear && artNear.w.k, vidOn: !!(cur && cur.mesh.visible), pool: VP.map(q => [q.art && q.art.w.k, q.v.readyState]), w }), set: (a, b) => { jx = a; jy = b; }, plats: () => COL.filter(c => c[5] != null).map(c => c.slice()), tp: (x, y, z) => { me.position.set(x, y, z); vx = vz = 0; air = false; jvy = 0; falling = false; }, dance: startDance, npcAct: (a2, sp, x, z, r) => { npcT = { x: x == null ? npcT.x : x, z: z == null ? npcT.z : z, r: r == null ? npcT.r : r, s: sp || 0, a: a2 }; }, look: (a, b) => { yaw = a; if (b != null) pitch = b; }, setWire, setMusic, respawn, npcSay: t => { if (NPC) NPC.bub.say(t); }, kick: () => { PUSH.forEach(p => { p.vx = 4; p.vz = -3; p.vy = 2; p.sp = 8; }); } });
  return () => { alive=false;GLS.dispose();talkBtn.remove();clearTimeout(guitarWait);[...OTH.keys()].forEach(dropOther);clearTimeout(boothWait);photoStage.remove();photoStyle.remove();box.classList.remove('jl-posing');photoTarget?.dispose();photoBox.remove();burst=null;dampStrings(true);pads.remove();meter.remove();trickBar.remove();qGen++;clearTimeout(qT);clearInterval(tyT);clearInterval(clockTimer);clearTimeout(draftTimer);tools.remove();menuButton.remove();if(gt&&originalTitle)gt.prepend(originalTitle);if (PR) PR.dispose(); db.remove(); fsb.remove(); fsx.remove(); hud.remove(); if (gt) gt.style.display = ''; try { if (document.fullscreenElement) document.exitFullscreen(); } catch (e) {} pad.remove(); dlg.remove(); clog.remove(); cbtn.remove(); clearTimeout(questionPendingTimer);answerStatus.remove();cbar.remove(); chist.remove(); if (npill) npill.remove();  clearTimeout(noteT); if (ws) try { ws.close(); } catch (e) {} clearTimeout(respT); setMusic(false); if (actx) try { actx.close(); } catch (e) {} wbtn.remove(); btn2.remove(); errBox.remove(); offs.forEach(f => f()); if (gv) { VP.forEach(q => { q.v.pause(); q.v.removeAttribute('src'); q.v.load(); }); } VP.forEach(q => q.tex.dispose()); cache.forEach(c=>sc.add(c.staticP,c.dynamicP));sc.traverse(m => { try { if (m.geometry) m.geometry.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach(q => { if (q.map && q.map.dispose) q.map.dispose(); q.dispose(); }); } catch (e) {} }); rd.dispose(); try { rd.forceContextLoss(); } catch (e) {} };
};

// Keep new media with this entry script while older assets keep their independent pin.
if(document.currentScript?.src)window.JLGame.edition=new URL('.',document.currentScript.src).href;

/* The process in 3D: ground, gravel, sand and bricks, laid as the page scrolls.
   LandiScene(canvas, tags) returns { draw(p), resize() }, where p runs from 0 to 1. */
window.LandiScene = function (canvas, tags) {
  const T = window.THREE;
  const gl = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFSoftShadowMap;
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.12;
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 80), dummy = new T.Object3D(), col = new T.Color();

  /* ---- helpers ---- */
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const clamp = v => Math.min(1, Math.max(0, v));
  const span = (p, a, b) => clamp((p - a) / (b - a));
  const smooth = t => t * t * (3 - 2 * t);
  const land = t => 1 - Math.pow(1 - t, 3);
  function grain(base, spread, specks, size = 256) {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), im = g.createImageData(size, size);
    for (let i = 0; i < im.data.length; i += 4) { const n = (rnd() - .5) * spread; for (let k = 0; k < 3; k++) im.data[i + k] = base[k] + n; im.data[i + 3] = 255 }
    g.putImageData(im, 0, 0);
    specks.forEach(([color, count, r]) => { g.fillStyle = color; for (let i = 0; i < count; i++) { g.beginPath(); g.ellipse(rnd() * size, rnd() * size, r * (.4 + rnd()), r * (.3 + rnd() * .7), rnd() * 3, 0, 7); g.fill() } });
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4;
    return t;
  }
  /* texture coordinates from real size, so nothing looks stretched */
  function trueUV(geo, size) {
    const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) { const ax = Math.abs(n.getX(i)) > .5, ay = Math.abs(n.getY(i)) > .5; uv.setXY(i, (ax ? p.getZ(i) : p.getX(i)) / size, (ay ? p.getZ(i) : p.getY(i)) / size) }
    return geo;
  }
  const mat = (o) => new T.MeshStandardMaterial(Object.assign({ roughness: .92, metalness: 0 }, o));
  const add = (geo, m, cast = true) => { const x = new T.Mesh(geo, m); x.castShadow = cast; x.receiveShadow = true; scene.add(x); return x };

  /* ---- light ---- */
  scene.add(new T.HemisphereLight(0xffffff, 0x9a9288, 1.05));
  const sun = new T.DirectionalLight(0xfff1dc, 3.3);
  sun.position.set(-7, 12, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
  Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 34 });
  scene.add(sun);
  const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.ShadowMaterial({ opacity: .2 }));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -1.5; floor.receiveShadow = true; scene.add(floor);

  /* ---- 1. ground: rough grass, scraped flat ---- */
  const X0 = -6, X1 = 6, Z = 3.5, DEEP = 1.5;
  const soilTex = grain([104, 84, 68], 30, [['#4a3a2e', 200, 4], ['#8d7a68', 110, 3], ['#5d4a3b', 220, 6]]);
  const soilGeo = trueUV(new T.BoxGeometry(X1 - X0, DEEP, Z * 2, 110, 6, 64), 2.6);
  const sp = soilGeo.attributes.position, sBase = sp.array.slice(), sCol = new Float32Array(sp.count * 3);
  soilGeo.setAttribute('color', new T.BufferAttribute(sCol, 3));
  const soil = add(soilGeo, mat({ map: soilTex, vertexColors: true, roughness: 1 }));
  soil.position.y = -DEEP / 2;
  const hill = (x, z) => .34 + .2 * Math.sin(x * 1.1 + 1) * Math.cos(z * 1.3) + .11 * Math.sin(x * 2.9 + z * 2.1) + .05 * Math.sin(x * 7 + z * 5) + .03 * Math.sin(z * 13 - x * 9);
  const blade = add(new T.BoxGeometry(.14, .75, Z * 2 + .5), mat({ color: 0x00c868, roughness: .5, metalness: .25 }));
  let soilAt = -1;
  function ground(t) {
    if (t === soilAt) return; soilAt = t;
    const edge = X0 - .8 + t * (X1 - X0 + 1.9);
    for (let i = 0; i < sp.count; i++) {
      const x = sBase[i * 3], y = sBase[i * 3 + 1], z = sBase[i * 3 + 2], cut = clamp((edge - x) / .5 + .5);
      const top = y > DEEP / 2 - .01, h = top ? hill(x, z) * (1 - cut) : 0;
      sp.array[i * 3 + 1] = y + h;
      const g = top ? 1 - cut : 0, v = .92 + .16 * Math.sin(x * 19 + z * 23);
      sCol[i * 3] = v * (1 - g * .3); sCol[i * 3 + 1] = v * (1 + g * .22); sCol[i * 3 + 2] = v * (1 - g * .5);
    }
    sp.needsUpdate = true; soilGeo.attributes.color.needsUpdate = true; soilGeo.computeVertexNormals();
    blade.position.set(edge + .2, .32, 0); blade.visible = t > .001 && t < .999;
  }

  /* ---- 2. gravel ---- */
  const G0 = -4.5, GH = .46;
  const gravelTex = grain([112, 113, 112], 40, [['#5b5d5e', 420, 5], ['#959693', 300, 5], ['#434648', 200, 4]]);
  const bed = add(trueUV(new T.BoxGeometry(X1 - G0, 1, Z * 2), 2), mat({ map: gravelTex, roughness: 1 }));
  const NS = 2600, stones = new T.InstancedMesh(new T.IcosahedronGeometry(.105, 0), mat({ flatShading: true, roughness: .95 }), NS);
  stones.castShadow = stones.receiveShadow = true; stones.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(stones);
  const st = Array.from({ length: NS }, (_, i) => {
    const face = i % 9 === 0, side = i % 27 === 0;
    const x = side ? G0 : G0 + .05 + rnd() * (X1 - G0 - .1), z = side ? (rnd() - .5) * Z * 2 : face ? Z : (rnd() - .5) * (Z * 2 - .1);
    const y = face || side ? rnd() * GH * .85 + .04 : GH - .02 + rnd() * .05;
    const g = .16 + rnd() * rnd() * .42; stones.setColorAt(i, col.setRGB(g, g * .985, g * .95));
    return { x, y, z, rx: rnd() * 6, ry: rnd() * 6, s: .55 + rnd() * .8, d: .72 * (X1 - x) / (X1 - G0) + rnd() * .1, up: 1.6 + rnd() * 2 };
  });
  let gravelAt = -1;
  function gravel(t) {
    if (t === gravelAt) return; gravelAt = t;
    const h = Math.max(.001, smooth(t) * GH); bed.scale.y = h; bed.position.set((X1 + G0) / 2, h / 2, 0); bed.visible = t > .02;
    st.forEach((s, i) => {
      const k = clamp((t - s.d) / .18), e = k * k;
      dummy.position.set(s.x, s.y + (1 - e) * s.up, s.z); dummy.rotation.set(s.rx + (1 - e) * 3, s.ry, 0);
      dummy.scale.setScalar(k > 0 ? s.s * Math.min(1, k * 4) : .0001); dummy.updateMatrix(); stones.setMatrixAt(i, dummy.matrix);
    });
    stones.instanceMatrix.needsUpdate = true;
  }

  /* ---- 3. sand, levelled with a straight edge ---- */
  const S0 = -3, SH = .17, sandTop = GH + SH;
  const sandTex = grain([198, 170, 124], 30, [['#a5834f', 300, 1.2], ['#dcc79c', 260, 1.2]]); sandTex.repeat.set(3, 2);
  const sand = add(new T.BoxGeometry(1, SH, Z * 2), mat({ map: sandTex, roughness: 1 }));
  const bar = add(new T.BoxGeometry(.2, .16, Z * 2 + .7), mat({ color: 0xd4d8da, roughness: .35, metalness: .7 }));
  function level(t) {
    const w = Math.max(.001, t * (X1 - S0)); sand.visible = t > .002; sand.scale.x = w; sand.position.set(X1 - w / 2, GH + SH / 2, 0);
    bar.position.set(X1 - w - .06, sandTop + .05, 0); bar.visible = t > .002 && t < .999;
  }

  /* ---- 4. bricks: light border, dark herringbone, one green brick last ---- */
  const C = .5, P0 = -1.5, NX = 15, NZ = 14, BH = .27, J = .024;
  const bricks = [], used = new Set(), key = (a, b) => a + ',' + b, inside = (a, b) => a > 0 && b > 0 && a < NX - 1 && b < NZ - 1;
  for (let b = 0; b < NZ; b++) for (let a = 0; a < NX; a++) {
    if (!inside(a, b)) { bricks.push({ a, b, w: 1, d: 1, k: 'edge' }); continue }
    const m = ((a - b) % 4 + 4) % 4;
    if (m === 0 && inside(a + 1, b)) { bricks.push({ a, b, w: 2, d: 1, k: 'dark' }); used.add(key(a, b)).add(key(a + 1, b)) }
    if (m === 3 && inside(a, b + 1)) { bricks.push({ a, b, w: 1, d: 2, k: 'dark' }); used.add(key(a, b)).add(key(a, b + 1)) }
  }
  for (let b = 1; b < NZ - 1; b++) for (let a = 1; a < NX - 1; a++) if (!used.has(key(a, b))) bricks.push({ a, b, w: 1, d: 1, k: 'dark' });
  const last = bricks.filter(q => q.w === 2).sort((p, q) => Math.hypot(p.a - 5, p.b - 9) - Math.hypot(q.a - 5, q.b - 9))[0]; last.k = 'green';
  const conc = grain([232, 232, 232], 46, [['#bdbdbd', 160, 1.6], ['#ffffff', 120, 1.4]]);
  const sets = [['long', q => q.w * q.d === 2 && q.k !== 'green', 2], ['short', q => q.w * q.d === 1, 1], ['green', q => q.k === 'green', 2]].map(([name, test, len]) => {
    const list = bricks.filter(test);
    const m = new T.InstancedMesh(new T.RoundedBoxGeometry(len * C - J, BH, C - J, 2, .022), mat({ map: conc, bumpMap: conc, bumpScale: .5, roughness: name === 'green' ? .55 : .82 }), list.length);
    m.castShadow = m.receiveShadow = true; m.instanceMatrix.setUsage(T.DynamicDrawUsage); scene.add(m);
    list.forEach((q, i) => {
      const v = rnd();
      if (q.k === 'green') col.set(0x00d66e); else if (q.k === 'edge') col.setRGB(.6 + v * .08, .56 + v * .08, .47 + v * .08); else { const g = .042 + v * .035; col.setRGB(g, g * 1.04, g * 1.1) }
      m.setColorAt(i, col);
      q.x = P0 + (q.a + q.w / 2) * C; q.z = -Z + (q.b + q.d / 2) * C; q.turn = q.d === 2 ? Math.PI / 2 : 0;
      q.at = q.k === 'green' ? .84 : (q.k === 'edge' ? .02 : .2) + .52 * ((NX - q.a) / NX * .8 + (q.b / NZ) * .2) * (q.k === 'edge' ? .7 : 1) + v * .03;
      q.tilt = (rnd() - .5) * .9;
    });
    return { m, list };
  });
  let brickAt = -1;
  function lay(t) {
    if (t === brickAt) return; brickAt = t;
    sets.forEach(({ m, list }) => {
      list.forEach((q, i) => {
        const k = clamp((t - q.at) / (q.k === 'green' ? .16 : .1)), e = land(k), high = q.k === 'green' ? 2.6 : 1.5;
        dummy.position.set(q.x, sandTop + BH / 2 + (1 - e) * high, q.z); dummy.rotation.set((1 - e) * q.tilt, q.turn, (1 - e) * q.tilt * .6);
        dummy.scale.setScalar(k > 0 ? Math.min(1, .3 + k * 3) : .0001); dummy.updateMatrix(); m.setMatrixAt(i, dummy.matrix);
      });
      m.instanceMatrix.needsUpdate = true;
    });
  }

  /* ---- labels fixed to each layer ---- */
  const spots = [[-5.3, -.7, Z, .1], [-3.8, GH * .5, Z, .38], [-2.3, GH + SH * .5, Z, .62], [2.2, sandTop + BH * .5, Z, .93]].map(([x, y, z, from], i) => ({ v: new T.Vector3(x, y, z), from, el: tags[i] }));

  let W = 1, H = 1, wide = true;
  function resize() {
    const r = canvas.parentNode.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height); wide = W > 900;
    gl.setPixelRatio(Math.min(devicePixelRatio || 1, wide ? 2 : 1.75)); gl.setSize(W, H, false); cam.aspect = W / H;
    if (wide) cam.setViewOffset(W, H, -W * .15, -H * .01, W, H); else cam.setViewOffset(W, H, 0, H * .07, W, H);
    cam.updateProjectionMatrix();
  }
  const look = new T.Vector3(0, -.1, 0), v = new T.Vector3();
  function draw(p) {
    ground(span(p, .02, .22)); gravel(span(p, .25, .47)); level(span(p, .5, .67)); lay(span(p, .69, .985));
    const a = -.62 + .5 * smooth(p), far = wide ? 32.5 - 2 * smooth(p) + Math.max(0, 1.6 - W / H) * 20 : 39 / Math.min(1, W / H * 1.32), tall = .5 + .12 * smooth(p);
    cam.position.set(Math.sin(a) * far * Math.cos(tall), Math.sin(tall) * far, Math.cos(a) * far * Math.cos(tall)); cam.lookAt(look);
    gl.render(scene, cam);
    spots.forEach(s => { v.copy(s.v).project(cam); s.el.style.transform = `translate(${((v.x + 1) / 2 * W).toFixed(1)}px,${((1 - v.y) / 2 * H).toFixed(1)}px)`; s.el.classList.toggle('on', p >= s.from) });
  }
  resize();
  return { draw, resize };
};

import { clamp, isTall, loadThree, mix } from "./motion";

// A villa modelled entirely in code. Every part has a moment on a 0 to 1
// timeline when it arrives: the land, the planting, the structure, the evening.
export async function createVilla(canvas) {
  const T = await loadThree();
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(30, 1, 1, 220);
  const parts = [];

  // Soft sky so glass and water have something to reflect.
  const sky = new T.Scene();
  sky.add(new T.Mesh(new T.SphereGeometry(50, 24, 16), new T.ShaderMaterial({
    side: T.BackSide,
    vertexShader: "varying vec3 v; void main(){ v = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: "varying vec3 v; void main(){ vec3 c = mix(vec3(.75,.72,.66), vec3(.42,.62,.78), smoothstep(-.1,.7,v.y)); c += vec3(1.6,1.2,.8) * pow(max(dot(v, normalize(vec3(.6,.5,.5))), 0.), 24.); gl_FragColor = vec4(c, 1.); }",
  })));
  const pmrem = new T.PMREMGenerator(renderer);
  const env = pmrem.fromScene(sky, 0.03).texture;
  scene.environment = env;

  const std = (color, roughness = 0.85, extra = {}) => new T.MeshStandardMaterial({ color, roughness, envMapIntensity: 0.45, ...extra });

  // Fine grain drawn to a small canvas, so large surfaces are not flat colour.
  const grain = (base, spread, lines) => {
    const c = document.createElement("canvas");
    c.width = c.height = 256;
    const g = c.getContext("2d");
    g.fillStyle = base;
    g.fillRect(0, 0, 256, 256);
    let seed = 7;
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    if (lines === "block") {
      for (let y = 0; y < 8; y++) for (let x = 0; x < 5; x++) {
        g.fillStyle = `rgba(${rnd() > 0.5 ? "255,220,190" : "40,10,0"},${rnd() * spread})`;
        g.fillRect((x + (y % 2) / 2) * 51.2 + 1.5, y * 32 + 1.5, 48, 29);
        g.fillRect((x + (y % 2) / 2) * 51.2 - 254.5, y * 32 + 1.5, 48, 29);
      }
    } else {
      for (let i = 0; i < 3800; i++) {
        g.fillStyle = `rgba(${rnd() > 0.5 ? "255,255,255" : "0,0,0"},${rnd() * spread})`;
        const x = rnd() * 256;
        const y = rnd() * 256;
        if (lines === "wood") g.fillRect(x, y, 1, 30 + rnd() * 60);
        else g.fillRect(x, y, 2, 2);
      }
    }
    const t = new T.CanvasTexture(c);
    t.wrapS = t.wrapT = T.RepeatWrapping;
    t.colorSpace = T.SRGBColorSpace;
    return t;
  };
  const laterite = grain("#8a5a49", 0.2, "block");
  laterite.repeat.set(2, 1);
  const wood = grain("#8f6444", 0.12, "wood");
  const soil = grain("#85695a", 0.14);
  soil.repeat.set(5, 4);
  const lawnMap = grain("#5c7452", 0.16);
  lawnMap.repeat.set(9, 7);

  const M = {
    soil: std("#fff", 1, { map: soil }),
    lawn: std("#fff", 1, { map: lawnMap }),
    road: std("#8d9391", 0.95),
    stone: std("#cfccc2", 0.8),
    plaster: std("#f3f0e8", 0.9),
    laterite: std("#fff", 0.95, { map: laterite }),
    wood: std("#fff", 0.6, { map: wood }),
    dark: std("#263331", 0.5),
    trunk: std("#6a4b38", 1),
    leafA: std("#4a6346", 1),
    leafB: std("#627a50", 1),
    bloom: std("#d3a09c", 1),
    inside: std("#efe2cc", 0.9, { emissive: "#ff9d47", emissiveIntensity: 0 }),
    lamp: std("#fff3dd", 0.4, { emissive: "#ffb25e", emissiveIntensity: 0 }),
    cloth: std("#d9d4c8", 1),
    glass: new T.MeshPhysicalMaterial({ color: "#bcd6d4", roughness: 0.04, metalness: 0, transparent: true, opacity: 0.24, envMapIntensity: 1.5, side: T.DoubleSide, depthWrite: false }),
    water: new T.MeshPhysicalMaterial({ color: "#2c8c93", roughness: 0.06, envMapIntensity: 1.2, emissive: "#29c4c4", emissiveIntensity: 0 }),
  };

  // how: grow = rises from its base, drop = lowered in from above,
  //      pop = scales from a point, slide = arrives from the side.
  const place = (mesh, x, y, z, from, span, how) => {
    mesh.position.set(x, y, z);
    mesh.traverse((m) => { if (m.isMesh) { m.castShadow = m.material !== M.glass && m.material !== M.water; m.receiveShadow = true; } });
    scene.add(mesh);
    parts.push({ mesh, x, y, z, from, span, how });
    return mesh;
  };
  const box = (w, h, d, mat, x, y, z, from, span = 0.06, how = "grow") => {
    const g = new T.BoxGeometry(w, h, d);
    g.translate(0, h / 2, 0);
    return place(new T.Mesh(g, mat), x, y, z, from, span, how);
  };

  // The land
  const land = new T.Mesh(new T.BoxGeometry(32, 0.7, 25), M.soil);
  land.position.y = -0.36;
  land.receiveShadow = true;
  scene.add(land);
  const ground = new T.Mesh(new T.CircleGeometry(90, 48), new T.ShadowMaterial({ opacity: 0.22 }));
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.72;
  ground.receiveShadow = true;
  scene.add(ground);

  const corners = [[-15, -11.5], [15, -11.5], [15, 8.6], [-15, 8.6]];
  corners.forEach(([x, z], i) => box(0.22, 1.7, 0.22, M.plaster, x, 0, z, 0.01 + i * 0.012, 0.03));
  corners.forEach(([x, z], i) => {
    const [nx, nz] = corners[(i + 1) % 4];
    const len = Math.hypot(nx - x, nz - z);
    const g = new T.BoxGeometry(len, 0.05, 0.05);
    g.translate(len / 2, 0, 0);
    const m = new T.Mesh(g, std("#d5686c", 0.8));
    m.rotation.y = -Math.atan2(nz - z, nx - x);
    place(m, x, 1.4, z, 0.05 + i * 0.02, 0.03, "string");
  });

  // Lawn, road, stones
  box(30.6, 0.1, 20.6, M.lawn, 0, 0, -1.6, 0.14, 0.08, "spread");
  box(32, 0.08, 3.1, M.road, 0, 0, 10.9, 0.13, 0.07, "stretch");
  for (let i = 0; i < 6; i++) box(1.9, 0.14, 0.75, M.stone, -4.6, 0.08, 8.2 - i * 1.08, 0.24 + i * 0.01, 0.03, "pop");

  // Trees: a trunk and a loose cloud of leaf clusters
  let seed = 11;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // One lumpy ball of foliage, reused at many sizes and angles.
  const clump = new T.IcosahedronGeometry(1, 4);
  const at = clump.attributes.position;
  const v = new T.Vector3();
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i);
    const n = Math.sin(v.x * 9.1 + v.y * 5.3) * Math.sin(v.y * 8.3 + v.z * 6.1) * Math.sin(v.z * 9.7 + v.x * 4.9);
    const fine = Math.sin(v.x * 23 + v.z * 19) * Math.sin(v.y * 27 + v.x * 13);
    v.multiplyScalar(1 + n * 0.2 + fine * 0.09);
    at.setXYZ(i, v.x, v.y, v.z);
  }
  // Rounded shading: light the foliage as a soft mass, not as facets.
  const soft = clump.attributes.normal;
  for (let i = 0; i < at.count; i++) {
    v.fromBufferAttribute(at, i).normalize();
    soft.setXYZ(i, v.x, v.y, v.z);
  }
  const tree = (x, z, h, mat, from) => {
    const g = new T.Group();
    const trunk = new T.Mesh(new T.CylinderGeometry(0.1 * h * 0.3, 0.16 * h * 0.3, h * 0.62, 7), M.trunk);
    trunk.position.y = h * 0.31;
    g.add(trunk);
    // All leaves of a tree are drawn in two calls instead of twenty.
    const spot = new T.Object3D();
    [[mat, 15], [mat === M.bloom ? mat : M.leafB, 5]].forEach(([m, n]) => {
      const leaves = new T.InstancedMesh(clump, m, n);
      for (let i = 0; i < n; i++) {
        const r = h * (0.08 + rnd() * 0.085);
        const a = rnd() * 6.28;
        const s = Math.sqrt(rnd()) * h * 0.27;
        spot.position.set(Math.cos(a) * s, h * (0.56 + rnd() * 0.36 * (1 - s / (h * 0.42))), Math.sin(a) * s);
        spot.rotation.set(rnd() * 3, rnd() * 3, 0);
        spot.scale.set(r, r * 0.8, r);
        spot.updateMatrix();
        leaves.setMatrixAt(i, spot.matrix);
      }
      leaves.frustumCulled = false;
      g.add(leaves);
    });
    place(g, x, 0.05, z, from, 0.09, "pop");
  };
  [[-13, 5.6, 6.4, "leafA"], [13.2, -8.6, 8, "leafA"], [-13.2, -9, 7.4, "leafB"], [12.9, 6.6, 4.6, "bloom"], [8.6, -9.8, 6.4, "leafB"], [-12.7, -2, 5, "leafA"], [2.6, -10, 7, "leafA"]]
    .forEach(([x, z, h, m], i) => tree(x, z, h, M[m], 0.18 + i * 0.014));

  // Grass tufts
  const blades = new T.InstancedMesh(new T.ConeGeometry(0.045, 0.34, 3), M.leafB, 2600);
  const dummy = new T.Object3D();
  for (let i = 0; i < 2600; i++) {
    let x = 0;
    let z = 0;
    do { x = -15 + rnd() * 30; z = -11.5 + rnd() * 20; } while ((x > -11.6 && x < 11.8 && z > -8.4 && z < 7.9) || (x > -5.8 && x < -3.4 && z > 2));
    dummy.position.set(x, 0.22, z);
    dummy.rotation.set((rnd() - 0.5) * 0.7, rnd() * 3, (rnd() - 0.5) * 0.7);
    dummy.scale.setScalar(0.6 + rnd() * 0.9);
    dummy.updateMatrix();
    blades.setMatrixAt(i, dummy.matrix);
  }
  place(blades, 0, 0, 0, 0.2, 0.08, "grow");
  blades.castShadow = false;

  // Ground floor
  box(17, 0.45, 11.6, M.stone, -2.6, 0, -2.2, 0.32, 0.05);
  box(16, 3.1, 0.35, M.plaster, -2.6, 0.45, -7.6, 0.38, 0.07);
  box(0.55, 3.5, 12.4, M.laterite, -10.8, 0, -2, 0.4, 0.08);
  box(0.35, 3.1, 6.4, M.plaster, 5.2, 0.45, -4.6, 0.42, 0.07);
  box(4.2, 3.1, 0.35, M.laterite, -8.5, 0.45, 2.6, 0.43, 0.07);
  box(15.6, 3, 0.1, M.inside, -2.7, 0.46, -7.36, 0.45, 0.06);
  box(0.12, 3, 5, M.inside, -6.3, 0.46, -4.8, 0.45, 0.06);
  box(1.5, 2.7, 0.14, M.wood, -4.6, 0.45, 2.6, 0.5, 0.05);
  [-3.5, -1.2, 1.1, 3.4, 5.2].forEach((x, i) => box(0.12, 3.1, 0.16, M.dark, x, 0.45, 2.6, 0.46 + i * 0.008, 0.05));
  [-2.35, -0.05, 2.25, 4.3].forEach((x, i) => box(i === 3 ? 1.7 : 2.2, 3.05, 0.05, M.glass, x, 0.45, 2.6, 0.72 + i * 0.012, 0.04, "drop"));
  box(0.05, 3.05, 3.9, M.glass, 5.2, 0.45, 0.6, 0.76, 0.04, "drop");

  // Furniture, seen through the glass
  box(3.6, 0.45, 1.2, M.cloth, 0.6, 0.45, -1.2, 0.62, 0.04, "pop");
  box(3.6, 0.55, 0.35, M.cloth, 0.6, 0.85, -1.7, 0.63, 0.04, "pop");
  box(1.6, 0.35, 0.8, M.wood, 0.6, 0.45, 0.5, 0.64, 0.04, "pop");
  box(4.4, 1, 0.8, M.wood, -3.2, 0.45, -5.4, 0.62, 0.04, "pop");
  [-4.6, -3.2, -1.8].forEach((x) => place(new T.Mesh(new T.SphereGeometry(0.2, 14, 10), M.lamp), x, 2.5, -5.4, 0.66, 0.04, "pop"));

  // First floor, reaching out over the entrance
  box(18.2, 0.4, 13.4, M.plaster, -2.6, 3.55, -1.5, 0.55, 0.07, "drop");
  box(17.7, 0.06, 12.9, M.wood, -2.6, 3.47, -1.5, 0.56, 0.07, "drop");
  box(13.6, 3, 0.35, M.plaster, -4, 3.95, -7.2, 0.6, 0.07);
  box(0.35, 3, 11.4, M.plaster, -10.6, 3.95, -1.6, 0.61, 0.07);
  box(0.35, 3, 11.4, M.plaster, 2.6, 3.95, -1.6, 0.62, 0.07);
  box(12.8, 2.9, 0.1, M.inside, -4, 3.96, -6.96, 0.63, 0.06);
  box(0.12, 2.9, 7, M.inside, -4, 3.96, -3.4, 0.63, 0.06);
  box(3.4, 0.6, 2.4, M.cloth, 0, 3.95, -3.6, 0.65, 0.04, "pop");
  [-7.3, -0.8].forEach((x) => place(new T.Mesh(new T.SphereGeometry(0.26, 14, 10), M.lamp), x, 6.1, -1.6, 0.68, 0.04, "pop"));
  box(12.8, 3, 0.05, M.glass, -4, 3.95, 3.5, 0.77, 0.05, "drop");
  [-4, -0.8].forEach((x, i) => box(0.1, 3, 0.14, M.dark, x, 3.95, 3.5, 0.66 + i * 0.01, 0.05));
  for (let i = 0; i < 19; i++) box(0.09, 3, 0.34, M.wood, -10.2 + i * 0.33, 3.95, 4.05, 0.7 + i * 0.005, 0.05, "slide");

  // Terrace rail and roof
  box(8.4, 0.95, 0.05, M.glass, 2.3, 3.95, 5, 0.79, 0.04, "drop");
  box(0.05, 0.95, 10, M.glass, 6.4, 3.95, 0, 0.8, 0.04, "drop");
  box(15.6, 0.38, 13.8, M.plaster, -4, 7, -1.2, 0.7, 0.08, "drop");
  box(15.1, 0.06, 13.3, M.wood, -4, 6.92, -1.2, 0.71, 0.08, "drop");

  // Pool, deck and pergola
  box(6.6, 0.3, 11.6, M.wood, 8.8, 0, -1, 0.42, 0.06, "spread");
  box(5.2, 0.36, 9.2, M.stone, 9, 0.02, -0.2, 0.46, 0.05, "spread");
  const water = box(4.5, 0.05, 8.5, M.water, 9, 0.36, -0.2, 0.52, 0.06, "spread");
  [[7, -7.9], [11.6, -7.9], [7, -5.4], [11.6, -5.4]].forEach(([x, z], i) => box(0.18, 2.8, 0.18, M.wood, x, 0.2, z, 0.64 + i * 0.01, 0.05));
  for (let i = 0; i < 9; i++) box(0.12, 0.2, 3.4, M.wood, 6.9 + i * 0.6, 3, -6.6, 0.68 + i * 0.006, 0.05, "drop");
  [[12.4, 3.4], [12.6, 1], [5.9, 6.2], [-11.8, 4], [-8.8, 3.7], [-7.4, 3.6]].forEach(([x, z], i) => {
    const s = new T.Mesh(clump, i === 3 ? M.bloom : M.leafB);
    s.scale.setScalar(0.6);
    const bush = new T.Group();
    bush.add(s);
    place(bush, x, 0.4, z, 0.66 + i * 0.012, 0.05, "pop");
  });
  box(30.4, 1.3, 0.25, M.plaster, 0, 0, -11.7, 0.34, 0.07, "stretch");
  box(0.25, 1.3, 20, M.plaster, -15.2, 0, -1.8, 0.35, 0.07);

  // Light
  const hemi = new T.HemisphereLight("#dfeef0", "#8a6a50", 1);
  const sun = new T.DirectionalLight("#fff1da", 3);
  sun.castShadow = true;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  sun.shadow.mapSize.setScalar(small ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 5, far: 90 });
  // Shadows are redrawn only when something has moved.
  sun.shadow.autoUpdate = false;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun);
  const lamps = [[-1.5, 2.7, -1], [-3.2, 2.8, -4.6], [-7, 5.8, -1], [0, 5.8, -1], [-4.6, 2.6, 4.2]].map(([x, y, z]) => {
    const l = new T.PointLight("#ffab5c", 0, 16, 1.7);
    l.position.set(x, y, z);
    scene.add(l);
    return l;
  });

  const out = (t) => 1 - Math.pow(1 - t, 3);
  const back = (t) => 1 + 2.2 * Math.pow(t - 1, 3) + 1.2 * Math.pow(t - 1, 2);
  const dayColor = new T.Color("#fff1da");
  const lowColor = new T.Color("#ff9e6b");
  const skyDay = new T.Color("#dfeef0");
  const skyNight = new T.Color("#5f8f9c");
  const e = 0.0001;
  let shown = -1;
  let target = 0;
  let tilt = 0;
  const pointer = { x: 0, y: 0 };

  const pose = (p) => {
    sun.shadow.needsUpdate = true;
    parts.forEach(({ mesh, x, y, z, from, span, how }) => {
      const t = clamp((p - from) / span);
      mesh.visible = t > 0;
      if (!t) return;
      const o = Math.max(out(t), e);
      if (how === "grow") mesh.scale.y = o;
      if (how === "pop") mesh.scale.setScalar(Math.max(back(t), e));
      if (how === "string") { mesh.scale.x = o; mesh.visible = p < 0.34; }
      if (how === "stretch") mesh.scale.x = o;
      if (how === "spread") mesh.scale.set(o, 1, o);
      if (how === "drop") mesh.position.y = y + (1 - o) * 9;
      if (how === "slide") mesh.position.set(x + (1 - o) * 10, y, z + (1 - o) * 5);
    });
    const dusk = clamp((p - 0.84) / 0.13);
    sun.intensity = mix(3, 0.42, dusk);
    sun.color.lerpColors(dayColor, lowColor, dusk);
    sun.position.set(mix(20, -26, p * 0.75), mix(30, 11, dusk), 22);
    hemi.intensity = mix(1.05, 0.42, dusk);
    hemi.color.lerpColors(skyDay, skyNight, dusk);
    scene.environmentIntensity = mix(1, 0.32, dusk);
    lamps.forEach((l, i) => { l.intensity = 46 * clamp(dusk * 2.2 - i * 0.25); });
    M.inside.emissiveIntensity = 0.75 * dusk;
    M.lamp.emissiveIntensity = 5 * dusk;
    M.water.emissiveIntensity = 0.5 * dusk;
    ground.material.opacity = mix(0.22, 0.5, dusk);
    renderer.toneMappingExposure = mix(0.92, 1.12, dusk);
  };

  let ratio = 1;
  const resize = (r = ratio) => {
    ratio = r;
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    renderer.setPixelRatio(ratio);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    if (!isTall()) camera.setViewOffset(w, h, -w * (0.155 + clamp(1.6 - w / h, 0, 0.3) * 0.17), 0, w, h);
    else camera.setViewOffset(w, h, 0, h * 0.09, w, h);
    camera.updateProjectionMatrix();
  };

  return {
    // Prepare every material and shadow with the whole house standing.
    async warm() {
      renderer.setSize(64, 64, false);
      pose(1);
      camera.position.set(20, 20, 50);
      camera.lookAt(0, 0, 0);
      await renderer.compileAsync(scene, camera);
      renderer.render(scene, camera);
      shown = -1;
    },
    pointer,
    resize,
    set(p) { target = p; },
    draw(time) {
      const next = shown < 0 ? target : shown + (target - shown) * 0.2;
      if (Math.abs(next - shown) > 0.00005) { shown = next; pose(shown); }
      tilt += (pointer.x - tilt) * 0.04;
      const p = shown;
      const angle = mix(-0.72, 0.56, p) + tilt * 0.12 + Math.sin(time * 0.25) * 0.012;
      const far = mix(84, 62, out(p)) * Math.max(1, (isTall() ? 1.12 : 1.6) / camera.aspect);
      const high = mix(0.74, 0.2, out(clamp(p * 1.05)));
      camera.position.set(Math.sin(angle) * Math.cos(high) * far, Math.sin(high) * far + 1, Math.cos(angle) * Math.cos(high) * far);
      camera.lookAt(0, mix(0, 2.6, p), 0);
      water.position.y = 0.36 + Math.sin(time * 1.4) * 0.012;
      renderer.render(scene, camera);
    },
    destroy() {
      scene.traverse((o) => { o.geometry?.dispose(); if (o.material) { o.material.map?.dispose(); o.material.dispose(); } });
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}

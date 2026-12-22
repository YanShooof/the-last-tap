// Palette entries are horizon, zenith, ground, rock, foliage, and sunlight.
const palette = [
  [0xffbf89, 0x416998, 0x758147, 0x805341, 0x24524b, 0xffd194],
  [0xf39572, 0x203256, 0x555d72, 0x2d394d, 0x284060, 0xffbb91],
  [0x505284, 0x070d23, 0x706b83, 0x3b4568, 0x494373, 0xffedd6],
  [0xffae91, 0x453771, 0x67618b, 0x36375a, 0x50436b, 0xffd0a8],
  [0x797398, 0x1f2c4d, 0x465264, 0x30394a, 0x1a3643, 0x9fe5ff],
  [0x437484, 0x09182e, 0x405754, 0x293541, 0x153443, 0x97dcfe],
  [0xd67795, 0x1b2251, 0x454572, 0x24284e, 0x39315e, 0xffa684],
  [0x967bdd, 0x150e37, 0x594e8f, 0x2d2559, 0x393267, 0xf4baff],
  [0xffe4b8, 0x447dc4, 0x91aa89, 0x896352, 0x3d7572, 0xffe4c2],
  [0x188598, 0x75e8dc, 0xaca780, 0x42788a, 0x206775, 0xacf6ff],
];
const geo = {
  b: new V.BoxGeometry(),
  s: new V.SphereGeometry(0.5, 14, 10),
  c: new V.ConeGeometry(0.5, 1, 9),
  y: new V.CylinderGeometry(0.5, 0.5, 1, 18),
  p: new V.OctahedronGeometry(0.55),
  r: new V.DodecahedronGeometry(0.5),
  pine: new V.ConeGeometry(0.5, 1, 8),
  tor: new V.TorusGeometry(0.5, 0.04, 8, 40),
  halo: new V.PlaneGeometry(),
};
const color = (c) => new V.Color(c).convertSRGBToLinear();
const mats = new Map(),
  lights = new Map();
function mat(c) {
  if (!mats.has(c)) mats.set(c, new V.MeshStandardMaterial({ color: color(c), roughness: 0.94 }));
  return mats.get(c);
}
function lit(c) {
  if (!lights.has(c)) lights.set(c, new V.MeshBasicMaterial({ color: color(c) }));
  return lights.get(c);
}
function clear(c, o) {
  const m = new V.MeshBasicMaterial({
    color: color(c),
    transparent: true,
    opacity: o,
    side: V.DoubleSide,
    depthWrite: false,
  });
  m.userData.dispose = true;
  return m;
}
function group(parent, x = 0, y = 0, z = 0) {
  const g = new V.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}
function M(par, type, c, x, y, z, sx = 1, sy = sx, sz = sx) {
  const m = new V.Mesh(geo[type] || type, c?.isMaterial ? c : mat(c));
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = !m.material.isMeshBasicMaterial;
  m.receiveShadow = true;
  par.add(m);
  return m;
}
const block = (g, c, ...v) => M(g, "b", c, ...v);
function lamp(g, c, x, y, z, r) {
  M(g, "s", lit(c), x, y, z, r);
  halo(g, c, x, y, z, r * 6);
}
function softMap() {
  const cn = document.createElement("canvas");
  cn.width = cn.height = 128;
  const a = cn.getContext("2d"),
    grad = a.createRadialGradient(64, 64, 0, 64, 64, 64);
  for (const [t, c] of [
    [0, "#fff"],
    [0.2, "#ffffff90"],
    [0.52, "#ffffff30"],
    [1, "#ffffff00"],
  ])
    grad.addColorStop(t, c);
  a.fillStyle = grad;
  a.fillRect(0, 0, 128, 128);
  return new V.CanvasTexture(cn);
}
const glowTex = softMap(),
  halos = new Map();
function halo(g, c, x, y, z, r) {
  if (!halos.has(c))
    halos.set(
      c,
      new V.SpriteMaterial({
        map: glowTex,
        color: color(c),
        opacity: 0.74,
        transparent: true,
        depthWrite: false,
        blending: V.AdditiveBlending,
      }),
    );
  const s = new V.Sprite(halos.get(c));
  s.position.set(x, y, z);
  s.scale.set(r, r, 1);
  g.add(s);
  return s;
}
// Batch static details by shape, with per-instance colours.
function batch(g) {
  const bins = new Map();
  for (const o of [...g.children]) {
    if (!o.isMesh || o.material.transparent || o.userData.moving) continue;
    const key = o.geometry.id + "-" + o.material.type;
    if (!bins.has(key)) bins.set(key, []);
    bins.get(key).push(o);
  }
  for (const items of bins.values()) {
    if (items.length < 3) continue;
    const ref = items[0],
      m = new V.InstancedMesh(
        ref.geometry,
        ref.material.isMeshBasicMaterial ? lit(0xffffff) : mat(0xffffff),
        items.length,
      );
    items.forEach((o, i) => {
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, o.material.color);
      g.remove(o);
    });
    m.frustumCulled = false;
    m.castShadow = ref.castShadow;
    m.receiveShadow = true;
    g.add(m);
  }
}
const sky = new V.Mesh(
  new V.SphereGeometry(260, 32, 16),
  new V.ShaderMaterial({
    side: V.BackSide,
    depthWrite: false,
    uniforms: {
      lo: { value: new V.Color() },
      hi: { value: new V.Color() },
      day: { value: 1 },
      time: { value: 0 },
    },
    vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec3 v;uniform vec3 lo,hi;uniform float day,time;
 float hash(vec2 p){return fract(sin(dot(p,vec2(32.41,17.57)))*2331.9);}
 float noise(vec2 p){vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
 void main(){
 vec3 d=normalize(v);float h=d.y;float k=max(dot(d,normalize(vec3(1.,.157,-.38))),0.);
 vec3 c=mix(lo,hi,smoothstep(-.04,.65,h));c=mix(c,hi*.69,smoothstep(.05,.85,-h));
 vec2 u=d.xz/max(.055,h+.055)*1.3+time*.003;
 float cloud=.5*noise(u)+.32*noise(2.6*u)+.18*noise(6.8*u);
 c=mix(c,mix(lo,vec3(1.,.9,.81),day*.86),smoothstep(.49,.69,cloud)*.6*smoothstep(.0,.12,h));
 c+=vec3(1.,.68,.32)*(pow(k,10.)*.28+pow(k,90.)*.4)*day;
 c=mix(c,mix(vec3(.98,.93,.81),vec3(1.,1.,.86),day),smoothstep(.9967,.997,k));
 gl_FragColor=vec4(c,1.);}`,
  }),
);
sky.renderOrder = -5;
scene.add(sky);
function theme(th) {
  const [a, b, , , , sunlight] = palette[th],
    u = sky.material.uniforms;
  u.lo.value.setHex(a);
  u.hi.value.setHex(b);
  u.day.value = [0, 1, 3, 8].includes(th) ? 1 : 0;
  scene.fog = new V.Fog(color(a), th === 9 ? 9 : 13, th === 9 ? 58 : 85);
  hemi.color.copy(color(th === 9 ? 0xabf6fe : 0xfff4f3));
  hemi.groundColor.copy(color(th === 0 ? 0xaf7991 : 0x7881aa));
  hemi.intensity = 1.07;
  sun.color.copy(color(sunlight));
  sun.intensity = 1.75;
  rim.intensity = th === 0 ? 0.39 : 0.54;
}
function tree(g, x, y, z, h, c) {
  M(g, "y", 0x553932, x, y + h * 0.31, z, h * 0.053, h * 0.62, h * 0.053);
  for (let j = 0; j < 4; j++) {
    const r = h * (0.58 - j * 0.102),
      m = M(
        g,
        "pine",
        j === 3 ? 0x386362 : c,
        x,
        y + h * (0.38 + 0.16 * j),
        z,
        r,
        h * (0.53 - j * 0.05),
        r,
      );
    m.rotation.y = rn() * 6;
    m.rotation.z = rn() * 0.1 - 0.05;
  }
}
function landscape(g, th, length, edge, base = 0) {
  const [, , grass, stone, leaf] = palette[th],
    urban = [1, 3, 6, 7].includes(th),
    rock = th === 2,
    sea = th === 9;
  const set = group(g);
  for (const side of [-1, 1]) {
    for (let x = -25; x < length + 35; x += 4 + rn() * 4) {
      const z = side * (edge + 3 + rn() * 9),
        h = 6 + rn() * 20;
      if (urban) {
        block(set, leaf, x, h * 0.5 - 4, z, 4, h, 4);
        block(set, stone, x, h - 4, z, 4.5, 0.7, 4.5);
        for (let j = 0; j < h - 5; j += 1.7)
          for (let k = -1; k <= 1; k++)
            if (rn() > 0.45)
              block(
                set,
                lit(rn() > 0.66 ? 0xffce81 : 0x9bcfea),
                x + k,
                j,
                z - side * 2.02,
                0.45,
                0.74,
                0.03,
              );
      } else if (rock || sea) {
        M(set, "r", stone, x, -3, z, 7, h * 0.65, 8);
        for (let j = 0; j < 5; j++)
          M(
            set,
            "p",
            sea ? 0xf8827b : 0x938be2,
            x + j * 0.65,
            1,
            z - side * 3,
            0.88,
            rn() * 5 + 3,
            1.25,
          ).rotation.z = rn() - 0.5;
      } else {
        tree(set, x, base - 1, z, h * 0.66, leaf);
        tree(set, x + 2, base - 2, z + side * 7, h, 0x22414a);
        M(set, "r", leaf, x, base - 3.1, z, 10, 8, 11);
      }
    }
    for (let i = 0; i < 34; i++) {
      const x = rn() * (length + 65) - 35,
        z = side * (edge + 14 + rn() * 26);
      M(set, "r", rn() > 0.5 ? leaf : stone, x, -10, z, 26, rn() * 36 + 10, 20);
    }
  }
  if (!sea && !urban && !rock) {
    for (let i = 0; i < 30; i++) {
      const a = i * 2.4,
        r = 19 + rn() * 35;
      tree(set, length + Math.abs(Math.cos(a)) * r, -2, Math.sin(a) * r, 10 + rn() * 17, leaf);
    }
  }
  batch(set);
}
function garden(g, len, w, ground = 0) {
  const set = group(g),
    c = [0xbda54e, 0x667e39, 0x9a9b45, 0xcba551, 0x576b30];
  for (let i = 0; i < Math.min(2600, len * 92); i++) {
    const x = rn() * (len + 12) - 6,
      z = (rn() - 0.5) * 2 * w;
    if (Math.abs(z) < 1.6 + 0.48 * Math.sin(x * 0.7)) continue;
    const h = rn() * 0.34 + 0.19;
    M(set, "tuft", c[i % 5], x, ground + h * 0.46, z, 0.21, h, 0.22).rotation.y = rn() * 6;
    if (i % 13 === 0) M(set, "r", i % 2 ? 0xffaf27 : 0xffefe1, x, ground + h, z, 0.16, 0.12, 0.17);
    if (i % 23 === 0) M(set, "r", i % 2 ? 0x546638 : 0x475e35, x, ground - 0.14, z, 0.7 + rn(), 0.77, 1.1);
  }
  for (let x = -4; x < len; x += 0.57) {
    const z = 0.36 * Math.sin(x * 0.74);
    M(set, "y", 0xc38951, x, ground + 0.001, z, 2.1, 0.026, 3.4 + rn()).rotation.y = 0.16 * rn();
    for (let i = 0; i < 5; i++)
      M(
        set,
        "r",
        i % 2 ? 0xe4a662 : 0xb87e49,
        x + rn(),
        ground + 0.02,
        z + rn() * 3.5 - 1.75,
        0.13 + rn() * 0.21,
        0.034,
        0.15,
      );
  }
  batch(set);
}
function shack(par, x) {
  const g = group(par, x),
    dark = 0x452a28,
    light = 0xc57740;
  block(g, 0x834432, 0, 1.6, 0, 4, 3.2, 5);
  for (let i = -12; i <= 12; i++)
    block(g, i % 3 ? 0x9c522e : 0xa96038, -2.03, 1.58, i * 0.2, 0.1, 3.14, 0.186);
  for (let s of [-1, 1]) {
    block(g, dark, -2.12, 1.65, 2.45 * s, 0.3, 3.3, 0.23);
    block(g, dark, -2.12, 1.67, 1.6 * s, 0.14, 1.35, 1.2);
    block(g, lit(0xffaf43), -2.2, 1.67, 1.6 * s, 0.04, 1.15, 1.04);
    block(g, 0x613626, -2.24, 1.67, 1.6 * s, 0.1, 1.2, 0.06);
    block(g, 0x613626, -2.24, 1.66, 1.6 * s, 0.1, 0.06, 1.1);
    block(g, light, -2.25, 1.05, 1.6 * s, 0.28, 0.11, 1.32);
    halo(g, 0xff9434, -2.35, 1.68, 1.6 * s, 3.1);
  }
  block(g, dark, -2.14, 1.22, 0, 0.22, 2.48, 1.57);
  for (let i = -3; i <= 3; i++)
    block(g, i % 2 ? 0x5f3830 : 0x754331, -2.27, 1.16, i * 0.19, 0.09, 2.26, 0.175);
  M(g, "s", 0xffcb5e, -2.36, 1.13, 0.48, 0.13);
  for (let i = 0; i < 3; i++) block(g, 0x784630, -2.65 + i * 0.16, 0.045 + 0.08 * i, 0, 0.6, 0.1, 1.8);
  const r = (g.roof = group(g, 0, 3.9, 0));
  for (let i = 0; i < 9; i++)
    block(r, i % 2 ? 0x793b2a : 0x9a4e30, 0, -0.63 + 0.215 * i, 0, 4.1, 0.217, 5 - i * 0.57);
  for (const s of [-1, 1]) {
    const face = group(r, 0, 0.1, 1.48 * s);
    face.rotation.x = 0.65 * s;
    block(face, 0x563130, 0, 0, 0, 5.3, 0.24, 3.85);
    for (let j = -6; j <= 6; j++)
      block(face, j % 2 ? 0x36313a : 0x472f31, j * 0.4, 0.14, 0, 0.385, 0.12, 3.8);
    block(face, 0xb36939, -2.65, 0.12, 0, 0.16, 0.29, 4);
    batch(face);
  }
  block(r, dark, 1, 1, 1.4, 0.6, 2.17, 0.64);
  block(r, 0x974d35, 1, 2.05, 1.4, 0.79, 0.22, 0.81);
  block(r, dark, -2.12, -0.06, 0, 0.13, 0.85, 0.9);
  block(r, lit(0xffb544), -2.21, -0.06, 0, 0.06, 0.67, 0.73);
  block(r, dark, -2.26, -0.06, 0, 0.06, 0.7, 0.06);
  halo(r, 0xffa134, -2.37, 0, 0, 2.2);
  block(g, dark, -2.26, 2.82, 0, 0.31, 0.21, 5.35);
  for (let i = -7; i <= 7; i++) {
    const z = i * 0.39,
      y = 2.37 + 0.4 * (z / 2.75) ** 2;
    block(g, dark, -2.69, y + 0.16, z, 0.025, 0.028, 0.43).rotation.x = -z * 0.115;
    lamp(g, i % 3 ? 0xffbc50 : 0xffebac, -2.69, y, z, 0.13);
  }
  batch(g);
  batch(r);
  return g;
}
function fence(parent, x, z, len) {
  const g = group(parent, x, 0, z);
  for (let j = 0; j <= len; j += 2) {
    block(g, 0x714734, j, 0.56, 0, 0.17, 1.12, 0.19);
    if (j % 6 === 0) lamp(g, 0xffcb67, j, 1.22, 0, 0.2);
  }
  for (let h of [0.37, 0.85]) block(g, 0xa96d40, len / 2, h, 0, len, 0.16, 0.1);
  batch(g);
}
const dust = new V.Points(
  new V.BufferGeometry(),
  new V.PointsMaterial({
    color: 0xffdb8c,
    size: 0.085,
    transparent: true,
    opacity: 0.88,
    depthWrite: false,
    map: glowTex,
    blending: V.AdditiveBlending,
  }),
);
const particles = new Float32Array(950 * 3);
for (let i = 0; i < particles.length; i++) particles[i] = (rn() - 0.5) * (i % 3 === 1 ? 20 : 37);
dust.geometry.setAttribute("position", new V.BufferAttribute(particles, 3));
scene.add(dust);
const sparks = Array.from({ length: 44 }, () => {
  const mesh = M(scene, "p", lit(0xffce61), 0, 0, 0, 0.09);
  mesh.visible = false;
  return { mesh, t: 0, v: vec() };
});
let sparkId = 0;
function burst(o, c = 0xffcb55, n = 14) {
  if (prefs.calm) return;
  for (let i = 0; i < n; i++) {
    const a = sparks[sparkId++ % sparks.length];
    a.mesh.material = lit(c);
    a.mesh.position.set(o.x, o.y + 0.16, o.z);
    a.v.set(rn() * 5 - 2.5, 1 + rn() * 5, rn() * 5 - 2.5);
    a.t = 0.36 + rn() * 0.38;
  }
}
function atmosphere(dt) {
  weatherFrame(dt);
  sky.position.copy(cam.position);
  sky.material.uniforms.time.value = sim;
  dust.position.copy(cam.position);
  dust.material.size = [0, 5].includes(L[lv].th) || fb ? 0.195 : 0.097;
  if (!prefs.calm) {
    for (let i = 1; i < particles.length; i += 3) {
      particles[i] += dt * (0.25 + (i % 9) * 0.12);
      if (particles[i] > 10) particles[i] = -10;
    }
    dust.geometry.attributes.position.needsUpdate = true;
  }
  for (const a of sparks) {
    a.mesh.visible = a.t > 0 && !fb;
    if (a.t <= 0) continue;
    a.t -= dt;
    a.v.y -= 10 * dt;
    a.mesh.position.addScaledVector(a.v, dt);
    a.mesh.scale.setScalar(Math.max(0.001, a.t * 0.23));
    a.mesh.rotation.z += dt * 5;
  }
}

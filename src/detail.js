// Irregular, faceted conifer boughs and clustered grass blades share one mesh per type.
function faceted(triangles) {
  const g = new V.BufferGeometry();
  g.setAttribute("position", new V.Float32BufferAttribute(triangles, 3));
  g.computeVertexNormals();
  return g;
}
function branches() {
  const v = [],
    top = [0, 0.5, 0],
    low = [0, -0.38, 0];
  const point = (i) => {
    const a = (i * Math.PI) / 9,
      r = i % 2 ? 0.386 : 0.52,
      tip = [Math.cos(a) * r, i % 2 ? -0.35 : -0.51 + 0.045 * Math.sin(a * 4), Math.sin(a) * r];
    return tip;
  };
  for (let i = 0; i < 18; i++) {
    const a = point(i),
      b = point(i + 1);
    v.push(...b, ...a, ...top, ...a, ...b, ...low);
  }
  return faceted(v);
}
geo.pine = branches();
geo.tuft = faceted([
  -0.35, -0.45, 0.11, 0.05, -0.45, -0.1, -0.84, 0.31, 0.06, 0.34, -0.45, 0.11, 0.91, 0.27, 0.4, -0.02,
  -0.45, -0.07, -0.04, -0.45, -0.25, -0.24, -0.45, 0.31, 0.28, 0.59, -0.04, 0.21, -0.45, -0.19, 0.36, 0.44,
  -0.7, -0.14, -0.45, -0.12,
]);
const starField = new Float32Array(2400);
for (let i = 0; i < starField.length; i += 3) {
  const a = rn() * Math.PI * 2,
    y = rn(),
    r = Math.sqrt(1 - y * y);
  starField.set([r * Math.cos(a) * 190, y * 190, r * Math.sin(a) * 190], i);
}
const nightSky = new V.Points(
  new V.BufferGeometry(),
  new V.PointsMaterial({ color: 0xfff5dc, size: 1.65, sizeAttenuation: false, fog: false }),
);
nightSky.geometry.setAttribute("position", new V.BufferAttribute(starField, 3));
nightSky.renderOrder = -1;
sky.add(nightSky);
const drops = new Float32Array(3000);
for (let i = 0; i < drops.length; i += 6) {
  const x = (rn() - 0.5) * 27,
    y = rn() * 22 - 9,
    z = (rn() - 0.5) * 24;
  drops.set([x, y, z, x + 0.08, y - 0.51, z + 0.04], i);
}
const rain = new V.LineSegments(
  new V.BufferGeometry(),
  new V.LineBasicMaterial({ color: 0xc7e4f6, opacity: 0.39, transparent: true, depthWrite: false }),
);
rain.geometry.setAttribute("position", new V.BufferAttribute(drops, 3));
scene.add(rain);
function weatherFrame(dt) {
  const themeId = fb ? (["x", "r"].includes(fb.fx) ? 5 : 0) : L[lv].th;
  nightSky.visible = [2, 4, 5, 6, 7].includes(themeId);
  rain.visible = !!(fb ? ["r", "x"].includes(fb.fx) : L[lv].chase || lv === 25 || lv === 22);
  dust.visible = !rain.visible;
  if (!rain.visible) return;
  rain.position.copy(lastAim);
  if (prefs.calm) return;
  for (let i = 1; i < drops.length; i += 6) {
    drops[i] -= dt * 17;
    if (drops[i] < -9) drops[i] += 22;
    drops[i + 3] = drops[i] - 0.51;
  }
  rain.geometry.attributes.position.needsUpdate = true;
}
function meadow(g, l, w) {
  const set = group(g),
    colors = [0x506636, 0x657838, 0x9a933e, 0x899044];
  for (let j = 0; j < (l.open ? 270 : Math.ceil(l.len * 1.9)); j++) {
    const a = rn() * l.len,
      b = (rn() - 0.5) * w * 1.96;
    if (Math.abs(b) < 2.2 || inGap(a)) continue;
    const r = rn() * 1.3 + 0.28;
    M(set, "y", colors[j % 4], a, 0.006, b, r * 1.8, 0.023, r);
    for (let k = 0; k < 10; k++) {
      const x = a + (rn() - 0.5) * r * 1.6,
        z = b + (rn() - 0.5) * r;
      if (inGap(x)) continue;
      const v = 0.19 + rn() * 0.28;
      M(set, "tuft", colors[(k + j) % 4], x, v * 0.49, z, 0.18, v, 0.17).rotation.y = rn() * 6.28;
      if (k % 4 === 0) M(set, "r", j % 2 ? 0xffbb28 : 0xffefe0, x, v * 0.86, z, 0.135, 0.1, 0.151);
    }
  }
  if (l.open) {
    for (let i = 0; i < 20; i++) {
      const a = i * 2.4,
        r = 6 + rn() * 18,
        x = 30 + Math.cos(a) * r,
        z = Math.sin(a) * r;
      if (Math.abs(z) < 5 || l.box.some(([a, w, y, h, b, d]) => Math.hypot(a - x, b - z) < 5)) continue;
      M(set, "r", 0x3e6350, x, -0.78, z, 4, 2.28, 3);
      tree(set, x, 0, z, 3.6 + rn() * 4, 0x285147);
    }
    for (let i = 0; i < 70; i++) {
      const r = 7 + rn() * 24,
        a = i * 2.4;
      M(
        set,
        "y",
        i % 2 ? 0xb99052 : 0xb59057,
        30 + r * Math.cos(a),
        0.005,
        r * Math.sin(a),
        rn() * 2 + 0.7,
        0.019,
        rn() + 0.5,
      );
    }
  }
  batch(set);
}
function inlays(g, l, w) {
  const set = group(g);
  if (l.moon) {
    for (let j = 0; j < 57; j++) {
      const x = rn() * l.len,
        z = (rn() - 0.5) * w * 1.85,
        d = 0.42 + rn() * 2.3;
      if (Math.abs(z) < 1.9 || inGap(x) || inGap(x + d / 2) || inGap(x - d / 2)) continue;
      M(set, "y", 0x625c76, x, 0.023, z, d, 0.045, d * 0.88);
      M(set, "tor", 0x9a90ad, x, 0.04, z, d, d * 0.88, 0.61).rotation.x = -Math.PI / 2;
      M(set, "r", 0x777491, x + d * 0.32, 0.042, z, 0.47, 0.31, 0.4);
    }
  }
  for (const [x, width] of l.gap || []) {
    for (const side of [-1, 1]) {
      const a = x + (side > 0 ? width + 0.48 : -0.48);
      for (let z = -w + 0.24; z < w - 0.24; z += 0.91)
        block(set, 0x322533, a, 0.02, z, 0.54, 0.04, 0.25).rotation.y = 0.37;
    }
  }
  if (l.boss) {
    for (const d of [7.7, 8.2])
      M(set, "tor", 0x99744a, 11.5, 0.025, 0, d, d, 0.21).rotation.x = Math.PI / 2;
    for (const s of [-1, 1])
      for (let j = 0; j < 12; j++)
        block(set, lit(0xffb955), 1 + j * 2, 0.082, s * (w - 0.54), 1, 0.08, 0.19);
  }
  batch(set);
}

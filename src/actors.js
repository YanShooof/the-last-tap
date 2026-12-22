function person(i) {
  const g = group(scene),
    b = (g.body = group(g)),
    skin = i ? 0xd89165 : 0xe9a97a,
    hair = i ? 0x231b25 : 0x613327,
    shirt = i ? 0xe63f30 : 0xffb312,
    trim = i ? 0x992e29 : 0xc77018,
    pants = i ? 0x28374c : 0x455044;
  g.legs = [];
  g.knees = [];
  g.arms = [];
  g.elbows = [];
  g.phase = i * 2;
  const torso = group(b);
  M(torso, "s", pants, 0, 0.83, 0, 0.45, 0.32, 0.59);
  M(torso, "y", shirt, 0, 1.1, 0, 0.51, 0.52, 0.64);
  M(torso, "s", shirt, 0, 1.32, 0, 0.53, 0.39, 0.76);
  M(torso, "y", trim, 0, 0.869, 0, 0.528, 0.106, 0.661);
  M(torso, "s", trim, -0.14, 1.4, 0, 0.56, 0.26, 0.72);
  M(torso, "s", shirt, -0.19, 1.44, 0, 0.48, 0.25, 0.73);
  M(torso, "s", skin, 0, 1.53, 0, 0.29, 0.39, 0.31);
  for (const s of [-1, 1]) {
    M(torso, "y", 0xffeac0, 0.26, 1.3, s * 0.08, 0.024, 0.22, 0.024).rotation.z = 0.1;
    if (!i) {
      M(torso, "s", 0x25525a, 0, 1.27, s * 0.285, 0.51, 0.44, 0.081);
      block(torso, 0xc68343, -0.474, 1.068, s * 0.164, 0.056, 0.23, 0.064);
    }
  }
  if (!i) {
    block(torso, 0x163e46, -0.315, 1.14, 0, 0.28, 0.46, 0.49);
    M(torso, "s", 0x21515b, -0.37, 1.29, 0, 0.28, 0.27, 0.53);
    block(torso, 0xb16432, -0.502, 1.29, 0, 0.05, 0.115, 0.115).rotation.x = 0.785;
    block(torso, 0x295460, -0.436, 0.99, 0, 0.14, 0.16, 0.38);
  } else {
    M(torso, "s", trim, -0.246, 1.29, 0, 0.23, 0.39, 0.54);
    M(torso, "s", shirt, -0.255, 1.34, 0, 0.25, 0.33, 0.54);
  }
  batch(torso);
  const head = (g.head = group(b, 0, 1.73));
  M(head, "s", skin, 0, 0, 0, 0.568, 0.595, 0.59);
  M(head, "s", hair, -0.1, 0.076, 0, 0.56, 0.63, 0.65);
  for (let k = 0; k < 10; k++) {
    const a = k * 2.4;
    const m = M(
      head,
      "r",
      k % 4 ? hair : i ? 0x312637 : 0x743d25,
      Math.cos(a) * 0.185,
      0.203 + (k % 3) * 0.037,
      Math.sin(a) * 0.215,
      0.33,
      0.29,
      0.32,
    );
    m.rotation.z = a;
  }
  for (const s of [-1, 1]) {
    M(head, "s", skin, 0, -0.024, s * 0.279, 0.116, 0.151, 0.106);
    M(head, "s", 0x271921, 0.258, 0.002, 0.113 * s, 0.044, 0.085, 0.057);
    M(head, "s", 0xffedd6, 0.279, 0.017, 0.108 * s, 0.018);
    M(head, "s", hair, 0.239, 0.079, 0.121 * s, 0.052, 0.035, 0.099);
    M(head, "s", 0xdc7954, 0.215, -0.069, 0.168 * s, 0.062, 0.05, 0.093);
  }
  M(head, "s", skin, 0.27, -0.054, 0, 0.064, 0.06, 0.079);
  M(head, "s", 0x884439, 0.248, -0.134, 0, 0.03, 0.019, 0.07);
  batch(head);
  function joint(parent, y, z, c, len, w) {
    const j = group(parent, 0, y, z);
    M(j, "y", c, 0, -len * 0.5, 0, w, len, w);
    M(j, "s", c, 0, 0, 0, w);
    return j;
  }
  for (const s of [-1, 1]) {
    const a = joint(b, 0.805, s * 0.154, pants, 0.37, 0.252),
      k = joint(a, -0.37, 0, i ? pants : skin, 0.34, 0.19);
    M(k, "y", i ? 0x3b485e : 0xffefd6, 0, -0.25, 0, 0.203, 0.14, 0.203);
    M(k, "s", 0x312932, 0.056, -0.327, 0, 0.397, 0.208, 0.24);
    M(k, "s", 0xfbf0d6, 0.053, -0.392, 0, 0.39, 0.083, 0.25);
    for (const x of [0.1, 0.17]) M(k, "y", 0xffe3b0, x, -0.263, 0, 0.034, 0.18, 0.034).rotation.x = 1.57;
    g.legs.push(a);
    g.knees.push(k);
    batch(k);
    const u = joint(b, 1.37, s * 0.35, shirt, 0.34, 0.217),
      e = joint(u, -0.34, 0, shirt, 0.268, 0.19);
    M(e, "y", trim, 0, -0.244, 0, 0.2, 0.082, 0.2);
    M(e, "s", skin, 0, -0.336, 0, 0.175, 0.21, 0.153);
    M(e, "s", skin, 0.075, -0.313, 0, 0.081, 0.12, 0.086);
    g.arms.push(u);
    g.elbows.push(e);
    batch(e);
  }
  g.suit = group(b);
  M(g.suit, "s", clear(0xabebff, 0.29), 0, 1.8, 0, 1, 1, 1);
  M(g.suit, "y", 0xe6e5ea, 0, 1.43, 0, 0.773, 0.09, 0.77);
  g.suit.visible = false;
  g.shadow = M(
    scene,
    "halo",
    new V.MeshBasicMaterial({
      color: 0x170f27,
      map: glowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.8,
    }),
    0,
    0,
    0,
    1.82,
  );
  g.shadow.rotation.x = -Math.PI / 2;
  return g;
}
function basePose(g, s, t, dt) {
  g.position.set(s.x, s.y, s.z);
  const ang = -s.a - g.rotation.y;
  if (!s.u) g.rotation.y += Math.atan2(Math.sin(ang), Math.cos(ang)) * damp(16, dt);
  g.walk = (g.walk || 0) + ((s.m ? 1 : 0) - (g.walk || 0)) * damp(14, dt);
  g.phase += dt * (s.d ? 8 : 13) * g.walk;
  const w = Math.sin(g.phase) * g.walk,
    q = Math.cos(g.phase) * g.walk;
  for (let j = 0; j < 2; j++) {
    const sign = j ? -1 : 1;
    g.legs[j].rotation.z = w * 0.78 * sign + (s.d ? 0.93 : 0);
    g.knees[j].rotation.z = -Math.max(0, q * sign) * 1.21 - (s.d ? 1.65 : 0.1);
    g.arms[j].rotation.set(0, 0, -w * sign * 0.72 - 0.12);
    g.elbows[j].rotation.set(0, 0, 0.15 + g.walk * 0.69);
  }
  g.head.rotation.z = 0.03 * Math.sin(t * 0.0024) + g.walk * 0.08;
  g.crouch = (g.crouch || 0) + ((s.d ? 1 : 0) - (g.crouch || 0)) * damp(27, dt);
  g.body.scale.y = 1 - 0.08 * g.crouch;
  g.body.rotation.x = s.f ? Math.PI : 0;
  g.body.position.y =
    (s.f ? (s.d ? 1 : 1.8) : 0) + (s.f ? -1 : 1) * (0.067 * Math.abs(w) + 0.014 * Math.sin(t * 0.003));
}
const me = person(0),
  you = person(1),
  kids = [person(0), person(1)],
  memory = group(scene, -150);
block(memory, 0x919044, 0, -0.55, 0, 59, 1.1, 56);
const hut = shack(memory, 4),
  car = group(memory);
block(car, 0xad3830, 0, 0.8, 0, 1.6, 0.9, 3.7);
block(car, 0xaaddee, 0, 1.45, 0, 1.5, 0.6, 1.96);
block(car, 0xac3929, 0, 1.79, 0, 1.6, 0.1, 2.1);
for (const z of [-1.23, 1.23]) M(car, "y", 0x202231, 0, 0.43, z, 0.82, 1.72, 0.82).rotation.z = Math.PI / 2;
garden(memory, 12, 10);
landscape(memory, 0, 14, 7);
memory.visible = false;
function showActor(g, s, t, dt) {
  g.visible = !!s && !fb;
  g.shadow.visible = false;
  if (!g.visible) return;
  g.suit.visible = !!L[lv].moon;
  pose(g, s, t, dt);
  if (["swim", "fly"].includes(L[lv].free) && !s.h) {
    const water = L[lv].free === "swim",
      stroke = Math.sin(t * (water ? 0.004 : 0.002));
    g.body.rotation.z = water ? -1.08 : -0.47;
    g.body.position.x = water ? -0.78 : -0.41;
    g.body.position.y = water ? 0.35 : 0.06;
    g.head.rotation.z = water ? 0.66 : 0.25;
    g.arms.forEach((arm, j) => {
      const dir = j ? 1 : -1;
      arm.rotation.set(
        dir * (water ? 0.72 + 0.68 * stroke : 1.49),
        0,
        water ? 1.05 + stroke * 0.74 : 0.03 + stroke * 0.1,
      );
      g.elbows[j].rotation.z = water ? 0.43 : 0.15;
      g.legs[j].rotation.z = dir * stroke * (water ? 0.39 : 0.18);
      g.knees[j].rotation.z = -0.23;
    });
  } else if (g.crouch > 0.001 && !s.f && !s.h) {
    const k = g.crouch;
    g.body.rotation.z = -0.76 * k;
    g.body.position.x = -0.45 * k;
    g.body.position.y -= 0.42 * k;
    g.head.rotation.z = 0.62 * k;
    for (let j = 0; j < 2; j++) {
      const phase = Math.sin(g.phase + j * Math.PI);
      g.legs[j].rotation.z = 1.95 * k + 0.23 * phase * g.walk;
      g.knees[j].rotation.z = -2.29 * k - 0.15 * phase * g.walk;
      g.arms[j].rotation.z = 0.54 * k - 0.22 * phase * g.walk;
      g.elbows[j].rotation.z = 0.9 * k;
    }
  } else g.body.position.x = 0;
  let height = surfaceUnder(s);
  if (height != null && height <= s.y + 0.34 && !s.f) {
    const h = Math.min(5, Math.max(0, s.y - height));
    g.shadow.visible = true;
    g.shadow.position.set(s.x, height + 0.055, s.z);
    g.shadow.scale.setScalar(1.78 + 0.22 * h);
    g.shadow.material.opacity = 0.89 - h * 0.12;
  }
}

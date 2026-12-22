let beacon,
  exits,
  blocks = [],
  gates = [],
  activeRoute = null;
function platform(g, x, y, z, w, h, d, c, edge, style = "stone") {
  const a = group(g, x, y, z);
  block(a, c, 0, 0, 0, w, h, d);
  block(a, edge, 0, h * 0.5 - 0.066, 0, w + 0.028, 0.142, d + 0.028);
  block(a, 0x313044, 0, -h * 0.5 - 0.05, 0, w * 0.91, 0.1, d * 0.91);
  if (style === "float") {
    M(a, "r", 0x815337, 0, -h * 0.5 - 0.48, 0, w * 0.89, 1.46, d * 0.88);
    M(a, "p", 0x633e34, 0, -h * 0.5 - 0.93, 0, w * 0.66, 2.3, d * 0.63);
    for (let i = 0; i < 7; i++)
      M(a, "r", i % 2 ? 0x738735 : 0xb1be56, (rn() - 0.5) * w, h * 0.5, (rn() - 0.5) * d, 0.33, 0.22, 0.31);
  }
  return a;
}
function disc(g, x, y, z, c, size = 1.57) {
  const o = group(g, x, y, z);
  M(o, "y", 0x263440, 0, -0.056, 0, size + 0.22, 0.15, size + 0.22);
  M(o, "y", 0x56433b, 0, 0.025, 0, size, 0.08, size);
  o.ring = M(o, "tor", lit(c), 0, 0.085, 0, size, size, size);
  o.ring.rotation.x = -Math.PI / 2;
  o.heart = block(o, lit(c), 0, 0.086, 0, 0.38, 0.015, 0.38);
  o.heart.rotation.y = 0.785;
  o.aura = halo(o, c, 0, 0.16, 0, 1.6);
  return o;
}
function exitPlates(x, y, z) {
  exitAt = [-0.9, 0.9].map((off) => ({ x, y, z: z + off }));
  exits = group(world);
  exitM = exitAt.map((o) => disc(exits, o.x, o.y + 0.04, o.z, 0xffcf64));
  beacon = group(exits, x, y + 2.8, z);
  for (const s of [-1, 1])
    block(beacon, lit(0xffdc76), 0, 0, s * 0.17, 0.085, 0.1, 0.49).rotation.x = -s * 0.58;
  M(beacon, "p", lit(0xffe191), 0, 0.42, 0, 0.33, 0.51, 0.33);
  halo(beacon, 0xffb638, 0, 0.35, 0, 1.54);
}
function disposeWorld() {
  if (!world) return;
  world.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    if (o.userData.own) o.geometry.dispose();
    if (o.material?.userData.dispose) o.material.dispose();
  });
  scene.remove(world);
}
function build() {
  disposeWorld();
  world = group(scene);
  const l = L[lv],
    th = l.th,
    [, , grass, stone, leaf] = palette[th];
  dyn = [];
  doors = [];
  flags = [];
  plates = [];
  sweeps = [];
  movs = [];
  gems = [];
  blocks = [];
  gates = [];
  tg = [];
  storm = bm = activeRoute = null;
  theme(th);
  cam.up.set(0, 1, 0);
  me.rotation.set(0, 0, 0);
  you.rotation.set(0, 0, 0);
  me.shadow.visible = you.shadow.visible = false;
  if (l.free) {
    buildRoute(l);
    return;
  }
  const w = (l.wz || 4.7) + 0.65,
    forest = [0, 4, 5, 8].includes(th),
    cabin = !l.goal;
  landscape(world, th, l.len, w);
  if (forest && !cabin) meadow(world, l, w);
  inlays(world, l, w);
  let left = -9;
  for (const [a, width] of [...(l.gap || []), [l.len + 6, 0]]) {
    const len = a - left,
      x = left + len / 2,
      top = forest ? grass : th === 2 ? 0x948ea8 : grass;
    block(world, stone, x, -3.4, 0, len, 6.5, 2 * w);
    block(world, top, x, -0.13, 0, len, 0.26, 2 * w);
    const detail = group(world);
    for (const s of [-1, 1]) {
      block(detail, lit(forest ? 0xffcd70 : 0x86e5eb), x, 0.01, s * (w - 0.22), len, 0.03, 0.067);
      if (!cabin) block(detail, lit(0xffce72), x + (len * 0.5 - 0.14) * s, 0.012, 0, 0.1, 0.027, 2 * w);
      if (!forest && !l.moon)
        for (let i = left; i < a; i += 3) block(detail, 0x292e49, i, 0.01, s * w * 0.5, 0.046, 0.02, w);
    }
    if (!forest && !l.moon) {
      for (let z = -w; z < w; z += 3) block(detail, 0x343055, x, 0.01, z, len, 0.02, 0.047);
      for (let i = left + 0.9; i < a; i += 3.2)
        for (const s of [-1, 1]) block(detail, lit(0xf9c65c), i, 0.03, s * 2.65, 0.66, 0.03, 0.107);
    }
    batch(detail);
    left = a + width;
  }
  if (cabin) {
    block(world, grass, 11, -0.56, 0, 58, 1.1, 48);
    const s = shack(world, 16);
    if (lv) {
      s.roof.position.y = 2.6;
      s.roof.rotation.z = 0.34;
    }
    garden(world, 22, 7);
    fence(world, -1, -3.91, 14);
    fence(world, 0, 3.92, 14);
    blocks.push([14, 4, 0, 3, -2.5, 5]);
  } else if (forest) {
    const bushes = group(world);
    for (let i = 0; i < l.len * 7; i++) {
      let x = rn() * l.len,
        z = (rn() < 0.5 ? 1 : -1) * (w - rn() * 0.93);
      if (!inGap(x)) M(bushes, "r", i % 2 ? leaf : 0x809747, x, -0.15, z, 0.94, 0.87, 0.92);
    }
    batch(bushes);
  }
  if (l.moon) {
    M(world, "s", lit(0x93cdf4), l.len + 24, 19, -20, 14);
    halo(world, 0x829dff, l.len + 24, 19, -20, 29);
  }
  for (const b of l.box || []) {
    const [x, a, y, h, z, d, who] = b;
    blocks.push(b);
    if (who != null && who !== role && !solo) continue;
    const bridge = who != null,
      side = d < 4,
      c = bridge ? 0x247e8b : side ? 0x89583d : 0x83432f;
    const o = platform(world, x + a / 2, y + h / 2, z + d / 2, a, h, d, c, bridge ? 0x64e0cb : 0xdb9654);
    if (!side) {
      for (let i = -w; i < w; i += 1.6) {
        block(o, 0x5f332b, -a / 2 - 0.04, 0, i, 0.09, h, 0.095);
        block(o, 0xb87446, -a / 2 - 0.05, 0, i + 0.8, 0.1, 0.135, Math.hypot(1.5, h)).rotation.x =
          -Math.atan(h / 1.5);
      }
      block(
        o,
        lit(y > 0 ? 0xffab52 : 0xffdf81),
        -a * 0.5 - 0.105,
        y > 0 ? -h * 0.5 + 0.085 : h * 0.5 - 0.088,
        0,
        0.04,
        0.088,
        d,
      );
      batch(o);
      o.userData.wall = { x, w: a };
      gates.push(o);
    }
  }
  for (const [x, id] of l.door || []) {
    const m = block(world, 0x8c8698, x + 0.25, 3, 0, 0.5, 6, w * 2);
    m.userData.wall = { x, w: 0.5 };
    gates.push(m);
    doors.push({ m, x, id });
  }
  for (const [x, id] of l.plate || []) plates.push({ x, id, m: disc(world, x, 0.05, 0, 0xff7950, 2.23) });
  for (const [x, s] of l.sweep || [])
    sweeps.push({ x, s, m: block(world, lit(0xff435c), x, 0.45, 0, 0.82, 0.9, w * 2) });
  for (const [x, k] of l.col || []) {
    const c = k ? 0xff5340 : 0xffbe28;
    block(world, clear(c, 0.21), x + 0.25, 3, 0, 0.48, 6, w * 2);
    for (let i = 0.15; i < 6; i += 0.55) block(world, lit(c), x + 0.25, i, 0, 0.11, 0.055, w * 2);
  }
  if (l.roof) {
    let start = -4;
    for (const [x, d] of [...l.roof, [l.len + 4, 0]]) {
      block(world, clear(0xbd93ff, 0.45), (x + start) / 2, 7.15, 0, x - start, 0.3, w * 2);
      for (const z of [-w, 0, w]) block(world, lit(0xeebcff), (x + start) / 2, 7, z, x - start, 0.1, 0.09);
      start = x + d;
    }
  }
  for (const [a, b] of l.saw || []) {
    block(world, 0x935634, (a + b) / 2, 0.05, 0, b - a + 2, 0.11, 2);
    disc(world, a, 0.15, 0, 0xff5540, 2);
    disc(world, b, 0.15, 0, 0x7dffa0, 2);
  }
  dyn = [
    ...(l.br || []).map(([x, w, id]) => ({ x, w, on: () => held(id) })),
    ...(l.blink || []).map(([x, w, h]) => ({ x, w, h, on: () => (sim + h * 1.6) % 3.2 < 2.28 })),
  ];
  for (const o of dyn) {
    o.m = platform(world, o.x + o.w / 2, -0.2, 0, o.w, 0.4, 6, 0x377e91, 0x5ee7dc);
    block(world, clear(0x9fdfff, 0.16), o.x + o.w / 2, -0.22, 0, o.w, 0.32, 6);
  }
  movs = (l.mov || []).map(([x, w]) => ({
    x,
    w,
    px: x,
    m: platform(world, x + 1.5, -0.2, 0, 3, 0.4, 6, 0x2b8394, 0x69f3db),
  }));
  for (const x of l.pad || []) {
    block(world, 0x163d60, x, 0.05, 0, 2.12, 0.1, 8);
    for (let i = -3; i <= 3; i++)
      for (let s of [-1, 1])
        block(world, lit(0x66f9fd), x, 0.104, i + s * 0.18, 0.13, 0.04, 0.5).rotation.y = s * 0.69;
  }
  gems = (l.stars || []).map(([x, y, z]) => {
    const m = group(world, x, y + 1, z);
    M(m, "p", lit(0xffd236), 0, 0, 0, 0.59, 1.1, 0.59);
    M(m, "p", lit(0xfff4aa), 0, 0, 0, 0.97, 0.39, 0.39);
    halo(m, 0xffba36, 0, 0, 0, 2.6);
    return { x, y, z, m, got: 0 };
  });
  flags = (l.cps || []).map((x) => {
    M(world, "y", 0x74493b, x, 1, -3.5, 0.085, 2, 0.085);
    return { x, m: block(world, 0xf0ad58, x + 0.39, 1.73, -3.5, 0.78, 0.45, 0.058) };
  });
  storm = l.chase ? block(world, clear(0x1b0b32, 0.88), -30, 4, 0, 8, 12, 14) : null;
  exitPlates(cabin ? 12 : l.boss ? 8 : l.goal, 0, 0);
  if (l.boss) arena();
}
function worldFrame(t) {
  exits.visible = platesOpen();
  beacon.visible = !atExit();
  beacon.position.y = exitAt[0].y + 2.76 + 0.13 * Math.sin(t * 0.003);
  exitM.forEach((m, i) => {
    const ready = [p, mate()].some((a) => a && on1(a, exitAt[i]));
    m.heart.material = m.ring.material = lit(ready ? 0x74ffc4 : 0xffce60);
    m.ring.scale.setScalar(1.57 + 0.06 * Math.sin(t * 0.004));
    m.aura.visible = !ready;
  });
  for (const d of doors) d.m.visible = !held(d.id);
  for (const a of plates) a.m.ring.material = a.m.heart.material = lit(held(a.id) ? 0x84ffc3 : 0xff7950);
  for (const o of dyn) {
    o.m.visible = o.on();
    if (o.h != null) {
      const phase = (sim + o.h * 1.6) % 3.2;
      o.m.children[1].material = lit(phase > 1.55 ? 0xff9655 : 0x5ee7dc);
      o.m.position.y = phase > 1.55 && !prefs.calm ? -0.2 + Math.sin(sim * 24) * 0.032 : -0.2;
    }
  }
  for (const g of gems) {
    g.m.rotation.y = sim * 2;
    g.m.position.y = g.y + 1 + Math.sin(sim * 3) * 0.17;
  }
  if (storm) storm.position.x = wall;
  for (const g of gates) {
    const b = g.userData.wall;
    if (doors.some((d) => d.m === g)) {
      if (p.x > b.x + b.w && cam.position.x < b.x + b.w) g.visible = false;
      continue;
    }
    g.visible = !(
      (p.x > b.x - 0.27 && cam.position.x < b.x + b.w) ||
      (p.x < b.x + b.w + 0.27 && cam.position.x > b.x)
    );
  }
}

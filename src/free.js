// box [x,y,z,w,h,d,colour]  hazard [x,y,z, swing x,y,z, speed, radius]
const W = {
  walk() {
    const b = [[0, -1, 0, 9, 2, 9]];
    for (let i = 1; i < 9; i++)
      b.push([
        15 - 13 * Math.cos(i * 0.36),
        i * 0.8 - 0.3,
        13 * Math.sin(i * 0.36),
        3.85,
        0.6,
        3.85,
        i % 2,
      ]);
    b.push(
      [31, 6.1, 0, 7, 0.6, 8],
      [40, 10, -8, 7, 0.6, 7, 2],
      [48, 9, -6, 4, 0.6, 4, 1],
      [56, 8.6, 0, 8, 0.6, 12],
      [41, 6.1, 3.8, 13, 0.6, 1.9, 1],
      [49.5, 7.2, 3.8, 2.2, 0.6, 2.2, 1],
      [62.9, 9.4, 2.7, 3.8, 0.6, 3.8, 2],
      [68, 10.5, -0.6, 4, 0.6, 4, 1],
      [75, 11.3, 0, 8, 0.6, 8],
    );
    return {
      b,
      s: [0, 0.7, 0],
      g: [76, 12.4, 0],
      pad: [[33, 6.4, -2.5]],
      k: [
        [31, 7.2, 0],
        [56, 9.7, 0],
      ],
      h: [
        [39, 7.2, 3.8, 0, 0, 3, 2, 0.6],
        [44, 7.2, 3.8, 0, 0, 3, 2.8, 0.6],
        [68, 12, -1, 0, 0, 2.76, 1.6, 0.49],
      ],
    };
  },
  swim() {
    const b = [[48, -5, 0, 130, 2, 60]],
      h = [],
      k = [],
      pt = (i) => [i * 8, 5 + 3 * Math.sin(i * 1.7), 10 * Math.sin(i * 0.8)];
    for (let i = 1; i < 12; i++) {
      const [x, y, z] = pt(i);
      if (i % 3 == 0) {
        b.push(
          [x, y, z - 7, 1.2, 16, 9, 1],
          [x, y, z + 7, 1.2, 16, 9, 1],
          [x, y + 6, z, 1.2, 7, 5, 1],
          [x, y - 6, z, 1.2, 7, 5, 1],
        );
        k.push([x + 2, y, z]);
      } else if (i % 3 == 1) h.push([x, y, z, 0, 4, 0, 1.3, 1], [x + 3, y, z, 0, 0, 5, 1.7, 0.8]);
      else
        for (let j = 0; j < 6; j++) {
          const t = 6 + ((j * 5) % 9);
          b.push([x + (j % 2 ? 2 : -2), t / 2 - 4, z + (j - 2.5) * 3.4, 1.2, t, 1.2, 2]);
        }
    }
    return { b, h, k, s: [0, 5, 0], g: pt(12) };
  },
  fly() {
    const pt = (i) => [i * 15, 12 + 7 * Math.sin(i * 0.55), 11 * Math.sin(i * 0.75)],
      k = [],
      h = [],
      b = [];
    for (let i = 1; i < 14; i++) {
      const [x, y, z] = pt(i);
      k.push([x, y, z]);
      if (i > 2 && i % 2) h.push([x - 7, y, z, 0, 5, i % 4 == 1 ? 5 : 0, 1.2, 1.3]);
      b.push([x, y - 14 - (i % 3) * 2, z + (i % 2 ? 9 : -9), 7, 2, 7, i % 2]);
    }
    return { b, h, k, s: [0, 12, 0], g: pt(14) };
  },
  grav() {
    return { b: [], s: [0, 0.7, 0], g: [10, 20.7, 0], k: [], h: [] };
  },
};
const track = [
  [0, 0, 0, 18],
  [18, 0, 1, 38],
  [18, 38, 2, 24],
  [-6, 38, 3, 18],
  [-6, 20, 4, 16],
];
function onTrack(n, z, h = 0) {
  let s = n;
  for (const [x, y, i, len] of track) {
    if (s <= len || i === 4) {
      const a = (i * Math.PI) / 2;
      return {
        x: x + s * Math.cos(a) - h * Math.sin(a),
        y: y + s * Math.sin(a) + h * Math.cos(a),
        z,
        roll: a,
      };
    }
    s -= len;
  }
}
function buildRoute(l) {
  const mode = l.free,
    d = W[mode](),
    a = (activeRoute = {
      mode,
      d,
      goal: vec(...d.g),
      save: vec(...d.s),
      index: 0,
      hoops: [],
      traps: [],
      done: false,
      dist: 0,
      lift: 0,
      saveDist: 0,
    });
  a.save.y -= 0.7;
  if (mode === "walk") {
    yaw = 0.95;
    a.save.z = role ? 0.8 : -0.8;
  }
  if (mode === "grav") {
    const trackSet = group(world);
    for (const [x, y, i, len] of track) {
      const s = group(trackSet, x, y);
      s.rotation.z = (i * Math.PI) / 2;
      block(s, 0x3e3064, len / 2, -0.4, 0, len, 0.8, 9);
      for (const side of [-1, 1]) block(s, lit(0xdb96ff), len / 2, 0.04, side * 4.28, len, 0.1, 0.09);
      for (let j = 1; j < len; j += 2.6) {
        block(s, 0x685087, j, 0.008, 0, 0.046, 0.02, 8.5);
        for (const side of [-1, 1])
          block(s, lit(0x79fbd0), j, 0.04, side * 0.3, 0.1, 0.05, 0.82).rotation.y = side * 0.65;
      }
      batch(s);
    }
    for (const dist of [12, 27, 43, 65, 72, 87, 102]) {
      const m = group(world);
      M(m, "p", lit(0xff4764), 0, 0, 0, 1.6, 1.6, 1.6);
      halo(m, 0xff4756, 0, 0, 0, 3.3);
      a.traps.push({ m, dist });
    }
  }
  for (const [x, y, z, w, h, r, k = 0] of d.b) {
    if (mode === "walk") {
      blocks.push([x - w / 2, w, y - h / 2, h, z - r / 2, r]);
      platform(world, x, y, z, w, h, r, 0x996342, k === 2 ? 0x45cba9 : k ? 0xf7ad54 : 0x809644, "float");
      if (w > 5) {
        const decor = group(world);
        tree(decor, x - 1, y + h / 2, z + r / 2 - 0.55, 3.8, 0x236358);
        batch(decor);
      }
    } else if (mode === "swim") {
      const c = [0xbca576, 0x2c7273, 0xf57477][k];
      block(world, c, x, y, z, w, h, r);
      if (k === 2) M(world, "r", 0xffab7c, x, y + h / 2, z, 1.4, 1.65, 1.4);
      a.traps.push({
        box: new V.Box3(vec(x - w / 2, y - h / 2, z - r / 2), vec(x + w / 2, y + h / 2, z + r / 2)),
      });
    } else {
      platform(world, x, y, z, w, h, r, 0x826344, 0x95ad51, "float");
      tree(world, x, y + h / 2, z, 5, 0x37715a);
    }
  }
  if (mode === "walk") disc(world, 33, 6.52, -2.5, 0x59f5ff, 2.5);
  if (mode === "swim" || mode === "walk" || mode === "fly") {
    const decor = group(world);
    for (let i = 0; i < 90; i++) {
      const x = rn() * (mode === "fly" ? 220 : 124) - 12,
        z = (i % 2 ? 1 : -1) * (18 + rn() * 28);
      if (mode === "swim") {
        M(decor, "r", 0x296771, x, -1, z, 7, 5 + rn() * 16, 6);
        for (let j = 0; j < 6; j++)
          M(decor, "c", j % 2 ? 0x5accaa : 0x6ee3bb, x + j * 0.5, 1, z - 3, 1, 7 + rn() * 4, 1).rotation.z =
            rn() * 0.42 - 0.21;
      } else {
        const h = -8 + rn() * 13;
        M(decor, "r", 0x40647a, x, h - 15, z, 15, 24, 14);
        tree(decor, x, h - 6, z, 6 + rn() * 7, 0x305660);
      }
    }
    batch(decor);
  }
  for (const v of d.k) {
    const m = group(world, ...v);
    M(m, "tor", 0xb5762a, 0, 0, 0, 5.24, 5.24, 4.2);
    M(m, "tor", lit(0xffdc72), 0, 0, -0.13, 5.24, 5.24, 3);
    for (let j = 0; j < 8; j++)
      M(m, "p", lit(0xfff9c3), 2.65 * Math.sin(j * 0.7854), 2.65 * Math.cos(j * 0.7854), 0, 0.24);
    m.rotation.y = Math.PI / 2;
    batch(m);
    a.hoops.push({ c: vec(...v), m });
  }
  for (const [x, y, z, dx, dy, dz, s, r] of d.h) {
    const m = group(world, x, y, z);
    M(m, mode === "swim" ? "s" : "p", lit(0xff5277), 0, 0, 0, r * 2, r * 1.9, r * 2);
    M(m, "tor", lit(0xffc4ad), 0, 0, 0, r * 2.36, r * 2.36, r * 2).rotation.x = 1.3;
    if (mode === "swim")
      for (let j = -2; j <= 2; j++) M(m, "y", lit(0xffaecf), j * 0.27, -1.28, 0, 0.09, 1.13, 0.09);
    halo(m, 0xff4466, 0, 0, 0, r * 4);
    a.traps.push({ m, c: vec(x, y, z), offset: vec(dx, dy, dz), s, r });
  }
  exitPlates(d.g[0], d.g[1] - 0.7, d.g[2]);
  resetRoute();
}
function resetRoute() {
  const a = activeRoute;
  a.dist = a.saveDist;
  a.lift = 0;
  Object.assign(p, { x: a.save.x, y: a.save.y, z: a.save.z, vx: 0, vy: 0, vz: 0, roll: 0, a: 0, g: true });
  if (a.mode === "walk") {
    yaw = a.index ? 0 : 0.95;
    a.step = 0;
  } else yaw = 0;
  if (a.mode === "grav") Object.assign(p, onTrack(a.dist, 0));
  a.done = false;
  p.done = false;
}
function updateRoute(dt) {
  const a = activeRoute,
    m = a.mode,
    foot = vec(p.x, p.y, p.z),
    body = foot.clone().add(vec(0, 0.7, 0));
  let [x, z] = moveInput();
  if (m === "walk") {
    if (a.index === 0 && p.g)
      for (let i = 1; i <= 8; i++) {
        const [x, y, z] = a.d.b[i];
        if (Math.abs(p.y - y - 0.3) < 0.09 && Math.hypot(p.x - x, p.z - z) < 3.2) a.step = i;
      }
    if (p.y < a.save.y - 5) {
      respawn();
      return;
    }
  } else if (m === "grav") {
    jumpBuffer -= dt;
    if (jumpBuffer > 0 && p.g) takeoff(8.7);
    a.lift = Math.max(0, a.lift + (p.vy -= 21 * dt) * dt);
    if (!a.lift) {
      p.g = true;
      p.vy = 0;
    }
    a.dist = cl(a.dist + x * dt * 6.65, 0, 114);
    Object.assign(p, onTrack(a.dist, cl(p.z + z * dt * 6.65, -4, 4), a.lift));
    p.m = Math.hypot(x, z) > 0.15;
    if (p.m) p.a = Math.atan2(z, x);
    if (a.dist >= a.saveDist + 32) {
      a.saveDist += 32;
      toast(lang("Checkpoint", "נקודת שמירה"));
      sound("shine");
    }
  } else {
    const lift = (keys.j ? 1 : 0) - (keys.c ? 1 : 0);
    const flying = m === "fly",
      aim = a.hoops[a.index]?.c || a.goal;
    const cruise = flying && a.index < a.hoops.length;
    if (cruise) {
      x = 8.7 + 3 * x;
      if (Math.abs(z) < 0.12) z = cl((aim.z - p.z) * 0.088, -0.52, 0.52);
    }
    const accel = damp(flying ? 8 : 6, dt);
    p.vx += ((cruise ? x : x * 8) - p.vx) * accel;
    p.vz += (z * (flying ? 11 : 8) - p.vz) * accel;
    p.vy += ((lift ? lift * 8 : cruise ? cl((aim.y - body.y) * 0.85, -3.9, 3.9) : 0) - p.vy) * accel;
    body.addScaledVector(vec(p.vx, p.vy, p.vz), dt);
    body.y = cl(body.y, flying ? 1 : -3, flying ? 26 : 13);
    body.z = cl(body.z, -26, 26);
    body.x = cl(body.x, -5, a.goal.x + 6);
    for (const h of a.traps)
      if (h.box) {
        const n = body.clone().sub(h.box.clampPoint(body, vec())),
          d = n.length();
        if (d > 0 && d < 0.56) body.addScaledVector(n.normalize(), 0.56 - d);
      }
    Object.assign(p, {
      x: body.x,
      y: body.y - 0.7,
      z: body.z,
      g: false,
      a: Math.atan2(p.vz, p.vx || 0.01),
      m: true,
    });
    if (cruise && p.x > aim.x + 3.4) {
      respawn();
      return;
    }
  }
  for (const h of a.traps) {
    if (h.box) continue;
    if (h.dist) {
      const o = onTrack(h.dist, Math.sin(sim * 1.72 + h.dist) * 3.3, 0.84);
      h.m.position.copy(o);
      h.m.rotation.z = sim * 1.9;
      if (Math.abs(a.dist - h.dist) < 0.87 && Math.abs(o.z - p.z) < 1.13 && a.lift < 1.43) {
        respawn();
        return;
      }
    } else {
      h.m.position.copy(h.c).addScaledVector(h.offset, Math.sin(sim * h.s));
      h.m.rotation.y = sim;
      if (h.m.position.distanceTo(body) < h.r + 0.42) {
        respawn();
        return;
      }
    }
  }
  const k = a.hoops[a.index];
  if (k && body.distanceTo(k.c) < (m === "walk" ? 3.8 : 3.12)) {
    k.m.visible = false;
    a.index++;
    a.save.copy(k.c);
    a.save.y -= 0.7;
    if (m === "walk") a.save.y = a.index === 1 ? 6.4 : 8.9;
    sound("shine");
    burst(p, 0xffde7a);
    if (m !== "fly") toast(lang("Checkpoint", "נקודת שמירה"));
  }
  a.done = p.done = a.index === a.hoops.length && (m !== "grav" || a.dist > 110);
  if (
    a.done &&
    ["fly", "swim"].includes(m) &&
    Math.hypot(p.x - a.goal.x, p.z - a.goal.z) < 2.45 &&
    Math.abs(p.y + 0.7 - a.goal.y) < 2.45
  )
    p.y += (a.goal.y - 0.7 - p.y) * damp(7, dt);
}

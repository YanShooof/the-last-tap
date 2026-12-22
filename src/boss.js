let hp = 3,
  bt = 0,
  bm,
  S,
  P = [100, 100],
  inv = 0;
const isHost = () => !role,
  N = () => L[lv].n,
  fast = () => 1 + N() * 0.044,
  health = () => [3, 8, 4, 4, 3, 3, 4][N()];
function enemy(g, n) {
  const shell = [0xd8792b, 0x376482, 0x492958, 0x4e5ea1, 0x79ad41, 0x3d577e, 0x2c1b43][n],
    accent = [0xffcf54, 0x89f8ff, 0xfd689d, 0x80eed4, 0xffdd7a, 0xbcecff, 0xfe93fd][n];
  const shape = group(g),
    robot = n < 2,
    ghost = n === 2 || n === 6;
  if (n === 4) {
    M(shape, "s", shell, 0, 1.51, 0, 3.68, 3, 3.95);
    M(shape, "s", 0xffdb86, -0.76, 1.23, 0, 2.54, 2, 3);
    for (const side of [-1, 1]) {
      M(shape, "s", shell, -0.4, 2.69, side * 1.1, 1.55);
      M(shape, "s", 0xffebad, -0.9, 2.8, side * 1.14, 0.98);
      M(shape, "s", 0x232430, -1.32, 2.84, side * 1.14, 0.4);
      M(shape, "s", shell, 0.06, 0.68, side * 1.8, 2.5, 1.23, 1.1);
      M(shape, "s", 0x528342, -1.08, 0.23, side * 1.65, 1.84, 0.55, 1.46);
    }
    block(shape, 0x542e38, -2, 1.6, 0, 0.12, 0.095, 1.4);
  } else {
    M(shape, robot ? "b" : "r", shell, 0, 2.55, 0, 3, 3, 3.52);
    for (const s of [-1, 1]) {
      M(shape, robot ? "b" : "p", shell, 0, 2.46, s * 2.3, 1.19, 2.6, 1.1);
      M(shape, "y", 0x232940, 0, 1.92, s * 2.3, 1.14, 0.28, 1.16);
      M(shape, "y", lit(accent), 0, 2.16, s * 2.3, 1.15, 0.13, 1.15);
      M(shape, ghost ? "p" : "b", 0x202238, 0, 0.77, s * 0.98, 1.17, 1.5, 1.24);
      if (!ghost) block(shape, shell, -0.25, 0.46, s * 0.98, 1.82, 0.83, 1.4);
      M(shape, "c", accent, 0, 4.33, s * 1.17, 0.64, 1.67, 0.68).rotation.x = s * 0.33;
    }
    block(shape, 0x192436, -1.42, 2.84, 0, 0.31, 1.26, 2.8);
    M(shape, "tor", lit(accent), -1.64, 2.84, 0, 1.07, 1.07, 1.07).rotation.y = Math.PI / 2;
    for (let j = -2; j <= 2; j++) block(shape, 0x302737, -1.5, 1.69, j * 0.26, 0.13, 0.28, 0.14);
    if (!robot)
      for (let j = 0; j < 9; j++)
        M(
          shape,
          "p",
          j % 3 ? shell : lit(accent),
          0,
          2.68 + 2.23 * Math.sin(j * 0.69),
          2.8 * Math.cos(j * 0.69),
          0.54,
          0.94,
          0.55,
        );
  }
  batch(shape);
  const eye = M(g, "s", lit(0xff532f), n === 4 ? -2.1 : -1.68, n === 4 ? 1.63 : 2.84, 0, 0.65);
  halo(g, accent, -1.9, 2.9, 0, 2.1);
  return eye;
}
function arena() {
  const n = N(),
    g = new V.Group();
  world.add(g);
  bt = 0;
  hp = health();
  P = [100, 100];
  inv = 0;
  sn = seenSn = 0;
  shots = [
    [-1, 0],
    [-1, 0],
  ];
  tg = [];
  S = {
    t: 0,
    hp,
    x: 18,
    z: 0,
    a: [],
    cy: -1,
    rs: S ? S.rs : 0,
    c: -1,
    pass: 0,
    ch: 0,
    cool: 0,
    off: [0, 0, 0, 0],
  };
  const eye = enemy(g, n);
  const many = (k, type, col, w, h, d) =>
    Array.from({ length: k }, (_, i) => M(world, type, col[i % col.length], 0, -9, 0, w, h, d));
  bm = {
    g,
    eye,
    wave: M(world, "b", 0xff5522, 0, -9, 0, 0.5, 0.4, 11),
    btn: many(2, "y", [0xff7755], 2, 0.15, 2),
    mark: many(2, "y", [0xff2222], 2.6, 0.08, 2.6),
    fall: many(2, "b", [0xb9f6ff], 0.7, 1.6, 0.7),
    orb: M(world, "s", n == 4 ? 0x222222 : 0x66ccff, 0, -9, 0, 0.9, 0.9, 0.9),
    arm: M(world, "b", 0xff2bd6, 0, -9, 0, 9, 0.3, 0.3),
    ring: new V.Mesh(new V.TorusGeometry(1, 0.14, 6, 40), new V.MeshBasicMaterial({ color: 0xaaff44 })),
  };
  bm.ring.rotation.x = Math.PI / 2;
  bm.ring.userData.own = 1;
  world.add(bm.ring);
  if (n == 1 || n == 3)
    tg = many(4, n == 1 ? "r" : "p", n == 1 ? [0xffc81e, 0xff4a3d] : [0x66ffee], 1, n == 1 ? 0.6 : 2, 1);
  for (const [i, m] of tg.entries()) {
    m.material = lit(n === 3 ? 0x85fff2 : i % 2 ? 0xff7357 : 0xffce49);
    halo(m, n === 3 ? 0x66fdf9 : 0xffb453, 0, 0, 0, 2.5);
    if (n === 1) for (const side of [-1, 1]) block(m, 0x252d48, 0, 0, side * 0.56, 0.45, 0.17, 0.7);
  }
  bm.wave.material = lit(0xff5231);
  bm.arm.material = lit(0xf74c89);
  bm.mark.forEach((m) => (m.material = clear(0xff2e36, 0.53)));
  bm.btn.forEach((m) => (m.material = lit(0xffb725)));
  bm.ring.material = lit(0xfed65a);
  bm.orb.material = lit(n === 4 ? 0xff8a37 : 0x8acfff);
  ray = M(world, "b", lit(0xfff3b8), 0, -9, 0, 0.1, 0.1, 0.1);
}
function hurt() {
  if (now < inv) return;
  inv = now + 1100;
  P[role] = Math.max(0, P[role] - (10 + N() * 1.4));
  flash("radial-gradient(transparent,#ff3223)", 0.76);
  sound("hit");
  kick = 0.17;
}
function restart() {
  P = [100, 100];
  if (peer && peer.B) peer.B.php = 100;
  bt = 0;
  p.x = 4;
  p.z = role ? 3 : -3;
  p.y = 0;
  p.vy = 0;
}
function boss(dt, now) {
  const n = N(),
    f = fast(),
    q = peer && peer.lv == lv ? peer : null,
    host = isHost(),
    me_ = role,
    at = (i) => (i == me_ ? p : q),
    d = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  if (q && q.B) {
    P[1 - role] = q.B.php;
    if (!host) {
      if (q.B.S.rs > S.rs) restart();
      S = q.B.S;
      hp = S.hp;
      bt = S.t;
    }
  }
  if (host && q && hp && !queue.length && now > talkT) {
    S.t = bt += dt;
    S.cool -= dt;
    let hit = false;
    if (q.sn > seenSn) {
      seenSn = q.sn;
      register(1 - role, q.si);
    }
    const cy = Math.floor((bt * f) / 2.6);
    if (cy != S.cy) {
      S.cy = cy;
      S.a = [0, 1].map((i) => [at(i).x, at(i).z]);
      if (n == 4 && S.c < 0) {
        S.x = 8 + ((cy * 7) % 12);
        S.z = ((cy * 5) % 7) - 3;
      }
    }
    if (n == 0) {
      const bx_ = [5, 11, 7, 14, 9][hp % 5];
      hit = [-3.5, 3.5].every((z) => [0, 1].some((i) => d(at(i), bx_, z) < 1.2 && at(i).y < 0.3));
    }
    if (n == 2) {
      const t = Math.floor(bt / 6) % 2,
        T = at(t),
        D = d(T, S.x, S.z) || 1;
      S.x += ((T.x - S.x) / D) * 3 * f * dt;
      S.z += ((T.z - S.z) / D) * 3 * f * dt;
      if (S.cool <= 0 && d(at(1 - t), S.x, S.z) < 2) {
        hit = true;
        S.x = 18;
        S.z = 0;
      }
    }
    if (n == 4) {
      if (S.c < 0) {
        const i = [0, 1].find((i) => d(at(i), 6, 0) < 1);
        if (i !== undefined) {
          S.c = i;
          S.pass = 0;
        }
      } else if (!S.pass) {
        if (d(at(1 - S.c), at(S.c).x, at(S.c).z) < 1.6) {
          S.c = 1 - S.c;
          S.pass = 1;
        }
      } else if (d(at(S.c), S.x, S.z) < 2) {
        hit = true;
        S.c = -1;
      }
    }
    if (n == 5)
      hit = bt % 7 > 4 && [0, 1].every((i) => (i == me_ ? shake > now : q.h)) && d(p, q.x, q.z) < 2;
    if (n == 6) {
      S.x = 12 + 5 * Math.sin(bt * 0.5 * f);
      S.z = 3 * Math.sin(bt * 0.8 * f);
      const ax = q.x - p.x,
        az = q.z - p.z,
        len = Math.hypot(ax, az) || 1,
        u = ((S.x - p.x) * ax + (S.z - p.z) * az) / len / len;
      S.ch =
        len > 6 && u > 0 && u < 1 && Math.abs((S.x - p.x) * az - (S.z - p.z) * ax) / len < 1.2
          ? S.ch + dt
          : 0;
      if (S.ch > 0.88) {
        hit = true;
        S.ch = 0;
      }
    }
    if (hit && S.cool <= 0) {
      hp--;
      S.cool = 1.85;
      flash("#ffcb64", 0.13);
    }
    S.hp = hp;
    if (P[0] <= 0 || P[1] <= 0) {
      S.rs++;
      restart();
      S.t = 0;
      S.hp = hp = health();
      S.c = -1;
      S.x = 18;
      S.z = 0;
      S.cy = -1;
      S.off = [0, 0, 0, 0];
    }
  }
  const live = hp > 0 && bt > 0,
    ph = ((bt * f) / 2.6) % 1,
    see = (m, v) => {
      if (!(m.visible = live && v)) m.position.y = -9;
      return m.visible;
    };
  bm.g.visible = !!hp;
  bm.g.position.set(S.x, Math.sin(sim * 2.8) * 0.09, S.z);
  bm.g.rotation.z = hp ? 0 : 1.2;
  bm.eye.scale.setScalar(n == 5 && bt % 7 > 4 ? 1.6 : 0.5);
  const wx = 19 - ((bt * 7 * f) % 21);
  if (see(bm.wave, n == 0)) {
    bm.wave.position.set(wx, 0.2, 0);
    if (Math.abs(p.x - wx) < 0.5 && p.y < 0.5) hurt();
  }
  bm.btn.forEach((m, i) => {
    if (see(m, n == 0)) m.position.set([5, 11, 7, 14, 9][hp % 5], 0.08, i ? 3.5 : -3.5);
  });
  tg.forEach((m, i) => {
    if (!see(m, !(S.off[i] > bt))) return;
    if (n == 1) {
      m.position.set(23 - ((bt * 3 * f + i * 5.5) % 22), 1.3, 4 * Math.sin(bt + i * 2));
      if (d(p, m.position.x, m.position.z) < 0.9 && p.y < 1.5) hurt();
    } else
      m.position.set(13 + 4 * Math.cos(bt * 0.6 * f + i * 1.57), 2, 4 * Math.sin(bt * 0.6 * f + i * 1.57));
  });
  S.a.forEach(([x, z], i) => {
    const on_ = n == 3 || n == 5 || n == 6;
    if (see(bm.mark[i], on_)) bm.mark[i].position.set(x, 0.05, z);
    if (see(bm.fall[i], on_ && ph > 0.4)) {
      bm.fall[i].position.set(x, Math.max(0.8, (0.75 - ph) * 30), z);
      if (ph > 0.75 && ph < 0.85 && d(p, x, z) < 1.3) hurt();
    }
  });
  const R_ = ph * 13;
  if (see(bm.ring, n == 4)) {
    bm.ring.position.set(S.x, 0.2, S.z);
    bm.ring.scale.set(R_, R_, 1);
    if (Math.abs(d(p, S.x, S.z) - R_) < 0.45 && p.y < 0.5) hurt();
  }
  if (see(bm.orb, n == 4 || n == 5)) {
    if (n == 4) {
      const c = S.c < 0 ? null : at(S.c);
      bm.orb.position.set(c ? c.x : 6, c ? c.y + 2.4 : 0.6, c ? c.z : 0);
    } else {
      const m = bt * f * 0.45,
        o = bm.orb.position;
      o.set(19 - (m % 1) * 22, 0.8, Math.sin(Math.floor(m) * 2.4) * 4);
      if (d(p, o.x, o.z) < 1 && p.y < 1.3) hurt();
    }
  }
  if (see(bm.arm, n == 6)) {
    const a = bt * 1.3 * f,
      cx = Math.cos(a),
      cz = Math.sin(a);
    bm.arm.position.set(S.x + cx * 4.5, 0.35, S.z + cz * 4.5);
    bm.arm.rotation.y = -a;
    const u = (p.x - S.x) * cx + (p.z - S.z) * cz;
    if (u > 1 && u < 9 && Math.abs((p.x - S.x) * cz - (p.z - S.z) * cx) < 0.5 && p.y < 0.6) hurt();
  }
  if (n == 2 && live && Math.floor(bt / 6) % 2 == role && d(p, S.x, S.z) < 1.8 && p.y < 2) hurt();
  ray.visible = now < rayT;
  if (n == 6 && live && q) {
    ray.visible = true;
    ray.position.set((p.x + q.x) / 2, 1.2, (p.z + q.z) / 2);
    ray.scale.z = d(p, q.x, q.z) * 10;
    ray.lookAt(q.x, 1.2, q.z);
  }
}
let sn = 0,
  si = 0,
  seenSn = 0,
  shots = [
    [-1, 0],
    [-1, 0],
  ],
  tg = [],
  ray,
  rayT = 0;
function shoot() {
  const k = L[lv].boss;
  if (!on || !k || !tg.length || fb || !hp) return;
  const n = N(),
    me0 = (role ? you : me).position;
  let best = -1;
  tg.forEach((m, i) => {
    if (
      m.visible &&
      (n == 3 || i % 2 == role) &&
      (best < 0 || (n == 1 && m.position.distanceTo(me0) < tg[best].position.distanceTo(me0)))
    )
      best = i;
  });
  if (best < 0 || bt <= 0 || now < rayT + 130) return;
  sound("fire");
  si = best;
  sn++;
  const from = me0.clone();
  from.y += 1.2;
  const to = tg[best].position;
  ray.position.copy(from).lerp(to, 0.5);
  ray.scale.z = from.distanceTo(to) * 10;
  ray.lookAt(to);
  rayT = now + 120;
  if (isHost()) {
    register(role, best);
    if (solo && n === 3) register(1, best);
  }
}
function register(who, i) {
  if (!hp || !Number.isInteger(i) || !tg[i] || bt <= 0) return;
  if (N() == 1) {
    if (i % 2 != who || S.off[i] > bt) return;
    S.off[i] = bt + 2.5;
  } else {
    shots[who] = [i, now];
    const o = shots[1 - who];
    if (!(o[0] == i && now - o[1] < (solo ? 4000 : 1200) && S.cool <= 0)) return;
    S.cool = 1.5;
    shots = [
      [-1, 0],
      [-1, 0],
    ];
  }
  S.hp = --hp;
  burst(tg[i].position, 0x72ffec, 13);
}

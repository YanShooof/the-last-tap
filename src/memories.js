function pose(g, s, t, dt) {
  basePose(g, s, t, dt);
  if (s.g === false || Math.abs(s.y - g.ly) > 0.01) g.air = 0.12;
  g.ly = s.y;
  g.air = Math.max(0, (g.air || 0) - dt);
  g.j = (g.j || 0) + ((g.air ? 1 : 0) - (g.j || 0)) * Math.min(1, dt * 14);
  const j = g.j;
  g.arms.forEach((a, i) => (a.rotation.x = (i ? -0.4 : 0.4) * j));
  if (j > 0.05) {
    g.arms.forEach((a) => (a.rotation.z = 2.2 * j));
    g.legs.forEach((q, i) => {
      q.rotation.z = (i ? 0.5 : 0.9) * j;
      g.knees[i].rotation.z = -1.4 * j;
    });
  }
  g.sx = s.x;
  g.sz = s.z;
  g.sh = s.h;
  g.ht = s.h ? (g.ht || 0) + dt : 0;
  g.body.rotation.z = 0;
  g.arms.forEach((a) => (a.rotation.y = 0));
  g.elbows.forEach((e) => (e.rotation.x = e.rotation.y = 0));
  if (!s.h) return;
  const h = g.ht,
    half = dap(g, h, dt);
  const o = g == me ? you : g == you ? me : g == kids[0] ? kids[1] : kids[0],
    dx = o.sx - s.x,
    dz = o.sz - s.z,
    d = Math.hypot(dx, dz),
    k = g.scale.x;
  if (!o.sh || !(d > 0.05 && d < 2.5)) return;
  const w = Math.min(1, h / 0.3, Math.max(0, (2.15 - h) / 0.3)),
    fx = dx / d,
    fz = dz / d,
    tx = s.x + dx / 2 - fx * half * k + fz * 0.3 * k,
    tz = s.z + dz / 2 - fz * half * k - fx * 0.3 * k;
  g.position.x += (tx - s.x) * w;
  g.position.z += (tz - s.z) * w;
  const turn = -Math.atan2(dz, dx) - g.rotation.y;
  g.rotation.y += Math.atan2(Math.sin(turn), Math.cos(turn)) * w;
}
const memo = () => {
  seen.fb = 1;
  fb = { q: L[lv].fb.slice(1), t: 0, fx: "p", next: 1 };
  queue = [];
  R.domElement.className = "sep";
};
let props,
  dapT = 0;
function act(t, dt) {
  if (!paused && dapT && t > dapT) {
    dapT = 0;
    if (!fb) {
      if (lv === L.length - 1) ask();
      else if (lv) memo();
      else load(1);
    }
  }
  if (!props) {
    const P = (c, x, y, z, a, b, d) => M(memory, "b", c, x, y, z, a, b, d);
    props = {
      k: [P(0x9b7b5a, 0, 0.5, -2.2, 1.2, 1, 1.2)],
      s: [P(0x6a4434, 0.25, 0.2, 0, 0.6, 0.4, 3)],
      b: [0, 1, 2, 3].map((n) =>
        P([0xc9453d, 0xeeb62b, 0x4a7fd0, 0x5d9f4a][n], 0, 0.2 + n * 0.4, 0, 0.5, 0.4, 0.5),
      ),
    };
    props.r = props.s;
  }
  const f = fb ? fb.fx : "",
    v = t / 600,
    u = (t % 2400) / 2400;
  for (const q of Object.values(props)) for (const m of q) m.visible = false;
  (props[f] || []).forEach((m, n) => (m.visible = f != "b" || n <= ((t / 700) | 0) % 4));
  kids.forEach((k, i) => {
    k.scale.setScalar(0.7);
    k.visible = !!fb && !(i && "rx".includes(f));
    if (!fb) return;
    let x = 0,
      y = 0,
      z = i ? 1.2 : -1.2,
      a = i ? -1.57 : 1.57,
      m = false,
      h = false;
    if (f == "p" || f == "t") {
      const w = v * 1.6 - i * 1.4;
      x = Math.cos(w) * 1.8;
      z = Math.sin(w) * 1.8;
      a = w + 1.57;
      m = true;
    }
    if (f == "k") {
      if (!i) {
        const j = Math.min(1, Math.max(0, (u - 0.4) / 0.3));
        z = -2.2 + j * 2;
        y = 1 - j + Math.sin(j * 3.14);
        m = false;
      } else z = 1.6;
    }
    if (f == "j") y = Math.abs(Math.sin(v * 2 + i * 1.6)) * 0.9;
    if (f == "b") {
      z = i ? 0.8 : -0.8;
      y = (((t / 350 + i) | 0) % 2) * 0.08;
      h = !i && u < 0.4;
    }
    if (f == "d") {
      z = i ? 0.42 : -0.42;
      h = t % 2200 < 1600;
    }
    if (f == "u") {
      z = i ? 0.55 : -0.55;
      if (i) y = -0.8 + Math.min(0.8, u * 1.3);
      else h = true;
    }
    if (f == "c") {
      if (i) {
        x = -u * 4;
        a = 3.14;
        m = true;
      } else h = u < 0.5;
    }
    const sit = f == "s" || f == "r";
    if (sit) {
      z = i ? 0.7 : -0.7;
      a = 3.14;
      y = -0.1;
    }
    pose(k, { x: -150 + x, y, z, a, m, h }, t, dt);
    if (sit) {
      k.legs.forEach((q, n) => {
        q.rotation.z = 1.5;
        k.knees[n].rotation.z = -1.5;
      });
      k.arms.forEach((q) => (q.rotation.z = 0.4));
    }
  });
}
// ===== smooth dap: Catmull-Rom timing + arm IK so the hands really meet =====
function dap(g, h, dt) {
  const K = [
    [0, 0.05, 0.72, 0.42, 0, 0.62],
    [0.3, -0.06, 1.52, 0.66, 0.07, 0.58],
    [0.52, 0.5, 1.3, 0.3, -0.06, 0.5],
    [0.8, 0.24, 1.24, 0.28, -0.17, 0.29],
    [1.2, 0.24, 1.24, 0.28, -0.17, 0.29],
    [1.45, 0.26, 1.12, 0.42, -0.02, 0.56],
    [1.68, 0.58, 1.26, 0.3, -0.07, 0.58],
    [1.84, 0.54, 1.26, 0.3, -0.05, 0.58],
    [2.15, 0.05, 0.72, 0.42, 0, 0.6],
  ];
  let i = 0;
  while (i < K.length - 2 && h > K[i + 1][0]) i++;
  const a = K[i],
    b = K[i + 1],
    d = b[0] - a[0],
    u = Math.min(1, (h - a[0]) / d),
    u2 = u * u,
    u3 = u2 * u;
  const [, x, y, z, lean, half] = a.map((v, n) => {
    const m = i ? (b[n] - K[i - 1][n]) / (b[0] - K[i - 1][0]) : 0,
      m2 = i < K.length - 2 ? (K[i + 2][n] - v) / (K[i + 2][0] - a[0]) : 0;
    return (
      (2 * u3 - 3 * u2 + 1) * v + (u3 - 2 * u2 + u) * d * m + (3 * u2 - 2 * u3) * b[n] + (u3 - u2) * d * m2
    );
  });
  const P = (x, y, z) => new V.Vector3(x, y, z),
    down = P(0, -1, 0),
    ik = (j, t) => {
      const s = j ? 1 : -1,
        v = t.applyAxisAngle(P(0, 0, 1), -lean).sub(P(0, 1.37, 0.35 * s)),
        al = Math.acos(Math.min(0.675, v.length()) / 0.68),
        c = Math.cos(al),
        q = Math.sin(al);
      v.normalize();
      const pole = P(-0.4, -1, 0.7 * s);
      pole.addScaledVector(v, -pole.dot(v)).normalize();
      const arm = g.arms[j].quaternion.setFromUnitVectors(
        down,
        v.clone().multiplyScalar(c).addScaledVector(pole, q),
      );
      g.elbows[j].quaternion
        .setFromUnitVectors(down, v.multiplyScalar(c).addScaledVector(pole, -q))
        .premultiply(arm.clone().invert());
    };
  const ramp = (v) => Math.max(0, Math.min(1, v)),
    pat = ramp((h - 0.6) / 0.25) * ramp((1.45 - h) / 0.25);
  ik(1, P(x, y, z));
  ik(0, P(0.02, 0.72, -0.42).lerp(P(0.58 - 0.07 * Math.max(0, Math.sin((h - 0.85) * 24)), 1.3, 0.1), pat));
  g.body.rotation.z = lean;
  g.half = half;
  if (g == me)
    for (const m of [0.52, 1.68])
      if (h >= m && h - dt < m) {
        clap(m < 1 ? 0.9 : 0.5);
        !prefs.calm && navigator.vibrate && navigator.vibrate(m < 1 ? 50 : 25);
      }
  return half;
}
function failTap(now) {
  if (lv != 1 || queue.length || now < talkT || now < tryT) return;
  tryT = now + 4000;
  queue.push(...FAIL[Math.min(tries++, 2)]);
}

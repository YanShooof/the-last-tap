// In solo, Leo responds to level mechanics. Players still aim, jump and time each action.
function resetPartner() {
  peer = { ...p, lv, z: p.z + 1.7, x: p.x + 0.42, h: false, a: -Math.PI / 2, ok: 0, sn: 0 };
  if (!lv || lv === L.length - 1) peer.x = p.x + 1.6;
}
function partner(dt) {
  const l = L[lv],
    q = peer;
  let x = p.x - 0.72,
    y = p.y,
    z = p.z + 1.05,
    rate = 6.8;
  q.done = p.done;
  q.d = p.d;
  q.g = p.g;
  q.roll = p.roll;
  q.f = flipped();
  q.h = shake > now;
  if (l.free === "walk") {
    x = p.x + 0.16;
    z = p.z + 0.91;
  }
  if (l.free === "fly" || l.free === "swim") {
    x = p.x + 1.6;
    z = p.z + 2.25;
    y = p.y + 0.42;
    rate = 18;
  }
  if (l.free === "grav") x = p.x;
  if (!l.goal && !l.free) {
    x = Math.max(p.x + 0.84, 5.6);
    z = 1.64;
    y = 0;
  }
  if (l.plate) {
    for (const [i, [a]] of l.plate.entries())
      if (!(i % 2)) {
        const next = l.plate[i + 1][0];
        if (
          p.x > a - (l.br ? 2.38 : 6.5) &&
          p.x < (l.br ? l.br[i / 2][0] + l.br[i / 2][1] + 0.17 : next - 0.6)
        ) {
          x = a;
          z = y = 0;
          rate = l.br ? 24 : 10;
        }
      }
  }
  if (l.power === "swap" && p.x > 16 && p.x < 24) {
    x = 26;
    z = 0.42;
    rate = 11;
  }
  if (l.saw)
    for (const [a, b] of l.saw)
      if (p.x > a - 3 && p.x < b + 1.8) {
        x = a;
        z = 0;
        y = 0;
      }
  if (l.boss && hp) {
    const n = l.n;
    if (n === 0) {
      x = [5, 11, 7, 14, 9][hp % 5];
      z = p.z > 1 ? -3.5 : 3.5;
      y = 0;
    }
    if (n === 1 && bt > 0 && bt > (q.fired || 0)) {
      const index = tg.findIndex((m, i) => i % 2 === 1 && S.off[i] <= bt);
      if (index !== -1 && hp > 1) {
        register(1, index);
        q.fired = bt + 2.3;
      }
    }
    if (n === 2) {
      x = Math.floor(bt / 6) % 2 ? 4 : S.x;
      z = Math.floor(bt / 6) % 2 ? Math.sin(bt) * 3 : S.z;
      y = 0;
    }
    if (n === 4) {
      if (S.c < 0) {
        x = 6;
        z = 0;
      } else if (!S.pass) {
        x = p.x;
        z = p.z;
      } else if (S.c === 1) {
        x = S.x;
        z = S.z;
      }
      y = 0;
    }
    if (n === 5) {
      x = p.x;
      z = p.z > 0.1 ? p.z - 1.2 : p.z + 1.2;
    }
    if (n === 6) {
      x = p.x < S.x ? 21 : 3;
      z = cl(S.z * 1.6 - p.z * 0.57, -4.4, 4.4);
      rate = 9;
    }
  }
  const d0 = dist(p, exitAt[0]),
    d1 = dist(p, exitAt[1]),
    target = exitAt[d0 < d1 ? 1 : 0];
  if (platesOpen() && Math.min(d0, d1) < 4.65 && (!activeRoute || p.done) && goalReady()) {
    x = target.x;
    z = target.z;
    y = target.y;
    rate = 12;
    q.roll = 0;
    q.g = true;
  }
  const dx = x - q.x,
    dz = z - q.z,
    dist2 = Math.hypot(dx, dz);
  q.m = dist2 > 0.24;
  q.a =
    l.free === "fly" || l.free === "swim"
      ? p.a
      : q.m
        ? Math.atan2(dz, dx)
        : Math.atan2(p.z - q.z, p.x - q.x);
  const alpha = Math.min(1, (rate * dt) / Math.max(0.01, dist2));
  q.x += dx * alpha;
  q.z += dz * alpha;
  q.y += (y - q.y) * damp(18, dt);
  if (dist2 > 17 && !l.boss) {
    Object.assign(q, { x, y, z });
    burst(q, 0xffa36b);
  }
}

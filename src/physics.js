let stepT = 0,
  kick = 0,
  shakeLock = 0,
  previousHp = 0;
function inGap(x) {
  return (L[lv].gap || []).some(([a, w]) => x > a && x < a + w);
}
const held = (id) =>
  plates.some(
    (q) =>
      q.id === id &&
      [p, mate()].some((o) => o && Math.hypot(o.x - q.x, o.z) < 1.45 && Math.abs(o.y) < 0.45),
  );
function surfaceUnder(s) {
  if (activeRoute && L[lv].free !== "walk") return null;
  let y = !activeRoute && !inGap(s.x) ? 0 : null;
  for (const [x, w, a, h, z, d] of blocks)
    if (s.x > x - 0.18 && s.x < x + w + 0.18 && s.z > z - 0.18 && s.z < z + d + 0.18 && a + h < s.y + 0.32)
      y = Math.max(y ?? -100, a + h);
  if (
    !y &&
    Math.abs(s.z) < 3.2 &&
    (movs.some((a) => s.x > a.px && s.x < a.px + 3) ||
      dyn.some((a) => a.on() && s.x > a.x && s.x < a.x + a.w))
  )
    y = 0;
  return y;
}
function checkpoint(x) {
  if (x <= ck) return;
  ck = x;
  toast(lang("Checkpoint", "נקודת שמירה"));
  sound("shine");
  burst(p, 0x7effcf, 8);
}
function respawn() {
  const l = L[lv];
  fails++;
  fx = Math.max(fx, p.x);
  sound("fall");
  flash("#091829", 0.86, 480);
  shake = fly = jumpBuffer = coyote = armed = 0;
  Object.assign(p, {
    x: ck,
    y: flipped() ? 5.2 : 0,
    z: 0,
    vy: 0,
    vx: 0,
    vz: 0,
    g: true,
    d: false,
    m: false,
  });
  if (activeRoute) resetRoute();
  if (l.chase) wall = p.x - 14;
  pan = 0;
  if (solo) resetPartner();
}
function moveInput() {
  let x = (keys.u ? 1 : 0) - (keys.s ? 1 : 0) - joy.y,
    z = (keys.r ? 1 : 0) - (keys.l ? 1 : 0) + joy.x;
  const len = Math.hypot(x, z),
    a = Math.max(1, len);
  if (len < 0.13) x = z = 0;
  const c = Math.cos(yaw),
    s = Math.sin(yaw);
  return [(x * c - z * s) / a, (x * s + z * c) / a];
}
function takeoff(speed, boost = false) {
  p.g = false;
  p.vy = speed;
  coyote = jumpBuffer = 0;
  burst(p, boost ? 0x60eaff : 0xffe6bc, boost ? 14 : 5);
  sound(boost ? "bounce" : "jump");
}
function groundedMotion(dt) {
  const l = L[lv],
    walk = l.free === "walk",
    s = flipped() ? -1 : 1;
  let [x, z] = moveInput();
  const ground = p.g;
  if (ground) coyote = 0.115;
  else coyote -= dt;
  jumpBuffer -= dt;
  const duck = blocks.some(
    ([a, w, y, h, b, d]) =>
      y > 1 && y < 1.7 && p.x > a - 0.32 && p.x < a + w + 0.32 && p.z > b - 0.32 && p.z < b + d + 0.32,
  );
  p.d = (!walk && keys.c && ground) || (p.d && duck);
  if (fly) {
    x = 1;
    z = 0;
  }
  const speed = fly ? 15.4 : p.d ? 3.65 : walk ? 7.65 : l.moon ? 5.7 : 6.4;
  const k = damp(ground ? 26 : 12, dt);
  p.vx += (speed * x - p.vx) * k;
  p.vz += (speed * z - p.vz) * k;
  if (fly) p.vx = speed;
  p.m = Math.hypot(x, z) > 0.16;
  if (p.m) p.a = Math.atan2(z, x);
  if (jumpBuffer > 0 && coyote > 0 && !p.d) takeoff(s * (walk ? 10.1 : l.jv || 8.65));
  const solid = [...blocks];
  for (const o of movs) {
    const next = o.x + (o.w - 3) * (0.5 - 0.5 * Math.cos(sim * 1.18));
    if (ground && p.y < 0.05 && p.x > o.px - 0.25 && p.x < o.px + 3.25 && Math.abs(p.z) < 3.25)
      p.x += next - o.px;
    o.px = next;
    o.m.position.x = next + 1.5;
    solid.push([next, 3, -0.4, 0.4, -3, 6]);
  }
  for (const d of doors)
    if (!held(d.id) && Math.abs(p.x - d.x - 0.25) > 0.54) solid.push([d.x, 0.5, 0, 6, -16, 32]);
  for (const [a, who] of l.col || []) if (who !== role) solid.push([a, 0.5, 0, 6, -16, 32]);
  for (const o of dyn) if (o.on()) solid.push([o.x, o.w, -0.4, 0.4, -3, 6]);
  const height = p.d ? 1.03 : 1.8,
    r = 0.28;
  const overlap = ([a, w, y, h, b, d]) => p.x + r > a && p.x - r < a + w && p.z + r > b && p.z - r < b + d;
  const hit = (b) => overlap(b) && p.y + height > b[2] + 0.001 && p.y < b[2] + b[3] - 0.001;
  const width = l.wz || 4.7;
  let old = p.x;
  p.x = walk ? p.x + p.vx * dt : cl(p.x + p.vx * dt, 0, l.len);
  if (solid.some(hit)) {
    p.x = old;
    p.vx = 0;
  }
  old = p.z;
  p.z = walk ? p.z + p.vz * dt : cl(p.z + p.vz * dt, -width, width);
  if (solid.some(hit)) {
    p.z = old;
    p.vz = 0;
  }
  old = p.y;
  p.vy -= (l.grav || 21.2) * s * dt;
  p.y += p.vy * dt;
  p.g = false;
  const impact = -p.vy * s;
  for (const b of solid)
    if (hit(b)) {
      const top = b[2] + b[3];
      if (p.vy <= 0 && old >= top - 0.002) {
        p.y = top;
        p.g = s > 0;
        p.vy = 0;
      } else if (p.vy > 0 && old + height <= b[2] + 0.002) {
        p.y = b[2] - height;
        p.vy = 0;
        p.g = s < 0;
      }
    }
  if (!walk && s > 0 && !inGap(p.x) && p.y <= 0 && old >= -0.06) {
    p.y = 0;
    p.vy = 0;
    p.g = true;
  }
  if (
    s < 0 &&
    p.y + height >= 7 &&
    old + height <= 7.06 &&
    !l.roof.some(([a, w]) => p.x > a && p.x < a + w)
  ) {
    p.y = 7 - height;
    p.vy = 0;
    p.g = true;
  }
  if (p.g) {
    if (!ground && impact > 3) {
      sound("land");
      kick = 0.106;
      burst(p, 0xffdba4, 6);
    }
    if (p.m && now > stepT) {
      stepT = now + (p.d ? 360 : 245);
      sound("step");
    }
    fly = 0;
    if (!walk && p.y === 0 && Math.abs(p.z) < 4.2 && l.pad?.some((a) => Math.abs(p.x - a) < 1.1))
      takeoff(16.2, true);
    if (walk && Math.hypot(p.x - 33, p.z + 2.5) < 1.42 && Math.abs(p.y - 6.4) < 0.15) takeoff(16.2, true);
  }
  if (walk) {
    updateRoute(dt);
    return;
  }
  for (const c of flags)
    if (
      p.g &&
      p.x >= c.x &&
      !inGap(c.x) &&
      !blocks.some(
        ([x, w, y, , z, d]) => x - 0.45 < c.x && x + w + 0.45 > c.x && z < 0.4 && z + d > -0.4,
      ) &&
      !sweeps.some((a) => Math.abs(a.x - c.x) < 3)
    ) {
      c.m.material = lit(0x80fcca);
      if (!l.roof || c.x === 23) checkpoint(c.x);
    }
  for (const [a, w] of l.gap || [])
    if (!l.roof && p.g && p.x >= a + w + 0.8 && p.y === 0 && !inGap(a + w + 0.8)) checkpoint(a + w + 0.72);
  if (l.roof) for (const x of l.safe) if (p.g && p.x >= x && !inGap(x)) checkpoint(x);
  for (const q of sweeps) {
    q.m.position.x = q.x + Math.sin(sim * q.s) * 2;
    if (Math.abs(p.x - q.m.position.x) < 0.69 && p.y < 0.82) {
      respawn();
      break;
    }
  }
  if (l.chase) {
    if (Math.max(p.x, mate()?.x || 0) > 8) wall = Math.min(wall + 3.5 * dt, l.goal - 9);
    if (p.x < wall + 4) respawn();
  }
  if (p.y < -4.6 || p.y > 13) respawn();
  gems.forEach((g, i) => {
    if (
      !g.got &&
      (mate()?.gm & (1 << i) ||
        [p, mate()].some((o) => o && Math.hypot(o.x - g.x, o.z - g.z) < 1.27 && Math.abs(o.y - g.y) < 1.38))
    ) {
      collection.add(lv + "-" + i);
      g.got = 1;
      g.m.visible = false;
      burst(g, 0xffdf66, 21);
      sound("star");
    }
  });
  if (l.saw && mate())
    for (const [a, b] of l.saw) {
      if (p.g && Math.hypot(p.x - b, p.z) < 1.43 && Math.hypot(peer.x - a, peer.z) < 1.43) {
        if (peer.y > 0.7) armed = 1;
        else if (armed && peer.y < 0.12) {
          armed = 0;
          fly = 1;
          takeoff(13.4, true);
        }
      }
    }
}
function applyPower(event) {
  pw = event.n;
  shake = 0;
  shakeLock = now + 690;
  burst(p);
  sound("power");
  flash("#ffe4ba", 0.18);
  const own = role ? event.g : event.h,
    other = role ? event.h : event.g,
    l = L[lv];
  if (pw === 1) queue.push(l.wow);
  if (l.power === "swap" || (l.power === "pull" && own.x < other.x)) {
    Object.assign(p, { x: other.x, y: other.y, z: other.z, vx: 0, vz: 0, vy: 0 });
    fly = 0;
    pan = 0;
  }
  if (l.power === "flip") {
    p.vy = 0;
    p.g = false;
    p.d = false;
    coyote = 0;
  }
}
function interactions() {
  const q = mate(),
    l = L[lv];
  if (!q || dapT || fb || choice) return;
  if (role && q.ev && q.ev.lv === lv && q.ev.n > pw) applyPower(q.ev);
  if (shake <= now || !q.h) return;
  if (onPlates(p, q) && goalReady() && (!activeRoute || (activeRoute.done && q.done))) {
    if (lv === L.length - 1 && (!seen.fb || queue.length || talkT > now)) return;
    if (!role) beginTap();
    return;
  }
  if (!role && l.power && shakeLock <= now && !atExit()) {
    if (solo && l.saw && l.saw.some(([a, b]) => Math.hypot(p.x - b, p.z) < 1.5) && p.g) {
      shake = 0;
      fly = 1;
      takeoff(13.4, true);
      return;
    }
    if (solo && l.power === "swap" && !l.col.some(([x, c]) => c === 1 && p.x < x && q.x > x)) {
      shake = 0;
      return;
    }
    const pos = ({ x, y, z }) => ({ x, y, z });
    ev = { n: pw + 1, lv, h: pos(p), g: pos(q) };
    applyPower(ev);
  } else if (dist(p, q) < 3.5) failTap(now);
}
function update(dt) {
  const l = L[lv];
  if (fb) {
    memoryStep();
    return;
  }
  if (choice) {
    finale(now);
    return;
  }
  if (!mate() || dapT) return;
  sim += dt;
  if (!l.boss && !["fly", "grav"].includes(l.free))
    yaw += ((keys.turnRight ? 1 : 0) - (keys.turnLeft ? 1 : 0)) * dt * 2.27;
  const far = Math.max(p.x, peer.x);
  if (lv === L.length - 1 && far >= 9 && !seen.fb) {
    stopVoice();
    seen.fb = 1;
    fb = { q: l.fb.slice(1), t: 0, fx: "p" };
    queue = [];
    return;
  }
  for (const [i, [x, ...lines]] of l.talk.entries())
    if (!seen[i] && (l.free || far >= x)) {
      seen[i] = true;
      queue.push(...lines);
    }
  if (l.free && l.free !== "walk") updateRoute(dt);
  else groundedMotion(dt);
  if (solo) partner(dt);
  if (l.boss) {
    boss(dt, now);
    if (hp < previousHp) {
      burst({ x: S.x, y: 2, z: S.z }, 0xffaf4c, 28);
      sound("hit");
      kick = 0.2;
      if (!hp) {
        mix();
        sound("star");
        toast(lang("Arena cleared", "הזירה הושלמה"));
      }
    }
    previousHp = hp;
  }
  if (fails >= 2 && p.g && p.x > fx + 4) {
    okn++;
    fails = 0;
    queue.push(BL[1 - role]);
  }
  if (peer.ok > seenOk) {
    seenOk = peer.ok;
    queue.push(BL[role]);
  }
  if (!solo && l.gap && now > talkT && !queue.length) {
    const late = (a, b) => l.gap.some(([x, w]) => a.x > x - 7 && a.x < x && b.x > x + w + 0.5);
    const who = late(p, peer) ? 1 - role : late(peer, p) ? role : -1;
    if (who < 0) hold = 0;
    else if (!hold) hold = now + 4000;
    else if (now > hold) {
      queue.push(BARK[who][bi[who]++ % 6]);
      hold = now + 14500;
    }
  }
  if (!p.m && p.g && atExit() && goalReady()) {
    const q = dist(exitAt[0], p) < dist(exitAt[1], p) ? exitAt[0] : exitAt[1];
    if (!activeRoute || p.done) {
      p.x += (q.x - p.x) * damp(5, dt);
      p.z += (q.z - p.z) * damp(5, dt);
    }
  }
  dialogue();
  interactions();
}

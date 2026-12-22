let runStart = 0,
  collection = new Set(),
  remotePaused = false;
let session = 0,
  timeout,
  sendAt = 0,
  last = 0,
  frame = 0,
  slow = 0,
  lastHud = 0;
function load(i) {
  stopVoice();
  release();
  proxy = null;
  lv = i;
  dapT = tries = tryT = shakeLock = hold = 0;
  p = {
    x: 4,
    y: 0,
    z: role ? 0.9 : -0.9,
    vx: 0,
    vy: 0,
    vz: 0,
    a: 0,
    g: true,
    d: false,
    m: false,
    done: false,
  };
  seen = {};
  queue = [];
  ck = 4;
  fails = fx = talkT = sim = shake = jumpBuffer = coyote = 0;
  fb = null;
  wall = -14;
  choice = ending = null;
  tap = tugAt = 0;
  pw = fly = armed = 0;
  ev = null;
  yaw = pitch = pan = kick = 0;
  hp = 3;
  bt = 0;
  me.ht = you.ht = me.walk = you.walk = 0;
  okn = seenOk = 0;
  for (const a of sparks) a.t = 0;
  build();
  previousHp = hp;
  if (solo) resetPartner();
  if (on && !role) store(i);
  mix();
  hudStart();
  flash("#061520", 0.96, 560);
}
function startGame(i) {
  on = true;
  paused = false;
  runStart = now;
  collection.clear();
  remotePaused = false;
  closeDialog();
  load(i);
  $("menu").hidden = true;
  $("hud").hidden = false;
  document.body.classList.add("playing");
  R.domElement.hidden = false;
  sendAt = lastHud = 0;
}
function enterSolo(at) {
  disconnect();
  solo = true;
  role = 0;
  code = "";
  startGame(at);
}
function disconnect() {
  session++;
  clearTimeout(timeout);
  const n = net;
  net = conn = peer = null;
  n?.destroy();
}
function toMenu() {
  disconnect();
  stopVoice();
  paused = on = solo = false;
  choice = ending = fb = null;
  document.body.classList.remove("playing", "memory");
  $("hud").hidden = R.domElement.hidden = true;
  $("menu").hidden = false;
  $("msg").textContent = "";
  closeDialog();
  renderMenu();
  mix();
}
function cancelRoom() {
  if (on) toMenu();
  else {
    disconnect();
    closeDialog();
  }
}
function copyInvite() {
  const invite = location.protocol === "file:" ? code : location.href.split(/[?#]/)[0] + "?join=" + code;
  const copied = () => {
    if ($("copy")) $("copy").textContent = lang("Copied!", "הועתק!");
    else toast(lang("Copied!", "הועתק!"));
  };
  if (navigator.clipboard)
    navigator.clipboard
      .writeText(invite)
      .then(copied)
      .catch(() => prompt(lang("Invite", "הזמנה"), invite));
  else prompt(lang("Invite", "הזמנה"), invite);
}
$("invite").onclick = copyInvite;
function waiting() {
  dialog(
    "<h2>" +
      lang("Your room", "החדר שלך") +
      "</h2><p>" +
      lang(
        "Share this code with your friend. You’ll play as Adam.",
        "שתפו את הקוד עם חבר. תשחקו בתור אדם.",
      ) +
      '</p><div class="room">' +
      code +
      "</div>" +
      btn(
        "copy",
        location.protocol === "file:"
          ? lang("Copy room code", "העתקת קוד")
          : lang("Copy invite link", "העתקת קישור"),
        "primary",
      ) +
      "<p>" +
      lang("Waiting for Leo…", "מחכים לליאו…") +
      "</p>",
    cancelRoom,
  );
  trigger("copy", copyInvite);
}
function hostRoom(i) {
  connectRoom(
    0,
    Array.from({ length: 5 }, () => "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[Math.floor(rn() * 32)]).join(""),
    i,
  );
}
function connectRoom(r, id, at) {
  disconnect();
  const token = session;
  code = id;
  role = r;
  solo = false;
  dialog("<p>" + lang("Connecting…", "מתחברים…") + "</p>", cancelRoom);
  function fail(msg) {
    if (token !== session) return;
    disconnect();
    stopVoice();
    paused = true;
    dialog("<p>" + msg + "</p>" + btn("return", lang("Main menu", "תפריט ראשי"), "primary"), toMenu);
    trigger("return", toMenu);
  }
  const lost = () =>
    fail(
      lang(
        "Connection lost. The host can continue from the saved chapter.",
        "החיבור נותק. המארח יכול להמשיך מהפרק שנשמר.",
      ),
    );
  timeout = setTimeout(
    () =>
      fail(
        lang(
          "Couldn’t connect. Check your internet and room code.",
          "החיבור נכשל. בדקו את האינטרנט וקוד החדר.",
        ),
      ),
    18000,
  );
  try {
    net = r ? new Peer() : new Peer("lasttap-" + id);
  } catch {
    return lost();
  }
  function wire(c) {
    if (token !== session || (conn && conn !== c)) {
      c.close();
      return;
    }
    conn = c;
    c.on("close", () => {
      if (!ending) lost();
    });
    c.on("error", lost);
    c.on("data", (d) => {
      if (
        token !== session ||
        !d ||
        d.version !== 2 ||
        !Number.isInteger(d.lv) ||
        !L[d.lv] ||
        ![d.x, d.y, d.z, d.a].every(Number.isFinite)
      )
        return;
      if (!on && r) {
        clearTimeout(timeout);
        startGame(d.lv);
      }
      if (!on) return;
      peer = d;
      if (r && d.lv > lv && !fb && !dapT) {
        if (d.lv === lv + 1 && lv && !seen.fb) memo();
        else load(d.lv);
      }
      if (r && d.lv === lv && d.tapping && !dapT && !fb && !choice) beginTap();
    });
    c.on("open", () => {
      if (token !== session) return;
      if (!r) {
        clearTimeout(timeout);
        startGame(at);
      }
    });
  }
  net.on("open", () => {
    if (token !== session) return;
    if (r) wire(net.connect("lasttap-" + id, { reliable: true }));
    else {
      clearTimeout(timeout);
      waiting();
    }
  });
  net.on("connection", (c) => (r ? c.close() : wire(c)));
  net.on("error", (e) => {
    if (e.type === "peer-unavailable")
      fail(lang("Room not found. Check the code and try again.", "החדר לא נמצא. בדקו את הקוד ונסו שוב."));
    else if (!conn?.open) lost();
  });
}
function send(t) {
  if (!conn?.open || t < sendAt) return;
  sendAt = t + 45;
  const { x, y, z, a, m, d, g, roll, done } = p;
  conn.send({
    version: 2,
    lv,
    x,
    y,
    z,
    a,
    m,
    d,
    g,
    roll,
    done,
    h: shake > now || !!dapT,
    f: flipped(),
    paused,
    tapping: !!dapT,
    ok: okn,
    gm: gems.reduce((m, g, i) => m | (g.got ? 1 << i : 0), 0),
    c: choice,
    t: tap,
    e: ending,
    ev,
    sn,
    si,
    B: L[lv].boss ? { S, php: P[role] } : null,
  });
}
function beginTap() {
  if (dapT || fb || choice) return;
  release();
  p.m = false;
  me.ht = you.ht = 0;
  dapT = now + 2080;
  shake = dapT;
  burst(p);
  burst(peer);
  sendAt = 0;
}
function memoryStep() {
  if (now < fb.t) return;
  const next = fb.q.shift();
  if (next) {
    const [line, f] = next.split("|");
    fb.fx = f;
    fb.t = now + say(line);
    if (f === "x") sound("hit");
    mix();
    return;
  }
  const advance = fb.next;
  fb = null;
  stopVoice();
  if (advance) load(lv + 1);
  else {
    queue = [...L[lv].after];
    shake = 0;
    mix();
  }
}
const targetCam = vec(),
  cameraPos = vec(),
  up = vec(0, 1, 0),
  lastAim = vec();
let memoryMode = "",
  camRoll = 0,
  proxy;
function displayMate(dt) {
  const q = mate();
  if (solo || !q) return q;
  if (!proxy || proxy.lv !== lv || dist(proxy, q) > 3 || dapT) proxy = { ...q };
  const k = damp(21, dt);
  proxy = {
    ...q,
    x: proxy.x + (q.x - proxy.x) * k,
    y: proxy.y + (q.y - proxy.y) * k,
    z: proxy.z + (q.z - proxy.z) * k,
  };
  return proxy;
}
function draw(dt) {
  const l = L[lv],
    q = displayMate(dt),
    cut = fb?.fx || "",
    mem = !!fb;
  if (cut !== memoryMode) {
    memoryMode = cut;
    theme(mem ? (["x", "r"].includes(cut) ? 5 : 0) : l.th);
    R.domElement.className = mem ? "sep" : "";
    document.body.classList.toggle("memory", mem);
    $("skip").hidden = !mem;
    pan = 0;
  }
  world.visible = !mem;
  memory.visible = mem;
  p.h = shake > now;
  p.f = flipped();
  showActor(me, role ? q : p, now, dt);
  showActor(you, role ? p : q, now, dt);
  act(now, dt);
  const wide = cam.aspect < 1 ? 1.32 : 1;
  if (mem) {
    car.visible = cut === "c";
    car.position.set(-4, 0, 3 + ((now / 480) % 6));
    hut.roof.position.y += ((cut === "x" ? 1 : 3.9) - hut.roof.position.y) * damp(3, dt);
    cameraPos.set(-156.2, 2.08, Math.sin(now * 0.00048) * 2.34);
    targetCam.set(-149, 0.98, 0);
    camRoll = 0;
  } else {
    worldFrame(now);
    if (l.free === "grav") {
      for (const [g, s] of [
        [role ? you : me, p],
        [role ? me : you, q],
      ])
        if (s && s.roll) {
          g.quaternion
            .setFromAxisAngle(vec(0, 0, 1), s.roll)
            .multiply(new V.Quaternion().setFromAxisAngle(up, -s.a));
        }
    }
    if (l.boss && hp) {
      const distance = cam.aspect < 1.25 ? Math.max(24, 14 / cam.aspect) : 21.4;
      targetCam.set(8.75, 1, 0);
      cameraPos.set(8.75 - distance * 0.79, distance * 0.78, 0);
      camRoll = 0;
    } else if (dapT && q) {
      const mid = vec((p.x + q.x) / 2, (p.y + q.y) / 2 + 1, (p.z + q.z) / 2);
      targetCam.copy(mid);
      cameraPos.copy(mid).add(vec(-4.55 * wide, 1.36, -1.96));
      camRoll = 0;
    } else {
      const walk = l.free === "walk",
        flyMode = l.free === "fly",
        grav = l.free === "grav",
        cabin = !l.goal && !l.free;
      const dist = (walk ? 6.65 : flyMode ? 7.2 : cabin ? 5.45 : 6.25) * wide;
      const h = (walk ? 4.95 : flyMode ? 2.47 : cabin ? 2.77 : 3.28) + pitch * 3.35;
      const dir = vec(Math.cos(yaw), 0, Math.sin(yaw)),
        focus = vec(p.x, l.roof ? 2.1 : Math.max(p.y, activeRoute ? -4 : 0), p.z);
      if (grav) {
        const a = p.roll || 0;
        camRoll += (a - camRoll) * (pan ? damp(6, dt) : 1);
        const v = vec(Math.cos(camRoll), Math.sin(camRoll), 0),
          u = vec(-v.y, v.x, 0);
        cameraPos.copy(focus).addScaledVector(v, -dist).addScaledVector(u, h);
        targetCam.copy(focus).addScaledVector(v, 3.2).addScaledVector(u, 1);
      } else {
        camRoll = 0;
        cameraPos.copy(focus).addScaledVector(dir, -dist);
        cameraPos.y += l.roof ? 2.6 : h;
        targetCam.copy(focus).addScaledVector(dir, walk ? 2.15 : 3.05);
        targetCam.y += l.roof ? 1.22 : walk ? 0.16 : cabin ? 1.19 : 1.01;
        if (cabin && cam.aspect > 1.2) {
          // Start over Adam's shoulder so both plates are visible.
          const shoulder = cl((9 - p.x) / 5, 0, 1) * (role ? -1 : 1);
          cameraPos.z += shoulder * 1.98;
          cameraPos.y += Math.abs(shoulder) * 0.44;
          targetCam.z += shoulder * 0.76;
          targetCam.y -= Math.abs(shoulder) * 0.29;
        }
      }
    }
  }
  const smooth = pan ? damp(dapT ? 5.2 : walkSpeed(), dt) : 1;
  pan = 1;
  cam.position.lerp(cameraPos, smooth);
  lastAim.lerp(targetCam, smooth);
  cam.up.set(-Math.sin(camRoll), Math.cos(camRoll), 0);
  kick = Math.max(0, kick - dt);
  if (!prefs.calm && kick) cam.position.y += Math.sin(now * 0.06) * kick * 0.42;
  cam.lookAt(lastAim);
  sun.target.position.copy(lastAim);
  sun.position.copy(lastAim).add(vec(12, 16, -10));
  atmosphere(dt);
  R.render(scene, cam);
}
function walkSpeed() {
  return L[lv].free === "walk" ? 12 : 10;
}
function loop(t) {
  requestAnimationFrame(loop);
  const elapsed = (t - last) / 1000;
  last = t;
  score();
  if (!on) return;
  const dt = Math.min(0.08, Math.max(0, elapsed));
  const waitingForMate = !solo && mate()?.paused;
  if (!!waitingForMate !== remotePaused) {
    remotePaused = !!waitingForMate;
    if (!paused) voicePause(remotePaused);
    release();
  }
  if (!paused && !waitingForMate && !ending) {
    const steps = Math.max(1, Math.ceil(dt * 90));
    for (let i = 0; i < steps; i++) {
      now += (dt * 1000) / steps;
      update(dt / steps);
    }
    draw(dt);
    if (++frame > 90) {
      if (slow > 50 && pr > 0.8) {
        pr = Math.max(0.8, pr - 0.25);
        size();
      }
      frame = slow = 0;
    } else if (elapsed > 0.034) slow++;
  }
  send(t);
  if (t - lastHud > 95) {
    lastHud = t;
    hudUpdate();
  }
}
R.domElement.hidden = true;
const inviteCode = new URLSearchParams(location.search).get("join");
if (inviteCode) joinMenu(inviteCode.toUpperCase().slice(0, 5));
requestAnimationFrame(loop);

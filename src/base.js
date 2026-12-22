"use strict";
const $ = (id) => document.getElementById(id),
  V = THREE,
  cl = (v, a, b) => Math.max(a, Math.min(b, v)),
  rn = Math.random;
const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem(k) ?? JSON.stringify(d));
  } catch {
    return d;
  }
};
const write = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
};
let he = read("lt_he", navigator.language.startsWith("he") ? 1 : 0),
  muted = read("lt_mute", 0);
const prefs = {
  voice: 95,
  music: 45,
  effects: 70,
  calm: matchMedia("(prefers-reduced-motion:reduce)").matches,
  captions: true,
  look: 50,
  ...read("tap-settings", {}),
};
const lang = (en, il) => (he ? il : en),
  icon = (id) => '<svg class="icon" aria-hidden="true"><use href="#' + id + '"/></svg>';
const vec = (...a) => new V.Vector3(...a),
  damp = (speed, dt) => 1 - Math.exp(-speed * dt);
let lv = 0,
  role = 0,
  peer = null,
  conn = null,
  net = null,
  code = "",
  on = false,
  solo = false,
  paused = false,
  p,
  world,
  doors = [],
  plates = [],
  sweeps = [],
  seen = {},
  queue = [],
  talkT = 0,
  fb = null,
  shake = 0,
  wall = 0,
  storm,
  choice = null,
  tap = 0,
  tugAt = 0,
  ending = null,
  keys = {},
  joy = { x: 0, y: 0 };
let pw = 0,
  ev = null,
  fly = 0,
  armed = 0,
  hold = 0,
  bi = [0, 0],
  dyn = [],
  ck = 4,
  fails = 0,
  fx = 0,
  okn = 0,
  seenOk = 0,
  flags = [],
  gems = [],
  exitAt = [],
  exitM = [],
  tryT = 0,
  tries = 0,
  movs = [],
  jumpBuffer = 0,
  coyote = 0,
  yaw = 0,
  pitch = 0,
  sim = 0,
  now = 0,
  pan = 0;
const flipped = () => L[lv].power == "flip" && pw % 2 == 1;
const mate = () => (peer?.lv === lv ? peer : null);
const active = () => on && !paused && !ending && !choice && !fb && !dapT && !!mate() && !mate().paused;
const store = (v) => {
  if (v !== undefined) write("lt6", v);
  const n = read("lt6", 0);
  return Number.isInteger(n) && L[n] ? n : 0;
};
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);
const on1 = (o, q) =>
  Math.hypot(o.x - q.x, o.z - q.z) < 0.96 && Math.abs(o.y - q.y) < (L[lv].free ? 1.25 : 0.55);
const platesOpen = () => !L[lv].boss || !hp;
const onPlates = (a, b) =>
  platesOpen() &&
  exitAt.length === 2 &&
  dist(a, b) > 0.55 &&
  ((on1(a, exitAt[0]) && on1(b, exitAt[1])) || (on1(a, exitAt[1]) && on1(b, exitAt[0])));
const atExit = () => platesOpen() && exitAt.some((q) => on1(p, q));
const goalReady = () => !L[lv].open || gems.every((g) => g.got);
let toastT = 0;
function toast(text, seconds = 1.8) {
  $("toast").textContent = text;
  $("toast").hidden = false;
  toastT = now + seconds * 1000;
}
function flash(color, opacity = 0.25, duration = 330) {
  if (prefs.calm) return;
  const f = $("flash");
  f.getAnimations().forEach((a) => a.cancel());
  f.style.background = color;
  f.animate([{ opacity }, { opacity: 0 }], duration);
}
function initGraphics() {
  try {
    return new V.WebGLRenderer({ antialias: true, powerPreference: "high-performance", alpha: false });
  } catch (e) {
    $("msg").textContent = lang(
      "WebGL is unavailable. Enable hardware acceleration or use another browser.",
      "לא ניתן להפעיל תלת־ממד. הפעילו האצת חומרה או נסו דפדפן אחר.",
    );
    throw e;
  }
}
const R = initGraphics();
let pr = Math.min(devicePixelRatio, 1.65);
R.outputEncoding = V.sRGBEncoding;
R.shadowMap.enabled = true;
R.shadowMap.type = V.PCFSoftShadowMap;
document.body.prepend(R.domElement);
const scene = new V.Scene(),
  cam = new V.PerspectiveCamera(55, 1, 0.06, 320);
function size() {
  R.setPixelRatio(pr);
  R.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cl(60 - Math.max(0, cam.aspect - 1) * 7, 49, 60);
  cam.updateProjectionMatrix();
}
addEventListener("resize", size);
size();
const sun = new V.DirectionalLight(),
  hemi = new V.HemisphereLight(),
  rim = new V.DirectionalLight(0xffddb6, 0.55);
scene.add(hemi, sun, sun.target, rim);
rim.position.set(-6, 4, 7);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 0.2, far: 65 });
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias = -0.00035;
sun.shadow.normalBias = 0.025;

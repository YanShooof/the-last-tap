// Use the original takes. Timestamp order matches the session, not script order.
const narratorIds = ["29", "30", "31", "33", "35", "36", "mem-1", "27", "21"];
const takes = [
  [
    "21_13_11",
    "21_13_43",
    "21_15_36",
    "21_15_44",
    "21_15_53",
    "21_15_59",
    "21_16_20",
    "21_16_30",
    "21_17_32",
  ],
  [
    "20_02_47",
    "20_02_55",
    "20_03_03",
    "20_03_09",
    "20_03_16",
    "20_03_45",
    "21_07_45",
    "21_09_23",
    "21_11_54",
  ],
];
function voicePath(id) {
  const i = narratorIds.indexOf(String(id));
  return i < 0
    ? lang("voices/", "voices-he/") + id + ".mp3"
    : lang("narrator english/", "narrator hebrew/") + "2026_12_22_" + takes[+he][i] + ".mp3";
}
const VP = new Audio();
VP.preload = "auto";
let seq = 0,
  vpOpen = false,
  AC,
  music,
  fxBus,
  master,
  noiseBuf,
  air,
  airFilter,
  echo,
  nextBeat = 0,
  beat = 0,
  voicing = false,
  voicePaused = false;
const recording = new Audio();
recording.loop = true;
let cue = "",
  external = false;
function cueMusic() {
  const next = !on ? "title" : fb ? "memory" : (L[lv].boss && hp) || L[lv].chase ? "tension" : "journey";
  if (next === cue) return;
  cue = next;
  external = false;
  recording.pause();
  const path = window.musicFiles?.[next];
  if (!path) return;
  recording.src = "assets/" + path;
  recording.onerror = () => {
    external = false;
  };
  recording
    .play()
    .then(() => {
      if (cue === next) external = true;
    })
    .catch(() => {
      if (cue === next) external = false;
    });
}
function mix() {
  VP.muted = !!muted;
  VP.volume = prefs.voice / 100;
  if (!AC) return;
  cueMusic();
  recording.muted = !!muted;
  recording.volume = (prefs.music / 100) * (voicing ? 0.26 : paused ? 0.35 : 0.82);
  const gain = (node, v, t = 0.08) => node.gain.setTargetAtTime(v, AC.currentTime, t);
  gain(master, muted ? 0 : 0.85);
  gain(fxBus, prefs.effects / 100);
  gain(music, (prefs.music / 100) * (voicing ? 0.29 : paused ? 0.45 : 1), 0.23);
  const rain = fb ? ["x", "r"].includes(fb.fx) : L[lv].chase;
  gain(air, on ? (rain ? 0.12 : L[lv].free === "swim" ? 0.13 : 0.036) : 0.017, 0.7);
  airFilter.frequency.setTargetAtTime(rain ? 3400 : L[lv].free === "swim" ? 340 : 770, AC.currentTime, 0.8);
}
function unlockVoice() {
  if (!vpOpen) {
    vpOpen = true;
    VP.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
    VP.play().catch(() => {});
  }
  if (AC) {
    if (AC.state === "suspended") AC.resume().catch(() => {});
    return;
  }
  if (!window.AudioContext) return;
  AC = new AudioContext();
  const bus = (dest) => {
    const g = AC.createGain();
    g.connect(dest);
    return g;
  };
  const compressor = AC.createDynamicsCompressor();
  compressor.connect(AC.destination);
  master = bus(compressor);
  master.gain.value = 0;
  music = bus(master);
  fxBus = bus(master);
  echo = AC.createDelay();
  echo.delayTime.value = 0.37;
  const feedback = bus(echo);
  feedback.gain.value = 0.27;
  echo.connect(feedback);
  echo.connect(music);
  noiseBuf = AC.createBuffer(1, AC.sampleRate * 3, AC.sampleRate);
  const data = noiseBuf.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = rn() * 2 - 1;
  const loop = AC.createBufferSource();
  loop.buffer = noiseBuf;
  loop.loop = true;
  airFilter = AC.createBiquadFilter();
  air = bus(fxBus);
  air.gain.value = 0;
  loop.connect(airFilter);
  airFilter.connect(air);
  loop.start();
  mix();
  nextBeat = AC.currentTime + 0.08;
}
for (const e of ["pointerdown", "keydown"]) addEventListener(e, unlockVoice, true);
function voicePause(v) {
  if (v) {
    voicePaused = voicing && !VP.paused;
    VP.pause();
  } else if (voicePaused) {
    voicePaused = false;
    VP.play().catch(() => {});
  }
  mix();
}
function stopVoice() {
  seq++;
  VP.pause();
  voicing = voicePaused = false;
  $("sub").hidden = true;
  mix();
}
function say(line) {
  stopVoice();
  const id = ID.get(line),
    who = line[0],
    text = (he && HEL[line]) || line.slice(2),
    sub = $("sub"),
    memory = fb,
    token = seq;
  const name = who === "A" ? lang("Adam", "אדם") : who === "L" ? lang("Leo", "ליאו") : "";
  sub.dataset.who = who;
  sub.innerHTML = name ? "<b>" + name + "</b>" : "";
  sub.append(text);
  sub.hidden = !prefs.captions;
  const minTime = cl(700 + text.length * 35, 1300, 4150),
    start = now;
  function finish(ms) {
    if (token !== seq) return;
    const end = Math.max(start + minTime, now + ms);
    if (memory) memory.t = end;
    else talkT = end;
  }
  function fallback() {
    if (token !== seq) return;
    voicing = false;
    mix();
    sub.hidden = false;
    finish(1000 + text.length * 51);
  }
  if (!id) {
    sub.hidden = false;
    return minTime + 800;
  }
  VP.onplaying = () => {
    if (token !== seq) return;
    voicing = true;
    mix();
    if (isFinite(VP.duration)) finish((VP.duration - VP.currentTime) * 1000 + 520);
  };
  VP.onended = () => {
    if (token !== seq) return;
    voicing = false;
    mix();
    finish(240);
  };
  VP.onerror = fallback;
  VP.src = voicePath(id);
  VP.play().catch((e) => {
    if (e.name !== "AbortError") fallback();
  });
  return Math.max(minTime + 1800, 5400);
}
function dialogue() {
  if (now < talkT) return;
  if (queue.length) talkT = now + say(queue.shift());
  else if (!$("sub").hidden) $("sub").hidden = true;
}
function tone(hz, end, len, vol, type = "sine", when = 0, bus = fxBus, attack = 0.009) {
  if (!AC || muted) return;
  const t = AC.currentTime + when,
    node = AC.createOscillator(),
    level = AC.createGain();
  node.type = type;
  node.frequency.setValueAtTime(hz, t);
  node.frequency.exponentialRampToValueAtTime(end, t + len);
  level.gain.setValueAtTime(0, t);
  level.gain.linearRampToValueAtTime(vol, t + attack);
  level.gain.exponentialRampToValueAtTime(0.0001, t + len);
  node.connect(level);
  level.connect(bus);
  if (bus === music) {
    const send = AC.createGain();
    send.gain.value = 0.19;
    level.connect(send);
    send.connect(echo);
  }
  node.start(t);
  node.stop(t + len + 0.01);
}
function noise(freq, len, amp, kind = "bandpass") {
  if (!AC || muted) return;
  const t = AC.currentTime,
    s = AC.createBufferSource(),
    f = AC.createBiquadFilter(),
    g = AC.createGain();
  s.buffer = noiseBuf;
  f.type = kind;
  f.frequency.value = freq;
  g.gain.setValueAtTime(amp, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f);
  f.connect(g);
  g.connect(fxBus);
  s.start(t, rn());
  s.stop(t + len);
}
function clap(v) {
  noise(1750, 0.17, 0.94 * v);
  noise(5200, 0.09, 0.46 * v);
  tone(330, 154, 0.13, 0.21 * v);
}
function sound(id) {
  if (!AC || muted) return;
  const notes = (v, a = 0.14) => v.forEach((hz, i) => tone(hz, hz * 1.004, 0.67, a, "sine", i * 0.085));
  switch (id) {
    case "step":
      noise(480 + rn() * 430, 0.13, 0.13);
      tone(108, 60, 0.09, 0.06);
      break;
    case "jump":
      noise(1250, 0.21, 0.12);
      tone(255, 524, 0.22, 0.085, "triangle");
      break;
    case "land":
      noise(670, 0.19, 0.23);
      tone(125, 52, 0.16, 0.19);
      break;
    case "bounce":
      tone(170, 960, 0.46, 0.2, "triangle");
      noise(1900, 0.24, 0.13);
      break;
    case "hit":
      noise(890, 0.32, 0.5);
      tone(162, 38, 0.42, 0.38, "triangle");
      break;
    case "power":
      noise(1120, 0.5, 0.18);
      notes([293.66, 440, 587.33]);
      break;
    case "star":
      notes([880, 1108.73, 1318.51, 1760]);
      break;
    case "shine":
      notes([440, 659.25, 880], 0.09);
      break;
    case "fire":
      tone(1240, 124, 0.17, 0.145, "triangle");
      noise(4300, 0.09, 0.1);
      break;
    case "hover":
      tone(660, 610, 0.09, 0.044);
      break;
    case "click":
      notes([440, 659.25], 0.095);
      break;
    case "fall":
      tone(320, 82, 0.55, 0.15);
      break;
  }
}
// A repeating eight-bar theme, with a quieter half-time variation for memories.
function score() {
  if (!AC || AC.state !== "running") return;
  if (external) {
    nextBeat = AC.currentTime + 0.02;
    return;
  }
  const t = AC.currentTime;
  if (nextBeat < t - 0.25) nextBeat = t;
  while (nextBeat < t + 0.12) {
    const l = L[lv],
      danger = on && !fb && ((l.boss && hp) || l.chase),
      speed = danger ? 0.243 : fb ? 0.54 : 0.401;
    const bar = (beat >> 3) % 8,
      j = beat % 8,
      delay = Math.max(0, nextBeat - t);
    const harmony = [
      [50, 57, 64, 66],
      [45, 52, 59, 61],
      [47, 54, 61, 62],
      [43, 50, 57, 59],
      [50, 57, 64, 66],
      [42, 49, 57, 61],
      [43, 50, 57, 62],
      [45, 52, 57, 64],
    ][bar];
    const freq = (n) => 440 * 2 ** ((n - 69 + (danger ? -2 : 0)) / 12);
    if (!j) {
      for (const k of harmony)
        tone(freq(k), freq(k) * 1.003, speed * 11, 0.057, "sine", delay, music, 0.52);
      tone(freq(harmony[0] - 12), freq(harmony[0] - 12), speed * 10, 0.125, "sine", delay, music, 0.16);
    }
    const melody = [2, 1, 3, 1, 2, 3, 0, 1, 3, 2, 1, 3, 2, 0, 1, 2];
    if ((danger || j % 2 === 0 || (bar % 2 === 1 && j === 5)) && (!fb || j % 4 === 0)) {
      const h = freq(harmony[melody[beat % 16]] + 12);
      tone(h, h, 1.7, 0.116, "sine", delay, music, 0.016);
      tone(h * 2, h * 2, 0.36, 0.026, "triangle", delay, music);
    }
    if (danger && j % 2 === 0) tone(139, 46, 0.32, 0.29, "sine", delay, music);
    nextBeat += speed;
    beat++;
  }
}

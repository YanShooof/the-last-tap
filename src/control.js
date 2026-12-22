const KM = {
  KeyQ: "turnLeft",
  KeyR: "turnRight",
  KeyW: "u",
  KeyS: "s",
  KeyA: "l",
  KeyD: "r",
  Space: "j",
  KeyC: "c",
  KeyE: "e",
  KeyF: "f",
  ArrowUp: "u",
  ArrowDown: "s",
  ArrowLeft: "l",
  ArrowRight: "r",
};
let joystick = null,
  look = null;
function release() {
  keys = {};
  joy = { x: 0, y: 0 };
  joystick = look = null;
  $("stick").hidden = true;
  jumpBuffer = 0;
}
function press(k, v) {
  if (v && !active()) return;
  keys[k] = v;
  if (v && k === "j") jumpBuffer = 0.17;
  if (v && k === "e" && now >= shakeLock) {
    shake = now + 2300;
    sound("click");
  }
  if (v && k === "f") shoot();
}
function skipMemory() {
  if (fb) {
    stopVoice();
    fb.q = [];
    fb.t = 0;
  }
}
addEventListener("keydown", (e) => {
  if (e.code === "Escape" && !e.repeat) {
    if (!$("overlay").hidden) {
      const b = $("dismiss");
      if (b) b.click();
    } else if (on && mate() && !choice && !ending) pauseMenu();
    return;
  }
  if (!$("overlay").hidden || e.target.tagName === "INPUT") return;
  if (e.code === "KeyM" && !e.repeat) toggleMute();
  if (!on) return;
  if (fb && e.code === "Enter") {
    skipMemory();
    return;
  }
  const k = KM[e.code];
  if (k) {
    e.preventDefault();
    if (!e.repeat) press(k, true);
  }
});
addEventListener("keyup", (e) => {
  if (KM[e.code]) press(KM[e.code], false);
});
addEventListener("blur", release);
document.addEventListener("visibilitychange", () => {
  if (document.hidden && solo && active()) {
    release();
    pauseMenu();
  }
});
for (const [i, b] of [...document.querySelectorAll("#pad button")].entries()) {
  b.innerHTML = icon(["up", "up", "hand", "aim"][i]);
  b.setAttribute("aria-label", ["Crouch", "Jump", "Handshake", "Fire"][i]);
  b.onpointerdown = (e) => {
    e.preventDefault();
    b.setPointerCapture(e.pointerId);
    press(b.dataset.k, true);
  };
  b.onpointerup = b.onlostpointercapture = b.onpointercancel = () => press(b.dataset.k, false);
}
for (const area of [$("joy"), $("look")]) {
  area.oncontextmenu = (e) => e.preventDefault();
  area.onpointerdown = (e) => {
    if (!active()) return;
    area.setPointerCapture(e.pointerId);
    const pt = { x: e.clientX, y: e.clientY, id: e.pointerId };
    if (area.id === "joy" && e.pointerType !== "mouse") {
      joystick = pt;
      const stick = $("stick");
      stick.style.left = pt.x + "px";
      stick.style.top = pt.y + "px";
      stick.firstChild.style.transform = "";
      stick.hidden = false;
    } else look = pt;
  };
  area.onpointermove = (e) => {
    if (joystick?.id === e.pointerId) {
      const x = (e.clientX - joystick.x) / 45,
        y = (e.clientY - joystick.y) / 45,
        d = Math.max(1, Math.hypot(x, y));
      joy = { x: x / d, y: y / d };
      $("stick").firstChild.style.transform = "translate(" + joy.x * 35 + "px," + joy.y * 35 + "px)";
    } else if (look?.id === e.pointerId) {
      const f = 0.003 + prefs.look * 0.000076;
      if (!["grav", "fly"].includes(L[lv].free) && !L[lv].boss) yaw += (e.clientX - look.x) * f;
      pitch = cl(pitch + (e.clientY - look.y) * f * 0.43, -0.56, 0.68);
      look.x = e.clientX;
      look.y = e.clientY;
    }
  };
  area.onlostpointercapture =
    area.onpointerup =
    area.onpointercancel =
      (e) => {
        if (e.pointerId === joystick?.id) {
          joystick = null;
          joy = { x: 0, y: 0 };
          $("stick").hidden = true;
        }
        if (e.pointerId === look?.id) look = null;
      };
}
$("skip").onclick = skipMemory;
document.addEventListener("pointerover", (e) => {
  if (e.target.closest("button") && e.pointerType === "mouse" && !on) sound("hover");
});
document.addEventListener(
  "click",
  (e) => {
    if (e.target.closest("button") && !e.target.closest("#pad")) sound("click");
  },
  true,
);

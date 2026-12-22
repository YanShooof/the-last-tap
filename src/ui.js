const strings = [
  ["Meet on the two gold plates by the cabin.", "היפגשו על שני הלוחות הזהובים ליד הבקתה."],
  ["Jump between islands. Follow the gold hoops.", "קפצו בין האיים ועברו בחישוקי הזהב."],
  ["Jump the crates and gaps. Crouch under the beams.", "קפצו מעל הארגזים והבורות וזחלו מתחת לקורות."],
  ["Swim through the gold hoops. Avoid the jellyfish.", "שחו דרך החישוקים והתחמקו מהמדוזות."],
  [
    "Hold the switch for your friend. Use low gravity to clear the crater.",
    "עמדו על הכפתור בשביל החבר. קפצו מעל המכתש בכבידה נמוכה.",
  ],
  ["Steer through each hoop. Slow down for tight turns.", "עברו בחישוקים לפי הסדר. האטו בפניות חדות."],
  ["Jump the shockwave. Stand on opposite gold buttons.", "קפצו מעל הגל. עמדו על שני הכפתורים הזהובים."],
  [
    "Keep moving forward to walk up walls. Dodge the sparks.",
    "התקדמו כדי לטפס על הקירות. התחמקו מהניצוצות.",
  ],
  ["Cross your colour, then handshake to swap places.", "עברו בצבע שלכם ואז לחצו ידיים כדי להתחלף."],
  ["Call out the platforms only you can see.", "ספרו לחבר על המשטחים שרק אתם רואים."],
  ["Shoot the drones in your colour.", "ירו ברחפנים בצבע שלכם."],
  ["Handshake to flip gravity before each gap.", "לחצו ידיים לפני כל בור כדי להפוך את הכבידה."],
  [
    "Stand on green. Have your friend jump on red, then handshake to reunite.",
    "עמדו על ירוק ובקשו מהחבר לקפוץ על אדום. לחצו ידיים כדי להתאחד.",
  ],
  [
    "Dodge the shadow when it follows you. Tag it when it turns away.",
    "ברחו כשהצל רודף אחריכם. געו בו כשהוא מתרחק.",
  ],
  ["Stay ahead of the storm. Crouch under beams.", "ברחו מהסערה וזחלו מתחת לקורות."],
  ["Run across the blue pads and keep moving in the air.", "רוצו על המשטחים הכחולים והמשיכו קדימה באוויר."],
  ["Fire together at the crystal. Avoid the red circles.", "ירו יחד בגביש והתחמקו מהעיגולים האדומים."],
  ["Hold the bridge open, then switch sides.", "החזיקו את הגשר פתוח ואז החליפו צדדים."],
  ["Jump when the edge turns orange.", "קפצו כשהקצה הופך לכתום."],
  [
    "Collect the orb, pass it by touching your friend, then reach the toad.",
    "אספו את הכדור, מסרו אותו בנגיעה וגשו לקרפדה.",
  ],
  [
    "Use blue pads to vault walls. Jump the red beams.",
    "עברו מעל קירות בעזרת המשטחים הכחולים. קפצו מעל הקורות האדומות.",
  ],
  ["Ride the platforms and jump the red beams.", "עלו על המשטחים וקפצו מעל הקורות האדומות."],
  ["Stay close. Handshake when the eye opens.", "הישארו קרובים ולחצו ידיים כשהעין נפתחת."],
  ["Find all six stars, then return to the plates.", "אספו שישה כוכבים וחזרו ללוחות."],
  ["Stay apart. Keep the light between you on the shadow.", "התרחקו ומתחו את האור ביניכם דרך הצל."],
  ["Return to the cabin together.", "חזרו יחד לבקתה."],
];
const soloTips = {
  4: [
    "Leo holds the switches. Run and jump over the crater.",
    "ליאו מחזיק את הכפתורים. רוצו וקפצו מעל המכתש.",
  ],
  8: [
    "Walk through gold. Handshake at the red laser to swap with Leo.",
    "עברו בזהב ולחצו ידיים בלייזר האדום כדי להתחלף עם ליאו.",
  ],
  9: ["Jump across the broken bridge.", "קפצו בין חלקי הגשר."],
  12: ["Stand on green and handshake to launch.", "עמדו על ירוק ולחצו ידיים כדי לעוף קדימה."],
  16: ["Shoot with Leo. Keep clear of red circles.", "ירו עם ליאו והתחמקו מהעיגולים האדומים."],
  17: ["Leo holds the switch. Cross the bridge.", "ליאו מחזיק את הכפתור. עברו את הגשר."],
};
const btn = (id, text, cls = "", ico = "") =>
  '<button id="' + id + '" class="' + cls + '">' + (ico ? icon(ico) : "") + text + "</button>";
function label(id, glyph, text) {
  $(id).innerHTML = icon(glyph);
  $(id).title = text;
  $(id).setAttribute("aria-label", text);
}
function trigger(id, fn) {
  if ($(id)) $(id).onclick = fn;
}
function renderMenu() {
  document.documentElement.lang = lang("en", "he");
  for (const id of ["actions", "panel", "chapter", "sub", "prompt", "toast", "msg"])
    $(id).dir = lang("ltr", "rtl");
  document.body.classList.toggle("calm", !!prefs.calm);
  const saved = store();
  $("actions").innerHTML =
    (saved ? btn("continue", lang("Continue", "המשך"), "primary", "play") : "") +
    btn(
      "solo",
      lang(saved ? "New story" : "Play solo", saved ? "סיפור חדש" : "משחק יחיד"),
      saved ? "" : "primary",
      saved ? "star" : "play",
    ) +
    btn("host", lang("Host co-op", "יצירת חדר"), "", "pair") +
    btn("join", lang("Join a friend", "הצטרפות לחבר"), "", "link");
  $("language").innerHTML = icon("globe") + lang("עברית", "English");
  label(
    "mute",
    muted ? "silent" : "sound",
    lang(muted ? "Unmute" : "Mute", muted ? "ביטול השתקה" : "השתקה"),
  );
  label("settings", "gear", lang("Settings", "הגדרות"));
  label("pauseBtn", "pause", lang("Pause", "השהיה"));
  $("skip").textContent = lang("Skip memory", "דלגו על הזיכרון");
  trigger("continue", () => enterSolo(store()));
  trigger("solo", () => (saved ? chooseStart(false) : enterSolo(0)));
  trigger("host", () => (saved ? chooseStart(true) : hostRoom(0)));
  trigger("join", () => joinMenu());
}
function dialog(content, back) {
  release();
  $("overlay").hidden = false;
  $("panel").innerHTML = (back ? btn("dismiss", "", "close", "close") : "") + content;
  if (back) {
    trigger("dismiss", back);
    $("dismiss").setAttribute("aria-label", lang("Back", "חזרה"));
  }
  $("panel").querySelector("input:not([type=checkbox]),.primary")?.focus({ preventScroll: true });
}
function closeDialog() {
  $("overlay").hidden = true;
  $("panel").innerHTML = "";
  release();
}
function chooseStart(host) {
  const l = L[store()];
  dialog(
    "<h2>" +
      lang(host ? "Host co-op" : "New story", host ? "יצירת חדר" : "סיפור חדש") +
      "</h2><p>" +
      lang("Saved chapter", "הפרק שנשמר") +
      " · " +
      lang(l.name, l.he) +
      "</p>" +
      (host ? btn("saved", lang("Continue together", "המשיכו יחד"), "primary") : "") +
      "<p>" +
      lang("Starting over replaces your current checkpoint.", "התחלה מחדש תחליף את נקודת השמירה.") +
      "</p>" +
      btn("fresh", lang("Start over", "התחלה מחדש"), host ? "" : "primary"),
    closeDialog,
  );
  trigger("saved", () => hostRoom(store()));
  trigger("fresh", () => (host ? hostRoom(0) : enterSolo(0)));
}
function joinMenu(prefill = "") {
  dialog(
    "<h2>" +
      lang("Join a friend", "הצטרפות לחבר") +
      "</h2><p>" +
      lang(
        "Enter your friend’s five-character room code. You’ll play as Leo.",
        "הזינו את קוד החדר של החבר. תשחקו בתור ליאו.",
      ) +
      '</p><input id="code" maxlength="5" autocomplete="off" spellcheck="false" placeholder="ABCDE" aria-label="Room code"><output class="error" id="error"></output>' +
      btn("connect", lang("Join game", "הצטרפות"), "primary"),
    cancelRoom,
  );
  $("code").value = prefill;
  $("code").focus();
  $("code").onkeydown = (e) => {
    if (e.key === "Enter") $("connect").click();
  };
  trigger("connect", () => {
    const v = $("code").value.toUpperCase().trim();
    if (!/^[A-Z0-9]{5}$/.test(v)) $("error").textContent = lang("Enter a valid code.", "הזינו קוד תקין.");
    else connectRoom(1, v, 0);
  });
}
function toggleMute() {
  muted = +!muted;
  write("lt_mute", muted);
  mix();
  renderMenu();
  if (on) toast(muted ? lang("Muted", "מושתק") : lang("Sound on", "צליל פעיל"));
}
function settingsMenu() {
  const controls = [
    ["voice", "Voices", "דיבור"],
    ["music", "Music", "מוזיקה"],
    ["effects", "Sound effects", "אפקטים"],
    ["look", "Look sensitivity", "רגישות מצלמה"],
    ["captions", "Subtitles", "כתוביות"],
    ["calm", "Reduce motion", "הפחתת תנועה"],
  ];
  const back = on ? pauseMenu : closeDialog;
  dialog(
    "<h2>" +
      lang("Settings", "הגדרות") +
      "</h2>" +
      controls
        .map(
          ([key, a, b]) =>
            "<label>" +
            lang(a, b) +
            '<input id="' +
            key +
            '" ' +
            (typeof prefs[key] === "number"
              ? 'type="range" value="' + prefs[key] + '"'
              : 'type="checkbox" ' + (prefs[key] ? "checked" : "")) +
            "></label>",
        )
        .join("") +
      btn("toggle", lang(muted ? "Unmute audio" : "Mute audio", muted ? "הפעלת שמע" : "השתקה")) +
      btn("done", lang("Done", "סיום"), "primary"),
    back,
  );
  for (const [k] of controls)
    $(k).oninput = (e) => {
      prefs[k] = e.target.type === "checkbox" ? e.target.checked : +e.target.value;
      write("tap-settings", prefs);
      mix();
      document.body.classList.toggle("calm", prefs.calm);
      if (k === "captions" && voicing) $("sub").hidden = !prefs.captions;
    };
  trigger("done", back);
  trigger("toggle", () => {
    toggleMute();
    settingsMenu();
  });
}
function pauseMenu() {
  if (!paused) {
    paused = true;
    voicePause(true);
  }
  const l = L[lv];
  dialog(
    "<h2>" +
      lang("Paused", "השהיה") +
      "</h2><small>" +
      lang(l.name, l.he) +
      "</small><p>" +
      objective() +
      "</p>" +
      runSummary() +
      btn("resume", lang("Resume", "המשך"), "primary", "play") +
      (solo ? btn("retry", lang("Restart chapter", "התחלת הפרק מחדש")) : "") +
      btn("how", lang("Controls", "מקשים")) +
      btn("options", lang("Settings", "הגדרות")) +
      btn("quit", lang("Main menu", "תפריט ראשי")),
    resumeGame,
  );
  trigger("how", controlGuide);
  trigger("options", settingsMenu);
  trigger("resume", resumeGame);
  trigger("retry", () => {
    resumeGame();
    load(lv);
  });
  trigger("quit", toMenu);
}
function resumeGame() {
  paused = false;
  closeDialog();
  voicePause(false);
}
function objective() {
  const l = L[lv];
  if ((l.boss && !hp) || (l.open && goalReady()))
    return lang("Meet on the gold plates and handshake.", "היפגשו על הלוחות ולחצו ידיים.");
  if (l.free === "walk" && activeRoute.index === 1)
    return lang("Left for the spring. Right for the narrow beam.", "שמאלה למקפצה. ימינה לקורה הצרה.");
  if (l.free === "walk" && !activeRoute.index)
    return lang("Drag to face the next island, then run and jump.", "גררו כדי לפנות לאי הבא, רוצו וקפצו.");
  if (l.n === 5 && bt % 7 > 4)
    return lang("The eye is open! Handshake now.", "העין פתוחה! לחצו ידיים עכשיו.");
  if (l.n === 4 && S?.pass)
    return S.c === role
      ? lang("Take the orb to the toad!", "קחו את הכדור לקרפדה!")
      : lang("Protect your friend. Jump the ring.", "הגנו על החבר. קפצו מעל הטבעת.");
  if (l.n === 2 && bt)
    return Math.floor(bt / 6) % 2 === role
      ? lang("It’s chasing you! Keep moving.", "הוא רודף אחריך! המשך לזוז.")
      : lang("Tag the shadow now!", "געו בצל עכשיו!");
  if (activeRoute && p.done) return lang("Reach the gold plates together.", "הגיעו יחד ללוחות הזהובים.");
  return lang(...((solo && soloTips[lv]) || strings[lv]));
}
function hudStart() {
  const l = L[lv],
    air = ["fly", "swim"].includes(l.free),
    gun = l.n === 1 || l.n === 3;
  $("number").textContent =
    lang("Chapter ", "פרק ") +
    "\u2066" +
    String(lv + 1).padStart(2, "0") +
    " / " +
    L.length +
    "\u2069" +
    "  ·  " +
    (role ? lang("Leo", "ליאו") : lang("Adam", "אדם"));
  $("name").textContent = lang(l.name, l.he);
  $("hint").textContent = objective();
  $("meter").hidden = !l.boss;
  $("invite").hidden = solo || !!role;
  $("invite").textContent = code;
  $("pad").querySelector("[data-k=f]").hidden = !gun;
  $("pad").querySelector("[data-k=c]").hidden = !(air || lv === 2 || l.chase);
  const hints = [["WASD", lang("Move", "תנועה")]];
  if (!l.boss && !["fly", "grav"].includes(l.free))
    hints.push([lang("Drag", "גרירה"), lang("Look", "מבט")]);
  hints.push([lang("Space", "רווח"), air ? lang("Rise", "עלייה") : lang("Jump", "קפיצה")]);
  if (air || lv === 2 || l.chase) hints.push(["C", air ? lang("Dive", "צלילה") : lang("Crouch", "זחילה")]);
  hints.push(["E", lang("Handshake", "לחיצת יד")]);
  if (gun) hints.push(["F", lang("Fire", "ירי")]);
  $("hints").innerHTML = hints.map(([k, v]) => "<span><kbd>" + k + "</kbd>" + v + "</span>").join("");
  $("score").innerHTML = "";
  $("toast").hidden = $("prompt").hidden = $("bearing").hidden = true;
  if (l.boss)
    $("meter").innerHTML =
      '<progress max="' +
      health() +
      '" id="health"></progress><div><span>' +
      lang("Adam", "אדם") +
      '</span><progress id="adamHP" max="100"></progress><span>' +
      lang("Leo", "ליאו") +
      '</span><progress id="leoHP" max="100"></progress></div>';
}
function guideTarget() {
  const a = activeRoute,
    l = L[lv];
  if (l.boss || a?.mode === "grav") return null;
  if (l.open && !goalReady()) return gems.filter((g) => !g.got).sort((a, b) => dist(a, p) - dist(b, p))[0];
  if (a?.mode === "walk" && !a.index && (a.step || 0) < 8) {
    const [x, y, z] = a.d.b[(a.step || 0) + 1];
    return { x, y: y + 0.3, z };
  }
  if (a?.hoops[a.index]) return a.hoops[a.index].c;
  return exitAt[role];
}
function hudUpdate() {
  const l = L[lv],
    a = activeRoute,
    q = mate(),
    aim = guideTarget();
  if (now > toastT) $("toast").hidden = true;
  if (l.boss) {
    $("health").value = hp;
    $("adamHP").value = P[0];
    $("leoHP").value = P[1];
  }
  $("hint").textContent = objective();
  if (gems.length)
    $("score").innerHTML = icon("star") + gems.filter((g) => g.got).length + " / " + gems.length;
  if (a?.hoops.length) $("score").textContent = a.index + " / " + a.hoops.length;
  $("bearing").hidden = !aim || dist(aim, p) < 3.6 || lv === 0 || lv === 25;
  if (!$("bearing").hidden) {
    const angle = Math.atan2(aim.z - p.z, aim.x - p.x) - yaw;
    $("bearing").innerHTML = icon("up") + Math.round(dist(aim, p)) + " m";
    $("bearing").firstChild.style.transform = "rotate(" + angle + "rad)";
  }
  let prompt = "";
  if (!q && !solo) prompt = lang("Waiting for your friend…", "מחכים לחבר…");
  else if (q?.paused) prompt = lang("Your friend paused", "החבר השהה את המשחק");
  else if (atExit()) {
    if (!goalReady()) prompt = lang("Collect all six stars", "אספו את כל הכוכבים");
    else if (a && !p.done) prompt = lang("Reach every hoop first", "עברו קודם בכל החישוקים");
    else if (!q || !onPlates(p, q) || (a && !q.done))
      prompt = lang("Waiting for your friend", "מחכים לחבר");
    else if (!dapT)
      prompt =
        shake > now ? lang("Hand extended…", "היד מושטת…") : lang("E  ·  Handshake", "E  ·  לחיצת יד");
  } else if (q?.h && !solo && !dapT) prompt = lang("E  ·  Return the handshake", "E  ·  החזירו לחיצת יד");
  else if (l.power === "flip") prompt = lang("E  ·  Flip gravity", "E  ·  היפוך כבידה");
  else if (l.power === "swap" && l.col.some(([x, k]) => k !== role && Math.abs(x - p.x) < 3))
    prompt = lang("E  ·  Swap places", "E  ·  החלפה");
  else if (l.saw && l.saw.some(([, b]) => Math.hypot(p.x - b, p.z) < 1.4) && solo)
    prompt = lang("E  ·  Launch", "E  ·  שיגור");
  if (matchMedia("(pointer:coarse)").matches) prompt = prompt.replace("E  ·  ", "");
  $("prompt").hidden = !prompt || !!dapT;
  $("prompt").textContent = prompt;
}
function ask() {
  choice = "?";
  dialog(
    "<h2>" +
      lang("The last tap", "ההקשה האחרונה") +
      "</h2>" +
      btn("go", lang("Finish it and say goodbye", "לסיים ולהיפרד"), "primary") +
      btn("stay", lang("Hold on", "להחזיק חזק")),
  );
  for (const k of ["go", "stay"])
    trigger(k, () => {
      choice = k;
      if (solo) showEnding(k);
      else dialog("<p>" + lang("Waiting for your friend…", "מחכים לחבר…") + "</p>");
    });
}
function finale(t) {
  if (ending || !peer) return;
  const c = peer.c;
  if (role && peer.e) {
    showEnding(peer.e);
    return;
  }
  if (choice !== "?" && c && c !== "?") {
    if (choice !== c && !tugAt) {
      tugAt = t + 8000;
      dialog(
        "<h2>" +
          lang("Two choices", "שתי בחירות") +
          "</h2><p>" +
          lang("Tap faster than your friend.", "הקישו מהר יותר מהחבר.") +
          '</p><output id="count"></output>' +
          btn("tug", lang("Pull", "משוך"), "primary"),
      );
      trigger("tug", () => tap++);
    }
    if (tugAt && $("count"))
      $("count").textContent = Math.max(0, Math.ceil((tugAt - t) / 1000)) + "s  ·  " + tap;
    if (!role && (choice === c || t > tugAt)) showEnding(choice === c || tap >= (peer.t || 0) ? choice : c);
  }
}
function showEnding(e) {
  ending = e;
  if (!role) store(0);
  sound("shine");
  const go = e === "go";
  dialog(
    "<h2>" +
      (go ? lang("Home", "הביתה") : lang("One more summer", "עוד קיץ אחד")) +
      "</h2><p>" +
      (go
        ? lang(
            "The last tap lands. Leo wakes at sunrise beside the broken shack, and starts rebuilding the roof.",
            "ההקשה האחרונה נוחתת. ליאו מתעורר בזריחה ליד הבקתה ההרוסה ומתחיל לבנות את הגג מחדש.",
          )
        : lang(
            "The hands never finish. Two boys play in a whole shack forever, while a grown man sleeps in the ruins and does not wake.",
            "הידיים לא מסיימות. שני ילדים משחקים לנצח בבקתה שלמה, בזמן שגבר ישן בין ההריסות ולא מתעורר.",
          )) +
      "</p>" +
      runSummary() +
      btn("back", lang("Main menu", "תפריט ראשי"), "primary"),
  );
  trigger("back", toMenu);
}
function runSummary() {
  const elapsed = Math.max(0, Math.floor((now - runStart) / 1000));
  return (
    "<small>" +
    lang("Session", "זמן משחק") +
    "  " +
    Math.floor(elapsed / 60) +
    ":" +
    String(elapsed % 60).padStart(2, "0") +
    "  ·  " +
    lang("Stars", "כוכבים") +
    "  " +
    collection.size +
    "</small>"
  );
}
function controlGuide() {
  const mobile = matchMedia("(pointer:coarse)").matches;
  const help = mobile
    ? [
        ["Drag left to move, right to look around.", "גררו בצד שמאל לתנועה ובצד ימין למבט."],
        [
          "Use the arrows to jump or crouch. In the air and water, they control height.",
          "לחצו על החצים לקפיצה וזחילה. באוויר ובמים הם שולטים בגובה.",
        ],
        [
          "Tap the hand for a handshake. The crosshair fires at a matching target.",
          "לחצו על היד ללחיצת יד. הכוונת יורה במטרה תואמת.",
        ],
      ]
    : [
        [
          "Move with WASD or arrows. Drag to look around, or turn with Q and R.",
          "זוזו עם WASD או החצים. גררו את העכבר כדי להסתכל או הסתובבו עם Q ו־R.",
        ],
        [
          "Space jumps, C crouches. Use them to rise and dive when flying or swimming.",
          "מקש רווח לקפיצה, C לזחילה. בתעופה ובשחייה הם שולטים בגובה.",
        ],
        [
          "E offers a handshake. F fires at a matching target. M toggles audio.",
          "E ללחיצת יד, F לירי במטרה תואמת, M להשתקה.",
        ],
      ];
  dialog(
    "<h2>" +
      lang("Controls", "מקשים") +
      "</h2>" +
      help.map((x) => "<p>" + lang(...x) + "</p>").join("") +
      btn("back", lang("Back", "חזרה"), "primary"),
    pauseMenu,
  );
  trigger("back", pauseMenu);
}
$("language").onclick = () => {
  he = +!he;
  write("lt_he", he);
  renderMenu();
};
$("mute").onclick = toggleMute;
$("settings").onclick = settingsMenu;
$("pauseBtn").onclick = pauseMenu;
for (let i = 0; i < 56; i++) {
  const el = document.createElement("i");
  const size = rn() * 3 + 1;
  el.style.cssText =
    "width:" +
    size +
    "px;height:" +
    size +
    "px;left:" +
    rn() * 100 +
    "%;top:" +
    (rn() * 95 + 22) +
    "%;animation-duration:" +
    (rn() * 11 + 6) +
    "s;animation-delay:-" +
    rn() * 20 +
    "s";
  $("embers").append(el);
}
renderMenu();

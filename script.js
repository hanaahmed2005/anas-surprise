const $ = s => document.querySelector(s);
const preview = new URLSearchParams(location.search).get("preview") === CONFIG.previewKey;
let target = new Date(CONFIG.openAt).getTime(), opened = false, screen = "waiting";

function show(id) {
  screen = id;
  for (const s of ["waiting", "play", "end"]) $("#" + s).hidden = s !== id;
  scrollTo(0, 0);
}

/* الكراكتر */
const avatar = new Image(); avatar.src = "images/avatar.png";
const buddy = $("#buddy").getContext("2d");
const waveBody = new Image(); waveBody.src = "images/avatar-wave.png";
const arm = new Image(); arm.src = "images/arm.png";
function animateBuddy(t) {
  buddy.clearRect(0, 0, 150, 190);
  buddy.imageSmoothingEnabled = false;
  buddy.save();
  buddy.translate(30 + Math.sin(t / 700) * 8, 24 - Math.abs(Math.sin(t / 250)) * 18);
  buddy.scale(.68, .68);
  buddy.drawImage(waveBody, 0, 0);
  buddy.translate(89, 166); buddy.rotate(.85 + Math.sin(t / 130) * .3);
  buddy.drawImage(arm, -12, -62);
  buddy.restore();
}

/* العد التنازلي */
function tick() {
  const s = Math.max(0, Math.ceil((target - Date.now()) / 1000));
  const two = n => String(Math.floor(n)).padStart(2, "0"), d = Math.floor(s / 86400);
  $("#clock").textContent = (d ? d + "d " : "") + [s / 3600 % 24, s / 60 % 60, s % 60].map(two).join(":");
  // آخر 10 ثواني: الغطا بيترفع واحدة واحدة
  $("#gift .lid").style.transform = s > 0 && s <= 10 ? `translateY(${(s - 11) * 7}px) rotateZ(${s % 2 ? 4 : -4}deg)` : "";
  if (!s && !opened) {
    opened = true; $("#gift").classList.add("open"); $("#cursor").textContent = "⭐";
    $("#headline").textContent = "HAPPY NEW YEAR, ANAS!";
    $("#bubble").textContent = "كل سنة وإنت طيب يا أنس! 🎉";
    $("#clock").hidden = true; $("#start").hidden = false;
  }
}
setInterval(tick, 250); tick();

/* اللعبة */
const g = $("#game").getContext("2d"), keys = {};
const GROUND = [[0, 620], [710, 1350], [1450, 2100], [2200, 3200]];
const solids = [...GROUND.map(([a, b]) => ({ x: a, y: 310, w: b - a, h: 60 })),
  ...[[300, 230], [850, 230], [990, 165], [1650, 230], [1800, 165], [2450, 230]].map(([x, y]) => ({ x, y, w: 100, h: 22 }))];
let p, gifts, foes, score, checkpoint;
function startGame() {
  score = 0; checkpoint = 40;
  gifts = [340, 660, 890, 1030, 1400, 1690, 1840, 2150, 2490, 2800].map((x, i) => ({ x, y: [190, 190, 190, 125, 190, 190, 125, 190, 190, 270][i] }));
  foes = [480, 1150, 1900, 2650, 2900].map(x => ({ x, home: x, v: 1.2 }));
  respawn(); show("play");
}
function respawn() { p = { x: checkpoint, y: 200, vy: 0, on: false }; }
const hit = (x, y, w, h) => p.x < x + w && p.x + 30 > x && p.y < y + h && p.y + 48 > y;
function step() {
  const dx = (keys.right ? 4 : 0) - (keys.left ? 4 : 0);
  p.x = Math.max(0, p.x + dx);
  if (keys.jump && p.on) p.vy = -11;
  const before = p.y + 48;
  p.vy += .5; p.y += p.vy; p.on = false;
  for (const s of solids) if (p.vy > 0 && before <= s.y && hit(s.x, s.y, s.w, s.h)) { p.y = s.y - 48; p.vy = 0; p.on = true; }
  if (p.y > 400) return respawn();
  if (p.on) for (const [a] of GROUND) if (p.x > a + 20) checkpoint = Math.max(checkpoint, a + 20);
  gifts = gifts.filter(f => !(hit(f.x, f.y, 26, 26) && ++score));
  for (const f of foes) {
    f.x += f.v; if (Math.abs(f.x - f.home) > 60) f.v *= -1;
    if (!hit(f.x, 270, 30, 40)) continue;
    if (p.vy > 0 && before < 290) { p.vy = -8; f.dead = true; } else return respawn();
  }
  foes = foes.filter(f => !f.dead);
  if (p.x > 3040) finish();
}
function draw() {
  const cam = Math.max(0, Math.min(p.x - 250, 2560));
  g.fillStyle = "#1b1f5e"; g.fillRect(0, 0, 640, 360);
  g.fillStyle = "#fff";
  for (let i = 0; i < 60; i++) g.fillRect((i * 97 - cam * .2 % 640 + 640) % 640, (i * 53 + performance.now() / 30) % 310, 3, 3);
  g.save(); g.translate(-cam, 0);
  for (const s of solids) {
    g.fillStyle = "#8a4b2a"; g.fillRect(s.x, s.y, s.w, s.h);
    g.fillStyle = "#1f9e78"; g.fillRect(s.x + 6, s.y + 8, s.w - 6, 4);
    g.fillStyle = "#fff"; g.fillRect(s.x, s.y, s.w, 8);
  }
  g.font = "26px serif"; g.textBaseline = "top";
  for (const f of gifts) g.fillText("🎁", f.x, f.y);
  g.font = "36px serif";
  for (const f of foes) g.fillText("⛄", f.x - 4, 274);
  g.font = "110px serif"; g.fillText("🎄", 3050, 195);
  g.imageSmoothingEnabled = false; g.drawImage(avatar, p.x - 2, p.y - 17, 34, 65);
  g.restore();
  g.fillStyle = "#ffb347"; g.font = "bold 20px Cairo"; g.fillText("🎁 " + score, 14, 12);
}
let last = 0, lag = 0;
function loop(t) {
  lag += Math.min(100, t - last); last = t;
  for (; lag >= 1000 / 60; lag -= 1000 / 60) if (screen === "play") step();
  if (screen === "play") draw();
  if (screen === "waiting") animateBuddy(t);
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

/* التحكم */
const MAP = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "jump", Space: "jump" };
for (const type of ["keydown", "keyup"]) addEventListener(type, e => {
  if (screen !== "play" || !MAP[e.code]) return;
  e.preventDefault(); keys[MAP[e.code]] = type === "keydown";
});
for (const b of document.querySelectorAll("#pad button")) {
  b.onpointerdown = () => keys[b.dataset.k] = true;
  b.onpointerup = b.onpointerleave = b.onpointercancel = () => keys[b.dataset.k] = false;
}
addEventListener("pointermove", e => {
  const c = $("#cursor");
  c.style.left = e.clientX + "px"; c.style.top = e.clientY + "px";
  c.classList.toggle("big", !!e.target.closest("button,.gift"));
});
const sky = $("#snow"), sx = sky.getContext("2d");
const flakes = Array.from({ length: 120 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2.5 + .7 }));
(function snow() {
  sky.width = innerWidth; sky.height = innerHeight; sx.fillStyle = "#fffc";
  for (const f of flakes) {
    f.y = (f.y + f.r / 2500) % 1;
    sx.beginPath(); sx.arc(f.x * sky.width + Math.sin(f.y * 20) * 12, f.y * sky.height, f.r, 0, 7); sx.fill();
  }
  requestAnimationFrame(snow);
})();
$("#gift").onclick = () => opened && startGame();

/* الصورة والرسالة */
function finish() {
  show("end");
  const photo = $("#photo"); photo.hidden = true; photo.removeAttribute("src");
  const chars = [...CONFIG.letter], out = $("#letter");
  let i = 0; out.textContent = "";
  clearInterval(finish.timer);
  finish.timer = setInterval(() => {
    out.textContent += chars[i++] ?? "";
    if (i >= chars.length) { clearInterval(finish.timer); photo.hidden = false; photo.src = CONFIG.photo; }
  }, 55);
}
$("#start").onclick = e => { e.target.blur(); startGame(); };

/* الموسيقى */
const audio = Object.assign(new Audio(CONFIG.music || "music.mp3"), { loop: true, volume: .5 }), musicBtn = $("#music");
musicBtn.hidden = false;
const icon = () => musicBtn.textContent = audio.paused ? "🔇" : "🔊";
audio.onplay = audio.onpause = icon;
musicBtn.onclick = () => { audio.paused ? audio.play() : audio.pause(); musicBtn.blur(); };
// بيحاول يشتغل لوحده، ولو المتصفح منعه بتظهر شاشة دخول بضغطة واحدة
audio.play().catch(() => {
  const gate = Object.assign(document.createElement("button"), { textContent: "🎁 دوس عشان تدخل" });
  gate.style.cssText = "position:fixed;inset:0;z-index:8;width:100%;border-radius:0;transform:none;background:#081330f2;font-size:2rem";
  gate.onclick = () => { audio.play().catch(() => {}); gate.remove(); };
  document.body.append(gate);
});

if (preview) {
  const bar = $("#preview"); bar.hidden = false;
  const test = () => {
    target = Date.now() + 10000; opened = false; show("waiting");
    $("#gift").classList.remove("open"); $("#clock").hidden = false; $("#start").hidden = true;
    $("#headline").textContent = "Something special is waiting for you, Anas."; tick();
  };
  for (const [name, fn] of [["جرب آخر 10 ثواني", test], ["افتح الهدية", () => { target = Date.now(); show("waiting"); }], ["اللعبة", startGame], ["الرسالة", finish]])
    bar.append(Object.assign(document.createElement("button"), { textContent: name, onclick: e => { e.target.blur(); fn(); } }));
}

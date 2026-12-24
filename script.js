const $ = s => document.querySelector(s);
const preview = new URLSearchParams(location.search).get("preview") === CONFIG.previewKey;
let target = new Date(CONFIG.openAt).getTime(), opened = false, screen = "waiting";

function show(id) {
  screen = id; document.body.className = id;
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
const img = src => Object.assign(new Image(), { src });
const forest = img("images/scene.svg"), snowman = img("images/snowman.svg");
const grad = (y1, y2, a, b) => { const l = g.createLinearGradient(0, y1, 0, y2); l.addColorStop(0, a); l.addColorStop(1, b); return l; };
function orb(x, y, r, color) {
  const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, color); l.addColorStop(1, "#0000");
  g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
function draw() {
  const cam = Math.max(0, Math.min(p.x - 250, 2560)), now = performance.now();
  g.fillStyle = grad(0, 360, "#050b22", "#5b7db1"); g.fillRect(0, 0, 640, 360);
  orb(540, 60, 80, "#fff6c977"); orb(540, 60, 24, "#fffdf0");
  g.globalAlpha = .55; for (let x = -(cam * .25 % 900); x < 640; x += 900) g.drawImage(forest, x, 90, 900, 240);
  g.globalAlpha = 1;
  for (let i = 0; i < 90; i++) orb((i * 97 + Math.sin(now / 900 + i) * 12 - cam * .4 % 640 + 640) % 640, (i * 53 + now / (25 + i % 20)) % 360, 1 + i % 3, "#fff");
  g.save(); g.translate(-cam, 0);
  for (const s of solids) {
    g.fillStyle = grad(s.y, s.y + s.h, "#6b4a3a", "#21140f"); g.fillRect(s.x, s.y, s.w, s.h);
    for (let x = s.x + 8; x < s.x + s.w - 6; x += 17) { g.fillStyle = "#ffffff18"; g.fillRect(x, s.y + 17 + x % 11, 7, 4); }
    g.fillStyle = grad(s.y - 3, s.y + 14, "#ffffff", "#a9c4e6");
    g.beginPath(); g.moveTo(s.x, s.y); g.lineTo(s.x + s.w, s.y);
    for (let x = s.x + s.w; x > s.x; x -= 20) g.quadraticCurveTo(x - 10, s.y + 20, Math.max(s.x, x - 20), s.y + 9);
    g.fill();
  }
  for (const f of gifts) {
    orb(f.x + 13, f.y + 13, 30, "#ffd27a55");
    g.fillStyle = grad(f.y, f.y + 26, "#ff5a66", "#8f1220"); g.fillRect(f.x, f.y + 4, 26, 22);
    g.fillStyle = "#ffd978"; g.fillRect(f.x + 10, f.y + 4, 6, 22); g.fillRect(f.x - 2, f.y + 2, 30, 6);
  }
  for (const f of foes) g.drawImage(snowman, f.x - 6, 260, 42, 56);
  for (let i = 0; i < 4; i++) {
    g.fillStyle = grad(150 + i * 32, 210 + i * 32, "#2f7d55", "#0c3322");
    g.beginPath(); g.moveTo(3100, 150 + i * 30); g.lineTo(3135 + i * 14, 212 + i * 32); g.lineTo(3065 - i * 14, 212 + i * 32); g.fill();
    for (let j = -1; j < 2; j++) orb(3100 + j * (14 + i * 8), 200 + i * 30, 7, ["#ff4d5e", "#ffd27a", "#6db3ff"][j + 1]);
  }
  orb(3100, 148, 20, "#fff3a0");
  g.imageSmoothingEnabled = false; g.drawImage(avatar, p.x - 2, p.y - 17, 34, 65); g.imageSmoothingEnabled = true;
  g.restore();
  g.fillStyle = "#fff"; g.font = "bold 20px Cairo"; g.textBaseline = "top"; g.fillText("🎁 " + score, 14, 12);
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
  let i = 0; out.textContent = ""; out.classList.remove("done");
  clearInterval(finish.timer);
  finish.timer = setInterval(() => {
    out.textContent += chars[i++] ?? "";
    if (i >= chars.length) { clearInterval(finish.timer); out.classList.add("done"); photo.hidden = false; photo.src = CONFIG.photo; }
  }, 55);
}
$("#start").onclick = e => { e.target.blur(); startGame(); };

/* الموسيقى */
const audio = Object.assign(new Audio(CONFIG.music || "music.mp3"), { loop: true, volume: .5 }), musicBtn = $("#music");
musicBtn.hidden = false;
const icon = () => { musicBtn.textContent = audio.paused ? "🔇" : "🔊"; document.documentElement.classList.toggle("playing", !audio.paused); };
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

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
  buddy.setTransform(3, 0, 0, 3, 0, 0);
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
    opened = true; setTimeout(() => fireworks(), 900); $("#gift").classList.add("open"); $("#cursor").textContent = "⭐";
    $("#headline").textContent = "HAPPY NEW YEAR, ANAS!";
    $("#bubble").textContent = "كل سنة وإنت طيب يا أنس! 🎉";
    $("#clock").hidden = true; $("#start").hidden = false;
  }
}
setInterval(tick, 250); tick();

/* اللعبة: ليفيل 1 جبال وقت الشروق، ليفيل 2 وحش الجليد */
const cv = $("#game"), g = cv.getContext("2d"), keys = {};
let W = 640, H = 360, mode = "l1", p, gifts, score, check, boss, shots, ice, hearts, clock = 0;
const STEPS = [[0,420,310],[420,620,250],[620,800,190],[880,1080,190],[1080,1260,130],[1340,1500,80],[1500,1700,20],[1780,2000,20],[2000,2200,-40],[2280,2450,-100],[2450,2900,-150]];
function fit() {
  const r = innerWidth / innerHeight;
  W = Math.max(480, Math.round(360 * r)); H = Math.round(W / r); const k = Math.min(3, Math.max(1, innerHeight * devicePixelRatio / H)); cv.width = W * k; cv.height = H * k; g.setTransform(k, 0, 0, k, 0, 0);
}
addEventListener("resize", fit); fit();
function reset(x, y) { p = { x, y, vy: 0, on: false }; }
function startGame() {
  show("play"); fit(); mode = "l1"; score = 0; check = [40, 262]; reset(...check);
  gifts = STEPS.slice(1, 10).map(([a, b, y]) => ({ x: (a + b) / 2, y: y - 55 }));
}
function startBoss() {
  show("play"); fit(); mode = "boss"; clock = 0; hearts = 5; shots = []; ice = []; reset(40, 262);
  boss = { hp: 25, flash: 0, dead: 0 };
}
function middle() { mode = "mid"; clock = 0; for (const k in keys) keys[k] = false; }
const touch = (x, y, w, h) => p.x < x + w && p.x + 30 > x && p.y < y + h && p.y + 48 > y;
function step() {
  clock++;
  if (mode === "mid") { if (clock > 420) startBoss(); return; }
  if (mode === "cocoa") { if (clock > 330) finish(); return; }
  if (boss && mode === "boss" && boss.dead) { if (++boss.dead > 150) { mode = "cocoa"; clock = 0; } return; }
  const dx = (keys.right ? 4 : 0) - (keys.left ? 4 : 0), ground = mode === "l1" ? STEPS : [[0, W, 310]];
  const nx = Math.max(0, mode === "boss" ? Math.min(p.x + dx, W - 230) : p.x + dx);
  if (!ground.some(([a, b, y]) => nx + 30 > a && nx < b && p.y + 48 > y + 2)) p.x = nx;
  if (keys.jump && p.on) p.vy = -11;
  const before = p.y + 48; p.vy += .5; p.y += p.vy; p.on = false;
  for (const [a, b, y] of ground) if (p.vy > 0 && before <= y && touch(a, y, b - a, 40)) { p.y = y - 48; p.vy = 0; p.on = true; check = mode === "l1" && p.x > a + 10 && p.x < b - 40 ? [a + 20, y - 48] : check; }
  if (mode === "l1") {
    if (p.y > check[1] + 320) reset(...check);
    gifts = gifts.filter(f => !(touch(f.x - 13, f.y, 26, 26) && ++score));
    if (p.x > 2750 && p.on) middle();
    return;
  }
  p.cool = (p.cool || 0) - 1;
  if (keys.fire && p.cool <= 0) { shots.push({ x: p.x + 30, y: p.y + 20 }); p.cool = 18; }
  const bx = W - 110;
  if (clock % (boss.hp > 12 ? 90 : 65) === 0) ice.push({ x: bx - 70, y: 150, vx: (p.x + 15 - bx + 70) / 70, vy: -4 });
  for (const s of shots) { s.x += 8; if (s.x > bx - 55) { s.gone = true; boss.hp--; boss.flash = 8; } }
  for (const i of ice) { i.x += i.vx; i.vy += .17; i.y += i.vy; if (touch(i.x - 12, i.y - 12, 24, 24)) { i.gone = true; hearts--; } }
  shots = shots.filter(s => !s.gone); ice = ice.filter(i => !i.gone && i.y < 330); boss.flash--;
  if (hearts <= 0) startBoss(); else if (boss.hp <= 0) boss.dead = 1;
}
const grad = (y1, y2, ...c) => { const l = g.createLinearGradient(0, y1, 0, y2); c.forEach((v, i) => l.addColorStop(i / (c.length - 1), v)); return l; };
function orb(x, y, r, color) {
  const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, color); l.addColorStop(1, "#0000");
  g.fillStyle = l; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
}
function poly(color, ...pts) { g.fillStyle = color; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.fill(); }
function mountains(shift, base, size, color, snow) {
  for (let i = -1; i < W / 220 + 2; i++) {
    const x = i * 220 - (shift % 220), h = size + ((i + Math.floor(shift / 220)) * 67 % 60 + 60) % 60;
    poly(color, [x - 190, H], [x - 190, base], [x, base - h], [x + 190, base], [x + 190, H]);
    poly(snow, [x, base - h], [x + 45, base - h * .76], [x + 20, base - h * .8], [x, base - h * .7], [x - 22, base - h * .8], [x - 45, base - h * .76]);
  }
}
function hero() {
  g.save(); g.imageSmoothingEnabled = false; g.shadowColor = "#fff"; g.shadowBlur = 12;
  g.drawImage(avatar, p.x - 11, p.y - 52, 52, 100); g.restore();
}
function draw() {
  const oy = (H - 360) * .6, cam = mode === "l1" ? Math.max(0, Math.min(p.x - W * .35, 2900 - W)) : 0;
  const cy = mode === "l1" ? Math.max(0, 200 - p.y) : 0;
  if (mode !== "boss") {
    g.fillStyle = grad(0, H, "#2b2a6b", "#b9588a", "#ff9e5e", "#ffe1a1"); g.fillRect(0, 0, W, H);
    orb(W * .7, H * .52, 190, "#fff2b0cc"); orb(W * .7, H * .52, 45, "#fffbe8");
    mountains(cam * .15, H * .72 + cy * .1, 150, "#8a5c8f", "#ffd9d0");
    mountains(cam * .35 + 90, H * .88 + cy * .2, 100, "#55406e", "#f3c4cd");
  } else {
    g.fillStyle = grad(0, H, "#020617", "#103054", "#3f7fa8"); g.fillRect(0, 0, W, H);
    for (const [x, c] of [[.25, "#3dffc033"], [.6, "#6d8bff33"]]) orb(W * x + Math.sin(clock / 90) * 40, H * .2, 220, c);
    mountains(0, H * .75, 130, "#173a5c", "#cfe8ff");
  }
  for (let i = 0; i < 80; i++) orb((i * 97 + Math.sin(clock / 60 + i) * 15 - cam * .5 % W + W) % W, (i * 53 + clock * (.5 + i % 4 * .3)) % H, 1 + i % 3, "#fff");
  if (mode === "mid" || mode === "cocoa") {
    g.imageSmoothingEnabled = false;
    g.fillStyle = "#0009"; g.fillRect(0, 0, W, H);
    const no = mode === "mid" && clock > 170, shake = no ? Math.sin(clock / 5) * 7 : 0, x = W / 2 - 55, y = H / 2 - 50;
    g.drawImage(avatar, 0, 136, 125, 104, x, y + 120, 110, 92);
    g.drawImage(avatar, 0, 0, 125, 136, x + shake, y, 110, 120);
    g.fillStyle = "#fff8e7"; g.beginPath(); g.roundRect(W / 2 - 160, y - 90, 320, 64, 18); g.fill();
    poly("#fff8e7", [W / 2 - 10, y - 27], [W / 2 + 10, y - 27], [W / 2, y - 10]);
    g.fillStyle = "#24103f"; g.font = "900 24px Cairo"; g.textAlign = "center"; g.textBaseline = "middle"; g.direction = "rtl";
    if (mode === "mid") g.fillText(no ? "لا لا.. ده التقيل جاي! 😏" : "فاكر إننا خلصنا؟", W / 2, y - 58);
    else {
      g.fillText("يلا خش ادفى مع كوباية", W / 2, y - 73); g.fillText("الهوت شوكليت ☕", W / 2, y - 43);
      const mx = x + 92, my = y + 145;
      g.strokeStyle = "#c92a3a"; g.lineWidth = 7; g.beginPath(); g.arc(mx + 38, my + 20, 12, -1.6, 1.6); g.stroke();
      g.fillStyle = "#c92a3a"; g.beginPath(); g.roundRect(mx, my, 40, 44, 8); g.fill();
      g.fillStyle = "#4a2314"; g.beginPath(); g.ellipse(mx + 20, my + 3, 17, 5, 0, 0, 7); g.fill();
      g.strokeStyle = "#fff9"; g.lineWidth = 3;
      for (const i of [10, 26]) { const s = Math.sin(clock / 10 + i) * 6; g.beginPath(); g.moveTo(mx + i, my - 4); g.quadraticCurveTo(mx + i + s, my - 18, mx + i, my - 34); g.stroke(); }
    }
    return;
  }
  g.save(); g.translate(-cam, oy + cy);
  for (const [a, b, y] of mode === "l1" ? STEPS : [[0, W, 310]]) {
    g.fillStyle = grad(y, y + 260, "#6d5a70", "#1f1830"); g.fillRect(a, y, b - a, H + 400);
    for (let i = 0; i < (b - a) / 40; i++) poly("#ffffff14", [a + i * 40 + 5, y + 30 + i * 37 % 90], [a + i * 40 + 30, y + 20 + i * 37 % 90], [a + i * 40 + 22, y + 55 + i * 37 % 90]);
    g.fillStyle = grad(y, y + 18, "#ffffff", "#c3b9e0"); g.beginPath(); g.roundRect(a - 4, y - 3, b - a + 8, 18, 9); g.fill();
  }
  if (mode === "l1") {
    for (const f of gifts) {
      const y = f.y + Math.sin(clock / 20 + f.x) * 4;
      orb(f.x, y + 13, 32, "#ffe08a99");
      g.fillStyle = grad(y, y + 26, "#ff5a66", "#8f1220"); g.fillRect(f.x - 13, y + 4, 26, 22);
      g.fillStyle = "#ffd978"; g.fillRect(f.x - 3, y + 4, 6, 22); g.fillRect(f.x - 15, y + 2, 30, 6);
    }
    g.fillStyle = "#3b2416"; g.fillRect(2800, -240, 6, 90); poly("#d92b3a", [2806, -240], [2862, -222], [2806, -204]);
  } else drawBoss();
  hero();
  for (const s of shots || []) if (mode === "boss") { orb(s.x, s.y, 20, "#ff7a1f"); orb(s.x, s.y, 8, "#fff3a0"); }
  for (const i of ice || []) if (mode === "boss") { orb(i.x, i.y, 22, "#8fe4ff88"); poly("#dff8ff", [i.x, i.y - 14], [i.x + 11, i.y], [i.x, i.y + 14], [i.x - 11, i.y]); }
  g.restore();
  g.fillStyle = "#fff"; g.font = "900 18px Cairo"; g.textBaseline = "top"; g.textAlign = "left";
  if (mode === "l1") g.fillText("LEVEL 1   🎁 " + score, 14, 44);
  else {
    g.fillText("❤️".repeat(Math.max(0, hearts)), 14, 44);
    g.fillStyle = "#0008"; g.fillRect(W / 2 - 110, 74, 220, 12);
    g.fillStyle = "#5fd8ff"; g.fillRect(W / 2 - 110, 74, Math.max(0, boss.hp) * 8.8, 12);
  }
}
function drawBoss() {
  const x = W - 110, b = Math.sin(clock / 25) * 5, fall = boss.dead * 2;
  const ic = boss.flash > 0 ? "#ffffff" : grad(60, 310, "#d9f7ff", "#4aa6d6", "#14466e");
  g.save(); g.translate(x, fall); g.globalAlpha = Math.max(0, 1 - boss.dead / 150);
  orb(0, 180, 170, "#6fdcff44");
  for (const s of [-1, 1]) {
    poly(ic, [s * 25, 250], [s * 70, 255], [s * 80, 310], [s * 20, 310]);
    poly(ic, [s * 55, 140 + b], [s * 115, 160 + b], [s * 125, 235 + b * 3], [s * 100, 260 + b * 3], [s * 80, 230 + b * 2], [s * 85, 190]);
    poly("#e9fbff", [s * 25, 85 + b], [s * 75, 30 + b], [s * 55, 100 + b]);
    poly("#bdeaff", [s * 50, 135 + b], [s * 100, 95 + b], [s * 80, 160 + b]);
  }
  poly(ic, [-70, 140 + b], [-35, 115 + b], [35, 115 + b], [70, 140 + b], [48, 265], [-48, 265]);
  poly(ic, [-42, 75 + b], [0, 55 + b], [42, 75 + b], [36, 130 + b], [0, 148 + b], [-36, 130 + b]);
  poly("#ffffff55", [-35, 130 + b], [0, 160], [-20, 230]);
  for (const s of [-1, 1]) { orb(s * 17, 95 + b, 16, "#ff3b3b"); orb(s * 17, 95 + b, 5, "#fff"); }
  poly("#0a2036", [-24, 115 + b], [24, 115 + b], [14, 134 + b], [-14, 134 + b]);
  for (let i = -20; i < 20; i += 10) poly("#fff", [i, 115 + b], [i + 8, 115 + b], [i + 4, 124 + b]);
  g.restore();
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

/* ألعاب نارية طالعة من الصندوق */
const fx = $("#fx"), f = fx.getContext("2d");
function fireworks() {
  let parts = [], n = 0;
  fx.width = innerWidth; fx.height = innerHeight;
  const add = o => parts.push(o);
  (function run() {
    n++;
    if (n < 900 && n % 22 === 1 && screen === "waiting") {
      const r = $("#gift").getBoundingClientRect();
      const x = r.x + r.width / 2, y = r.y + 20, t = 40;
      const tx = innerWidth * (.08 + Math.random() * .84), ty = innerHeight * (.08 + Math.random() * .35);
      add({ x, y, vx: (tx - x) / t, vy: (ty - y) / t, rocket: t, h: Math.random() * 360 });
    }
    f.globalCompositeOperation = "destination-out"; f.fillStyle = "#0004"; f.fillRect(0, 0, fx.width, fx.height);
    f.globalCompositeOperation = "lighter";
    for (const q of [...parts]) {
      q.x += q.vx; q.y += q.vy; q.vy += q.rocket ? 0 : .05;
      f.fillStyle = `hsl(${q.h} 100% ${q.rocket ? 85 : 65}% / ${q.rocket ? 1 : q.life / 60})`;
      f.beginPath(); f.arc(q.x, q.y, q.rocket ? 3 : 2.2, 0, 7); f.fill();
      if (q.rocket && --q.rocket <= 1) {
        for (let i = 0; i < 90; i++) { const a = Math.random() * 7, v = Math.sqrt(Math.random()) * 5; add({ x: q.x, y: q.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, h: q.h + i % 3 * 15, life: 60 + Math.random() * 20 }); }
        q.life = 0; q.rocket = 0;
      } else if (!q.rocket) { q.vx *= .97; q.vy *= .97; q.life--; }
    }
    parts = parts.filter(q => q.rocket || q.life > 0);
    if ((n < 900 && screen === "waiting") || parts.length) requestAnimationFrame(run); else f.clearRect(0, 0, fx.width, fx.height);
  })();
}

/* التحكم */
const MAP = { ArrowLeft: "left", ArrowRight: "right", ArrowUp: "jump", Space: "jump", KeyX: "fire", Enter: "fire" };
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
  for (const [name, fn] of [["جرب آخر 10 ثواني", test], ["افتح الهدية", () => { target = Date.now(); show("waiting"); }], ["اللعبة", startGame], ["ليفيل 2", startBoss], ["الرسالة", finish]])
    bar.append(Object.assign(document.createElement("button"), { textContent: name, onclick: e => { e.target.blur(); fn(); } }));
}

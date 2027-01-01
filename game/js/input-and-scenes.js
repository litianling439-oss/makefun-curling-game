"use strict";
/* Input, buttons, the game loop and deterministic screenshot scenes. */
function frame(now) {
  const dt = Math.min(.033, (now - lastTime) / 1000); lastTime = now; tGlobal += dt;
  if (phase === "aiwait") { aiTimer -= dt; if (aiTimer <= 0) aiThrow(); }
  if (phase === "moving") {
    let moving = false;
    for (let i = 0; i < 3; i++) moving = stepPhysics(dt / 3) || moving;
    for (const s of stones) s.spinAngle = (s.spinAngle || 0) + (s.curl || 0) * Math.hypot(s.vx, s.vy) * dt / 90;
    if (!stones.some(s => Math.hypot(s.vx, s.vy) > 2.5)) finishShot();
  } else sweepHeat = Math.min(1, sweepHeat + dt * .25);
  particles = particles.filter(p => (p.life -= dt) > 0);
  for (const p of particles) { p.x += p.vx * dt; p.y += p.vy * dt; }
  rings = rings.filter(r => (r.a -= dt * 1.8) > 0);
  for (const r of rings) r.r += dt * 90;
  for (const c of confetti) {
    c.x += c.vx * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
    if (c.y > H + 24 && phase === "matchover" && matchWinner === 0) { c.y = -24; c.x = Math.random() * W; }
  }
  draw();
  requestAnimationFrame(frame);
}
function toGame(e) {
  const r = cv.getBoundingClientRect();
  return { x: (e.clientX - r.left - view.ox) / view.scale, y: (e.clientY - r.top - view.oy) / view.scale };
}
cv.addEventListener("pointerdown", e => {
  const p = toGame(e);
  if (phase === "endover") { end++; startEnd(); say("End " + end + " of " + ENDS, TEAMS[hammer].name + " holds the hammer 🔨"); return; }
  if (phase === "moving" && turn === 0) { sweeping = true; syncSweepBtn(); return; }
  if (phase === "aim" && turn === 0) dragging = p;
});
cv.addEventListener("pointermove", e => {
  if (!dragging || phase !== "aim") return;
  const p = toGame(e), dx = p.x - HACK.x, dy = p.y - HACK.y;
  if (dx > 24) {
    aimAngle = Math.atan2(dy, dx);
    aimPower = Math.max(150, Math.min(520, 150 + Math.hypot(dx, dy) * .62));
  }
});
window.addEventListener("pointerup", () => {
  if (sweeping) { sweeping = false; syncSweepBtn(); }
  if (dragging && phase === "aim" && turn === 0) throwStone(0, aimAngle, aimPower, curlDir);
  dragging = null;
});
window.addEventListener("keydown", e => {
  const k = e.key.toLowerCase();
  if (k === "a") setCurl(-1);
  if (k === "d") setCurl(1);
  if (k === "s" && phase === "moving") { sweeping = true; syncSweepBtn(); }
  if (k === "m") toggleSound();
  if (phase === "aim" && turn === 0) {
    if (e.key === "ArrowUp") aimAngle -= .006;
    if (e.key === "ArrowDown") aimAngle += .006;
    if (e.key === "ArrowRight") aimPower = Math.min(520, aimPower + 6);
    if (e.key === "ArrowLeft") aimPower = Math.max(150, aimPower - 6);
    if (e.key === " ") { e.preventDefault(); throwStone(0, aimAngle, aimPower, curlDir); }
  }
});
window.addEventListener("keyup", e => {
  if (e.key.toLowerCase() === "s") { sweeping = false; syncSweepBtn(); }
});
function setCurl(d) {
  curlDir = d;
  document.getElementById("curlL").classList.toggle("on", d < 0);
  document.getElementById("curlR").classList.toggle("on", d > 0);
  if (phase === "aim") applyShotPreset();
}
function syncSweepBtn() { document.getElementById("sweepBtn").classList.toggle("on", sweeping); }
function toggleSound() {
  soundOn = !soundOn;
  document.getElementById("soundBtn").textContent = soundOn ? "🔊 Sound" : "🔇 Muted";
}
document.querySelectorAll(".shot").forEach(b => b.addEventListener("click", () => {
  shotType = b.dataset.shot;
  document.querySelectorAll(".shot").forEach(x => x.classList.toggle("on", x === b));
  if (phase === "aim") applyShotPreset();
}));
document.getElementById("curlL").addEventListener("click", () => setCurl(-1));
document.getElementById("curlR").addEventListener("click", () => setCurl(1));
const sweepBtn = document.getElementById("sweepBtn");
sweepBtn.addEventListener("pointerdown", () => { if (phase === "moving") { sweeping = true; syncSweepBtn(); } });
sweepBtn.addEventListener("pointerup", () => { sweeping = false; syncSweepBtn(); });
document.getElementById("soundBtn").addEventListener("click", toggleSound);
document.getElementById("restartBtn").addEventListener("click", resetMatch);
const FROST_LEVELS = ["Rookie", "Club", "Skip"];
function cycleFrostLevel() {
  frostLevel = (frostLevel + 1) % FROST_LEVELS.length;
  document.getElementById("levelBtn").textContent = "❄ Frost: " + FROST_LEVELS[frostLevel];
  say("Frost plays at " + FROST_LEVELS[frostLevel] + " level",
      frostLevel === 2 ? "The skip simulates every call before throwing." : "Tap again to change the skip's strength.", 2.0);
}
document.getElementById("levelBtn").addEventListener("click", cycleFrostLevel);

/* Deterministic play-test scenes (?scene=aim|sweep|takeout|score) so the
   screenshots are real renders of this code in real game states. */
function place(team, x, y, curl) {
  const s = { x, y, vx: 0, vy: 0, team, curl: curl || 1, spinAngle: .7, touched: true, id: Math.random() };
  stones.push(s); return s;
}
function demoTrail(team, pts, sweptFrom) {
  const curve = [];
  for (let i = 0; i <= 40; i++) {
    const t = i / 40, a = pts[0], b = pts[1], c = pts[2];
    curve.push({ x: (1 - t) * (1 - t) * a.x + 2 * (1 - t) * t * b.x + t * t * c.x,
                 y: (1 - t) * (1 - t) * a.y + 2 * (1 - t) * t * b.y + t * t * c.y });
  }
  trails.push({ team, pts: curve, sweptSegs: sweptFrom < curve.length ? [curve.slice(sweptFrom)] : [], sweepingWas: sweptFrom < curve.length });
}
function loadScene(name) {
  resetMatch();
  if (name === "aim") {
    end = 2; score = [2, 1]; endScores = [[2, 0]]; hammer = 0; thrown = [2, 3]; turn = 0; phase = "aim";
    place(1, HOUSE.x - 12, HOUSE.y - 26); place(0, HOUSE.x + 44, HOUSE.y + 30);
    place(1, HOUSE.x - 178, HOUSE.y - 40); place(0, HOUSE.x - 96, HOUSE.y + 66);
    place(1, HOUSE.x - 88, HOUSE.y + 62);   // Frost's third stone, wide in the house
    demoTrail(1, [{ x: HACK.x, y: HACK.y }, { x: 640, y: HOUSE.y - 46 }, { x: HOUSE.x - 12, y: HOUSE.y - 26 }], 999);
    demoTrail(0, [{ x: HACK.x, y: HACK.y }, { x: 660, y: HOUSE.y + 50 }, { x: HOUSE.x + 44, y: HOUSE.y + 30 }], 999);
    shotType = "draw"; applyShotPreset();
    say("End 2 — you're counting second shot", "Draw around the guard: drag, release, sweep the curl straight.");
  } else if (name === "sweep") {
    // Cover scene: the last stone of a tied final end, hammer in hand,
    // swept home through a crowded house — every system on screen at once
    // (sheet, house, both teams, guards, brush lane, scoreboard, hammer).
    end = 4; score = [4, 4]; endScores = [[2, 0], [0, 3], [2, 1]];
    hammer = 0; thrown = [4, 4]; turn = 0; phase = "moving"; sweeping = true; sweepHeat = .72;
    frostLevel = 2; document.getElementById("levelBtn").textContent = "❄ Frost: Skip";
    place(1, HOUSE.x + 6, HOUSE.y + 18); place(0, HOUSE.x - 58, HOUSE.y - 48);
    place(1, HOUSE.x - 186, HOUSE.y + 22); place(0, HOUSE.x + 72, HOUSE.y - 40);
    place(1, HOUSE.x - 122, HOUSE.y + 76);  // Frost's third, biting the edge of the house
    place(0, HOUSE.x - 34, HOUSE.y + 64);   // Ember stone frozen against Frost's shot
    place(1, HOUSE.x + 104, HOUSE.y + 58);  // Frost's last, wide in the rings
    const s = place(0, 726, HOUSE.y - 28); s.vx = 196; s.vy = 26; s.curl = 1; movingStone = s;
    demoTrail(0, [{ x: HACK.x, y: HACK.y }, { x: 470, y: HOUSE.y - 54 }, { x: 726, y: HOUSE.y - 28 }], 22);
    demoTrail(1, [{ x: HACK.x, y: HACK.y }, { x: 650, y: HOUSE.y + 58 }, { x: HOUSE.x + 6, y: HOUSE.y + 18 }], 999);
    for (let i = 0; i < 26; i++) spawnSpray(s);
    say("🧹 Final stone, tied 4–4 — SWEEP it home!",
        "The polished white lane carries it past the guard and holds its line to the button.");
  } else if (name === "takeout") {
    end = 4; score = [4, 3]; endScores = [[2, 0], [1, 3], [1, 0]]; hammer = 0; thrown = [3, 4]; turn = 0; phase = "aim";
    place(1, HOUSE.x - 4, HOUSE.y - 6); place(1, HOUSE.x + 52, HOUSE.y + 42);
    place(0, HOUSE.x - 70, HOUSE.y + 54); place(0, HOUSE.x - 196, HOUSE.y - 30);
    place(1, HOUSE.x + 96, HOUSE.y - 58); place(1, HOUSE.x - 152, HOUSE.y + 66);
    place(0, HOUSE.x + 18, HOUSE.y + 90);   // all four Frost and three Ember accounted for
    demoTrail(1, [{ x: HACK.x, y: HACK.y }, { x: 640, y: HOUSE.y - 40 }, { x: HOUSE.x - 4, y: HOUSE.y - 6 }], 999);
    demoTrail(0, [{ x: HACK.x, y: HACK.y }, { x: 620, y: HOUSE.y + 58 }, { x: HOUSE.x - 70, y: HOUSE.y + 54 }], 999);
    shotType = "takeout";
    document.querySelectorAll(".shot").forEach(x => x.classList.toggle("on", x.dataset.shot === "takeout"));
    applyShotPreset();
    say("Final end, hammer in hand — takeout called", "Hit Frost's shot stone flush and stay for two.");
  } else if (name === "score") {
    end = 2; score = [2, 1]; endScores = [[0, 1], [2, 0]]; hammer = 1; thrown = [4, 4]; turn = 1; phase = "endover";
    place(0, HOUSE.x - 18, HOUSE.y - 14); place(0, HOUSE.x + 38, HOUSE.y + 26);
    place(1, HOUSE.x + 74, HOUSE.y - 34); place(1, HOUSE.x - 190, HOUSE.y + 18);
    place(0, HOUSE.x - 112, HOUSE.y - 62); place(1, HOUSE.x + 8, HOUSE.y + 82);
    place(0, HOUSE.x - 208, HOUSE.y - 54); place(1, HOUSE.x + 106, HOUSE.y + 54);
    demoTrail(0, [{ x: HACK.x, y: HACK.y }, { x: 650, y: HOUSE.y - 46 }, { x: HOUSE.x - 18, y: HOUSE.y - 14 }], 999);
    demoTrail(1, [{ x: HACK.x, y: HACK.y }, { x: 660, y: HOUSE.y + 56 }, { x: HOUSE.x + 74, y: HOUSE.y - 34 }], 999);
    say("EMBER scores 2 points", "End 2 of 4 done · FROST has the hammer next. Click the ice to continue.", 99);
  } else if (name === "win") {
    end = 4; score = [6, 3]; endScores = [[2, 0], [1, 3], [1, 0], [2, 0]]; hammer = 1; thrown = [4, 4]; turn = 0;
    phase = "matchover"; matchWinner = 0;
    place(0, HOUSE.x - 14, HOUSE.y - 10); place(0, HOUSE.x + 40, HOUSE.y + 28);
    place(1, HOUSE.x + 78, HOUSE.y - 36); place(1, HOUSE.x - 190, HOUSE.y + 18);
    place(0, HOUSE.x - 110, HOUSE.y - 60); place(1, HOUSE.x + 8, HOUSE.y + 84);
    place(0, HOUSE.x - 206, HOUSE.y - 52); place(1, HOUSE.x + 106, HOUSE.y + 54);
    celebrateVictory(); victoryAt = tGlobal - 1.2;
    say("🏆 Ember takes the match 6–3", "Press New match to play again.", 99);
  }
  bannerUntil = tGlobal + 99;
}
const scene = new URLSearchParams(location.search).get("scene");
if (scene) loadScene(scene); else resetMatch();
requestAnimationFrame(frame);

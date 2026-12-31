"use strict";
/* The YOU WIN celebration: confetti, trophy panel, fanfare. */
function celebrateVictory() {
  victoryAt = tGlobal; confetti = [];
  const cols = ["#ffb454", "#ff6a4d", "#ffd166", "#7fe7dc", "#ffffff", "#ff8fb0"];
  for (let i = 0; i < 220; i++) confetti.push({
    x: Math.random() * W, y: -30 - Math.random() * H * .7,
    vx: (Math.random() - .5) * 46, vy: 62 + Math.random() * 105,
    w: 5 + Math.random() * 7, h: 3 + Math.random() * 5,
    rot: Math.random() * 6.28, vr: (Math.random() - .5) * 9,
    col: cols[i % cols.length], sway: Math.random() * 6.28,
  });
  for (let i = 0; i < 5; i++)
    rings.push({ x: 240 + i * 200, y: H * .34, r: 6, a: .95 });
  [523, 659, 784, 1047, 784, 1047].forEach((f, i) =>
    setTimeout(() => beep(f, .55, "triangle", .11), i * 165));
}
function drawVictory() {
  if (phase !== "matchover" || matchWinner !== 0) return;
  const t = tGlobal - victoryAt;
  const pop = Math.min(1, t / .45), ease = 1 - Math.pow(1 - pop, 3);
  ctx.save();
  ctx.fillStyle = `rgba(4,14,30,${.34 * ease})`; ctx.fillRect(0, 0, W, H);
  const cx = W / 2, cy = H * .44, bw = 560 * (0.82 + .18 * ease), bh = 196 * (0.82 + .18 * ease);
  ctx.shadowColor = "rgba(255,180,84,.55)"; ctx.shadowBlur = 42;
  const panel = ctx.createLinearGradient(0, cy - bh / 2, 0, cy + bh / 2);
  panel.addColorStop(0, "rgba(38,66,108,.96)"); panel.addColorStop(1, "rgba(8,26,50,.97)");
  roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 24); ctx.fillStyle = panel; ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,207,94,.9)"; ctx.lineWidth = 2.4;
  roundRect(cx - bw / 2, cy - bh / 2, bw, bh, 24); ctx.stroke();
  ctx.textAlign = "center";
  const bounce = Math.abs(Math.sin(t * 3.2)) * 7;
  ctx.font = "52px system-ui"; ctx.fillText("🏆", cx, cy - bh / 2 + 66 - bounce);
  ctx.fillStyle = "#ffd166"; ctx.font = "900 54px 'Avenir Next','Segoe UI',system-ui";
  ctx.fillText("YOU WIN!", cx, cy + 22);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 24px system-ui";
  ctx.fillText("Ember wins " + score[0] + " – " + score[1], cx, cy + 58);
  ctx.fillStyle = "#b9d6f2"; ctx.font = "600 15px system-ui";
  ctx.fillText("The lanterns are yours, skip. Press New match to defend the ice.", cx, cy + 84);
  for (const c of confetti) {
    ctx.save(); ctx.translate(c.x + Math.sin(tGlobal * 2.4 + c.sway) * 13, c.y); ctx.rotate(c.rot);
    ctx.fillStyle = c.col; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore();
  }
  ctx.restore();
}
function spawnSpray(s) {
  for (let i = 0; i < 3; i++) particles.push({
    x: s.x + 26 + Math.random() * 14, y: s.y + (Math.random() - .5) * 30,
    vx: 30 + Math.random() * 70, vy: (Math.random() - .5) * 90, life: .45, r: 1 + Math.random() * 2.4,
  });
}

/* ---------- drawing ---------- */

"use strict";
/* Rendering the HUD scoreboard, banners and the full frame. */
function drawEndByEndScoreboard(bx, by) {
  // The sport's own scoreboard: one column per end, points under each team.
  ctx.textAlign = "center"; ctx.font = "700 11px system-ui";
  for (let e = 0; e < ENDS; e++) {
    const x = bx + 52 + e * 92;
    ctx.fillStyle = e + 1 === Math.min(end, ENDS) ? "#ffcf5e" : "rgba(185,214,242,.75)";
    ctx.fillText("END " + (e + 1), x, by + 63);
    const pts = endScores[e];
    ctx.font = "800 13px system-ui";
    ctx.fillStyle = "#ffb59d"; ctx.fillText(pts ? String(pts[0]) : "·", x - 16, by + 77);
    ctx.fillStyle = "#9df2e8"; ctx.fillText(pts ? String(pts[1]) : "·", x + 16, by + 77);
    ctx.font = "700 11px system-ui";
  }
  ctx.fillStyle = "rgba(185,214,242,.75)";
  ctx.fillText("EMBER / FROST", bx + 452, by + 63);
  ctx.fillStyle = "#ffffff"; ctx.font = "800 13px system-ui";
  ctx.fillText(score[0] + " – " + score[1], bx + 452, by + 77);
}
function drawHUD() {
  ctx.textAlign = "left";
  ctx.font = "800 25px 'Avenir Next', system-ui"; ctx.fillStyle = "#ffffff";
  ctx.fillText("🏮 Skip's Lantern", 26, 40);
  ctx.font = "600 12.5px system-ui"; ctx.fillStyle = "#b9d6f2";
  ctx.fillText("MIDNIGHT CURLING · 4 ENDS · SWEEP TO CARRY, CURL TO BEND", 27, 59);
  // scoreboard
  const bx = 742, by = 12;
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,.5)"; ctx.shadowBlur = 16; ctx.shadowOffsetY = 4;
  const glass = ctx.createLinearGradient(0, by, 0, by + 80);
  glass.addColorStop(0, "rgba(28,58,96,.92)"); glass.addColorStop(.5, "rgba(10,30,56,.92)");
  glass.addColorStop(1, "rgba(6,20,40,.94)");
  roundRect(bx, by, 512, 80, 12); ctx.fillStyle = glass; ctx.fill(); ctx.restore();
  roundRect(bx + 1, by + 1, 510, 26, 11); ctx.fillStyle = "rgba(255,255,255,.07)"; ctx.fill();
  ctx.strokeStyle = "rgba(160,210,250,.5)"; ctx.lineWidth = 1.4; ctx.stroke();
  TEAMS.forEach((T, i) => {
    const x = bx + 18 + i * 196;
    ctx.beginPath(); ctx.arc(x + 11, by + 22, 10, 0, 7); ctx.fillStyle = T.main; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "800 16px system-ui"; ctx.textAlign = "left";
    ctx.fillText(T.name + (i === 0 ? " (you)" : " (skip)"), x + 28, by + 28);
    ctx.font = "800 30px system-ui"; ctx.textAlign = "right";
    ctx.fillText(String(score[i]), x + 168, by + 34);
    for (let k = 0; k < STONES_PER_END; k++) {          // stones left pips
      ctx.beginPath(); ctx.arc(x + 34 + k * 17, by + 46, 5.5, 0, 7);
      ctx.fillStyle = k < STONES_PER_END - thrown[i] ? T.main : "rgba(255,255,255,.16)"; ctx.fill();
    }
    if (hammer === i) { ctx.font = "15px system-ui"; ctx.textAlign = "left"; ctx.fillText("🔨", x + 108, by + 51); }
  });
  ctx.textAlign = "center"; ctx.fillStyle = "#ffcf5e"; ctx.font = "800 17px system-ui";
  ctx.fillText("END " + Math.min(end, ENDS) + "/" + ENDS, bx + 452, by + 27);
  ctx.fillStyle = "#b9d6f2"; ctx.font = "600 11.5px system-ui";
  ctx.fillText("hammer: " + TEAMS[hammer].name, bx + 452, by + 46);
  drawEndByEndScoreboard(bx, by);
  // sweep heat
  if (phase === "moving" && turn === 0) {
    const hy = SHEET.y + SHEET.h + 26;
    roundRect(470, hy, 340, 15, 7); ctx.fillStyle = "rgba(7,24,44,.85)"; ctx.fill();
    const heat = ctx.createLinearGradient(470, 0, 810, 0);
    heat.addColorStop(0, sweeping ? "#ff8a3d" : "#4d94d8"); heat.addColorStop(1, sweeping ? "#ffd166" : "#9fd0ff");
    roundRect(470, hy, 340 * sweepHeat, 15, 7); ctx.fillStyle = heat; ctx.fill();
    ctx.fillStyle = "#fff"; ctx.font = "700 11px system-ui";
    ctx.fillText(sweeping ? "🧹 SWEEPING — ice polished, stone carries!" : "HOLD MOUSE / S TO SWEEP", 640, hy + 11);
  }
  if (banner && tGlobal < bannerUntil) {
    ctx.textAlign = "center";
    ctx.font = "800 16.5px system-ui";
    const mainW = ctx.measureText(banner).width;
    ctx.font = "600 12px system-ui";
    const subW = bannerSub ? ctx.measureText(bannerSub).width : 0;
    const wdt = Math.min(W - 120, Math.max(430, mainW + 90, subW + 70));
    const byy = SHEET.y + SHEET.h - (bannerSub ? 54 : 42);
    ctx.save(); ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 3;
    const bglass = ctx.createLinearGradient(0, byy, 0, byy + 42);
    bglass.addColorStop(0, "rgba(26,54,90,.93)"); bglass.addColorStop(1, "rgba(7,24,44,.94)");
    roundRect(640 - wdt / 2, byy, wdt, bannerSub ? 42 : 30, 10);
    ctx.fillStyle = bglass; ctx.fill(); ctx.restore();
    ctx.strokeStyle = "rgba(255,207,94,.65)"; ctx.lineWidth = 1.4;
    roundRect(640 - wdt / 2, byy, wdt, bannerSub ? 42 : 30, 10); ctx.stroke();
    ctx.fillStyle = "#ffffff"; ctx.font = "800 16.5px system-ui";
    ctx.fillText(banner, 640, byy + 20);
    if (bannerSub) { ctx.fillStyle = "#b9d6f2"; ctx.font = "600 12px system-ui"; ctx.fillText(bannerSub, 640, byy + 36); }
  }
}
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const bg = ctx.createLinearGradient(0, 0, 0, cv.height);
  bg.addColorStop(0, "#0a1e38"); bg.addColorStop(.55, "#0d2a47"); bg.addColorStop(1, "#071423");
  ctx.fillStyle = bg; ctx.fillRect(0, 0, cv.width, cv.height);
  ctx.setTransform(view.dpr * view.scale, 0, 0, view.dpr * view.scale, view.dpr * view.ox, view.dpr * view.oy);
  ctx.save();
  if (shake > .1) { ctx.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake); shake *= .82; }
  drawBackground(); drawSheet(); drawTrails();
  for (const r of rings) {
    ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7);
    ctx.strokeStyle = `rgba(255,230,170,${r.a})`; ctx.lineWidth = 2.4; ctx.stroke();
  }
  const sorted = [...stones].sort((a, b) => a.y - b.y);
  for (const s of sorted) drawStone(s, false);
  drawWaitingStones();
  drawAim();
  if (phase === "moving" && movingStone && stones.includes(movingStone) &&
      ((turn === 0 && sweeping) || turn === 1)) drawBroom(movingStone);
  for (const p of particles) {
    ctx.fillStyle = `rgba(255,255,255,${Math.max(0, p.life * 1.6)})`;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.restore();
  // cinematic vignette + a warm centre glow, like lantern light on the sheet
  const vig = ctx.createRadialGradient(W / 2, H / 2, H * .42, W / 2, H / 2, W * .62);
  vig.addColorStop(0, "rgba(0,0,0,0)"); vig.addColorStop(1, "rgba(2,8,20,.42)");
  ctx.fillStyle = vig; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const centre = ctx.createRadialGradient(W * .55, H * .48, 40, W * .55, H * .48, W * .5);
  centre.addColorStop(0, "rgba(255,205,130,.07)"); centre.addColorStop(1, "rgba(255,205,130,0)");
  ctx.fillStyle = centre; ctx.fillRect(0, 0, W, H);
  ctx.restore();
  drawHUD();
  drawVictory();
}


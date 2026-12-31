"use strict";
/* Rendering the rink: aurora, sheet, trails, stones, aim, broom. */
function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function drawBackground() {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0a1e38"); g.addColorStop(.55, "#0d2a47"); g.addColorStop(1, "#071423");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let band = 0; band < 3; band++) {                 // aurora curtains with rays
    ctx.beginPath();
    for (let x = 0; x <= W; x += 16) {
      const y = 14 + band * 16 + Math.sin(x / 190 + tGlobal * .35 + band * 1.7) * 12;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.strokeStyle = ["rgba(64,255,190,.22)", "rgba(90,200,255,.17)", "rgba(190,120,255,.13)"][band];
    ctx.lineWidth = 15 - band * 3; ctx.lineCap = "round"; ctx.stroke();
  }
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let x = 30; x < W; x += 26) {                     // falling light rays
    const sway = Math.sin(x / 170 + tGlobal * .4) * 16;
    const ray = ctx.createLinearGradient(x, 0, x + sway, 92);
    ray.addColorStop(0, "rgba(110,255,205,.045)"); ray.addColorStop(1, "rgba(110,255,205,0)");
    ctx.fillStyle = ray;
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 9, 0); ctx.lineTo(x + sway + 16, 92); ctx.lineTo(x + sway, 92);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  const rnd = seeded(77);
  for (let i = 0; i < 130; i++) {                        // stars, some twinkling
    const x = rnd() * W, y = rnd() * 78, tw = .35 + .65 * Math.abs(Math.sin(tGlobal * 1.4 + i));
    ctx.fillStyle = `rgba(255,255,255,${.75 * tw})`;
    ctx.fillRect(x, y, i % 9 === 0 ? 2.4 : 1.5, i % 9 === 0 ? 2.4 : 1.5);
  }
  // pine silhouettes behind the sheet, snow on the branches
  const pines = seeded(4242);
  for (let x = -10; x < W + 20; x += 34 + pines() * 30) {
    const ph = 34 + pines() * 30, base = SHEET.y + 4;
    ctx.fillStyle = "rgba(6,26,34,.92)";
    for (let tier = 0; tier < 3; tier++) {
      const tw2 = (ph * .62) * (1 - tier * .24), ty = base - tier * ph * .30;
      ctx.beginPath(); ctx.moveTo(x - tw2 / 2, ty); ctx.lineTo(x, ty - ph * .42); ctx.lineTo(x + tw2 / 2, ty);
      ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = "rgba(220,240,255,.5)";
    ctx.beginPath(); ctx.moveTo(x - 5, base - ph * .86); ctx.lineTo(x, base - ph * 1.02); ctx.lineTo(x + 5, base - ph * .86);
    ctx.closePath(); ctx.fill();
  }
  for (let i = 0; i < 9; i++) {                          // lanterns on posts, warm pools of light
    const x = 110 + i * 132;
    for (const y of [SHEET.y - 15, SHEET.y + SHEET.h + 15]) {
      const flicker = .92 + .08 * Math.sin(tGlobal * 7 + i * 2.3);
      const lg = ctx.createRadialGradient(x, y, 1, x, y, 34 * flicker);
      lg.addColorStop(0, "rgba(255,205,110,.95)"); lg.addColorStop(.35, "rgba(255,175,70,.38)");
      lg.addColorStop(1, "rgba(255,170,60,0)");
      ctx.fillStyle = lg; ctx.beginPath(); ctx.arc(x, y, 34 * flicker, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(20,16,10,.85)"; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.moveTo(x, y + 4); ctx.lineTo(x, y + (y < SHEET.y ? 13 : -13) * -1 + (y < SHEET.y ? 0 : 0)); ctx.stroke();
      const lamp = ctx.createRadialGradient(x - 1.5, y - 2, .5, x, y, 6);
      lamp.addColorStop(0, "#fff6dd"); lamp.addColorStop(.6, "#ffcf7d"); lamp.addColorStop(1, "#e08a2e");
      ctx.fillStyle = lamp; ctx.beginPath(); ctx.ellipse(x, y, 4.6, 6, 0, 0, 7); ctx.fill();
      ctx.strokeStyle = "rgba(120,60,10,.7)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.ellipse(x, y, 4.6, 6, 0, 0, 7); ctx.stroke();
    }
  }
}
function drawSheet() {
  // dark timber boards framing the ice, lantern light pooling on them
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,.65)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 10;
  const wood = ctx.createLinearGradient(0, SHEET.y - 12, 0, SHEET.y + SHEET.h + 12);
  wood.addColorStop(0, "#4a3220"); wood.addColorStop(.5, "#5d4028"); wood.addColorStop(1, "#38261a");
  roundRect(SHEET.x - 11, SHEET.y - 11, SHEET.w + 22, SHEET.h + 22, 22); ctx.fillStyle = wood; ctx.fill();
  ctx.restore();
  ctx.save(); roundRect(SHEET.x - 11, SHEET.y - 11, SHEET.w + 22, SHEET.h + 22, 22); ctx.clip();
  const grain = seeded(99);
  ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const y = SHEET.y - 11 + grain() * (SHEET.h + 22);
    ctx.beginPath(); ctx.moveTo(SHEET.x - 11, y);
    ctx.bezierCurveTo(SHEET.x + 380, y + (grain() - .5) * 5, SHEET.x + 780, y + (grain() - .5) * 5, SHEET.x + SHEET.w + 11, y);
    ctx.stroke();
  }
  ctx.restore();
  roundRect(SHEET.x - 11, SHEET.y - 11, SHEET.w + 22, SHEET.h + 22, 22);
  ctx.strokeStyle = "rgba(255,205,140,.35)"; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.save(); roundRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 16); ctx.clip();
  ctx.drawImage(iceTex, SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  // lantern reflections smeared across the polished ice
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 9; i++) {
    const x = 110 + i * 132;
    for (const edge of [SHEET.y, SHEET.y + SHEET.h]) {
      const dir = edge === SHEET.y ? 1 : -1;
      const refl = ctx.createLinearGradient(x, edge, x, edge + dir * 58);
      refl.addColorStop(0, "rgba(255,190,95,.075)"); refl.addColorStop(1, "rgba(255,190,95,0)");
      ctx.fillStyle = refl;
      ctx.beginPath();
      ctx.moveTo(x - 5, edge); ctx.lineTo(x + 5, edge);
      ctx.lineTo(x + 12, edge + dir * 58); ctx.lineTo(x - 12, edge + dir * 58);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
  const ringCols = [["#3d84c6", "#1d4e7e"], ["#ffffff", "#dbe9f5"], ["#e85a50", "#b02a24"], ["#ffffff", "#e3eef8"]];
  HOUSE.r.forEach((r, i) => {
    const rg = ctx.createRadialGradient(HOUSE.x - r * .35, HOUSE.y - r * .4, r * .1, HOUSE.x, HOUSE.y, r);
    rg.addColorStop(0, ringCols[i][0]); rg.addColorStop(1, ringCols[i][1]);
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r, 0, 7);
    ctx.fillStyle = rg; ctx.fill();
    ctx.strokeStyle = "rgba(20,50,90,.4)"; ctx.lineWidth = 1.4; ctx.stroke();
    ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, r - 2.5, Math.PI * 1.05, Math.PI * 1.75);
    ctx.strokeStyle = "rgba(255,255,255,.35)"; ctx.lineWidth = 2.4; ctx.stroke();
  });
  ctx.beginPath(); ctx.arc(HOUSE.x, HOUSE.y, 4.5, 0, 7); ctx.fillStyle = "#173a5e"; ctx.fill();
  ctx.strokeStyle = "rgba(23,58,94,.5)"; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(SHEET.x + 14, HOUSE.y); ctx.lineTo(SHEET.x + SHEET.w - 14, HOUSE.y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(HOUSE.x, SHEET.y + 8); ctx.lineTo(HOUSE.x, SHEET.y + SHEET.h - 8); ctx.stroke();
  ctx.strokeStyle = "#d64541"; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(HOG_X, SHEET.y + 6); ctx.lineTo(HOG_X, SHEET.y + SHEET.h - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(BACK_X, SHEET.y + 6); ctx.lineTo(BACK_X, SHEET.y + SHEET.h - 6); ctx.stroke();
  ctx.fillStyle = "rgba(23,58,94,.72)"; ctx.font = "700 11px system-ui"; ctx.textAlign = "center";
  ctx.fillText("HOG LINE", HOG_X, SHEET.y + 20);
  ctx.fillText("BACK LINE", BACK_X, SHEET.y + 20);
  ctx.fillText("THE HOUSE", HOUSE.x, HOUSE.y + HOUSE.r[0] + 24);
  // hack
  ctx.fillStyle = "#173a5e"; roundRect(HACK.x - 26, HACK.y - 5, 34, 10, 4); ctx.fill();
  ctx.fillText("HACK", HACK.x - 9, HACK.y + 30);
  // frost creeping in from the edges, and a soft inner shadow for depth
  const frost = seeded(31337);
  for (let i = 0; i < 240; i++) {
    const edge = frost(), along = frost();
    const x = edge < .5 ? SHEET.x + along * SHEET.w : SHEET.x + (edge < .75 ? frost() * 26 : SHEET.w - frost() * 26);
    const y = edge < .5 ? SHEET.y + (edge < .25 ? frost() * 22 : SHEET.h - frost() * 22) : SHEET.y + along * SHEET.h;
    ctx.fillStyle = `rgba(255,255,255,${.25 + frost() * .5})`;
    ctx.beginPath(); ctx.arc(x, y, .8 + frost() * 2.6, 0, 7); ctx.fill();
  }
  const inner = ctx.createLinearGradient(0, SHEET.y, 0, SHEET.y + SHEET.h);
  inner.addColorStop(0, "rgba(30,70,120,.20)"); inner.addColorStop(.12, "rgba(30,70,120,0)");
  inner.addColorStop(.88, "rgba(30,70,120,0)"); inner.addColorStop(1, "rgba(30,70,120,.24)");
  ctx.fillStyle = inner; ctx.fillRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h);
  ctx.restore();
  roundRect(SHEET.x, SHEET.y, SHEET.w, SHEET.h, 16);
  ctx.strokeStyle = "rgba(160,210,250,.65)"; ctx.lineWidth = 2; ctx.stroke();
}
function drawTrails() {
  ctx.save();
  for (const tr of trails) {
    if (tr.pts.length > 1) {
      const a = tr.pts[0], b = tr.pts[tr.pts.length - 1];
      const grad = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
      if (tr.team === 0) {          // Ember: coal red melting into lantern gold
        grad.addColorStop(0, "rgba(230,55,30,.16)"); grad.addColorStop(.55, "rgba(250,110,45,.62)");
        grad.addColorStop(1, "rgba(255,190,80,.95)");
      } else {                      // Frost: deep teal brightening to aurora cyan
        grad.addColorStop(0, "rgba(8,130,145,.16)"); grad.addColorStop(.55, "rgba(20,195,190,.60)");
        grad.addColorStop(1, "rgba(110,245,225,.95)");
      }
      for (const [wdt, alpha] of [[19, .20], [11, .55], [4.5, .95]]) {
        ctx.beginPath(); tr.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
        ctx.globalAlpha = alpha; ctx.strokeStyle = grad;
        ctx.lineWidth = wdt; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
      }
      ctx.globalAlpha = 1;
      ctx.beginPath(); tr.pts.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 1.6; ctx.stroke();
      const spark = seeded(tr.pts.length * 7 + tr.team * 131);
      for (let i = 2; i < tr.pts.length; i += 2) {       // ice crystals glittering in the trail
        const p = tr.pts[i], tw = .3 + .7 * Math.abs(Math.sin(tGlobal * 3 + i * 1.7));
        ctx.fillStyle = `rgba(255,255,255,${.75 * tw})`;
        const sx = p.x + (spark() - .5) * 15, sy = p.y + (spark() - .5) * 15;
        ctx.fillRect(sx, sy, 2, 2);
      }
    }
    for (const seg of tr.sweptSegs || []) {
      if (seg.length < 2) continue;
      // The brush trail: a polished white lane about one stone wide,
      // feathering into the ice at its edges and where sweeping began.
      const lane = [[STONE_R * 2 + 6, .16], [STONE_R * 2 - 4, .30],
                    [STONE_R * 1.35, .48], [STONE_R * .8, .66]];
      const chunks = 14;
      for (let c = 0; c < chunks; c++) {
        const i0 = Math.floor(seg.length * c / chunks);
        const i1 = Math.max(i0 + 1, Math.floor(seg.length * (c + 1) / chunks));
        const fade = Math.min(1, (c + 1) / 3);          // ramp in over the first stretch
        for (const [wdt, alpha] of lane) {
          ctx.beginPath();
          for (let i = i0; i <= Math.min(i1, seg.length - 1); i++)
            i === i0 ? ctx.moveTo(seg[i].x, seg[i].y) : ctx.lineTo(seg[i].x, seg[i].y);
          ctx.strokeStyle = `rgba(252,254,255,${alpha * fade})`;
          ctx.lineWidth = wdt; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke();
        }
      }
    }
  }
  ctx.restore();
}
function drawStone(s, ghost) {
  const T = TEAMS[s.team];
  ctx.save(); if (ghost) ctx.globalAlpha = .92;
  // contact shadow + a smeared reflection on the polished ice
  ctx.beginPath(); ctx.ellipse(s.x + 3, s.y + 7, STONE_R + 2, STONE_R * .8, 0, 0, 7);
  ctx.fillStyle = "rgba(18,45,85,.34)"; ctx.fill();
  ctx.save(); ctx.globalCompositeOperation = "lighter";
  const refl = ctx.createRadialGradient(s.x, s.y + STONE_R + 6, 2, s.x, s.y + STONE_R + 6, STONE_R + 8);
  refl.addColorStop(0, T.glow); refl.addColorStop(1, "rgba(255,255,255,0)");
  ctx.globalAlpha = .35; ctx.fillStyle = refl;
  ctx.beginPath(); ctx.ellipse(s.x, s.y + STONE_R + 6, STONE_R + 6, 9, 0, 0, 7); ctx.fill();
  ctx.restore();
  const g = ctx.createRadialGradient(s.x - 6, s.y - 8, 3, s.x, s.y, STONE_R + 2);
  g.addColorStop(0, "#ffffff"); g.addColorStop(.4, "#d7e1ec"); g.addColorStop(.78, "#9db2c6"); g.addColorStop(1, "#6d849c");
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.clip();
  const granite = seeded(2024 + s.team * 77);            // speckled granite body
  for (let i = 0; i < 90; i++) {
    const gx = s.x + (granite() - .5) * STONE_R * 2, gy = s.y + (granite() - .5) * STONE_R * 2;
    ctx.fillStyle = granite() < .5 ? "rgba(60,80,105,.35)" : "rgba(255,255,255,.5)";
    ctx.fillRect(gx, gy, 1.4, 1.4);
  }
  ctx.restore();
  ctx.strokeStyle = "rgba(30,55,85,.6)"; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R, 0, 7); ctx.stroke();
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R - 2, Math.PI * 1.02, Math.PI * 1.72);   // bevel light
  ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2.6; ctx.stroke();
  const cap = ctx.createRadialGradient(s.x - 4, s.y - 5, 2, s.x, s.y, STONE_R * .78);
  cap.addColorStop(0, T.light); cap.addColorStop(.45, T.main); cap.addColorStop(1, T.dark);
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R * .72, 0, 7); ctx.fillStyle = cap; ctx.fill();
  ctx.strokeStyle = T.dark; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R * .72, 0, 7); ctx.stroke();
  const a = (s.spinAngle || 0);
  ctx.save(); ctx.translate(s.x, s.y); ctx.rotate(a);
  ctx.fillStyle = "rgba(0,0,0,.28)"; roundRect(-9, -1.6, 18, 6.8, 3.4); ctx.fill();  // handle shadow
  const handle = ctx.createLinearGradient(0, -4, 0, 4);
  handle.addColorStop(0, T.light); handle.addColorStop(.5, T.dark); handle.addColorStop(1, "#1c2430");
  roundRect(-9, -3.4, 18, 6.8, 3.4); ctx.fillStyle = handle; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 3.6, 0, 7); ctx.fillStyle = T.light; ctx.fill();
  ctx.beginPath(); ctx.arc(-1.2, -1.2, 1.4, 0, 7); ctx.fillStyle = "rgba(255,255,255,.95)"; ctx.fill();
  ctx.restore();
  if (shotStone(s.team) === s && countingTeam() === s.team) {
    ctx.beginPath(); ctx.arc(s.x, s.y, STONE_R + 5 + Math.sin(tGlobal * 4) * 1.6, 0, 7);
    ctx.strokeStyle = "#ffcf5e"; ctx.lineWidth = 2.6; ctx.setLineDash([6, 5]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
}
function drawWaitingStones() {
  // Every stone of both teams is accounted for: the ones not yet thrown
  // wait in a rack down the left edge (Frost above, Ember below).
  for (let team = 0; team < 2; team++) {
    let waiting = STONES_PER_END - thrown[team];
    if ((phase === "aim" || phase === "aiwait") && turn === team) waiting -= 1;  // that one is at the hack
    for (let i = 0; i < waiting; i++) {
      const y = team === 1 ? SHEET.y + 34 + i * 40 : SHEET.y + SHEET.h - 34 - i * 40;
      drawStone({ x: SHEET.x + 30, y, team, spinAngle: .7 + i * .5 }, false);
    }
  }
}
function drawAim() {
  if (phase !== "aim" || turn !== 0) return;
  const s = { x: HACK.x, y: HACK.y, team: 0, spinAngle: curlDir * .6 };
  // predicted curl path (same physics, no collisions)
  let x = HACK.x, y = HACK.y, vx = Math.cos(aimAngle) * aimPower, vy = Math.sin(aimAngle) * aimPower;
  ctx.fillStyle = "rgba(255,180,84,.95)";
  for (let i = 0; i < 240; i++) {
    const sp = Math.hypot(vx, vy); if (sp < 4) break;
    const px = -vy / sp, py = vx / sp;
    const cs = curlDir * 15.5 * Math.min(1, sp / 260) * (sp < 60 ? 1.7 : 1);
    vx += px * cs / 60; vy += py * cs / 60;
    const nsp = Math.max(0, sp - FRICTION / 60); vx *= nsp / sp; vy *= nsp / sp;
    x += vx / 60; y += vy / 60;
    if (i % 7 === 0) { ctx.beginPath(); ctx.arc(x, y, 3.1, 0, 7); ctx.fill(); }
    if (x > BACK_X) break;
  }
  ctx.beginPath(); ctx.arc(x, y, STONE_R, 0, 7);
  ctx.strokeStyle = "rgba(255,180,84,.9)"; ctx.lineWidth = 2.4; ctx.setLineDash([5, 5]); ctx.stroke(); ctx.setLineDash([]);
  drawStone(s, true);
  // power meter
  const pct = (aimPower - 150) / (520 - 150);
  roundRect(HACK.x - 62, HACK.y + 44, 124, 13, 6); ctx.fillStyle = "rgba(8,28,50,.78)"; ctx.fill();
  roundRect(HACK.x - 62, HACK.y + 44, 124 * Math.max(0, Math.min(1, pct)), 13, 6);
  ctx.fillStyle = pct < .55 ? "#2fd4c4" : pct < .8 ? "#ffb454" : "#ff6a4d"; ctx.fill();
  ctx.fillStyle = "#173a5e"; ctx.font = "800 11px system-ui"; ctx.textAlign = "center";
  ctx.fillText("WEIGHT " + Math.round(pct * 100) + "%", HACK.x, HACK.y + 72);
}
function drawBroom(s) {
  const sp = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sp, uy = s.vy / sp;
  const bx = s.x + ux * 34, by = s.y + uy * 34 + Math.sin(tGlobal * 26) * 7;
  ctx.save(); ctx.translate(bx, by); ctx.rotate(Math.atan2(uy, ux) + Math.PI / 2);
  ctx.strokeStyle = "#8a5a2b"; ctx.lineWidth = 4; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(26, -30); ctx.stroke();
  roundRect(-17, -5, 34, 10, 4); ctx.fillStyle = "#ffb454"; ctx.fill();
  ctx.strokeStyle = "rgba(255,240,210,.9)"; ctx.lineWidth = 1.6;
  for (let i = -14; i <= 14; i += 4) { ctx.beginPath(); ctx.moveTo(i, 4); ctx.lineTo(i + Math.sin(tGlobal * 26) * 3, 12); ctx.stroke(); }
  ctx.restore();
}

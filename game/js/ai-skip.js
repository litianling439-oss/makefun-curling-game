"use strict";
/* The Frost skip: plans each shot by simulating candidate calls
   (draw, guard, takeout, freeze, draw behind cover) on a clone of the
   sheet with the same curl, friction and collision physics, then plays
   the call whose resulting position scores best. Difficulty sets how
   many candidates it weighs and how much execution error it adds. */

function simulateShotOutcome(angle, power, curl) {
  const sim = stones.map(s => ({ x: s.x, y: s.y, vx: 0, vy: 0, team: s.team, curl: 0, touched: true }));
  const thrownStone = {
    x: HACK.x, y: HACK.y, vx: Math.cos(angle) * power, vy: Math.sin(angle) * power,
    team: 1, curl, touched: false,
  };
  sim.push(thrownStone);
  const dt = 1 / 60;
  for (let step = 0; step < 60 * 14; step++) {
    let anyMoving = false;
    for (const s of sim) {
      const sp = Math.hypot(s.vx, s.vy);
      if (sp <= 2.5) { s.vx = 0; s.vy = 0; continue; }
      anyMoving = true;
      const sweepingNow = s === thrownStone && sp < 150 && s.x < HOUSE.x - 60;
      const drag = sweepingNow ? FRICTION * .42 : FRICTION;
      const curlAcc = sweepingNow ? 15.5 * .3 : 15.5;
      const px = -s.vy / sp, py = s.vx / sp;
      const curlScale = s.curl * curlAcc * Math.min(1, sp / 260) * (sp < 60 ? 1.7 : 1);
      s.vx += px * curlScale * dt; s.vy += py * curlScale * dt;
      const nsp = Math.max(0, sp - drag * dt);
      s.vx *= nsp / sp; s.vy *= nsp / sp;
      s.x += s.vx * dt; s.y += s.vy * dt;
    }
    for (let i = 0; i < sim.length; i++) for (let j = i + 1; j < sim.length; j++) {
      const a = sim[i], b = sim[j];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy);
      if (d === 0 || d >= STONE_R * 2) continue;
      const nx = dx / d, ny = dy / d, overlap = STONE_R * 2 - d;
      a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
      b.x += nx * overlap / 2; b.y += ny * overlap / 2;
      const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
      if (rel > 0) {
        const imp = rel * .94;
        a.vx -= imp * nx; a.vy -= imp * ny; b.vx += imp * nx; b.vy += imp * ny;
        a.touched = b.touched = true;
      }
    }
    if (!anyMoving) break;
  }
  const alive = sim.filter(s =>
    s.x <= BACK_X + 26 && s.y >= SHEET.y - 6 && s.y <= SHEET.y + SHEET.h + 6 && s.x >= SHEET.x - 10 &&
    !(s === thrownStone && s.x < HOG_X && !s.touched));
  return alive;
}

function evaluatePositionForFrost(sim) {
  // Points Frost would score if the end stopped now, plus small bonuses
  // for shot stone, guards on the centre line and stones in the house.
  const inH = s => Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y) <= HOUSE.r[0] + STONE_R;
  const dist = s => Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y);
  const best = [1e9, 1e9];
  for (const s of sim) if (inH(s)) best[s.team] = Math.min(best[s.team], dist(s));
  let value = 0;
  if (best[1] < best[0]) {
    const pts = sim.filter(s => s.team === 1 && inH(s) && dist(s) < best[0]).length;
    value += pts * 10 + Math.max(0, 4 - best[1] / 30);
  } else if (best[0] < best[1]) {
    const pts = sim.filter(s => s.team === 0 && inH(s) && dist(s) < best[1]).length;
    value -= pts * 10 + Math.max(0, 4 - best[0] / 30);
  }
  for (const s of sim) {
    if (inH(s)) value += s.team === 1 ? .7 : -.7;
    const isGuard = s.x > HOG_X && s.x < HOUSE.x - HOUSE.r[0] && Math.abs(s.y - HOUSE.y) < 56;
    if (isGuard) value += s.team === 1 ? 1.6 : -1.6;
  }
  return value;
}

function candidateCallsForFrost() {
  const mine = shotStone(1), foe = shotStone(0), calls = [];
  const add = (call, tx, ty, power) => calls.push({ call, tx, ty, power });
  add("draw to the button", HOUSE.x, HOUSE.y, 308);
  add("draw to the four-foot", HOUSE.x - 18, HOUSE.y + 20, 302);
  add("draw to the four-foot", HOUSE.x - 18, HOUSE.y - 20, 302);
  add("guard in front of the house", HOUSE.x - 196, HOUSE.y - 30, 274);
  add("guard in front of the house", HOUSE.x - 196, HOUSE.y + 30, 274);
  add("centre guard", HOUSE.x - 210, HOUSE.y, 268);
  if (foe) {
    add("takeout on your shot stone", foe.x, foe.y, 468);
    add("hit and roll", foe.x, foe.y + 14, 452);
    add("freeze onto your shot stone", foe.x - STONE_R * 2, foe.y, 300);
  }
  if (mine) add("draw in behind cover", HOUSE.x + 26, HOUSE.y + (mine.y < HOUSE.y ? 44 : -44), 316);
  return calls;
}

function chooseFrostShotBySimulation() {
  const curlCompensation = power => power > 420 ? .018 : power < 290 ? .07 : .105;
  const candidates = [];
  for (const c of candidateCallsForFrost())
    for (const curl of [1, -1])
      for (const powerDelta of frostLevel === 2 ? [-10, 0, 10] : [0]) {
        const power = c.power + powerDelta;
        const angle = Math.atan2(c.ty - HACK.y, c.tx - HACK.x) - curl * curlCompensation(power);
        const value = evaluatePositionForFrost(simulateShotOutcome(angle, power, curl));
        candidates.push({ ...c, angle, power, curl, value });
      }
  candidates.sort((a, b) => b.value - a.value);
  // Rookie sometimes plays a lesser call; Skip always plays the best found.
  const pickFrom = frostLevel === 0 ? Math.min(6, candidates.length) : frostLevel === 1 ? 2 : 1;
  return candidates[Math.floor(Math.random() * pickFrom)];
}

function aiThrow() {
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;
  const errorScale = [2.6, 1, .45][frostLevel];
  const shot = chooseFrostShotBySimulation();
  const angle = shot.angle + gauss() * .011 * errorScale;
  const power = shot.power + gauss() * 13 * errorScale;
  say("Frost skip calls: " + shot.call, "", 1.7);
  throwStone(1, angle, power, shot.curl);
}

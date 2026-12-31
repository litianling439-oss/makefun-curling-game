"use strict";
/* Stone physics: curl, friction, collisions, sweeping, end scoring. */
function stepPhysics(dt) {
  let anyMoving = false;
  for (const s of stones) {
    const sp = Math.hypot(s.vx, s.vy);
    if (sp <= 0) continue;
    anyMoving = true;
    const isThrown = s === movingStone;
    const sweepingNow = isThrown && ((turn === 0 && sweeping && sweepHeat > 0) ||
      (turn === 1 && sp < 150 && s.x < HOUSE.x - 60 && Math.random() < .9));
    let drag = FRICTION, curlAcc = 15.5;
    if (sweepingNow) {
      drag *= .42; curlAcc *= .3;
      if (turn === 0) sweepHeat = Math.max(0, sweepHeat - dt * .34);
      spawnSpray(s);
      const tr = trails[trails.length - 1];
      if (tr && isThrown) {
        // Lane points sit on the stone's centreline so the white lane and
        // the coloured trail share exactly the same path. A fresh segment
        // starts each time sweeping resumes, so gaps stay gaps.
        if (!tr.sweepingWas) tr.sweptSegs.push([]);
        const seg = tr.sweptSegs[tr.sweptSegs.length - 1];
        if (!seg.length || Math.hypot(s.x - seg[seg.length - 1].x, s.y - seg[seg.length - 1].y) > 6)
          seg.push({ x: s.x, y: s.y });
        tr.sweepingWas = true;
      }
    } else if (isThrown) {
      const tr = trails[trails.length - 1];
      if (tr) tr.sweepingWas = false;
    }
    const px = -s.vy / sp, py = s.vx / sp;               // perpendicular, for curl
    const curlScale = s.curl * curlAcc * Math.min(1, sp / 260) * (sp < 60 ? 1.7 : 1);
    s.vx += px * curlScale * dt; s.vy += py * curlScale * dt;
    const nsp = Math.max(0, sp - drag * dt);
    if (nsp === 0) { s.vx = 0; s.vy = 0; } else { s.vx *= nsp / sp; s.vy *= nsp / sp; }
    s.x += s.vx * dt; s.y += s.vy * dt;
    if (isThrown) {
      const tr = trails[trails.length - 1];
      if (tr && Math.hypot(s.x - tr.pts[tr.pts.length - 1].x, s.y - tr.pts[tr.pts.length - 1].y) > 7)
        tr.pts.push({ x: s.x, y: s.y });
    }
  }
  for (let i = 0; i < stones.length; i++) for (let j = i + 1; j < stones.length; j++) {
    const a = stones[i], b = stones[j];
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
      if (rel > 26) { clack(rel); shake = Math.min(4, rel / 90); rings.push({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, r: 8, a: .8 }); }
    }
  }
  stones = stones.filter(s => {
    const out = s.x > BACK_X + 26 || s.y < SHEET.y - 6 || s.y > SHEET.y + SHEET.h + 6 || s.x < SHEET.x - 10;
    if (out && Math.hypot(s.vx, s.vy) > 0) say(TEAMS[s.team].name + " stone is out of play", "", 1.4);
    return !out;
  });
  return anyMoving && stones.some(s => Math.hypot(s.vx, s.vy) > 2.5);
}

function finishShot() {
  if (movingStone && stones.includes(movingStone) && movingStone.x < HOG_X && !movingStone.touched) {
    stones = stones.filter(s => s !== movingStone);
    say("Hogged — it never crossed the hog line", "Give it a touch more weight next time.", 2.2);
  }
  movingStone = null; sweeping = false; sweepHeat = Math.min(1, sweepHeat + .45);
  const total = thrown[0] + thrown[1];
  if (total >= STONES_PER_END * 2) return finishEnd();
  turn = thrown[0] <= thrown[1] && hammer === 0 ? 0 : thrown[1] < thrown[0] ? 1 : 1 - turn;
  // strict alternation, non-hammer first:
  turn = (total % 2 === 0) ? 1 - hammer : hammer;
  phase = "aim"; applyShotPreset();
  if (turn === 1) scheduleAI();
  else {
    const c = countingTeam();
    say(c === 0 ? "You're counting — protect it" : c === 1 ? "Frost is counting — answer it" : "Your stone",
        "Shot " + (thrown[0] + 1) + " of " + STONES_PER_END + " · drag, release, then sweep.", 2.0);
  }
}

function finishEnd() {
  const c = countingTeam();
  let pts = 0;
  if (c >= 0) {
    const foeBest = Math.min(...stones.filter(s => s.team !== c && inHouse(s)).map(distToButton), 1e9);
    pts = stones.filter(s => s.team === c && inHouse(s) && distToButton(s) < foeBest).length;
    score[c] += pts; hammer = 1 - c;
  }
  endScores[end - 1] = c >= 0 ? [c === 0 ? pts : 0, c === 1 ? pts : 0] : [0, 0];
  endResult = { team: c, pts };
  phase = "endover";
  if (end >= ENDS) {
    phase = "matchover";
    matchWinner = score[0] === score[1] ? -1 : score[0] > score[1] ? 0 : 1;
    say(matchWinner === -1 ? "A dead heat under the lanterns" :
        matchWinner === 0 ? "🏆 Ember takes the match " + score[0] + "–" + score[1] :
                            "Frost takes the match " + score[1] + "–" + score[0],
        "Press New match to play again.", 99);
    if (matchWinner === 0) celebrateVictory();
    else { beep(523, .5, "sine", .09); setTimeout(() => beep(784, .7, "sine", .09), 180); }
  } else {
    say(c < 0 ? "Blank end — hammer stays with " + TEAMS[hammer].name :
        TEAMS[c].name + " scores " + pts + (pts === 1 ? " point" : " points"),
        "End " + end + " of " + ENDS + " done · " + TEAMS[hammer].name + " has the hammer next. Click the ice to continue.", 99);
  }
}


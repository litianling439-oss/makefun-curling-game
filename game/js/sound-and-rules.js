"use strict";
/* Synth sound, scoring rules, shot presets and throwing. */
function beep(freq, dur, type, gain, slideTo) {
  if (!soundOn) return;
  try {
    audio = audio || new (window.AudioContext || window.webkitAudioContext)();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type || "sine"; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(gain || .08, t);
    g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + dur);
  } catch (e) { /* audio is decoration */ }
}
const clack = v => { beep(190 + v * .5, .09, "triangle", Math.min(.22, .04 + v / 900)); beep(1240, .045, "square", .025); };
const whoosh = () => beep(320, .35, "sine", .05, 90);

function say(main, sub, secs) { banner = main; bannerSub = sub || ""; bannerUntil = tGlobal + (secs || 2.6); }
function distToButton(s) { return Math.hypot(s.x - HOUSE.x, s.y - HOUSE.y); }
function inHouse(s) { return distToButton(s) <= HOUSE.r[0] + STONE_R; }
function shotStone(team) {
  let best = null;
  for (const s of stones) if (s.team === team && inHouse(s) && (!best || distToButton(s) < distToButton(best))) best = s;
  return best;
}
function countingTeam() {
  let best = [1e9, 1e9];
  for (const s of stones) if (inHouse(s)) best[s.team] = Math.min(best[s.team], distToButton(s));
  if (best[0] === best[1]) return -1;
  return best[0] < best[1] ? 0 : 1;
}

function resetMatch() {
  score = [0, 0]; end = 1; hammer = 1; matchWinner = null; shotLog = []; endScores = [];
  startEnd();
  say("End 1 — Frost holds the hammer", "Drag from your stone toward the house and release. Sweep to carry it farther.");
}
function startEnd() {
  stones = []; trails = []; particles = []; rings = [];
  thrown = [0, 0]; turn = 1 - hammer; phase = "aim"; endResult = null;
  sweepHeat = 1; applyShotPreset();
  if (turn === 1) scheduleAI();
}
function scheduleAI() { phase = "aiwait"; aiTimer = 1.15; }

function applyShotPreset() {
  const foe = shotStone(1 - turn);
  if (shotType === "takeout" && foe) {
    // hit weight curls far less, so only a whisper of compensation
    aimAngle = Math.atan2(foe.y - HACK.y, foe.x - HACK.x) - curlDir * 0.018; aimPower = 472;
  } else if (shotType === "freeze" && foe) {
    // draw weight that stops touching the foe's shot stone, stealing its cover
    aimAngle = Math.atan2(foe.y - HACK.y, (foe.x - STONE_R * 2) - HACK.x) - curlDir * 0.10; aimPower = 300;
  } else if (shotType === "guard") {
    aimAngle = Math.atan2((HOUSE.y - 34) - HACK.y, (HOUSE.x - 196) - HACK.x) - curlDir * 0.07; aimPower = 272;
  } else {
    aimAngle = Math.atan2(HOUSE.y - HACK.y, HOUSE.x - HACK.x) - curlDir * 0.105; aimPower = 308;
  }
}

function throwStone(team, angle, power, curl) {
  const s = {
    x: HACK.x, y: HACK.y, vx: Math.cos(angle) * power, vy: Math.sin(angle) * power,
    team, curl, spin: curl * 2.4, moving: true, touched: false, id: Math.random(),
  };
  stones.push(s); movingStone = s; phase = "moving"; thrown[team]++;
  trails.push({ team, pts: [{ x: s.x, y: s.y }], sweptSegs: [], sweepingWas: false });
  whoosh();
  return s;
}

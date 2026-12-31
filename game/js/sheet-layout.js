"use strict";
/* Sheet layout, match state and the ice texture. */
const cv = document.getElementById("cv"), ctx = cv.getContext("2d");
const W = 1280;
let H = 480;   // grows on taller screens so the sheet fills a normal display
/* Viewport: the canvas fills the real screen and the world is scaled to
   fit, centred, at devicePixelRatio sharpness. Screenshot scenes (?scene=)
   use the same layout at dpr 1, so a 1280x720 capture shows the full game. */
const SHOT_MODE = new URLSearchParams(location.search).has("scene");
if (SHOT_MODE) document.body.classList.add("shot");
let view = { scale: 1, ox: 0, oy: 0, dpr: 1, cw: W, ch: H };
function resize() {
  const dpr = SHOT_MODE ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const cw = window.innerWidth, ch = window.innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  const scale = Math.min(cw / W, ch / H);
  view = { scale, ox: (cw - W * scale) / 2, oy: (ch - H * scale) / 2, dpr, cw, ch };
}
window.addEventListener("resize", resize);
const SHEET = { x: 64, y: 84, w: 1152, h: 316 };
const HOUSE = { x: 1016, y: 242, r: [116, 78, 40, 15] };
const HACK = { x: 168, y: 242 };
function layout() {
  // Fit the world to the screen's shape: on a 16:9 display the world is
  // 1280x720, so the sheet itself gets taller instead of floating in a band.
  H = Math.round(Math.max(480, Math.min(760, W * view.ch / Math.max(1, view.cw))));
  SHEET.y = 104; SHEET.h = H - 208;
  HOUSE.y = HACK.y = SHEET.y + SHEET.h / 2;
  const r = Math.min(132, SHEET.h * .40);
  HOUSE.r = [r, r * .67, r * .345, r * .13];
}
const _resize = resize;
resize = function () {
  _resize(); layout();
  view.scale = Math.min(view.cw / W, view.ch / H);
  view.ox = (view.cw - W * view.scale) / 2;
  view.oy = (view.ch - H * view.scale) / 2;
};
resize();
const HOG_X = 452, BACK_X = 1146, STONE_R = 17;
const FRICTION = 56;                 // px/s^2 of ice drag
const TEAMS = [
  { name: "EMBER", short: "You",  main: "#ff6a4d", dark: "#b2341c", light: "#ffc4b2", glow: "rgba(255,106,77,.55)" },
  { name: "FROST", short: "Skip", main: "#2fd4c4", dark: "#117a70", light: "#b8fff6", glow: "rgba(47,212,196,.55)" },
];
const ENDS = 4, STONES_PER_END = 4;

let stones = [], trails = [], particles = [], rings = [];
let score = [0, 0], end = 1, hammer = 1, thrown = [0, 0], turn = 0;
let endScores = [];            // per-end points, for the curling scoreboard
let frostLevel = 1;            // 0 Rookie, 1 Club, 2 Skip — AI accuracy and planning
let phase = "aim";                   // aim | moving | aiwait | endover | matchover
let aimAngle = 0, aimPower = 312, curlDir = 1, shotType = "draw";
let dragging = null, sweeping = false, sweepHeat = 1, movingStone = null;
let banner = "", bannerSub = "", bannerUntil = 0, lastTime = performance.now();
let aiTimer = 0, soundOn = true, audio = null, shake = 0, tGlobal = 0;
let endResult = null, matchWinner = null, shotLog = [], confetti = [], victoryAt = 0;

function seeded(n) { let s = n; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
const iceTex = (() => {
  const c = document.createElement("canvas"); c.width = 1152; c.height = 560;
  const g = c.getContext("2d"), rnd = seeded(20261228);
  const grad = g.createLinearGradient(0, 0, 300, 560);
  grad.addColorStop(0, "#d7ebfa"); grad.addColorStop(.45, "#f4faff");
  grad.addColorStop(.75, "#e2f0fc"); grad.addColorStop(1, "#cfe5f7");
  g.fillStyle = grad; g.fillRect(0, 0, 1152, 560);
  for (let i = 0; i < 34; i++) {                         // deep blue ice patches
    const x = rnd() * 1152, y = rnd() * 560, r = 60 + rnd() * 190;
    const p = g.createRadialGradient(x, y, 4, x, y, r);
    p.addColorStop(0, `rgba(120,180,230,${.05 + rnd() * .10})`); p.addColorStop(1, "rgba(120,180,230,0)");
    g.fillStyle = p; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  for (let i = 0; i < 9000; i++) {                       // pebble: the grip of real ice
    g.fillStyle = `rgba(${130 + rnd() * 90 | 0},${180 + rnd() * 60 | 0},238,${.10 + rnd() * .24})`;
    g.beginPath(); g.arc(rnd() * 1152, rnd() * 560, .6 + rnd() * 1.8, 0, 7); g.fill();
  }
  for (let i = 0; i < 26; i++) {                         // hairline cracks
    g.strokeStyle = `rgba(150,195,235,${.18 + rnd() * .22})`; g.lineWidth = 1;
    let x = rnd() * 1152, y = rnd() * 560;
    g.beginPath(); g.moveTo(x, y);
    for (let k = 0; k < 5; k++) { x += (rnd() - .3) * 70; y += (rnd() - .5) * 34; g.lineTo(x, y); }
    g.stroke();
  }
  for (let i = 0; i < 70; i++) {                         // skate scratches
    g.strokeStyle = `rgba(255,255,255,${.14 + rnd() * .28})`; g.lineWidth = 1;
    const x = rnd() * 1152, y = rnd() * 560, a = rnd() * Math.PI, l = 24 + rnd() * 110;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l * .22); g.stroke();
  }
  const sheen = g.createLinearGradient(0, 0, 1152, 560); // polished gloss sweep
  sheen.addColorStop(.32, "rgba(255,255,255,0)"); sheen.addColorStop(.5, "rgba(255,255,255,.20)");
  sheen.addColorStop(.68, "rgba(255,255,255,0)");
  g.fillStyle = sheen; g.fillRect(0, 0, 1152, 560);
  return c;
})();

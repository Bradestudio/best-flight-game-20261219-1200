// WING POST — boot, keyboard + mouse input, loop, deterministic screenshot staging.
import { newFlight, stepFlight } from './wing-cargo-physics.js';
import { drawScene, W, H } from './chase-view-renderer.js';
const canvas = document.getElementById('game');
canvas.width = W; canvas.height = H;
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const keys = {};
let mouse = { x: 0, y: 0, active: false };
addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; if (e.key === 'Enter') startOrRestart(); });
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 1.6;
  mouse.y = (0.5 - (e.clientY - r.top) / r.height) * 1.2;
  mouse.active = true;
});
canvas.addEventListener('click', () => startOrRestart());
let game = newFlight(19);
function startOrRestart() {
  if (game.mode === 'title') game.mode = 'flying';
  else if (game.mode === 'landed' || game.mode === 'crashed') { game = newFlight(19 + Math.floor(Math.random() * 900)); game.mode = 'flying'; }
}
// ?shot=title|chase|ring|storm|landed stages fixed scenes of the real engine for screenshots.
function stageShot(name) {
  const g = newFlight(19);
  if (name === 'title') return g;
  g.mode = 'flying';
  if (name === 'chase') { g.route = 1; g.ringIdx = 4; g.ringZ = 0.55; g.x = -0.18; g.y = 0.12; g.bank = -0.34; g.alt = 1480; g.speed = 126; g.hdg = 84; g.delivered = 4; g.score = 850; g.message = 'MEDS 24kg AWAY — RIGHT WING LIGHTER'; g.msgT = 2; }
  if (name === 'ring') { g.route = 2; g.ringIdx = 7; g.ringZ = 0.22; g.x = 0.1; g.y = -0.05; g.bank = 0.22; g.alt = 1120; g.speed = 134; g.hdg = 137; g.delivered = 7; g.score = 1600; g.cargoL = g.cargoL.slice(0, 2); }
  if (name === 'storm') { g.route = 5; g.ringIdx = 16; g.ringZ = 0.42; g.x = 0.28; g.y = 0.2; g.bank = 0.58; g.alt = 860; g.speed = 142; g.hdg = 201; g.delivered = 15; g.score = 3400; g.hull = 72; g.cargoL = g.cargoL.slice(0, 1); g.cargoR = g.cargoR.slice(0, 2); g.message = 'SQUALL GUST — 36 kg RIGHT-HEAVY'; g.msgT = 2; }
  if (name === 'landed') { g.mode = 'landed'; g.route = 5; g.delivered = 17; g.missed = 1; g.hull = 81; g.score = 4050; g.grade = 'POSTMASTER OF THE SQUALL'; }
  return g;
}
const shot = params.get('shot');
if (shot) game = stageShot(shot);
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) {
    stepFlight(game, {
      left: keys['arrowleft'] || keys['a'], right: keys['arrowright'] || keys['d'],
      up: keys['arrowup'], down: keys['arrowdown'],
      throttleUp: keys['w'], throttleDown: keys['s'],
      mouseX: mouse.active ? mouse.x : 0, mouseY: mouse.active ? mouse.y : 0,
    }, dt);
  }
  drawScene(ctx, game, shot ? 12.5 : now / 1000);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// WING POST — chase-view renderer: recognisable island terrain, lit instruments,
// cargo crates visibly strapped to both wings, delivery ring + runway ahead.
import { ROUTES, wingKg, imbalance, selfCheck } from './wing-cargo-physics.js';
export const W = 1280, H = 480;
const SKIES = [
  ['#2b4a7a', '#e88ca0', '#ffd9a0'], ['#1f6fb2', '#7ec8e3', '#dff6ff'], ['#3a2b52', '#c65d3b', '#ffb36b'],
  ['#33424f', '#6b7f8c', '#b8c4c9'], ['#0b1026', '#24365e', '#7d94c4'], ['#26313d', '#54626e', '#e8b04b'],
];
const CHECK = selfCheck();
function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
function txt(c, s, x, y, size, color, align = 'left', weight = 700) {
  c.font = `${weight} ${size}px system-ui, sans-serif`; c.fillStyle = color; c.textAlign = align; c.fillText(s, x, y);
}
function seeded(n) { let s = n >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function drawScene(c, g, time) {
  const sky = SKIES[ROUTES[g.route].sky];
  const grad = c.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, sky[0]); grad.addColorStop(0.55, sky[1]); grad.addColorStop(0.72, sky[2]);
  c.fillStyle = grad; c.fillRect(0, 0, W, H);
  drawSunMoon(c, g); drawClouds(c, g, time); drawTerrain(c, g, time);
  if (g.mode === 'title') { drawPlane(c, 640, 300, -0.12, g, time, 1.25); drawTitle(c, g); return; }
  drawRing(c, g, time);
  const px = 640 + g.x * 300, py = 300 - g.y * 105;
  drawPlane(c, px, py, g.bank, g, time, 1);
  if (g.route >= 3) drawRain(c, time, g.route);
  drawHud(c, g); drawInstruments(c, g); drawCargoPanel(c, g); drawMinimap(c, g);
  if (g.msgT > 0 && g.message) {
    rr(c, 340, 58, 600, 36, 10); c.fillStyle = 'rgba(8,18,32,.82)'; c.fill();
    txt(c, g.message, 640, 82, 19, '#ffd166', 'center');
  }
  if (g.mode === 'landed' || g.mode === 'crashed') drawResult(c, g);
}
function drawSunMoon(c, g) {
  const night = g.route === 4;
  c.beginPath(); c.arc(1060, 92, night ? 30 : 42, 0, 7);
  c.fillStyle = night ? '#f4f1de' : '#fff3b0'; c.fill();
  c.beginPath(); c.arc(1060, 92, night ? 52 : 78, 0, 7);
  c.fillStyle = night ? 'rgba(244,241,222,.14)' : 'rgba(255,220,130,.25)'; c.fill();
  if (night) { const r = seeded(9); c.fillStyle = '#fff'; for (let i = 0; i < 90; i++) c.fillRect(r() * W, r() * 210, 2, 2); }
}
function drawClouds(c, g, time) {
  const r = seeded(40 + g.route);
  for (let i = 0; i < 16; i++) {
    const cx = ((r() * 1500 - time * (14 + i * 3)) % 1500 + 1500) % 1500 - 110;
    const cy = 30 + r() * 190, s = 0.6 + r() * 1.5;
    c.fillStyle = g.route >= 3 ? 'rgba(40,50,60,.55)' : 'rgba(255,255,255,.78)';
    for (const [dx, dy, rad] of [[0, 0, 34], [36, 6, 26], [-38, 8, 24], [8, -14, 24]]) {
      c.beginPath(); c.ellipse(cx + dx * s, cy + dy * s, rad * s, rad * 0.52 * s, 0, 0, 7); c.fill();
    }
  }
}
function drawTerrain(c, g, time) {
  const horizon = 318 - g.y * 26;
  // sea
  const sea = c.createLinearGradient(0, horizon, 0, H);
  sea.addColorStop(0, g.route === 4 ? '#12263f' : '#1b7f9e'); sea.addColorStop(1, g.route === 4 ? '#0a1626' : '#0d4d6b');
  c.fillStyle = sea; c.fillRect(0, horizon, W, H - horizon);
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const y = horizon + 8 + ((i * 37 + time * 60) % (H - horizon - 10));
    const x = (i * 173) % W; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + (i % 5) * 9, y); c.stroke();
  }
  // distant volcano + island silhouettes
  c.fillStyle = 'rgba(52,64,84,.85)';
  c.beginPath(); c.moveTo(60, horizon); c.lineTo(230, horizon - 128); c.lineTo(300, horizon - 96); c.lineTo(430, horizon); c.fill();
  c.fillStyle = 'rgba(255,120,60,.9)'; c.beginPath(); c.ellipse(252, horizon - 116, 17, 6, 0, 0, 7); c.fill();
  c.fillStyle = 'rgba(70,92,104,.8)';
  c.beginPath(); c.moveTo(920, horizon); c.lineTo(1030, horizon - 62); c.lineTo(1180, horizon); c.fill();
  // main island ahead: fields, village, lighthouse, runway
  const ix = 640 - g.x * 120, iw = 560;
  c.fillStyle = '#2e7d4f'; c.beginPath(); c.ellipse(ix, horizon + 46, iw / 2, 62, 0, 0, 7); c.fill();
  c.fillStyle = '#57a75a'; c.beginPath(); c.ellipse(ix - 60, horizon + 34, 210, 44, 0, 0, 7); c.fill();
  const r = seeded(77 + g.route);
  const fieldCols = ['#8bc34a', '#d9b44a', '#6aa84f', '#c98f3d', '#7fb069'];
  for (let i = 0; i < 9; i++) {
    c.fillStyle = fieldCols[i % 5];
    const fx = ix - 230 + r() * 420, fy = horizon + 8 + r() * 62;
    c.beginPath(); c.ellipse(fx, fy, 34 + r() * 40, 10 + r() * 8, r() * 0.6, 0, 7); c.fill();
  }
  // runway strip with threshold marks + edge lights
  c.save(); c.translate(ix + 40, horizon + 52); c.transform(1, 0, -0.35, 0.32, 0, 0);
  c.fillStyle = '#3c4148'; c.fillRect(-150, -16, 300, 32);
  c.fillStyle = '#fff'; for (let i = -5; i <= 5; i++) c.fillRect(i * 27 - 7, -2, 15, 4);
  c.restore();
  for (let i = 0; i < 8; i++) {
    c.beginPath(); c.arc(ix - 92 + i * 34, horizon + 66 - i * 4, 3.4, 0, 7);
    c.fillStyle = i % 2 ? '#ffd166' : '#7bf1a8'; c.fill();
  }
  // village houses + lighthouse + palms
  for (let i = 0; i < 8; i++) {
    const hx = ix - 210 + i * 34 + (i % 3) * 7, hy = horizon + 18 + (i % 4) * 9;
    c.fillStyle = '#f2e6cf'; c.fillRect(hx, hy, 17, 12);
    c.fillStyle = '#b6492f'; c.beginPath(); c.moveTo(hx - 2, hy); c.lineTo(hx + 8, hy - 8); c.lineTo(hx + 19, hy); c.fill();
    c.fillStyle = '#ffd166'; c.fillRect(hx + 6, hy + 4, 4, 5);
  }
  const lx = ix + 238, ly = horizon + 26;
  c.fillStyle = '#fff'; c.fillRect(lx, ly - 58, 15, 58);
  c.fillStyle = '#d64545'; c.fillRect(lx, ly - 44, 15, 10); c.fillRect(lx, ly - 24, 15, 10);
  c.beginPath(); c.arc(lx + 7, ly - 64, 7, 0, 7); c.fillStyle = '#ffd166'; c.fill();
  c.fillStyle = 'rgba(255,209,102,.28)';
  c.beginPath(); c.moveTo(lx + 7, ly - 64); c.lineTo(lx - 130, ly - 30); c.lineTo(lx - 130, ly + 4); c.fill();
  for (let i = 0; i < 7; i++) {
    const tx = ix - 250 + i * 76, ty = horizon + 58 + (i % 3) * 8;
    c.strokeStyle = '#6b4a2f'; c.lineWidth = 4; c.beginPath(); c.moveTo(tx, ty); c.quadraticCurveTo(tx + 5, ty - 20, tx + 12, ty - 34); c.stroke();
    c.strokeStyle = '#2e8b57'; c.lineWidth = 3;
    for (let a = 0; a < 5; a++) { c.beginPath(); c.moveTo(tx + 12, ty - 34); c.quadraticCurveTo(tx + 12 + Math.cos(a) * 22, ty - 44, tx + 12 + Math.cos(a) * 34, ty - 30 + a * 3); c.stroke(); }
  }
  txt(c, ROUTES[g.route].island.toUpperCase(), ix, horizon + 112, 17, 'rgba(255,255,255,.92)', 'center');
}
function drawRing(c, g, time) {
  const ring = g.rings[g.ringIdx]; if (!ring) return;
  const scale = 0.35 + (1 - g.ringZ) * 1.5;
  const cx = 640 + ring.x * 300 - g.x * 60, cy = 262 - ring.y * 105;
  const rad = 74 * scale;
  c.save();
  c.shadowColor = ring.side === 'L' ? '#ffd166' : '#4cc9f0'; c.shadowBlur = 26;
  c.lineWidth = Math.max(5, 13 * scale); c.strokeStyle = ring.side === 'L' ? '#ffb703' : '#00b4d8';
  c.beginPath(); c.arc(cx, cy, rad, 0, 7); c.stroke();
  c.lineWidth = 3; c.strokeStyle = '#ffffff'; c.beginPath(); c.arc(cx, cy, rad * 0.82, 0, 7); c.stroke();
  c.restore();
  // chevrons + side label: which wing unloads here
  txt(c, ring.side === 'L' ? '◀ DROP LEFT WING' : 'DROP RIGHT WING ▶', cx, cy - rad - 14, 18, '#ffffff', 'center');
  txt(c, `${Math.round(g.ringZ * 900)} m`, cx, cy + rad + 26, 17, '#ffe9a8', 'center');
  for (let i = 0; i < 4; i++) {
    const a = time * 2 + i * Math.PI / 2;
    c.beginPath(); c.arc(cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, 5, 0, 7);
    c.fillStyle = '#fff'; c.fill();
  }
}
export function drawPlane(c, x, y, bank, g, time, s = 1) {
  c.save(); c.translate(x, y); c.rotate(bank * 0.55); c.scale(s, s);
  // shadow ellipse handled by caller terrain; wings first
  const wingGrad = c.createLinearGradient(-190, 0, 190, 0);
  wingGrad.addColorStop(0, '#c0392b'); wingGrad.addColorStop(0.5, '#e74c3c'); wingGrad.addColorStop(1, '#c0392b');
  c.fillStyle = wingGrad;
  c.beginPath(); c.moveTo(-196, 26); c.lineTo(-30, -6); c.lineTo(30, -6); c.lineTo(196, 26); c.lineTo(188, 44); c.lineTo(28, 16); c.lineTo(-28, 16); c.lineTo(-188, 44); c.fill();
  c.fillStyle = '#f7f3e8'; c.fillRect(-196, 24, 34, 9); c.fillRect(162, 24, 34, 9);
  // cargo crates strapped on each wing, labelled with kg — the mechanic, visible
  drawCrates(c, g.cargoL, -1); drawCrates(c, g.cargoR, 1);
  // fuselage (chase view: tail toward viewer, nose away)
  const body = c.createLinearGradient(0, -64, 0, 58);
  body.addColorStop(0, '#fdf6e3'); body.addColorStop(1, '#e8dcc0');
  c.fillStyle = body; c.beginPath(); c.ellipse(0, 0, 30, 62, 0, 0, 7); c.fill();
  c.fillStyle = '#c0392b'; c.beginPath(); c.ellipse(0, -46, 21, 17, 0, 0, 7); c.fill();
  // cockpit + pilot
  c.fillStyle = '#8ecae6'; c.beginPath(); c.ellipse(0, -16, 17, 24, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(0, -12, 9, 0, 7); c.fillStyle = '#e8b08a'; c.fill();
  c.fillStyle = '#5b3a29'; c.beginPath(); c.arc(0, -16, 9.5, Math.PI, 0); c.fill();
  c.fillStyle = '#222'; c.fillRect(-9, -14, 18, 4); // goggles
  // scarf streaming
  c.strokeStyle = '#ffb703'; c.lineWidth = 6; c.beginPath(); c.moveTo(6, -4);
  c.quadraticCurveTo(26 + Math.sin(time * 9) * 6, 14, 18 + Math.sin(time * 9 + 1) * 8, 34); c.stroke();
  // tailplane + fin
  c.fillStyle = '#c0392b';
  c.beginPath(); c.moveTo(-62, 52); c.lineTo(0, 38); c.lineTo(62, 52); c.lineTo(56, 62); c.lineTo(-56, 62); c.fill();
  c.beginPath(); c.moveTo(0, 34); c.lineTo(0, 66); c.lineTo(15, 62); c.lineTo(8, 40); c.fill();
  txt(c, 'POST', 0, 58, 11, '#ffffff', 'center');
  // prop blur at nose + nav lights
  c.fillStyle = 'rgba(30,30,30,.30)'; c.beginPath(); c.ellipse(0, -62, 52, 9, 0, 0, 7); c.fill();
  c.beginPath(); c.arc(-192, 30, 6, 0, 7); c.fillStyle = '#ff3b30'; c.fill();
  c.beginPath(); c.arc(192, 30, 6, 0, 7); c.fillStyle = '#34c759'; c.fill();
  c.restore();
}
function drawCrates(c, list, side) {
  list.slice(0, 3).forEach((p, i) => {
    const x = side * (72 + i * 44) - 19, y = -2 + i * 7;
    c.fillStyle = '#b07d45'; rr(c, x, y, 38, 30, 3); c.fill();
    c.strokeStyle = '#7c5527'; c.lineWidth = 2; c.strokeRect(x, y, 38, 30);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 38, y + 30); c.moveTo(x + 38, y); c.lineTo(x, y + 30); c.stroke();
    c.fillStyle = '#fff8e6'; c.fillRect(x + 3, y + 10, 32, 12);
    txt(c, `${p.kg}kg`, x + 19, y + 20, 11, '#5b3a1a', 'center');
  });
  if (!list.length) txt(c, 'EMPTY', side * 105, 22, 13, '#ffffff', 'center');
}
function drawRain(c, time, route) {
  c.strokeStyle = 'rgba(200,225,255,.5)'; c.lineWidth = 2;
  const r = seeded(5);
  for (let i = 0; i < 70; i++) {
    const x = (r() * W + time * 260) % W, y = (r() * H + time * 520) % H;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - 9, y + 24); c.stroke();
  }
  if (route >= 5) txt(c, '⚡', 1246, 34, 16, '#ffd166', 'center');
}
function drawHud(c, g) {
  rr(c, 0, 0, W, 50, 0); c.fillStyle = 'rgba(6,16,30,.86)'; c.fill();
  txt(c, `ALT ${Math.round(g.alt)} ft`, 26, 34, 24, '#7bf1a8');
  txt(c, `SPD ${Math.round(g.speed)} kt`, 250, 34, 24, '#7bf1a8');
  txt(c, `HDG ${String(Math.round(g.hdg)).padStart(3, '0')}°`, 470, 34, 24, '#7bf1a8');
  txt(c, ROUTES[g.route].name, 680, 34, 19, '#ffffff');
  txt(c, `SCORE ${g.score}`, 1010, 34, 21, '#ffd166');
  txt(c, `📦 ${g.delivered}/18`, 1170, 34, 21, '#ffffff');
}
function dial(c, x, y, r, frac, label, value, color) {
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = '#101c2c'; c.fill();
  c.lineWidth = 3; c.strokeStyle = color; c.stroke();
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI * 0.75 + i * Math.PI * 1.5 / 10;
    c.beginPath(); c.moveTo(x + Math.cos(a) * (r - 7), y + Math.sin(a) * (r - 7));
    c.lineTo(x + Math.cos(a) * (r - 2), y + Math.sin(a) * (r - 2));
    c.strokeStyle = '#cfe8ff'; c.lineWidth = 2; c.stroke();
  }
  const a = Math.PI * 0.75 + Math.max(0, Math.min(1, frac)) * Math.PI * 1.5;
  c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * (r - 10), y + Math.sin(a) * (r - 10));
  c.strokeStyle = '#ffd166'; c.lineWidth = 3.5; c.stroke();
  txt(c, label, x, y + r + 15, 11, '#cfe8ff', 'center');
  txt(c, value, x, y + 16, 13, '#ffffff', 'center');
}
function drawInstruments(c, g) {
  rr(c, 14, 330, 238, 136, 14); c.fillStyle = 'rgba(6,16,30,.82)'; c.fill();
  txt(c, 'INSTRUMENTS LIT', 133, 352, 12, '#ffd166', 'center');
  dial(c, 62, 398, 34, g.alt / 2600, 'ALT', `${Math.round(g.alt)}`, '#7bf1a8');
  dial(c, 142, 398, 34, (g.speed - 60) / 120, 'SPEED', `${Math.round(g.speed)}`, '#4cc9f0');
  // artificial horizon
  c.save(); c.beginPath(); c.arc(216, 398, 30, 0, 7); c.clip();
  c.translate(216, 398); c.rotate(-g.bank * 0.6);
  c.fillStyle = '#3a86c8'; c.fillRect(-34, -34 - g.pitch * 18, 68, 34);
  c.fillStyle = '#8a5a33'; c.fillRect(-34, -g.pitch * 18, 68, 34);
  c.restore();
  c.beginPath(); c.arc(216, 398, 30, 0, 7); c.lineWidth = 3; c.strokeStyle = '#ffd166'; c.stroke();
  txt(c, 'HORIZON', 216, 443, 11, '#cfe8ff', 'center');
}
function drawCargoPanel(c, g) {
  const L = wingKg(g.cargoL), R = wingKg(g.cargoR), imb = imbalance(g);
  rr(c, 1028, 330, 238, 136, 14); c.fillStyle = 'rgba(6,16,30,.82)'; c.fill();
  txt(c, 'WING CARGO = TRIM', 1147, 352, 13, '#ffd166', 'center');
  txt(c, `◀ LEFT ${L}kg`, 1044, 378, 15, imb > 4 ? '#ff8fa3' : '#ffffff');
  txt(c, `RIGHT ${R}kg ▶`, 1250, 378, 15, imb < -4 ? '#ff8fa3' : '#ffffff', 'right');
  // balance beam
  c.save(); c.translate(1147, 414); c.rotate(Math.max(-0.26, Math.min(0.26, imb * 0.010)));
  c.fillStyle = '#e8dcc0'; c.fillRect(-92, -3, 184, 6);
  c.fillStyle = '#b07d45'; c.fillRect(-92, -17, 28, 14); c.fillRect(64, -17, 28, 14);
  c.restore();
  c.fillStyle = '#ffd166'; c.beginPath(); c.moveTo(1147, 408); c.lineTo(1136, 428); c.lineTo(1158, 428); c.fill();
  txt(c, imb === 0 ? 'PERFECTLY TRIMMED' : `${Math.abs(imb)} kg ${imb > 0 ? 'LEFT' : 'RIGHT'}-HEAVY — ROLLS ${imb > 0 ? '◀' : '▶'}`,
    1147, 446, 14, Math.abs(imb) > 14 ? '#ff8fa3' : '#7bf1a8', 'center');
  txt(c, `HULL ${Math.max(0, Math.round(g.hull))}%`, 1147, 462, 12, '#cfe8ff', 'center');
}
function drawMinimap(c, g) {
  rr(c, 1086, 62, 180, 92, 12); c.fillStyle = 'rgba(6,16,30,.72)'; c.fill();
  txt(c, 'STORM ROUTES', 1176, 82, 12, '#ffd166', 'center');
  ROUTES.forEach((r, i) => {
    const x = 1112 + i * 27, y = 116 + Math.sin(i * 1.4) * 14;
    c.beginPath(); c.arc(x, y, i === g.route ? 9 : 6, 0, 7);
    c.fillStyle = i < g.route ? '#7bf1a8' : i === g.route ? '#ffd166' : '#5b7a99'; c.fill();
    txt(c, `${i + 1}`, x, y + 4, 10, '#10233a', 'center');
  });
  txt(c, `wind ${'≋'.repeat(1 + g.route)}  gust ${g.gust >= 0 ? '▶' : '◀'} ${Math.abs(g.gust).toFixed(1)}`, 1176, 146, 12, '#cfe8ff', 'center');
}
function drawTitle(c, g) {
  rr(c, 190, 36, 900, 150, 20); c.fillStyle = 'rgba(6,16,30,.78)'; c.fill();
  txt(c, 'WING POST', 640, 104, 64, '#ffd166', 'center', 900);
  txt(c, 'Your cargo rides ON the wings — a heavy wing rolls you into the storm.', 640, 138, 21, '#ffffff', 'center');
  txt(c, 'Deliver left and right through 18 rings to stay trimmed across 6 island routes.', 640, 166, 19, '#cfe8ff', 'center');
  rr(c, 60, 356, 520, 108, 14); c.fillStyle = 'rgba(6,16,30,.82)'; c.fill();
  txt(c, '◀ ▶ / A D  bank      ▲ ▼  climb · dive', 84, 388, 18, '#ffffff');
  txt(c, 'W / S  throttle      mouse steers too', 84, 416, 18, '#ffffff');
  txt(c, 'ENTER  take off', 84, 446, 19, '#7bf1a8');
  rr(c, 700, 356, 520, 108, 14); c.fillStyle = 'rgba(6,16,30,.82)'; c.fill();
  txt(c, `Autopilot self-check: ${CHECK.runs} flights, ${CHECK.landed} landed`, 724, 388, 18, '#ffd166');
  txt(c, `avg ${CHECK.avgDelivered}/18 parcels delivered vs cargo roll + gusts`, 724, 416, 17, '#ffffff');
  txt(c, 'Final: land the post on a moving barge deck', 724, 446, 17, '#cfe8ff');
}
function drawResult(c, g) {
  rr(c, 330, 96, 620, 250, 20); c.fillStyle = 'rgba(6,16,30,.9)'; c.fill();
  c.lineWidth = 3; c.strokeStyle = '#ffd166'; c.stroke();
  txt(c, g.mode === 'landed' ? '🛬 LANDED ON MV POSTSCRIPT' : '🌊 DITCHED IN THE SQUALL', 640, 148, 30, '#ffd166', 'center', 900);
  txt(c, g.grade, 640, 188, 22, '#ffffff', 'center');
  txt(c, `Parcels delivered ${g.delivered}/18 · missed ${g.missed} · hull ${Math.max(0, Math.round(g.hull))}%`, 640, 230, 19, '#cfe8ff', 'center');
  txt(c, `SCORE ${g.score}`, 640, 276, 36, '#7bf1a8', 'center', 900);
  txt(c, 'ENTER — fly the storm post again', 640, 318, 18, '#ffffff', 'center');
}

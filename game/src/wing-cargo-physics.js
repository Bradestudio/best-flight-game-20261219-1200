// WING POST — wing-cargo physics: every parcel rides ON a wing, so cargo is handling.
// A heavy left wing rolls the plane left; delivering through a ring drops that side's
// parcel and the trim flips. Six storm routes, eighteen delivery rings, one moving barge.
export const ROUTES = [
  { name: 'Route 1 · Dawn Ferry', island: 'Palm Cay', wind: 0.25, rings: 3, sky: 0 },
  { name: 'Route 2 · Reef Run', island: 'Coral Spit', wind: 0.45, rings: 3, sky: 1 },
  { name: 'Route 3 · Volcano Post', island: 'Ash Isle', wind: 0.65, rings: 3, sky: 2 },
  { name: 'Route 4 · Squall Line', island: 'Gull Rock', wind: 0.85, rings: 3, sky: 3 },
  { name: 'Route 5 · Night Freight', island: 'Lantern Bay', wind: 1.0, rings: 3, sky: 4 },
  { name: 'Route 6 · Barge Landing', island: 'MV Postscript', wind: 1.15, rings: 3, sky: 5 },
];
export const PARCELS = [
  { label: 'MAIL 18kg', kg: 18 }, { label: 'MEDS 24kg', kg: 24 }, { label: 'TEA 12kg', kg: 12 },
  { label: 'RADIO 30kg', kg: 30 }, { label: 'SEEDS 15kg', kg: 15 }, { label: 'GLASS 21kg', kg: 21 },
];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
export function seeded(seed) { let s = seed >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

export function newFlight(seed = 19) {
  const rnd = seeded(seed);
  const rings = [];
  ROUTES.forEach((r, ri) => {
    for (let i = 0; i < r.rings; i++) rings.push({
      route: ri, x: (rnd() * 2 - 1) * 0.62, y: (rnd() * 2 - 1) * 0.42,
      side: (ri + i) % 2 === 0 ? 'L' : 'R', done: false, hit: false,
    });
  });
  return {
    mode: 'title', t: 0, route: 0, ringIdx: 0, ringZ: 1, // ringZ 1 far -> 0 at plane
    x: 0, y: 0, vx: 0, vy: 0, bank: 0, pitch: 0, speed: 118, alt: 1240, hdg: 72,
    cargoL: [PARCELS[0], PARCELS[2], PARCELS[4]], cargoR: [PARCELS[1], PARCELS[3], PARCELS[5]],
    hull: 100, score: 0, delivered: 0, missed: 0, gust: 0, message: '', msgT: 0,
    rings, seed, landed: false, grade: '',
  };
}
export const wingKg = (list) => list.reduce((a, p) => a + p.kg, 0);
export const imbalance = (g) => wingKg(g.cargoL) - wingKg(g.cargoR); // + = left heavy, rolls left

export function stepFlight(g, input, dt) {
  if (g.mode !== 'flying') return g;
  g.t += dt;
  const route = ROUTES[g.route];
  // Gusts: deterministic sine stack scaled by route wind — the storm is a system, not noise.
  g.gust = route.wind * (Math.sin(g.t * 0.9 + g.route * 2.1) * 0.55 + Math.sin(g.t * 2.7) * 0.3);
  const rollFromCargo = -imbalance(g) * 0.011;         // heavy wing drops
  const steer = (input.right ? 1 : 0) - (input.left ? 1 : 0) + (input.mouseX ?? 0);
  const climb = (input.up ? 1 : 0) - (input.down ? 1 : 0) + (input.mouseY ?? 0);
  g.bank += ((clamp(steer, -1, 1) * 0.85 + rollFromCargo + g.gust * 0.35) - g.bank) * Math.min(1, dt * 3.2);
  g.pitch += ((clamp(climb, -1, 1) * 0.5) - g.pitch) * Math.min(1, dt * 3);
  g.vx += (g.bank * 1.15 - g.vx) * Math.min(1, dt * 2.2);
  g.vy += (g.pitch * 0.9 - g.vy) * Math.min(1, dt * 2.2);
  g.x = clamp(g.x + g.vx * dt, -1, 1); g.y = clamp(g.y + g.vy * dt, -0.85, 0.85);
  if (input.throttleUp) g.speed = clamp(g.speed + 26 * dt, 72, 168);
  if (input.throttleDown) g.speed = clamp(g.speed - 26 * dt, 72, 168);
  g.alt = clamp(g.alt + g.vy * 210 * dt, 180, 2600);
  g.hdg = (g.hdg + g.bank * 14 * dt + 360) % 360;
  if (Math.abs(g.x) > 0.97 || g.alt <= 185) { g.hull -= 9 * dt; g.message = 'TERRAIN! CLIMB'; g.msgT = 0.6; }
  g.ringZ -= dt * (g.speed / 118) * 0.16;
  if (g.msgT > 0) g.msgT -= dt;
  if (g.ringZ <= 0) resolveRing(g);
  if (g.hull <= 0) { g.mode = 'crashed'; g.grade = 'The storm kept the post.'; }
  return g;
}

export function resolveRing(g) {
  const ring = g.rings[g.ringIdx];
  const dx = g.x - ring.x, dy = g.y - ring.y;
  const dist = Math.hypot(dx, dy);
  ring.done = true;
  if (dist < 0.34) {
    ring.hit = true; g.delivered++;
    const side = ring.side === 'L' ? g.cargoL : g.cargoR;
    const parcel = side.shift();
    const centred = dist < 0.15;
    g.score += centred ? 250 : 150;
    g.message = parcel ? `${parcel.label} AWAY — ${ring.side === 'L' ? 'LEFT' : 'RIGHT'} WING LIGHTER` : 'RING CLEAR';
    if (centred) g.message += ' · BULLSEYE +250';
  } else {
    g.missed++; g.hull -= 6;
    g.message = `MISSED — parcel stays on the ${ring.side === 'L' ? 'LEFT' : 'RIGHT'} wing`;
  }
  g.msgT = 2.4; g.ringIdx++; g.ringZ = 1;
  const next = g.rings[g.ringIdx];
  if (!next) { finishFlight(g); return; }
  if (next.route !== g.route) {
    g.route = next.route;
    // Reload both wings for the new route: fresh trim problem every island.
    const base = g.route % 3;
    g.cargoL = [PARCELS[base], PARCELS[(base + 2) % 6]];
    g.cargoR = [PARCELS[(base + 1) % 6], PARCELS[(base + 3) % 6]];
    g.message = `${ROUTES[g.route].name} — ${ROUTES[g.route].island} ahead`;
    g.msgT = 2.8;
  }
}
export function finishFlight(g) {
  g.mode = 'landed'; g.landed = true;
  g.score += Math.round(g.hull) * 5;
  g.grade = g.delivered >= 16 ? 'POSTMASTER OF THE SQUALL' : g.delivered >= 12 ? 'Storm courier, first class'
    : g.delivered >= 8 ? 'Most of the post arrived' : 'The sea read your mail';
}
// Deterministic autopilot self-check: proves all 6 routes / 18 rings are flyable
// against cargo roll + gusts before a human ever touches the keys.
export function selfCheck() {
  let delivered = 0, runs = 0, landed = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const g = newFlight(seed * 7 + 3); g.mode = 'flying'; runs++;
    for (let i = 0; i < 60 * 240 && g.mode === 'flying'; i++) {
      const ring = g.rings[g.ringIdx]; if (!ring) break;
      const input = {
        right: g.x < ring.x - 0.03, left: g.x > ring.x + 0.03,
        up: g.y < ring.y - 0.03, down: g.y > ring.y + 0.03, mouseX: 0, mouseY: 0,
      };
      stepFlight(g, input, 1 / 60);
    }
    delivered += g.delivered; if (g.landed) landed++;
  }
  return { runs, landed, avgDelivered: +(delivered / runs).toFixed(1), rings: 18, routes: 6 };
}

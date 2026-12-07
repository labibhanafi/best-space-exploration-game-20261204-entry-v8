// world.js — the state of the expedition and the rules that move it:
// which worlds are charted, sounded and surveyed, what the hold carries,
// where the Saffron Front stands, and what the Guild still owes us.
// Rendering reads this; the helm and the verbs change it.

import { SITES, ROUTES, CONTRACTS, START, WIN } from './config.js';

export const CHART = { x: 24, y: 148, w: 768, h: 444 };

export function siteById(id) {
  return SITES.find((s) => s.id === id);
}

export function sitePos(site) {
  return { x: CHART.x + site.x * CHART.w, y: CHART.y + site.y * CHART.h };
}

// Shortest plotted course over the charted legs (Dijkstra on fuel).
export function plotCourse(fromId, toId) {
  const dist = new Map([[fromId, 0]]);
  const prev = new Map();
  const done = new Set();
  while (true) {
    let best = null;
    let bestD = Infinity;
    for (const [id, d] of dist) {
      if (!done.has(id) && d < bestD) { best = id; bestD = d; }
    }
    if (best === null || best === toId) break;
    done.add(best);
    for (const [a, b, fuel] of ROUTES) {
      const other = a === best ? b : b === best ? a : null;
      if (other === null) continue;
      const nd = bestD + fuel;
      if (nd < (dist.get(other) ?? Infinity)) {
        dist.set(other, nd);
        prev.set(other, best);
      }
    }
  }
  if (!dist.has(toId)) return null;
  const path = [toId];
  while (path[0] !== fromId) path.unshift(prev.get(path[0]));
  return { path, fuel: dist.get(toId) };
}

export function createState() {
  const start = siteById('ledgerport');
  const p = sitePos(start);
  return {
    phase: 'chart', // chart | rover | dock | won | lost
    ship: { x: p.x, y: p.y, vx: 0, vy: 0, angle: -0.6 },
    fuel: START.fuel, fuelMax: START.fuelMax,
    hull: START.hull, hullMax: START.hullMax,
    credits: START.credits, cargoMax: START.cargoMax,
    day: START.day, score: START.score, standing: START.standing,
    cargo: {}, // good id -> units
    charted: new Set(['ledgerport']),
    sounded: new Set(),
    surveyed: new Set(),
    worked: new Set(), // sites whose drill has been sunk
    relics: 0,
    targetId: 'weftmere',
    selectedId: 'weftmere',
    event: null, // a standing decision (see main.js EVENTS)
    eventsSeen: new Set(),
    contractsPaid: new Set(),
    upgrades: new Set(),
    log: [],
    frontX: 0.30, // chart fraction the Saffron Front has reached
    clock: 0, // seconds of play this day-watch
    dayClock: 0,
    meridianOpen: false,
    message: '',
    saves: [null, null, null],
    rover: null, // { siteId, x, work, samples } while landed
    auto: true, // autopilot attract until first input
    shake: 0,
  };
}

export function cargoCount(state) {
  return Object.values(state.cargo).reduce((a, b) => a + b, 0);
}

export function addCargo(state, good, units) {
  const room = state.cargoMax - cargoCount(state);
  const take = Math.max(0, Math.min(room, units));
  if (take > 0) state.cargo[good] = (state.cargo[good] ?? 0) + take;
  return take;
}

export function logLine(state, text) {
  state.log.unshift({ day: state.day, text });
  state.log = state.log.slice(0, 6);
}

// The Front advances a hair each second; a day passes every 45 s and
// pushes it harder. Worlds under the ink take brine damage to survey.
export function advanceWorld(state, dt) {
  state.clock += dt;
  state.dayClock += dt;
  state.frontX += dt * 0.00035;
  if (state.dayClock >= 45) {
    state.dayClock -= 45;
    state.day += 1;
    state.frontX += 0.012;
    logLine(state, `Day ${state.day} — the Front writes another league of the Reach in coral.`);
  }
  if (state.frontX > 1.05) state.frontX = 1.05;
}

export function underFront(state, site) {
  return site.x < state.frontX;
}

// Seconds until the Front reaches a world, at its present pace.
export function frontEta(state, site) {
  const pace = 0.00035 + 0.012 / 45;
  const gap = site.x - state.frontX;
  return gap <= 0 ? 0 : gap / pace;
}

export function contractMet(state, contract) {
  const n = contract.needs;
  if (n.sounded) return state.sounded.has(n.sounded);
  if (n.charted) return state.charted.has(n.charted);
  if (n.relics) return state.relics >= n.relics;
  return false;
}

export function checkWinGates(state) {
  const open = state.charted.size >= WIN.charted && state.relics >= WIN.relics;
  if (open && !state.meridianOpen) {
    state.meridianOpen = true;
    logLine(state, 'The Drowned Meridian opens — the Psalm has a source, and it is listening.');
  }
  return open;
}

export function snapshot(state) {
  return JSON.stringify({
    chartedCount: state.charted.size,
    fuel: state.fuel, fuelMax: state.fuelMax, hull: state.hull, hullMax: state.hullMax,
    credits: state.credits, day: state.day, score: state.score, standing: state.standing,
    cargo: state.cargo, charted: [...state.charted], sounded: [...state.sounded],
    surveyed: [...state.surveyed], worked: [...state.worked], relics: state.relics,
    contractsPaid: [...state.contractsPaid], upgrades: [...state.upgrades],
    frontX: state.frontX, meridianOpen: state.meridianOpen,
    ship: { x: state.ship.x, y: state.ship.y },
    log: state.log,
  });
}

export function restore(state, text) {
  const d = JSON.parse(text);
  state.fuel = d.fuel; state.fuelMax = d.fuelMax; state.hull = d.hull; state.hullMax = d.hullMax;
  state.credits = d.credits; state.day = d.day; state.score = d.score; state.standing = d.standing;
  state.cargo = d.cargo; state.charted = new Set(d.charted); state.sounded = new Set(d.sounded);
  state.surveyed = new Set(d.surveyed); state.worked = new Set(d.worked); state.relics = d.relics;
  state.contractsPaid = new Set(d.contractsPaid); state.upgrades = new Set(d.upgrades);
  state.frontX = d.frontX; state.meridianOpen = d.meridianOpen;
  state.ship.x = d.ship.x; state.ship.y = d.ship.y; state.ship.vx = 0; state.ship.vy = 0;
  state.log = d.log; state.phase = 'chart'; state.event = null; state.rover = null;
}

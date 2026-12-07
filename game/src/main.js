// main.js — the Folio's helm: the game loop and everything the player
// does. Fly the chart with thrust and drift, sound worlds (E), land the
// rover (L), sink the drill (K), answer the standing decisions (1–3),
// and dock at Ledgerport (F) to sell, mend, fit and sign contracts.
// Chart twelve worlds and recover two Psalm relics, and the Drowned
// Meridian opens; sound the Psalm there to win. Lose the hull, or
// drift dry far from port, and the folio closes.

import { SITES, YIELDS, UPGRADES, CONTRACTS, GOODS } from './config.js';
import {
  createState, siteById, sitePos, addCargo, logLine, advanceWorld,
  checkWinGates, contractMet, snapshot, restore,
} from './world.js';
import { EVENTS } from './events.js';
import { createInput } from './input.js';
import { render, hits } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);

let state = createState();
const isShot = new URLSearchParams(location.search).has('shot');
if (isShot) {
  applyShot(state, location.search);
} else {
  freshExpedition(state);
  logLine(state, 'The folio opens at Ledgerport. Twenty-one worlds wait for their first line.');
}

// A real expedition starts at day 1 with an empty chart; the staged
// screenshot scenes stage their own mid-survey states in shots.js.
function freshExpedition(s) {
  s.fuel = 100; s.hull = 100; s.credits = 260; s.score = 0; s.day = 1;
  s.standing = 0; s.frontX = 0.06; s.cargo = {}; s.relics = 0;
  return s;
}

function nearestSite(maxDist) {
  let best = null;
  let bestD = maxDist;
  for (const site of SITES) {
    const p = sitePos(site);
    const d = Math.hypot(state.ship.x - p.x, state.ship.y - p.y);
    if (d < bestD) { best = site; bestD = d; }
  }
  return best;
}

function raiseEvent(id) {
  if (state.eventsSeen.has(id) || state.event) return;
  state.eventsSeen.add(id);
  state.event = EVENTS[id];
  state.ship.vx = 0;
  state.ship.vy = 0;
}

function answerChoice(index) {
  const ev = state.event;
  if (!ev || !ev.choices[index]) return;
  ev.choices[index].apply(state);
  state.event = null;
  checkWinGates(state);
}

let sounding = null; // { siteId, t } while a sounding channel runs
let drilling = null; // { siteId, t } while the drill is down

function startSounding(site) {
  if (state.sounded.has(site.id)) {
    state.scanPulse = 0;
    return;
  }
  sounding = { siteId: site.id, t: 0 };
  state.scanPulse = 0;
}

function completeSounding(site) {
  state.sounded.add(site.id);
  if (!state.charted.has(site.id)) {
    state.charted.add(site.id);
    state.score += 40;
  }
  state.score += 25;
  const lines = {
    verdant: `${site.name} sounded: green rivers, and something singing under all of it.`,
    ember: `${site.name} sounded: orchards of ash, fruit like banked coals.`,
    ice: `${site.name} sounded: the glaciers keep count of everything.`,
    mirror: `${site.name} sounded: still lakes, holding the sky twice.`,
    storm: `${site.name} sounded through the rains: salt, bells, and weather with handwriting.`,
    crystal: `${site.name} sounded: glass fields that ring at different depths.`,
    derelict: `${site.name} sounded: a hulk, her lights long out, her ledger still warm.`,
    signal: `${site.name} sounded: the Psalm, close enough to read.`,
    port: 'Ledgerport answers her own sounding, politely.',
  };
  logLine(state, lines[site.cls]);
  checkWinGates(state);
}

function startDrilling(site) {
  if (state.worked.has(site.id) || !state.surveyed.has(site.id)) return;
  drilling = { siteId: site.id, t: 0 };
}

function completeDrilling(site) {
  state.worked.add(site.id);
  const good = YIELDS[site.cls][1];
  const taken = addCargo(state, good, 2);
  state.score += 30;
  if (site.x < state.frontX) {
    state.hull -= 2;
    logLine(state, `The drill comes up gilt from ${site.name}: ${taken} × ${good}. The ink takes 2 hull for its trouble.`);
  } else {
    logLine(state, `Core drill at ${site.name}: ${taken} × ${good} for the hold.`);
  }
  if (site.cls === 'derelict' && state.relics < 2 && !state.eventsSeen.has('vesperine')) raiseEvent('vesperine');
}

function updateChart(dt) {
  advanceWorld(state, dt);
  const ship = state.ship;
  if (state.event) return; // the deck holds while a decision stands

  // autopilot attract: a gentle circuit until the first real input
  if (state.auto) {
    const target = sitePos(siteById(state.targetId));
    const dx = target.x - ship.x;
    const dy = target.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d < 30) {
      const order = ['weftmere', 'verdigris', 'rosaline', 'giltwater', 'bellweather', 'paleaudit', 'inkfell', 'cinnabar', 'quillon', 'ledgerport'];
      const next = order[(order.indexOf(state.targetId) + 1) % order.length];
      state.targetId = next;
    } else {
      const want = Math.atan2(dy, dx);
      ship.angle += Math.max(-1.6 * dt, Math.min(1.6 * dt, wrapAngle(want - ship.angle)));
      ship.vx += Math.cos(ship.angle) * 55 * dt;
      ship.vy += Math.sin(ship.angle) * 55 * dt;
    }
  } else {
    if (input.held.has('a') || input.held.has('ArrowLeft')) ship.angle -= 2.4 * dt;
    if (input.held.has('d') || input.held.has('ArrowRight')) ship.angle += 2.4 * dt;
    if ((input.held.has('w') || input.held.has('ArrowUp')) && state.fuel > 0) {
      ship.vx += Math.cos(ship.angle) * 95 * dt;
      ship.vy += Math.sin(ship.angle) * 95 * dt;
      state.fuel = Math.max(0, state.fuel - 2.1 * dt);
    }
    if (input.held.has('s') || input.held.has('ArrowDown')) {
      ship.vx *= Math.pow(0.12, dt);
      ship.vy *= Math.pow(0.12, dt);
    }
  }
  const damp = Math.pow(0.55, dt);
  ship.vx *= damp;
  ship.vy *= damp;
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  ship.x = Math.max(40, Math.min(776, ship.x));
  ship.y = Math.max(164, Math.min(576, ship.y));

  const near = nearestSite(46);
  if (near) {
    state.selectedId = near.id;
    if (!state.charted.has(near.id) && Math.hypot(ship.x - sitePos(near).x, ship.y - sitePos(near).y) < 27) {
      state.charted.add(near.id);
      state.score += 40;
      logLine(state, `${near.name} charted: ${near.sub.toLowerCase()}, and a line of ink to prove it.`);
      checkWinGates(state);
    }
    if (near.id === 'weftmere') raiseEvent('choir');
    if (near.id === 'vesperine') raiseEvent('vesperine');
    if (near.id === 'inkfell' && state.frontX > 0.35) raiseEvent('front');
  }

  if (sounding) {
    sounding.t += dt;
    state.scanPulse = Math.min(1, sounding.t / 1.2);
    if (sounding.t >= 1.2) {
      completeSounding(siteById(sounding.siteId));
      sounding = null;
      state.scanPulse = null;
    }
  } else if (state.scanPulse !== null && state.scanPulse !== undefined) {
    state.scanPulse += dt / 1.2;
    if (state.scanPulse >= 1) state.scanPulse = null;
  }
  if (drilling) {
    drilling.t += dt;
    if (drilling.t >= (state.upgrades.has('tracks') ? 1 : 2)) {
      completeDrilling(siteById(drilling.siteId));
      drilling = null;
    }
  }

  if (state.hull <= 0) {
    state.phase = 'lost';
    state.lostReason = 'hull';
  } else if (state.fuel <= 0 && Math.hypot(ship.vx, ship.vy) < 3 && (!near || near.id !== 'ledgerport')) {
    state.phase = 'lost';
    state.lostReason = 'adrift';
  }
}

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function updateRover(dt) {
  const rover = state.rover;
  if (!rover) return;
  const speed = state.upgrades.has('tracks') ? 0.30 : 0.20;
  if (input.held.has('a') || input.held.has('ArrowLeft')) { rover.x = Math.max(0, rover.x - speed * dt); rover.facing = -1; }
  if (input.held.has('d') || input.held.has('ArrowRight')) { rover.x = Math.min(1, rover.x + speed * dt); rover.facing = 1; }
}

function liftOff() {
  const rover = state.rover;
  if (!rover) return;
  for (const good of rover.samples) addCargo(state, good, 1);
  if (rover.work >= 1 && !state.surveyed.has(rover.siteId)) {
    state.surveyed.add(rover.siteId);
    state.score += 25;
    logLine(state, `${siteById(rover.siteId).name} surveyed from the ground: the lattice is complete.`);
  }
  const p = sitePos(siteById(rover.siteId));
  state.ship.x = p.x + 20;
  state.ship.y = p.y - 14;
  state.rover = null;
  state.phase = 'chart';
  checkWinGates(state);
}

function dockAction(action, data) {
  if (action === 'sellall') {
    let total = 0;
    for (const [g, n] of Object.entries(state.cargo)) total += n * GOODS[g].price;
    state.credits += total;
    state.cargo = {};
    state.score += Math.floor(total / 10);
    logLine(state, `Ledgerport settles the hold: ${total} cr, and the register closes with a flourish.`);
  } else if (action === 'refuel') {
    const cost = Math.ceil((state.fuelMax - state.fuel) * 2);
    if (state.credits >= cost) { state.credits -= cost; state.fuel = state.fuelMax; logLine(state, `Tanks filled at Ledgerport: ${cost} cr of bright fuel.`); }
  } else if (action === 'repair') {
    const cost = Math.ceil((state.hullMax - state.hull) * 3);
    if (state.credits >= cost && cost > 0) { state.credits -= cost; state.hull = state.hullMax; logLine(state, `The yard mends the hull: ${cost} cr of honest work.`); }
  } else if (action === 'buy') {
    const u = UPGRADES.find((x) => x.id === data);
    if (u && !state.upgrades.has(u.id) && state.credits >= u.price) {
      state.credits -= u.price;
      state.upgrades.add(u.id);
      if (u.id === 'plating') { state.hullMax += 40; state.hull += 40; }
      if (u.id === 'tanks') { state.fuelMax += 40; state.fuel += 40; }
      logLine(state, `Fitted at Ledgerport: ${u.name}.`);
    }
  } else if (action === 'contract') {
    const c = CONTRACTS.find((x) => x.id === data);
    if (c && !state.contractsPaid.has(c.id) && contractMet(state, c)) {
      state.contractsPaid.add(c.id);
      state.credits += c.price;
      state.score += 50;
      logLine(state, `Contract signed and paid: ${c.text} — ${c.price} cr.`);
    }
  } else if (action === 'depart') {
    state.phase = 'chart';
  }
}

function handlePress(key) {
  if (key === 'r' && (state.phase === 'won' || state.phase === 'lost')) {
    state = freshExpedition(createState());
    logLine(state, 'A new folio opens at Ledgerport.');
    return;
  }
  if (state.phase === 'chart') {
    if (state.event) {
      if (['1', '2', '3'].includes(key)) answerChoice(Number(key) - 1);
      return;
    }
    const near = nearestSite(46);
    if (key === 'e' && near) {
      if (near.id === 'meridian' && state.meridianOpen) {
        state.phase = 'won';
        state.score += 500;
        logLine(state, 'The Psalm is sounded at its source. The folio is complete.');
      } else startSounding(near);
    }
    if (key === 'l' && near && state.sounded.has(near.id)) {
      state.phase = 'rover';
      state.rover = { siteId: near.id, x: 0.3, work: state.surveyed.has(near.id) ? 1 : 0, samples: [], facing: 1 };
    }
    if (key === 'k' && near) startDrilling(near);
    if (key === 'f' && near && near.id === 'ledgerport') state.phase = 'dock';
  } else if (state.phase === 'rover') {
    if (key === 'k' && state.rover.samples.length < 4) {
      const site = siteById(state.rover.siteId);
      const good = YIELDS[site.cls][0];
      state.rover.samples.push(good);
      state.rover.work = Math.min(1, state.rover.samples.length * 0.25);
      state.score += 10;
    }
    if (key === 'l' || key === 'Escape') liftOff();
  } else if (state.phase === 'dock') {
    if (key === 'f' || key === 'Escape') state.phase = 'chart';
  }
}

function handleClick(click) {
  state.auto = false;
  for (let i = hits.length - 1; i >= 0; i--) {
    const h = hits[i];
    if (click.x >= h.x && click.x <= h.x + h.w && click.y >= h.y && click.y <= h.y + h.h) {
      if (h.action === 'choice') answerChoice(h.data);
      else if (h.action === 'verb') handlePress(h.data === 'rover' ? 'l' : 'k');
      else if (h.action === 'save') state.saves[h.data] = snapshot(state);
      else if (h.action === 'load' && state.saves[h.data]) restore(state, state.saves[h.data]);
      else if (state.phase === 'dock') dockAction(h.action, h.data);
      return;
    }
  }
  if (state.phase === 'chart' && !state.event) {
    for (const site of SITES) {
      const p = sitePos(site);
      if (Math.hypot(click.x - p.x, click.y - p.y) < 30) {
        state.targetId = site.id;
        state.selectedId = site.id;
        return;
      }
    }
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (isShot) {
    // Screenshot scenes are staged and frozen: the same render, always.
    render(ctx, state);
    requestAnimationFrame(frame);
    return;
  }
  state.clock += dt;
  for (const key of input.takePressed()) {
    state.auto = false;
    handlePress(key);
  }
  for (const click of input.takeClicks()) handleClick(click);
  if (state.phase === 'chart') updateChart(dt);
  else if (state.phase === 'rover') updateRover(dt);
  render(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// For the maker's play-test harness: the live state, honestly exposed.
window.__folio = { get state() { return state; } };

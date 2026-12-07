// shots.js — the deterministic screenshot scenes. Each ?shot= scene
// stages a real, reachable moment of the game on a fresh state (fixed
// seed, fixed clock), so the maker's screenshots are honest renders of
// the game's own code — the cover above all: a mid-survey deck with a
// decision standing, exactly as a player would meet it.

import { siteById, sitePos, logLine } from './world.js';
import { EVENTS } from './events.js';

function stageSurveyedDeck(state) {
  // Six worlds charted, the expedition mid-chapter on day 23.
  for (const id of ['thistledown', 'quillon', 'weftmere', 'cinnabar', 'tallowmere', 'corvessa']) {
    state.charted.add(id);
  }
  for (const id of ['quillon', 'weftmere', 'cinnabar']) state.sounded.add(id);
  state.surveyed.add('weftmere');
  state.cargo = { 'tithe-silk': 4, 'choir amber': 3, 'psalm reed': 2 };
  state.relics = 1;
  const w = sitePos(siteById('weftmere'));
  state.ship.x = w.x + 52;
  state.ship.y = w.y + 38;
  state.ship.angle = -2.2;
  state.targetId = 'verdigris';
  state.selectedId = 'weftmere';
  state.frontX = 0.44;
  state.log = [
    { day: 23, text: 'Weftmere sounded: a choir under the river ice, singing in thirds.' },
    { day: 22, text: 'Corvessa charted: ember orchards, ash on the wind.' },
    { day: 22, text: 'Derelict Vesperine sighted beyond Saffron Shoal, her ledger still warm.' },
    { day: 21, text: 'Psalm reed taken at Quillon: it hums when the Front is near.' },
  ];
  state.saves[0] = JSON.stringify({ day: 23, chartedCount: 6, credits: 1240 });
  return state;
}

export function applyShot(state, query) {
  const shot = new URLSearchParams(query).get('shot');
  if (!shot) return state;
  state.auto = false;
  if (shot === 'cover') {
    stageSurveyedDeck(state);
    state.event = EVENTS.choir;
  } else if (shot === 'flight') {
    stageSurveyedDeck(state);
    state.event = null;
    const ink = sitePos(siteById('inkfell'));
    state.ship.x = ink.x - 92;
    state.ship.y = ink.y + 58;
    state.ship.vx = 26;
    state.ship.vy = -9;
    state.ship.angle = -0.35;
    state.sounded.add('inkfell');
    state.selectedId = 'inkfell';
    state.targetId = 'paleaudit';
    state.scanPulse = 0.55;
    state.camera = { x: state.ship.x, y: state.ship.y, zoom: 1.55 };
    logLine(state, 'Inkfell sounded through the black rains: storm salt, and a bell below the clouds.');
  } else if (shot === 'rover') {
    stageSurveyedDeck(state);
    state.event = null;
    state.phase = 'rover';
    state.rover = { siteId: 'weftmere', x: 0.42, work: 0.62, samples: ['tithe-silk', 'choir amber'], facing: 1 };
  } else if (shot === 'dock') {
    stageSurveyedDeck(state);
    state.event = null;
    state.phase = 'dock';
    const p = sitePos(siteById('ledgerport'));
    state.ship.x = p.x;
    state.ship.y = p.y;
  }
  return state;
}

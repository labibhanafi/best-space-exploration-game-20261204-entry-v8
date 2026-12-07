// events.js — the standing decisions of the Reach. A chapter event
// holds the deck until it is answered (keys 1–3 or a click), and every
// answer is priced: standing, credits, fuel and hull are real money in
// this fiction, and the cover shows the Choir's three prices openly.

import { logLine } from './world.js';

export const EVENTS = {
  choir: {
    id: 'choir',
    chapter: 'CHAPTER III',
    title: 'THE WEFTMERE CHOIR',
    prose: 'Under Weftmere’s river ice a choir sings in thirds. It has stopped to ask the Folio one question: will the Guild write us into the chart — or only sail through us?',
    choices: [
      {
        label: 'OPEN THE LEDGER',
        sub: '+1 standing · relics show',
        apply(state) {
          state.standing += 1;
          state.score += 60;
          logLine(state, 'The Choir is written into the chart. Somewhere, two relics begin to hum.');
        },
      },
      {
        label: 'TAKE THEIR TITHE',
        sub: '+140 cr · −1 standing',
        apply(state) {
          state.credits += 140;
          state.standing -= 1;
          logLine(state, 'Tithe-silk changes hands. The singing, pointedly, stops.');
        },
      },
      {
        label: 'BURN PAST THE FRONT',
        sub: '−16 fuel · hull −4',
        apply(state) {
          state.fuel = Math.max(0, state.fuel - 16);
          state.hull -= 4;
          state.score += 40;
          logLine(state, 'The Folio burns hard for Verdigris, the Front’s ink still wet behind her.');
        },
      },
    ],
  },
  vesperine: {
    id: 'vesperine',
    chapter: 'A DERELICT',
    title: 'THE VESPERINE’S LEDGER',
    prose: 'The derelict Vesperine hangs open, her cargo ledger still warm. Her brass is worth money today; her secret is worth more, but it will take the watch to find.',
    choices: [
      {
        label: 'STRIP HER FOR BRASS',
        sub: '+120 cr · today',
        apply(state) {
          state.credits += 120;
          state.score += 30;
          logLine(state, 'Vesperine stripped: 120 cr of sunken brass, and a silence where a secret was.');
        },
      },
      {
        label: 'SEARCH HER PROPERLY',
        sub: 'a Psalm relic · slow way',
        apply(state) {
          state.relics += 1;
          state.score += 150;
          logLine(state, 'In a wall cavity, wrapped in charts: a Psalm relic, still warm. Relic recovered.');
        },
      },
    ],
  },
  front: {
    id: 'front',
    chapter: 'THE FRONT',
    title: 'INK ON THE WIND',
    prose: 'The Saffron Front is writing over Inkfell’s black rains faster than the chart allows. Ride inside its ink and be carried — or shade the sails and wait it out, poorer and whole.',
    choices: [
      {
        label: 'RIDE THE INK',
        sub: '+90 score · hull −6',
        apply(state) {
          state.hull -= 6;
          state.score += 90;
          logLine(state, 'The Folio rides the ink and comes out gilt. The hull remembers it.');
        },
      },
      {
        label: 'SHADE THE SAILS',
        sub: '−12 fuel · unharmed',
        apply(state) {
          state.fuel = Math.max(0, state.fuel - 12);
          logLine(state, 'Sails shaded, the Folio waits out the weather like a patient book.');
        },
      },
    ],
  },
};

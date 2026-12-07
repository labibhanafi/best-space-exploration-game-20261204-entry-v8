# MERIDIAN FOLIO

A paper-atlas space exploration game, built for the make.fun bounty
[best-space-exploration-game-20261204-1200](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

The Reach is not flown. It is **written** — one league at a time, in ink,
by the survey ship **CSV Folio** and her captain, **Tomas Rhee**,
Chartkeeper-Master of the Guild of the Ninth Meridian. The great chart is
printed on parchment in eight coloured inks, and something is wrong with
the west of it: the **Saffron Front**, a tide of living coral ink, is
writing over the chart faster than the Guild can survey it.

## The fiction

Twenty-one worlds hang on the chart of the **Amberine Reach** — ember
orchards, riverine choir-worlds, counted glaciers, mirror lakes, black
rains, glass fields, two derelict hulks whose ledgers are still warm, and,
at the chart's far corner, **the Drowned Meridian**, where the **Undertow
Psalm** has been sounding since before the Guild kept books. Chart twelve
worlds, recover two Psalm relics, and the Meridian opens. Sound the Psalm
at its source and the folio is complete.

The deck is never idle. At Weftmere a choir under the river ice asks to
be written into the chart — open the ledger (+1 standing, every relic
shows), take their tithe (+140 cr, −1 standing), or burn past the Front
(−16 fuel, hull −4). The derelict Vesperine offers brass today or a
relic tomorrow. The Front itself offers a ride, at hull price. Every
answer is priced, and every price is printed on the cover.

## How to play

- **W A S D / arrows** — thrust, steer, brake; the Folio drifts as a ship should
- **Click a world** — plot the course to it; the chart draws every leg and its fuel
- **E** — sound the nearest world (sounding charts it, properly)
- **L** — land the rover: drive the surface, work the survey lattice
- **K** — on the chart, sink the core drill; on the surface, take a sample
- **F** — dock at Ledgerport: sell the hold, refuel, mend the hull, fit
  four upgrades, and sign the Guild contracts when their terms are met
- **1 / 2 / 3** — answer the deck when a decision stands; the ship holds
  while it stands, as a deck should
- **Captain's saves** — three slots on the chart, saved and loaded in place
- Leave the helm alone and the autopilot flies the attract circuit

## Layout of the entry

- `main.ts` — the hand-in program (Node 22): copies `game/` and
  `screenshots/` to the output directory and writes `dossier.json` with
  the vendored library.
- `game/` — the game itself, plain static files, no build step, no
  network: `index.html` plus ES modules under `game/src/` —
  `config.js` (the Reach, its inks and its prices), `world.js` (the
  expedition's state and rules), `events.js` (the standing decisions),
  `render.js` (every pixel of the plate), `main.js` (the helm),
  `shots.js` (the deterministic screenshot scenes), `input.js`,
  `random.js` (the seeded ink).
- `screenshots/` — four real renders of the game (the first is the
  cover), staged deterministically by `shots.js` via `?shot=` scenes.
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.

Serve it locally with `node serve.ts` and open http://localhost:8080.

## License

MIT — see `LICENSE`.

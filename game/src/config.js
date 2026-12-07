// config.js — the Folio's fixed facts: the paper-and-ink palette, the
// eight world classes of the Amberine Reach with their saturated hues,
// the priced goods, the guild contracts and the expedition's economics.
// Everything the renderer and the world agree on lives here.

export const VIEW_W = 1280;
export const VIEW_H = 800;

export const INK = '#20303a';
export const INK_SOFT = '#4a6270';
export const PAPER = '#f2e8d0';
export const PAPER_DEEP = '#e7d9b8';
export const CREAM = '#f8f1de';
export const SEA_TOP = '#d6e7d8';
export const SEA_BOTTOM = '#aed0bd';
export const CORAL = '#e4572e';
export const BRASS = '#b98a2f';

export const SERIF = 'Georgia, "Times New Roman", serif';
export const SANS = 'system-ui, "Segoe UI", Arial, sans-serif';

// World classes: one saturated hue each, spread around the wheel so the
// chart carries real colour (the atlas prints each class in its own ink).
export const CLASSES = {
  ember: { label: 'EMBER', colour: '#e2603a', tint: '#f6b394' },
  verdant: { label: 'VERDANT', colour: '#43a854', tint: '#a5dba9' },
  ice: { label: 'ICE', colour: '#7fd0e8', tint: '#cdf0f8' },
  mirror: { label: 'MIRROR', colour: '#9370d8', tint: '#cdbcf2' },
  storm: { label: 'STORM', colour: '#eda91e', tint: '#f8d47c' },
  crystal: { label: 'CRYSTAL', colour: '#ec6fa5', tint: '#f8bcd4' },
  derelict: { label: 'DERELICT', colour: '#8b9096', tint: '#c9ccd0' },
  signal: { label: 'SIGNAL', colour: '#ffd94d', tint: '#ffedb0' },
  port: { label: 'PORT', colour: '#f8f1de', tint: '#f8f1de' },
};

// What the rover and the drill bring back, and what Ledgerport pays.
export const GOODS = {
  'tithe-silk': { label: 'Tithe-silk', price: 55 },
  'choir amber': { label: 'Choir amber', price: 80 },
  'psalm reed': { label: 'Psalm reed', price: 120 },
  'ember fruit': { label: 'Ember fruit', price: 45 },
  'ice core': { label: 'Ice core', price: 65 },
  'mirror shard': { label: 'Mirror shard', price: 95 },
  'storm salt': { label: 'Storm salt', price: 70 },
  'sunken brass': { label: 'Sunken brass', price: 88 },
};

// The 21 places of the Reach. x/y are chart fractions (the chart panel
// maps them to pixels); r is the disc radius at capture size.
export const SITES = [
  { id: 'ledgerport', name: 'Ledgerport', cls: 'port', x: 0.075, y: 0.76, r: 15, sub: 'THE ANCHORAGE' },
  { id: 'thistledown', name: 'Thistledown', cls: 'verdant', x: 0.075, y: 0.34, r: 14, sub: 'MEADOW ORBITS' },
  { id: 'cinnabar', name: 'Cinnabar', cls: 'ember', x: 0.175, y: 0.155, r: 16, sub: 'ASH ORCHARDS' },
  { id: 'tallowmere', name: 'Tallowmere', cls: 'mirror', x: 0.135, y: 0.52, r: 15, sub: 'STILL LAKES' },
  { id: 'quillon', name: 'Quillon', cls: 'crystal', x: 0.245, y: 0.56, r: 15, sub: 'REED SPIRES' },
  { id: 'weftmere', name: 'Weftmere', cls: 'verdant', x: 0.315, y: 0.285, r: 20, sub: 'RIVERINE CHOIR' },
  { id: 'corvessa', name: 'Corvessa', cls: 'ember', x: 0.375, y: 0.72, r: 14, sub: 'CINDER BELT' },
  { id: 'hushmoor', name: 'Hushmoor', cls: 'ice', x: 0.375, y: 0.90, r: 14, sub: 'LOW MISTS' },
  { id: 'inkfell', name: 'Inkfell', cls: 'storm', x: 0.435, y: 0.13, r: 16, sub: 'BLACK RAINS' },
  { id: 'saffron', name: 'Saffron Shoal', cls: 'storm', x: 0.475, y: 0.60, r: 13, sub: 'FRONT WATERS' },
  { id: 'verdigris', name: 'Verdigris', cls: 'verdant', x: 0.555, y: 0.365, r: 17, sub: 'COPPER GROVES' },
  { id: 'paleaudit', name: 'The Pale Audit', cls: 'ice', x: 0.675, y: 0.155, r: 16, sub: 'COUNTED GLACIERS' },
  { id: 'rosaline', name: 'Rosaline', cls: 'crystal', x: 0.615, y: 0.555, r: 15, sub: 'GLASS FIELDS' },
  { id: 'vesperine', name: 'Derelict Vesperine', cls: 'derelict', x: 0.565, y: 0.815, r: 14, sub: 'WARM LEDGER' },
  { id: 'catalogue', name: 'Derelict Catalogue', cls: 'derelict', x: 0.685, y: 0.68, r: 13, sub: 'PAPER HULK' },
  { id: 'giltwater', name: 'Giltwater', cls: 'verdant', x: 0.775, y: 0.40, r: 16, sub: 'GOLD REEDS' },
  { id: 'ossuary', name: 'Ossuary Reef', cls: 'derelict', x: 0.715, y: 0.885, r: 13, sub: 'BONE SAILS' },
  { id: 'bellweather', name: 'Bellweather', cls: 'mirror', x: 0.885, y: 0.20, r: 15, sub: 'BELL TOWERS' },
  { id: 'marrowgate', name: 'Marrowgate', cls: 'ember', x: 0.87, y: 0.66, r: 15, sub: 'DEEP ORCHARDS' },
  { id: 'stormledger', name: 'Stormledger', cls: 'storm', x: 0.905, y: 0.875, r: 14, sub: 'WRITTEN RAINS' },
  { id: 'meridian', name: 'The Drowned Meridian', cls: 'signal', x: 0.93, y: 0.055, r: 17, sub: 'THE PSALM' },
];

// Charted legs of the Reach: [fromId, toId, fuel]. The plotted course on
// the cover runs Ledgerport → Quillon → Weftmere → Verdigris.
export const ROUTES = [
  ['ledgerport', 'thistledown', 3], ['ledgerport', 'quillon', 5], ['ledgerport', 'saffron', 8],
  ['thistledown', 'tallowmere', 4], ['tallowmere', 'cinnabar', 5], ['cinnabar', 'weftmere', 4],
  ['quillon', 'weftmere', 4], ['quillon', 'corvessa', 5], ['weftmere', 'inkfell', 6],
  ['weftmere', 'verdigris', 6], ['corvessa', 'hushmoor', 3], ['hushmoor', 'vesperine', 6],
  ['inkfell', 'paleaudit', 8], ['verdigris', 'rosaline', 4], ['verdigris', 'paleaudit', 7],
  ['saffron', 'rosaline', 5], ['rosaline', 'catalogue', 4], ['catalogue', 'vesperine', 5],
  ['vesperine', 'ossuary', 4], ['ossuary', 'stormledger', 4], ['paleaudit', 'bellweather', 6],
  ['bellweather', 'giltwater', 5], ['giltwater', 'marrowgate', 5], ['marrowgate', 'stormledger', 5],
  ['giltwater', 'meridian', 12], ['catalogue', 'marrowgate', 6], ['rosaline', 'giltwater', 6],
];

// What each class yields to the rover (first good) and the drill (second).
export const YIELDS = {
  verdant: ['tithe-silk', 'choir amber'],
  ember: ['ember fruit', 'sunken brass'],
  ice: ['ice core', 'psalm reed'],
  mirror: ['mirror shard', 'sunken brass'],
  storm: ['storm salt', 'ice core'],
  crystal: ['psalm reed', 'mirror shard'],
  derelict: ['sunken brass', 'psalm reed'],
  signal: ['psalm reed', 'choir amber'],
  port: ['tithe-silk', 'tithe-silk'],
};

// Guild contracts, paid at Ledgerport when their terms are met.
export const CONTRACTS = [
  { id: 'sound-inkfell', text: 'Sound Inkfell’s black rains', price: 180, needs: { sounded: 'inkfell' } },
  { id: 'chart-audit', text: 'Chart the Pale Audit', price: 260, needs: { charted: 'paleaudit' } },
  { id: 'two-relics', text: 'Two Psalm relics to the Guild', price: 400, needs: { relics: 2 } },
];

// The four fittings Ledgerport sells.
export const UPGRADES = [
  { id: 'array', name: 'Deep Sounding Array', price: 300, blurb: 'Sounding rings reach half again as far.' },
  { id: 'tracks', name: 'Rover Bog-Tracks', price: 240, blurb: 'The rover works a site in half the time.' },
  { id: 'plating', name: 'Reinforced Plating', price: 350, blurb: '+40 hull, fitted over the old scars.' },
  { id: 'tanks', name: 'Sail Tanks', price: 280, blurb: '+40 fuel in bright new bladders.' },
];

export const START = {
  fuel: 96, fuelMax: 120,
  hull: 96, hullMax: 100,
  credits: 1240, cargoMax: 14,
  day: 23, score: 2860, standing: 2,
};

export const WIN = { charted: 12, relics: 2 };

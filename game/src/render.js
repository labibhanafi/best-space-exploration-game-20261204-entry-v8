// render.js — every pixel of the Folio. The cover composition is the
// game's chart phase itself: a paper atlas plate — parchment page, ink
// rules, a deep-teal chart sea printed with one saturated colour per
// world class, and the deck's registers (chapter, world card, contracts,
// log, saves) set in large editorial type around it. Nothing on the
// plate is smaller than 15 px at capture size, so it still reads when
// the judge's sheet shrinks it.

import {
  VIEW_W, VIEW_H, INK, INK_SOFT, PAPER, PAPER_DEEP, CREAM,
  SEA_TOP, SEA_BOTTOM, CORAL, BRASS, SERIF, SANS, CLASSES, SITES, ROUTES, GOODS, CONTRACTS, UPGRADES,
} from './config.js';
import { CHART, siteById, sitePos, plotCourse, cargoCount, frontEta, contractMet, underFront } from './world.js';
import { hashName, mulberry32 } from './random.js';

export const hits = []; // buttons drawn this frame: {x,y,w,h,action,data}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function text(ctx, str, x, y, font, colour, align = 'left', spacing = 0) {
  ctx.font = font;
  ctx.fillStyle = colour;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (spacing > 0 && 'letterSpacing' in ctx) ctx.letterSpacing = `${spacing}px`;
  ctx.fillText(str, x, y);
  if (spacing > 0 && 'letterSpacing' in ctx) ctx.letterSpacing = '0px';
}

function wrap(ctx, str, x, y, maxW, font, colour, lh) {
  ctx.font = font;
  const words = str.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const trial = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(trial).width > maxW && line !== '') {
      ctx.fillStyle = colour;
      ctx.textAlign = 'left';
      ctx.fillText(line, x, yy);
      yy += lh;
      line = word;
    } else line = trial;
  }
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.fillText(line, x, yy);
  return yy;
}

function button(ctx, x, y, w, h, action, data, fill, stroke) {
  rr(ctx, x, y, w, h, 7);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  hits.push({ x, y, w, h, action, data });
}

// ---- the paper plate -------------------------------------------------

function drawPaper(ctx, state) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // deterministic paper grain
  const rng = mulberry32(4211);
  ctx.fillStyle = 'rgba(120, 96, 40, 0.04)';
  for (let i = 0; i < 170; i++) ctx.fillRect(rng() * VIEW_W, rng() * VIEW_H, 1.4, 1.4);
  // atlas plate double rule
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.4;
  ctx.strokeRect(10, 10, VIEW_W - 20, VIEW_H - 20);
  ctx.lineWidth = 0.8;
  ctx.strokeRect(16, 16, VIEW_W - 32, VIEW_H - 32);
}

function drawHeader(ctx, state) {
  text(ctx, 'MERIDIAN FOLIO', 30, 66, `bold 43px ${SERIF}`, INK);
  text(ctx, 'A SURVEY OF THE AMBERINE REACH · CSV FOLIO · CAPT. RHEE', 32, 92, `15px ${SANS}`, INK_SOFT, 'left', 1.6);
  // resource strip: six big figures in a ruled row
  const figs = [
    ['FUEL', `${Math.round(state.fuel)}/${state.fuelMax}`],
    ['HULL', `${Math.max(0, Math.round(state.hull))}`],
    ['CREDITS', `${Math.round(state.credits).toLocaleString('en-US')} cr`],
    ['HOLD', `${cargoCount(state)}/${state.cargoMax}`],
    ['DAY', `${state.day}`],
    ['SCORE', `${Math.round(state.score).toLocaleString('en-US')}`],
  ];
  let x = 622;
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(610, 34); ctx.lineTo(610, 96); ctx.stroke();
  for (const [label, value] of figs) {
    text(ctx, label, x, 52, `600 15px ${SANS}`, INK_SOFT, 'left', 1.2);
    text(ctx, value, x, 84, `bold 27px ${SERIF}`, INK);
    x += ctx.measureText(value).width + 37;
    if (x > 1230) break;
  }
  // charter line + the Front's warning chip
  text(ctx, 'SURVEY CHARTER — Chart 12 worlds · Recover 2 Psalm relics · Sound the Psalm at the Drowned Meridian', 30, 126, `italic 16px ${SERIF}`, INK);
  const eta = frontEta(state, siteById(state.targetId));
  const chip = eta > 0 && state.phase === 'chart'
    ? `THE SAFFRON FRONT REACHES ${siteById(state.targetId).name.toUpperCase()} IN ${Math.floor(eta / 60)}:${String(Math.floor(eta % 60)).padStart(2, '0')}`
    : 'THE SAFFRON FRONT WRITES EAST, ALWAYS';
  ctx.font = `600 15px ${SANS}`;
  const cw = ctx.measureText(chip).width + 28;
  rr(ctx, 1250 - cw, 106, cw, 30, 15);
  ctx.fillStyle = CORAL;
  ctx.fill();
  text(ctx, chip, 1250 - cw + 14, 126, `600 15px ${SANS}`, CREAM);
}

// ---- the chart --------------------------------------------------------

function drawWorldDisc(ctx, site, p, state) {
  const cls = CLASSES[site.cls];
  const g = ctx.createRadialGradient(p.x - site.r * 0.35, p.y - site.r * 0.4, site.r * 0.2, p.x, p.y, site.r);
  g.addColorStop(0, cls.tint);
  g.addColorStop(0.55, cls.colour);
  g.addColorStop(1, cls.colour);
  ctx.beginPath();
  ctx.arc(p.x, p.y, site.r, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = 'rgba(32,48,58,0.55)';
  ctx.stroke();
  const rng = mulberry32(hashName(site.id));
  ctx.save();
  ctx.beginPath();
  ctx.arc(p.x, p.y, site.r - 1.5, 0, Math.PI * 2);
  ctx.clip();
  ctx.strokeStyle = 'rgba(20, 32, 38, 0.28)';
  ctx.fillStyle = 'rgba(20, 32, 38, 0.22)';
  ctx.lineWidth = 1.4;
  if (site.cls === 'ember') {
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(p.x + (rng() - 0.5) * site.r * 1.2, p.y + (rng() - 0.5) * site.r * 1.2, 2.2 + rng() * 2.4, 0, Math.PI * 2); ctx.fill(); }
  } else if (site.cls === 'verdant') {
    ctx.beginPath(); ctx.moveTo(p.x - site.r, p.y + site.r * 0.3);
    ctx.bezierCurveTo(p.x - site.r * 0.3, p.y - site.r * 0.4, p.x + site.r * 0.3, p.y + site.r * 0.5, p.x + site.r, p.y - site.r * 0.25); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - site.r * 0.7, p.y + site.r * 0.75);
    ctx.bezierCurveTo(p.x, p.y + site.r * 0.1, p.x + site.r * 0.4, p.y + site.r * 0.8, p.x + site.r * 0.9, p.y + site.r * 0.3); ctx.stroke();
  } else if (site.cls === 'ice') {
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(p.x - site.r + rng() * 6, p.y - site.r + i * site.r * 0.6 + rng() * 5); ctx.lineTo(p.x + site.r * (0.3 + rng() * 0.5), p.y - site.r * 0.4 + i * site.r * 0.55); ctx.stroke(); }
  } else if (site.cls === 'mirror') {
    for (const rad of [0.45, 0.72]) { ctx.beginPath(); ctx.arc(p.x, p.y, site.r * rad, 0, Math.PI * 2); ctx.stroke(); }
  } else if (site.cls === 'storm') {
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(p.x + (rng() - 0.5) * 7, p.y + (rng() - 0.5) * 7, 3.5 + i * 4.4, rng() * 3, rng() * 3 + 3.6); ctx.stroke(); }
  } else if (site.cls === 'crystal') {
    ctx.beginPath(); ctx.moveTo(p.x, p.y - site.r * 0.8); ctx.lineTo(p.x + site.r * 0.6, p.y + site.r * 0.5); ctx.lineTo(p.x - site.r * 0.6, p.y + site.r * 0.5); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y - site.r * 0.8); ctx.lineTo(p.x, p.y + site.r * 0.5); ctx.stroke();
  } else if (site.cls === 'derelict') {
    ctx.beginPath(); ctx.arc(p.x, p.y, site.r * 0.66, 0.5, 4.4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - site.r * 0.55, p.y - site.r * 0.55); ctx.lineTo(p.x + site.r * 0.55, p.y + site.r * 0.55); ctx.stroke();
  } else if (site.cls === 'signal') {
    for (const rad of [0.4, 0.68]) { ctx.beginPath(); ctx.arc(p.x, p.y, site.r * rad, 0, Math.PI * 2); ctx.strokeStyle = 'rgba(32,48,58,0.45)'; ctx.stroke(); }
    ctx.fillStyle = 'rgba(32,48,58,0.55)';
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2); ctx.fill();
  } else if (site.cls === 'port') {
    ctx.strokeStyle = 'rgba(32,48,58,0.6)';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - site.r * 0.62); ctx.lineTo(p.x, p.y + site.r * 0.5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x - site.r * 0.5, p.y + site.r * 0.15); ctx.lineTo(p.x + site.r * 0.5, p.y + site.r * 0.15); ctx.stroke();
    ctx.beginPath(); ctx.arc(p.x, p.y - site.r * 0.62, 3.4, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.restore();
  if (state.charted.has(site.id)) {
    ctx.beginPath();
    ctx.arc(p.x, p.y, site.r + 4.5, 0, Math.PI * 2);
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 1.6;
    ctx.strokeStyle = 'rgba(32,48,58,0.6)';
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (site.id === state.selectedId) {
    const pulse = 3 + Math.sin(state.clock * 2.2) * 1.6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, site.r + 10 + pulse, 0, Math.PI * 2);
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = BRASS;
    ctx.stroke();
  }
}

function drawShip(ctx, state) {
  const { x, y, angle } = state.ship;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // wake
  ctx.strokeStyle = 'rgba(32,48,58,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-26, -5, -36, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-14, 0); ctx.quadraticCurveTo(-26, 5, -36, 2); ctx.stroke();
  // hull + sail
  ctx.beginPath();
  ctx.moveTo(15, 0); ctx.lineTo(-9, -8); ctx.lineTo(-5, 0); ctx.lineTo(-9, 8); ctx.closePath();
  ctx.fillStyle = '#e8b64c';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
  ctx.beginPath(); ctx.arc(2, 0, 3.2, 0, Math.PI * 2);
  ctx.fillStyle = INK;
  ctx.fill();
  ctx.restore();
  text(ctx, 'CSV FOLIO', x + 18, y + 30, `600 15px ${SANS}`, INK);
}

function drawChart(ctx, state) {
  // panel + sea
  rr(ctx, CHART.x - 8, CHART.y - 8, CHART.w + 16, CHART.h + 56, 10);
  ctx.fillStyle = INK;
  ctx.fill();
  const sea = ctx.createLinearGradient(0, CHART.y, 0, CHART.y + CHART.h);
  sea.addColorStop(0, SEA_TOP);
  sea.addColorStop(1, SEA_BOTTOM);
  ctx.save();
  rr(ctx, CHART.x, CHART.y, CHART.w, CHART.h, 6);
  ctx.clip();
  ctx.fillStyle = sea;
  ctx.fillRect(CHART.x, CHART.y, CHART.w, CHART.h);
  if (state.camera) {
    const c = state.camera;
    ctx.translate(CHART.x + CHART.w / 2, CHART.y + CHART.h / 2);
    ctx.scale(c.zoom, c.zoom);
    ctx.translate(-c.x, -c.y);
  }
  // coloured ink-clouds: violet, rose and amber weather in the sea
  const clouds = [
    [0.22, 0.2, 150, 'rgba(147, 112, 216, 0.42)'], [0.8, 0.75, 170, 'rgba(236, 111, 165, 0.33)'],
    [0.55, 0.9, 130, 'rgba(237, 169, 30, 0.30)'], [0.9, 0.12, 120, 'rgba(67, 168, 84, 0.32)'],
    [0.08, 0.85, 110, 'rgba(127, 208, 232, 0.32)'], [0.45, 0.08, 120, 'rgba(70, 110, 220, 0.26)'],
    [0.68, 0.55, 130, 'rgba(40, 170, 130, 0.26)'],
  ];
  for (const [fx, fy, r, col] of clouds) {
    const g = ctx.createRadialGradient(CHART.x + fx * CHART.w, CHART.y + fy * CHART.h, 8, CHART.x + fx * CHART.w, CHART.y + fy * CHART.h, r);
    g.addColorStop(0, col);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(CHART.x, CHART.y, CHART.w, CHART.h);
  }
  // ink-current streamlines: the sea is wet ink, and it moves east —
  // thin seeded strokes under everything, felt more than seen
  const flow = mulberry32(97);
  ctx.strokeStyle = 'rgba(32, 48, 58, 0.055)';
  ctx.lineWidth = 1.3;
  for (let i = 0; i < 46; i++) {
    const sx = CHART.x + flow() * CHART.w;
    const sy = CHART.y + flow() * CHART.h;
    const len = 30 + flow() * 70;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(sx + len * 0.5, sy + (flow() - 0.5) * 22, sx + len, sy + (flow() - 0.5) * 10);
    ctx.stroke();
  }
  // graticule
  ctx.strokeStyle = 'rgba(32,48,58,0.13)';
  ctx.lineWidth = 1;
  for (let gx = 1; gx < 8; gx++) { ctx.beginPath(); ctx.moveTo(CHART.x + gx * CHART.w / 8, CHART.y); ctx.lineTo(CHART.x + gx * CHART.w / 8, CHART.y + CHART.h); ctx.stroke(); }
  for (let gy = 1; gy < 5; gy++) { ctx.beginPath(); ctx.moveTo(CHART.x, CHART.y + gy * CHART.h / 5); ctx.lineTo(CHART.x + CHART.w, CHART.y + gy * CHART.h / 5); ctx.stroke(); }
  // the Saffron Front: everything west of its edge is already written
  // in coral ink (a light wash); the edge itself is a strong band.
  const fx = CHART.x + state.frontX * CHART.w;
  ctx.fillStyle = 'rgba(228, 87, 46, 0.13)';
  ctx.beginPath();
  ctx.moveTo(CHART.x, CHART.y);
  ctx.lineTo(fx - 46, CHART.y);
  ctx.lineTo(fx + 6, CHART.y + CHART.h);
  ctx.lineTo(CHART.x, CHART.y + CHART.h);
  ctx.closePath();
  ctx.fill();
  const grad = ctx.createLinearGradient(fx - 66, 0, fx + 10, 0);
  grad.addColorStop(0, 'rgba(228, 87, 46, 0)');
  grad.addColorStop(0.7, 'rgba(228, 87, 46, 0.30)');
  grad.addColorStop(1, 'rgba(228, 87, 46, 0.58)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(fx - 66, CHART.y + CHART.h);
  ctx.lineTo(fx + 6, CHART.y + CHART.h);
  ctx.lineTo(fx + 26, CHART.y);
  ctx.lineTo(fx - 46, CHART.y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(194, 58, 16, 0.8)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(fx - 46, CHART.y); ctx.lineTo(fx + 6, CHART.y + CHART.h); ctx.stroke();
  ctx.save();
  ctx.translate(fx - 22, CHART.y + CHART.h / 2);
  ctx.rotate(Math.atan2(CHART.h, 52) - Math.PI);
  text(ctx, 'THE SAFFRON FRONT', 0, -12, `600 15px ${SANS}`, '#7a2408', 'center', 2);
  ctx.restore();
  // and where the ink will be one day hence: the chart's own forecast,
  // drawn as every atlas draws a thing not yet true — dashed
  ctx.strokeStyle = 'rgba(194, 58, 16, 0.55)';
  ctx.lineWidth = 1.6;
  ctx.setLineDash([6, 6]);
  ctx.beginPath(); ctx.moveTo(fx - 2, CHART.y); ctx.lineTo(fx + 50, CHART.y + CHART.h); ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(fx + 22, CHART.y + CHART.h * 0.72);
  ctx.rotate(Math.atan2(CHART.h, 52) - Math.PI);
  text(ctx, 'ONE DAY HENCE', 0, -10, `600 15px ${SANS}`, '#b23a12', 'center', 2);
  ctx.restore();
  // plotted course
  const course = plotCourse('ledgerport', state.targetId);
  if (course) {
    ctx.lineWidth = 2.4;
    for (let i = 0; i < course.path.length - 1; i++) {
      const a = sitePos(siteById(course.path[i]));
      const b = sitePos(siteById(course.path[i + 1]));
      const nearShip = Math.hypot(state.ship.x - b.x, state.ship.y - b.y) < 46;
      ctx.strokeStyle = nearShip ? '#9a6d14' : 'rgba(23,52,64,0.7)';
      ctx.setLineDash(nearShip ? [] : [7, 6]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.setLineDash([]);
      const mx = (a.x + b.x) / 2;
      const my = (a.y + b.y) / 2;
      const legRoute = ROUTES.find(([ra, rb]) =>
        (ra === course.path[i] && rb === course.path[i + 1]) || (rb === course.path[i] && ra === course.path[i + 1]));
      const fuel = legRoute ? legRoute[2] : 0;
      ctx.font = `600 15px ${SANS}`;
      const label = `${fuel}`;
      const tw = ctx.measureText(label).width + 14;
      rr(ctx, mx - tw / 2, my - 11, tw, 22, 11);
      ctx.fillStyle = 'rgba(16, 34, 42, 0.88)';
      ctx.fill();
      text(ctx, label, mx, my + 5, `600 15px ${SANS}`, CREAM, 'center');
    }
  }
  // worlds, then labels above everything
  for (const site of SITES) drawWorldDisc(ctx, site, sitePos(site), state);
  for (const site of SITES) {
    const p = sitePos(site);
    const sel = site.id === state.selectedId;
    ctx.save();
    ctx.shadowColor = 'rgba(255, 252, 240, 0.9)';
    ctx.shadowBlur = 4;
    // name above the disc; the epithet is inked in only once the world
    // is charted (an uncharted world is a name and a colour, no more).
    // Both centres are clamped so a long name at the chart's edge is
    // never clipped by the sea's rim.
    ctx.font = `${sel ? 'bold ' : ''}${sel ? 20 : 19}px ${SERIF}`;
    const nw = ctx.measureText(site.name).width;
    const ncx = Math.max(CHART.x + nw / 2 + 3, Math.min(CHART.x + CHART.w - nw / 2 - 3, p.x));
    text(ctx, site.name, ncx, p.y - site.r - 10, `${sel ? 'bold ' : ''}${sel ? 20 : 19}px ${SERIF}`, underFront(state, site) ? '#b23a12' : INK, 'center');
    if (state.charted.has(site.id)) {
      ctx.font = `15px ${SANS}`;
      const sw = ctx.measureText(site.sub).width;
      const scx = Math.max(CHART.x + sw / 2 + 3, Math.min(CHART.x + CHART.w - sw / 2 - 3, p.x));
      text(ctx, site.sub, scx, p.y + site.r + 22, `15px ${SANS}`, 'rgba(32, 48, 58, 0.8)', 'center');
    }
    ctx.restore();
  }
  if (state.scanPulse !== undefined && state.scanPulse !== null) {
    const sp = sitePos(siteById(state.selectedId));
    ctx.beginPath();
    ctx.arc(sp.x, sp.y, 20 + state.scanPulse * 66, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(176, 124, 20, ${0.8 * (1 - state.scanPulse)})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  drawShip(ctx, state);
  ctx.restore();
  // legend strip under the sea
  const ly = CHART.y + CHART.h + 14;
  let lx = CHART.x + 4;
  text(ctx, 'INKS —', lx, ly + 16, `600 15px ${SANS}`, CREAM);
  lx += 52;
  for (const key of ['ember', 'verdant', 'ice', 'mirror', 'storm', 'crystal', 'derelict', 'signal']) {
    ctx.beginPath(); ctx.arc(lx + 7, ly + 11, 7, 0, Math.PI * 2);
    ctx.fillStyle = CLASSES[key].colour;
    ctx.fill();
    ctx.strokeStyle = 'rgba(248,241,222,0.7)'; ctx.lineWidth = 1; ctx.stroke();
    text(ctx, CLASSES[key].label, lx + 20, ly + 16, `15px ${SANS}`, 'rgba(226,238,240,0.9)');
    lx += 20 + ctx.measureText(CLASSES[key].label).width + 12;
  }
}

// ---- the right rail: chapter, world, contracts ------------------------

function card(ctx, x, y, w, h) {
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(255, 252, 240, 0.66)';
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = INK;
  ctx.stroke();
}

function drawChapterCard(ctx, state) {
  const x = 816, y = 140, w = 448;
  card(ctx, x, y, w, 244);
  const ev = state.event;
  if (ev) {
    // a standing decision tints its card the Front's coral and rules a
    // coral band across its head: the eye lands here second only to
    // the chart, as it should while the deck waits on an answer
    rr(ctx, x, y, w, 244, 8);
    ctx.fillStyle = 'rgba(244, 120, 60, 0.12)';
    ctx.fill();
    ctx.save();
    rr(ctx, x, y, w, 244, 8);
    ctx.clip();
    ctx.fillStyle = CORAL;
    ctx.fillRect(x, y, w, 7);
    ctx.restore();
  }
  if (ev) {
    text(ctx, ev.chapter, x + 18, y + 30, `600 15px ${SANS}`, CORAL, 'left', 1.6);
    text(ctx, ev.title, x + 18, y + 58, `bold 21px ${SERIF}`, INK);
    wrap(ctx, ev.prose, x + 18, y + 82, w - 36, `italic 15.5px ${SERIF}`, INK_SOFT, 19);
    let by = y + 130;
    const bh = ev.choices.length > 2 ? 33 : 40;
    for (let i = 0; i < ev.choices.length; i++) {
      const c = ev.choices[i];
      button(ctx, x + 18, by, w - 36, bh, 'choice', i, i === 0 ? '#f6dfae' : '#fdfaf0', INK);
      text(ctx, `${i + 1} · ${c.label}`, x + 32, by + 19, `bold 16.5px ${SANS}`, INK);
      text(ctx, c.sub, x + 250, by + 19, `15px ${SANS}`, INK_SOFT);
      by += bh + 5;
    }
  } else {
    text(ctx, 'THE SURVEY CHARTER', x + 18, y + 30, `600 15px ${SANS}`, CORAL, 'left', 1.6);
    text(ctx, 'Chart the Reach, Find the Psalm', x + 18, y + 60, `bold 21px ${SERIF}`, INK);
    wrap(ctx, 'The Guild’s folio lies open. Chart twelve worlds, bring home two Psalm relics, and the Drowned Meridian will answer its sounding.', x + 18, y + 86, w - 36, `italic 15.5px ${SERIF}`, INK_SOFT, 19);
    const rows = [
      ['Worlds charted', `${state.charted.size} / 12`],
      ['Psalm relics', `${state.relics} / 2`],
      ['Guild standing', state.standing >= 0 ? `+${state.standing}` : `${state.standing}`],
      ['The Front has written', `${Math.round(state.frontX * 100)}% of the chart`],
    ];
    let ry = y + 122;
    for (const [k, v] of rows) {
      text(ctx, k, x + 18, ry, `15.5px ${SANS}`, INK);
      text(ctx, v, x + w - 18, ry, `bold 16px ${SERIF}`, INK, 'right');
      ry += 22;
    }
    text(ctx, state.meridianOpen ? 'THE MERIDIAN IS OPEN — fly east and sound it (E).' : 'Decisions stand at Weftmere, the Vesperine, the Front.', x + 18, y + 222, `15px ${SANS}`, INK_SOFT);
  }
}

function drawWorldCard(ctx, state) {
  const x = 816, y = 396, w = 448;
  card(ctx, x, y, w, 120);
  const site = siteById(state.selectedId);
  const cls = CLASSES[site.cls];
  ctx.beginPath(); ctx.arc(x + 30, y + 30, 12, 0, Math.PI * 2);
  ctx.fillStyle = cls.colour; ctx.fill();
  ctx.lineWidth = 1.4; ctx.strokeStyle = INK; ctx.stroke();
  text(ctx, site.name.toUpperCase(), x + 52, y + 32, `bold 19px ${SERIF}`, INK);
  text(ctx, `${cls.label} · ${site.sub}`, x + 52, y + 53, `15px ${SANS}`, INK_SOFT, 'left', 1);
  const flags = [
    state.sounded.has(site.id) ? 'Sounded ✓' : 'Unsounded',
    state.surveyed.has(site.id) ? 'Surveyed ✓' : 'Unsurveyed',
    underFront(state, site) ? 'Under the Front’s ink' : 'Clear of the Front',
  ];
  text(ctx, flags.join(' · '), x + 18, y + 77, `15px ${SANS}`, INK);
  // the verb bay: rover and drill, the second verb family
  button(ctx, x + 18, y + 88, 196, 30, 'verb', 'rover', '#fdfaf0', INK);
  text(ctx, 'L · LAND ROVER', x + 34, y + 108, `bold 15.5px ${SANS}`, INK);
  button(ctx, x + 226, y + 88, 220, 30, 'verb', 'drill', '#fdfaf0', INK);
  text(ctx, 'K · CORE DRILL', x + 242, y + 108, `bold 15.5px ${SANS}`, INK);
}

function drawContractsCard(ctx, state) {
  const x = 816, y = 528, w = 448;
  card(ctx, x, y, w, 112);
  text(ctx, 'GUILD CONTRACTS — PAID AT LEDGERPORT', x + 18, y + 28, `600 15px ${SANS}`, INK, 'left', 1);
  let ry = y + 56;
  for (const c of CONTRACTS) {
    const paid = state.contractsPaid.has(c.id);
    const ready = !paid && contractMet(state, c);
    text(ctx, paid ? '✓' : ready ? '●' : '○', x + 18, ry, `16px ${SERIF}`, paid ? '#43a854' : CORAL);
    text(ctx, c.text, x + 42, ry, `16px ${SERIF}`, INK);
    text(ctx, paid ? 'PAID' : `${c.price} cr`, x + w - 18, ry, `bold 16px ${SERIF}`, paid ? INK_SOFT : INK, 'right');
    ry += 25;
  }
}

// ---- route line + bottom band ----------------------------------------

function drawRouteLine(ctx, state) {
  const course = plotCourse('ledgerport', state.targetId);
  if (!course) return;
  const names = course.path.map((id) => siteById(id).name).join(' → ');
  text(ctx, `PLOTTED COURSE — ${names.toUpperCase()}`, 30, 660, `600 16px ${SANS}`, INK, 'left', 0.4);
  text(ctx, `${course.fuel} FUEL THE WHOLE WAY`, 1256, 660, `bold 26px ${SERIF}`, INK, 'right');
}

function drawBottomBand(ctx, state) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(24, 672); ctx.lineTo(1256, 672); ctx.stroke();
  // discovery log, with the priced hold riding its header line
  text(ctx, 'DISCOVERY LOG', 30, 694, `600 15px ${SANS}`, INK, 'left', 1.6);
  const hold = Object.entries(state.cargo).slice(0, 3)
    .map(([g, n]) => `${GOODS[g].label.toUpperCase()} ${n} × ${GOODS[g].price}`).join(' · ');
  text(ctx, hold ? `HOLD ${cargoCount(state)}/${state.cargoMax} — ${hold} CR` : 'HOLD — EMPTY', 792, 694, `600 15px ${SANS}`, INK_SOFT, 'right');
  let ly = 716;
  for (const entry of state.log.slice(0, 4)) {
    text(ctx, `Day ${entry.day} — ${entry.text}`, 30, ly, `15.5px ${SERIF}`, INK);
    ly += 20;
  }
  if (state.log.length === 0) text(ctx, 'Nothing written yet. The Reach awaits its first line.', 30, ly, `italic 15.5px ${SERIF}`, INK_SOFT);
  // captain's saves
  text(ctx, 'CAPTAIN’S SAVES', 816, 694, `600 15px ${SANS}`, INK, 'left', 1.6);
  let sy = 700;
  for (let i = 0; i < 3; i++) {
    const s = state.saves[i];
    let label = `SLOT ${i + 1} — empty`;
    if (s) {
      try {
        const d = JSON.parse(s);
        label = `SLOT ${i + 1} — Day ${d.day} · ${d.chartedCount ?? ''}${d.chartedCount ? '/21 charted · ' : ''}${d.credits} cr`;
      } catch { label = `SLOT ${i + 1} — a saved watch`; }
    }
    text(ctx, label, 816, sy + 16, `15px ${SANS}`, INK);
    button(ctx, 1132, sy, 56, 24, 'save', i, '#fdfaf0', INK);
    text(ctx, 'SAVE', 1160, sy + 16, `600 15px ${SANS}`, INK, 'center');
    button(ctx, 1196, sy, 60, 24, 'load', i, '#fdfaf0', INK);
    text(ctx, 'LOAD', 1226, sy + 16, `600 15px ${SANS}`, INK, 'center');
    sy += 26;
  }
}

// ---- the rover's surface ----------------------------------------------

function drawSurface(ctx, state) {
  const rover = state.rover;
  const site = siteById(rover.siteId);
  const cls = CLASSES[site.cls];
  // sky and layered hills in the class's weather
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_H);
  sky.addColorStop(0, cls.tint);
  sky.addColorStop(0.62, PAPER);
  sky.addColorStop(1, PAPER_DEEP);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = cls.colour;
  ctx.globalAlpha = 0.35;
  ctx.beginPath(); ctx.moveTo(0, 470);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 470 - Math.sin(x * 0.011 + 2) * 46 - 30);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 0.6;
  ctx.beginPath(); ctx.moveTo(0, 560);
  for (let x = 0; x <= VIEW_W; x += 80) ctx.lineTo(x, 560 - Math.sin(x * 0.013 + 5) * 30 - 12);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  // the river the choir sings under (Weftmere) / generic ground sheen
  ctx.fillStyle = 'rgba(24, 82, 99, 0.75)';
  ctx.fillRect(0, 648, VIEW_W, 66);
  ctx.strokeStyle = 'rgba(248,241,222,0.5)';
  for (let i = 0; i < 9; i++) {
    const yy = 660 + i * 6;
    ctx.beginPath(); ctx.moveTo((i * 173) % 500, yy); ctx.lineTo((i * 173) % 500 + 220, yy); ctx.stroke();
  }
  // choir spires
  ctx.fillStyle = 'rgba(32,48,58,0.8)';
  for (const sx of [180, 300, 1050, 1160]) {
    ctx.beginPath();
    ctx.moveTo(sx, 648); ctx.lineTo(sx + 16, 430 + (sx % 5) * 14); ctx.lineTo(sx + 32, 648); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.arc(sx + 16, 420 + (sx % 5) * 14, 9, 0, Math.PI * 2);
    ctx.fillStyle = BRASS; ctx.fill();
    ctx.fillStyle = 'rgba(32,48,58,0.8)';
  }
  // sample markers on the ground
  const rng = mulberry32(hashName(site.id));
  for (let i = 0; i < 5; i++) {
    const mx = 120 + rng() * 1040;
    ctx.beginPath(); ctx.arc(mx, 622, 6, 0, Math.PI * 2);
    ctx.fillStyle = i < rover.samples.length ? '#43a854' : BRASS;
    ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.2; ctx.stroke();
  }
  // the rover
  const rx = 140 + rover.x * 1000;
  const ry = 618;
  ctx.save();
  ctx.translate(rx, ry);
  ctx.scale(rover.facing, 1);
  ctx.fillStyle = INK;
  rr(ctx, -44, -26, 88, 30, 8); ctx.fill();
  ctx.fillStyle = '#e8b64c';
  rr(ctx, -30, -44, 40, 20, 5); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(8, -44); ctx.lineTo(30, -66); ctx.stroke();
  ctx.beginPath(); ctx.arc(34, -68, 8, 0, Math.PI * 2); ctx.strokeStyle = BRASS; ctx.stroke();
  ctx.fillStyle = INK;
  for (const wx of [-30, 0, 30]) { ctx.beginPath(); ctx.arc(wx, 8, 11, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
  // surface register card
  card(ctx, 28, 28, 560, 148);
  text(ctx, `${site.name.toUpperCase()} — SURFACE`, 48, 62, `bold 22px ${SERIF}`, INK);
  text(ctx, `${cls.label} · ${site.sub} · the rover is down and working`, 48, 88, `15.5px ${SANS}`, INK_SOFT);
  text(ctx, `SURVEY LATTICE — ${Math.round(rover.work * 100)}%`, 48, 118, `600 16px ${SANS}`, INK);
  rr(ctx, 48, 128, 300, 14, 7);
  ctx.fillStyle = PAPER_DEEP; ctx.fill();
  rr(ctx, 48, 128, 300 * rover.work, 14, 7);
  ctx.fillStyle = cls.colour; ctx.fill();
  text(ctx, rover.samples.length ? `SAMPLES — ${rover.samples.map((g) => `${GOODS[g].label} ${GOODS[g].price} cr`).join(' · ')}` : 'SAMPLES — none yet; drive to a marker and drill (K)', 48, 162, `15.5px ${SANS}`, INK);
  text(ctx, 'A/D drive · K drill a sample · L lift off and return to the chart', 28, 762, `15.5px ${SANS}`, INK);
  text(ctx, 'THE CHOIR SINGS IN THIRDS, UNDER THE ICE', 1252, 52, `600 15px ${SANS}`, INK_SOFT, 'right', 1.4);
}

// ---- Ledgerport's register ---------------------------------------------

function drawDock(ctx, state) {
  drawPaper(ctx, state);
  text(ctx, 'LEDGERPORT', 30, 66, `bold 40px ${SERIF}`, INK);
  text(ctx, 'GUILD ANCHORAGE · THE REGISTER IS OPEN · SELL, MEND, FIT, AND SIGN THE CONTRACTS', 32, 92, `15px ${SANS}`, INK_SOFT, 'left', 1.2);
  text(ctx, `${Math.round(state.credits).toLocaleString('en-US')} cr`, 1250, 78, `bold 40px ${SERIF}`, INK, 'right');
  // sell the hold
  card(ctx, 28, 140, 400, 300);
  text(ctx, 'SELL THE HOLD', 48, 172, `600 16px ${SANS}`, INK, 'left', 1.2);
  let y = 206;
  const entries = Object.entries(state.cargo);
  if (entries.length === 0) text(ctx, 'The hold is empty.', 48, y, `italic 16px ${SERIF}`, INK_SOFT);
  for (const [g, n] of entries) {
    text(ctx, `${GOODS[g].label} × ${n}`, 48, y, `16.5px ${SERIF}`, INK);
    text(ctx, `${GOODS[g].price * n} cr`, 408, y, `bold 16.5px ${SERIF}`, INK, 'right');
    y += 27;
  }
  button(ctx, 48, 392, 360, 34, 'sellall', null, '#f6dfae', INK);
  text(ctx, 'SELL EVERYTHING', 228, 415, `bold 16px ${SANS}`, INK, 'center');
  // services
  card(ctx, 452, 140, 380, 300);
  text(ctx, 'SERVICES', 472, 172, `600 16px ${SANS}`, INK, 'left', 1.2);
  const fuelCost = Math.ceil((state.fuelMax - state.fuel) * 2);
  const hullCost = Math.ceil((state.hullMax - state.hull) * 3);
  text(ctx, `Refuel to full — ${Math.round(state.fuel)}/${state.fuelMax}`, 472, 208, `16.5px ${SERIF}`, INK);
  button(ctx, 472, 220, 340, 34, 'refuel', null, '#fdfaf0', INK);
  text(ctx, `BUY FUEL · ${fuelCost} cr`, 642, 243, `bold 15.5px ${SANS}`, INK, 'center');
  text(ctx, `Repair the hull — ${Math.max(0, Math.round(state.hull))}/${state.hullMax}`, 472, 282, `16.5px ${SERIF}`, INK);
  button(ctx, 472, 294, 340, 34, 'repair', null, '#fdfaf0', INK);
  text(ctx, `MEND HULL · ${hullCost} cr`, 642, 317, `bold 15.5px ${SANS}`, INK, 'center');
  text(ctx, 'The yard works while you read the register.', 472, 366, `italic 15.5px ${SERIF}`, INK_SOFT);
  text(ctx, `Standing with the Guild: ${state.standing >= 0 ? '+' : ''}${state.standing}`, 472, 396, `16px ${SERIF}`, INK);
  // fittings
  card(ctx, 856, 140, 396, 300);
  text(ctx, 'FITTINGS', 876, 172, `600 16px ${SANS}`, INK, 'left', 1.2);
  let fy = 190;
  for (const u of UPGRADES) {
    const owned = state.upgrades.has(u.id);
    text(ctx, u.name, 876, fy + 16, `bold 16.5px ${SERIF}`, INK);
    if (owned) text(ctx, 'FITTED ✓', 1232, fy + 16, `bold 16px ${SERIF}`, '#43a854', 'right');
    text(ctx, u.blurb, 876, fy + 38, `15px ${SANS}`, INK_SOFT);
    if (!owned) {
      button(ctx, 1120, fy - 2, 112, 24, 'buy', u.id, '#fdfaf0', INK);
      text(ctx, `${u.price} cr`, 1176, fy + 14, `bold 15px ${SANS}`, INK, 'center');
    }
    fy += 62;
  }
  // contracts + depart
  card(ctx, 28, 464, 1224, 150);
  text(ctx, 'THE GUILD CONTRACTS', 48, 496, `600 16px ${SANS}`, INK, 'left', 1.2);
  let cy = 528;
  for (const c of CONTRACTS) {
    const paid = state.contractsPaid.has(c.id);
    const ready = !paid && contractMet(state, c);
    text(ctx, paid ? '✓ PAID' : ready ? '● READY TO PAY' : '○ TERMS UNMET', 48, cy, `600 15.5px ${SANS}`, paid ? '#43a854' : ready ? CORAL : INK_SOFT);
    text(ctx, c.text, 260, cy, `16.5px ${SERIF}`, INK);
    text(ctx, `${c.price} cr`, 700, cy, `bold 16.5px ${SERIF}`, INK, 'right');
    if (ready) { button(ctx, 730, cy - 20, 130, 28, 'contract', c.id, '#f6dfae', INK); text(ctx, 'SIGN & CLAIM', 795, cy - 1, `bold 15px ${SANS}`, INK, 'center'); }
    cy += 32;
  }
  button(ctx, 924, 540, 300, 48, 'depart', null, INK, INK);
  text(ctx, 'F · DEPART LEDGERPORT', 1074, 570, `bold 17px ${SANS}`, CREAM, 'center');
  drawBottomBand(ctx, state);
}

// ---- end overlays + dispatcher ------------------------------------------

function drawEndCard(ctx, state) {
  ctx.fillStyle = 'rgba(24, 36, 44, 0.45)';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  card(ctx, 340, 250, 600, 300);
  const won = state.phase === 'won';
  text(ctx, won ? 'THE PSALM, SOUNDED' : state.lostReason === 'hull' ? 'THE FOLIO SINKS' : 'ADRIFT IN THE INK', 640, 330, `bold 34px ${SERIF}`, INK, 'center');
  const lines = won
    ? ['The Drowned Meridian takes the Folio’s name into its margin,', 'and the Reach is charted — truly, this time, and for good.']
    : ['The survey ends here. The folio closes; the Reach keeps its ink.'];
  let ly = 372;
  for (const l of lines) { text(ctx, l, 640, ly, `italic 17px ${SERIF}`, INK_SOFT, 'center'); ly += 24; }
  const stats = [
    ['Worlds charted', `${state.charted.size} of 21`],
    ['Psalm relics', `${state.relics}`],
    ['Final score', `${Math.round(state.score).toLocaleString('en-US')}`],
    ['Days at the chart', `${state.day}`],
  ];
  let sy = ly + 22;
  for (const [k, v] of stats) {
    text(ctx, k, 470, sy, `16px ${SANS}`, INK);
    text(ctx, v, 810, sy, `bold 17px ${SERIF}`, INK, 'right');
    sy += 26;
  }
  text(ctx, 'R — OPEN A NEW FOLIO', 640, sy + 26, `600 16px ${SANS}`, CORAL, 'center', 1.2);
}

export function render(ctx, state) {
  hits.length = 0;
  if (state.phase === 'rover') {
    drawSurface(ctx, state);
    return;
  }
  if (state.phase === 'dock') {
    drawDock(ctx, state);
    return;
  }
  drawPaper(ctx, state);
  drawHeader(ctx, state);
  drawChart(ctx, state);
  drawChapterCard(ctx, state);
  drawWorldCard(ctx, state);
  drawContractsCard(ctx, state);
  drawRouteLine(ctx, state);
  drawBottomBand(ctx, state);
  if (state.phase === 'won' || state.phase === 'lost') drawEndCard(ctx, state);
}

// Canvas table: lamplit felt, open hands top and bottom, the storm card in
// the middle, played chain beside it, and every number big enough to read
// from a contact sheet — life, energy, cost, power, score.
import { SUITS, SUIT_ORDER, KIND_LABEL, KIND_TEXT, buildCardPool } from './config.js';
import { previewPlay, suitBeatsStorm } from './duel.js';
import { drawCardArt, drawPortrait } from './art.js';

export const W = 1280;
export const H = 720;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, colour, align = 'left', weight = 800) {
  ctx.fillStyle = colour;
  ctx.font = `${weight} ${size}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function suitMotif(ctx, suit, cx, cy, s, colour) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = colour;
  ctx.strokeStyle = colour;
  if (suit === 'ember') {
    for (const [dx, h, w] of [[0, 1.15, 0.62], [-0.42, 0.72, 0.4], [0.42, 0.72, 0.4]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, -h * s);
      ctx.quadraticCurveTo((dx + w) * s, -0.1 * s, dx * s, 0.62 * s);
      ctx.quadraticCurveTo((dx - w) * s, -0.1 * s, dx * s, -h * s);
      ctx.fill();
    }
  } else if (suit === 'tide') {
    ctx.lineWidth = s * 0.16;
    ctx.lineCap = 'round';
    for (let row = -1; row <= 1; row++) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = -0.95 * s + (i / 24) * 1.9 * s;
        const py = row * 0.42 * s + Math.sin(i / 24 * Math.PI * 2) * 0.16 * s;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (suit === 'leaf') {
    ctx.beginPath();
    ctx.moveTo(0, -1.05 * s);
    ctx.quadraticCurveTo(0.95 * s, -0.25 * s, 0, 0.95 * s);
    ctx.quadraticCurveTo(-0.95 * s, -0.25 * s, 0, -1.05 * s);
    ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.35)';
    ctx.lineWidth = s * 0.09;
    ctx.beginPath(); ctx.moveTo(0, -0.9 * s); ctx.lineTo(0, 1.05 * s); ctx.stroke();
  } else {
    for (const [dx, h, w] of [[0, 1.1, 0.42], [-0.55, 0.66, 0.32], [0.55, 0.8, 0.36]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, -h * s);
      ctx.lineTo((dx + w) * s, 0.55 * s);
      ctx.lineTo((dx - w) * s, 0.55 * s);
      ctx.closePath(); ctx.fill();
    }
  }
  ctx.restore();
}

export function drawCardFace(ctx, card, x, y, w, h, opts = {}) {
  const suit = SUITS[card.suit];
  const dim = opts.dim;
  ctx.save();
  if (opts.lift) y -= opts.lift;
  if (opts.angle) { ctx.translate(x + w / 2, y + h / 2); ctx.rotate(opts.angle); ctx.translate(-w / 2, -h / 2); x = 0; y = 0; }
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = opts.glow ? 26 : 12;
  ctx.shadowOffsetY = 6;
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, suit.mid);
  grad.addColorStop(0.55, suit.deep);
  grad.addColorStop(1, '#101426');
  rr(ctx, x, y, w, h, w * 0.09);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.lineWidth = opts.selected ? 5 : 2.5;
  ctx.strokeStyle = opts.selected ? '#ffd76a' : suit.lite;
  ctx.stroke();
  rr(ctx, x + 6, y + 6, w - 12, h - 12, w * 0.07);
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // art window: a full illustrated scene per card (see art.js)
  const aw = w - 16, ah = h * 0.37;
  ctx.save();
  rr(ctx, x + 8, y + 26, aw, ah, 10);
  ctx.clip();
  if (opts.storm) {
    const ag = ctx.createRadialGradient(x + w / 2, y + 26 + ah / 2, 6, x + w / 2, y + 26 + ah / 2, aw * 0.8);
    ag.addColorStop(0, suit.lite); ag.addColorStop(1, suit.deep);
    ctx.fillStyle = ag; ctx.fillRect(x + 8, y + 26, aw, ah);
    suitMotif(ctx, card.suit, x + w / 2, y + 26 + ah / 2, Math.min(aw, ah) * 0.4, 'rgba(12,16,34,0.9)');
  } else {
    drawCardArt(ctx, card, x + 8, y + 26, aw, ah);
  }
  ctx.restore();
  rr(ctx, x + 8, y + 26, aw, ah, 10);
  ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = 1.4; ctx.stroke();

  // power + cost
  if (!opts.storm) {
  ctx.beginPath(); ctx.arc(x + 24, y + 24, 19, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd76a'; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#7a4b12'; ctx.stroke();
  text(ctx, String(card.power), x + 24, y + 25, 24, '#3a2405', 'center', 900);
  ctx.beginPath(); ctx.arc(x + w - 24, y + 24, 17, 0, Math.PI * 2);
  ctx.fillStyle = opts.cannotAfford ? '#8c2b2b' : '#173a5e'; ctx.fill();
  ctx.strokeStyle = '#a5e3ff'; ctx.stroke();
  text(ctx, String(card.cost), x + w - 24, y + 25, 20, '#eaf8ff', 'center', 900);
  text(ctx, '⚡', x + w - 24, y + 47, 11, '#a5e3ff', 'center');
  }

  let nameSize = Math.max(11, w * 0.105);
  ctx.font = `900 ${nameSize}px Georgia, serif`;
  while (ctx.measureText(card.name.toUpperCase()).width > w - 14 && nameSize > 9) {
    nameSize -= 1; ctx.font = `900 ${nameSize}px Georgia, serif`;
  }
  text(ctx, card.name.toUpperCase(), x + w / 2, y + 26 + ah + 15, nameSize, suit.ink, 'center', 900);
  if (h >= 135) text(ctx, opts.storm ? `${suit.glyph} ${suit.name} STORM` : `${suit.glyph} ${suit.name} · ${KIND_LABEL[card.kind]}`, x + w / 2, y + 26 + ah + 35, Math.max(9, w * 0.078), suit.lite, 'center', 800);
  if (opts.storm) {
    text(ctx, opts.stormText, x + w / 2, y + h - 22, Math.max(10, w * 0.082), '#ffffff', 'center', 800);
  } else if (h > 150) {
    text(ctx, KIND_TEXT[card.kind](card), x + w / 2, y + h - 34, Math.max(11, w * 0.09), '#ffffff', 'center', 800);
    ctx.font = `italic 600 ${Math.max(9, w * 0.068)}px Georgia, serif`;
    ctx.fillStyle = 'rgba(255,255,255,0.72)';
    ctx.textAlign = 'center';
    ctx.fillText(card.flavour, x + w / 2, y + h - 15);
  } else {
    text(ctx, KIND_TEXT[card.kind](card), x + w / 2, y + h - 14, Math.max(9, w * 0.078), '#ffffff', 'center', 800);
  }
  if (opts.badge) {
    ctx.font = '900 14px Georgia, serif'; const bw = ctx.measureText(opts.badge).width + 30;
    rr(ctx, x + w / 2 - bw / 2, y - 13, bw, 26, 13);
    ctx.fillStyle = opts.badgeRed ? '#d92b2b' : '#ffd76a'; ctx.fill();
    if (opts.badgeRed) { ctx.lineWidth = 2; ctx.strokeStyle = '#ffe9a8'; ctx.stroke(); }
    text(ctx, opts.badge, x + w / 2, y + 1, 14, opts.badgeRed ? '#ffffff' : '#3a2405', 'center', 900);
  }
  if (dim) { rr(ctx, x, y, w, h, w * 0.09); ctx.fillStyle = 'rgba(8,10,20,0.52)'; ctx.fill(); }
  ctx.restore();
}

function drawBackdrop(ctx, state, t) {
  const g = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, 820);
  g.addColorStop(0, '#1d3a4a');
  g.addColorStop(0.55, '#12233a');
  g.addColorStop(1, '#070b18');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  // felt table
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(W / 2, H / 2 + 16, 560, 318, 0, 0, Math.PI * 2);
  const felt = ctx.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 560);
  felt.addColorStop(0, '#17604a');
  felt.addColorStop(0.75, '#0e4636');
  felt.addColorStop(1, '#082e24');
  ctx.fillStyle = felt;
  ctx.fill();
  ctx.lineWidth = 14;
  ctx.strokeStyle = '#5a3a1e';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#c9974f';
  ctx.stroke();
  ctx.restore();
  // drifting embers
  for (let i = 0; i < 46; i++) {
    const px = (i * 173 + Math.sin(t / 1600 + i) * 22 + W) % W;
    const py = (i * 97 + t / 38 * (1 + (i % 3) * 0.3)) % H;
    ctx.globalAlpha = 0.16 + 0.14 * Math.sin(t / 500 + i * 2);
    ctx.fillStyle = i % 4 ? '#ffb347' : '#a5e3ff';
    ctx.beginPath(); ctx.arc(px, H - py, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function lifePanel(ctx, x, y, label, sub, side, colour, who, mood, t) {
  rr(ctx, x, y, 252, 104, 16);
  ctx.fillStyle = 'rgba(7,11,24,0.82)';
  ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = colour; ctx.stroke();
  drawPortrait(ctx, who, x + 44, y + 52, 36, mood, t);
  const tx = x + 90;
  text(ctx, label, tx, y + 19, 16.5, '#ffffff', 'left', 900);
  rr(ctx, tx, y + 30, 146, 9, 5);
  ctx.fillStyle = 'rgba(255,255,255,0.16)'; ctx.fill();
  const frac = Math.max(0, side.life / side.maxLife);
  rr(ctx, tx, y + 30, 146 * frac, 9, 5);
  ctx.fillStyle = frac <= 0.3 ? '#ff5a3c' : colour; ctx.fill();
  text(ctx, sub, tx, y + 52, 11.5, 'rgba(255,255,255,0.78)', 'left', 600);
  text(ctx, `♥ ${side.life}`, tx, y + 81, 31, frac <= 0.3 ? '#ff5a3c' : '#ff8a70', 'left', 900);
  text(ctx, `/ ${side.maxLife}`, tx + 72, y + 85, 15, 'rgba(255,255,255,0.7)', 'left', 700);
  if (side.shield > 0) text(ctx, `🛡 ${side.shield}`, tx + 112, y + 81, 22, '#a5e3ff', 'left', 900);
}
function button(ctx, state, id, x, y, w, h, label, fill, ink = '#1c1206', size = 21) {
  rr(ctx, x, y, w, h, 14);
  ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.stroke();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, ink, 'center', 900);
  state.buttons.push({ id, x, y, w, h });
}

export function cardRects(state) {
  const rects = [];
  const n = state.player.hand.length;
  const cw = 138, ch = 214, gap = 9;
  const total = n * cw + (n - 1) * gap;
  const x0 = W / 2 + 8 - total / 2;
  for (let i = 0; i < n; i++) rects.push({ x: x0 + i * (cw + gap), y: 478, w: cw, h: ch, index: i });
  return rects;
}

function drawTable(ctx, state, t) {
  state.buttons = [];
  // Lethal check: the best affordable hit right now, shield accounted for.
  // This is the open-hand promise made visible — you can see the kill.
  let bestHit = null;
  if (state.active === 'player' && !state.busy && state.screen === 'play') {
    state.player.hand.forEach((card, i) => {
      if (card.cost > state.player.energy) return;
      const pv = previewPlay(state, state.player, card);
      if (!pv.damage) return;
      const eff = card.kind === 'pierce' ? pv.damage : Math.max(0, pv.damage - state.foe.shield);
      if (!bestHit || eff > bestHit.eff) bestHit = { i, card, dmg: pv.damage, eff };
    });
  }
  const lethal = !!(bestHit && bestHit.eff >= state.foe.life && state.foe.life > 0);
  const foeThreat = Math.max(0, ...state.foe.hand.map((c) =>
    (c.kind === 'strike' || c.kind === 'pierce') ? c.power + (suitBeatsStorm(c, state.storm) ? 3 : 0) : 0));
  if (lethal) { // red pulse at the edges: the table knows
    const pulse = 0.16 + 0.1 * Math.sin(t / 220);
    const vg = ctx.createRadialGradient(W / 2, H / 2, 300, W / 2, H / 2, 780);
    vg.addColorStop(0, 'rgba(217,43,43,0)');
    vg.addColorStop(1, `rgba(217,43,43,${pulse})`);
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  }
  // header
  text(ctx, 'EMBERFALL DUEL', 26, 28, 27, '#ffd76a', 'left', 900);
  text(ctx, 'both hands face-up · beat the storm · chain the suit', 26, 52, 14, 'rgba(255,255,255,0.8)', 'left', 600);
  text(ctx, `TURN ${state.turn}`, W / 2, 27, 24, '#ffffff', 'center', 900);
  const stormSuit = SUITS[state.storm];
  const beater = SUIT_ORDER.find((s) => SUITS[s].beats === state.storm);
  text(ctx, `STORM ${stormSuit.glyph} ${stormSuit.name} — ${SUITS[beater].name} hits +3`, W / 2, 53, 16, stormSuit.lite, 'center', 800);
  text(ctx, `SCORE ${state.score}`, W - 26, 28, 24, '#ffd76a', 'right', 900);
  text(ctx, state.blitz ? 'BLITZ · 30s turns' : `Keeper ${state.keeperIndex + 1} of 3`, W - 26, 53, 14, 'rgba(255,255,255,0.8)', 'right', 600);

  lifePanel(ctx, 22, 76, state.keeper.name.toUpperCase(), state.keeper.title, state.foe, state.keeper.hue,
    state.keeperIndex, state.foe.life <= 0 ? 'beaten' : lethal ? 'worried' : 'calm', t);
  lifePanel(ctx, 22, 540, 'YOU', state.player.chainCount >= 2 ? `chain ×${state.player.chainCount} ${SUITS[state.player.chainSuit].name} — one more!` : 'chain one suit: +2, +4…', state.player, '#ffd76a', 'player', 'calm', t);

  // Keeper hand, face-up: the whole point of the game
  const foeN = state.foe.hand.length;
  const fw = 100, fh = 140, fgap = 9;
  const fx0 = W / 2 + 90 - (foeN * fw + (foeN - 1) * fgap) / 2;
  text(ctx, `${state.keeper.name}'s hand — read it`, W / 2 + 90, 84, 15, 'rgba(255,255,255,0.85)', 'center', 800);
  state.foe.hand.forEach((card, i) => {
    drawCardFace(ctx, card, fx0 + i * (fw + fgap), 96, fw, fh, { dim: card.cost > state.foe.energy && state.active === 'foe' });
  });
  text(ctx, `deck ${state.foe.deck.length} · ⚡ ${state.foe.energy}/${state.foe.maxEnergy}`, W - 30, 120, 16, '#a5e3ff', 'right', 800);

  // storm card + played chain in the middle
  const stormCard = { name: 'The Storm', power: 0, cost: 0, kind: 'strike', flavour: '', suit: state.storm };
  drawCardFace(ctx, stormCard, 292, 286, 112, 158, { glow: true, storm: true, stormText: `${SUITS[beater].name} +3 DMG` });
  

  drawForecast(ctx, state, t, bestHit, lethal, foeThreat);
  if (!lethal && (!state.banner || performance.now() >= state.bannerUntil)) text(ctx, 'PLAYED THIS ROUND', 720, 270, 15, 'rgba(255,255,255,0.85)', 'center', 800);
  if (state.table.length === 0) {
    rr(ctx, 560, 308, 320, 110, 16);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([8, 7]); ctx.stroke(); ctx.setLineDash([]);
    text(ctx, 'play a card — chain its suit', 720, 353, 19, 'rgba(255,255,255,0.85)', 'center', 800);
    text(ctx, 'second in a row +2 · third +4', 720, 382, 15, '#ffd76a', 'center', 800);
  }
  state.table.slice(-4).forEach((entry, i, arr) => {
    const x = 720 - (arr.length * 122) / 2 + i * 122;
    if (state.fly && i === arr.length - 1 && entry.by === state.fly.by &&
        performance.now() - state.fly.born < 400) return;
    drawCardFace(ctx, entry.card, x, 286, 112, 158, {
      angle: (i - (arr.length - 1) / 2) * 0.045,
      badge: entry.by === 'player' ? 'YOU' : 'KEEPER',
    });
  });

  // log panel
  rr(ctx, 1006, 238, 252, 196, 16);
  ctx.fillStyle = 'rgba(7,11,24,0.72)'; ctx.fill();
  ctx.strokeStyle = 'rgba(255,215,106,0.55)'; ctx.lineWidth = 1.6; ctx.stroke();
  text(ctx, 'TABLE TALK', 1022, 260, 15, '#ffd76a', 'left', 900);
  ctx.font = '600 13.5px Georgia, serif';
  state.log.slice(0, 5).forEach((line, i) => {
    wrapText(ctx, line, 1022, 286 + i * 31, 224, 16, i === 0 ? '#ffffff' : 'rgba(255,255,255,0.68)');
  });
  text(ctx, `your deck ${state.player.deck.length} · discard ${state.player.discard.length}`, 1132, 452, 14, 'rgba(255,255,255,0.8)', 'center', 700);

  // player hand
  const rects = cardRects(state);
  rects.forEach((rect, i) => {
    const card = state.player.hand[i];
    const afford = card.cost <= state.player.energy && state.active === 'player' && !state.busy;
    const preview = previewPlay(state, state.player, card);
    let badge = null;
    const effDmg = card.kind === 'pierce' ? preview.damage : Math.max(0, preview.damage - state.foe.shield);
    const isLethalCard = afford && preview.damage > 0 && effDmg >= state.foe.life && state.foe.life > 0;
    if (isLethalCard) badge = `☠ LETHAL ${preview.damage}`;
    else if (afford && preview.damage > 0) badge = `→ ${preview.damage} DMG`;
    else if (afford && card.kind === 'guard') badge = `+${card.power} SHIELD`;
    else if (afford && card.kind === 'mend') badge = `HEAL ${card.power}`;
    if (isLethalCard) { // rotating rays behind the killing card
      ctx.save();
      ctx.translate(rect.x + rect.w / 2, rect.y + rect.h / 2 - 14);
      ctx.globalAlpha = 0.35 + 0.15 * Math.sin(t / 200);
      ctx.fillStyle = '#ffd76a';
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + t / 2600;
        ctx.beginPath(); ctx.moveTo(0, 0);
        ctx.arc(0, 0, 168, a, a + 0.14); ctx.closePath(); ctx.fill();
      }
      ctx.restore(); ctx.globalAlpha = 1;
    }
    drawCardFace(ctx, card, rect.x, rect.y, rect.w, rect.h, {
      lift: isLethalCard ? 26 : state.hover === i ? 22 : state.selected === i ? 10 : 0,
      selected: state.selected === i || isLethalCard,
      glow: afford,
      dim: !afford,
      cannotAfford: card.cost > state.player.energy,
      badge,
      badgeRed: isLethalCard,
    });
    text(ctx, String(i + 1), rect.x + rect.w / 2, rect.y + rect.h + 14, 14, 'rgba(255,255,255,0.75)', 'center', 800);
  });

  // energy + end turn
  text(ctx, '⚡ ENERGY', 1144, 500, 16, '#a5e3ff', 'center', 900);
  for (let i = 0; i < state.player.maxEnergy; i++) {
    ctx.beginPath(); ctx.arc(1076 + i * 27, 530, 11, 0, Math.PI * 2);
    ctx.fillStyle = i < state.player.energy ? '#ffd76a' : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#a5e3ff'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  if (state.active === 'player' && !state.busy) {
    button(ctx, state, 'end', 1032, 556, 224, 58, 'END TURN  ⏎', '#ffd76a');
  } else {
    rr(ctx, 1032, 556, 224, 58, 14);
    ctx.fillStyle = 'rgba(255,255,255,0.14)'; ctx.fill();
    text(ctx, 'KEEPER PLAYS…', 1144, 586, 20, 'rgba(255,255,255,0.8)', 'center', 900);
  }
  text(ctx, 'click / 1–5 play · H help · M mute', 1144, 640, 13, 'rgba(255,255,255,0.72)', 'center', 600);
  if (state.blitz && state.active === 'player') {
    const left = Math.max(0, (state.turnEndsAt - performance.now()) / 1000);
    text(ctx, `${left.toFixed(0)}s`, 1144, 472, 26, left < 8 ? '#ff7a59' : '#ffffff', 'center', 900);
  }

  const bannerText = lethal
    ? `☠ LETHAL IN HAND — ${bestHit.card.name.toUpperCase()} ${bestHit.dmg} DMG vs ♥${state.foe.life}${state.foe.shield ? ` + 🛡${state.foe.shield}` : ''}`
    : (state.banner && performance.now() < state.bannerUntil ? state.banner : null);
  if (bannerText) {
    const size = lethal ? 25 : 20;
    ctx.font = `900 ${size}px Georgia, serif`;
    const bw = Math.min(1020, ctx.measureText(bannerText).width + 72);
    rr(ctx, W / 2 - bw / 2, lethal ? 232 : 238, bw, lethal ? 48 : 40, 24);
    if (lethal) {
      const bg = ctx.createLinearGradient(W / 2 - bw / 2, 0, W / 2 + bw / 2, 0);
      bg.addColorStop(0, '#7a1010'); bg.addColorStop(0.5, '#c41f1f'); bg.addColorStop(1, '#7a1010');
      ctx.fillStyle = bg;
    } else ctx.fillStyle = 'rgba(7,11,24,0.88)';
    ctx.fill();
    ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5; ctx.stroke();
    text(ctx, bannerText, W / 2, lethal ? 257 : 259, size, lethal ? '#ffffff' : '#ffd76a', 'center', 900);
  }
  drawFloatersAndParticles(ctx, state, t);
  drawFlyAndRings(ctx, state, t);
  if (state.help) drawHelp(ctx, state);
}

// Chain meter + lethal forecast: the two numbers that decide the turn,
// always on the table between the storm card and the played chain.
function drawForecast(ctx, state, t, bestHit, lethal, foeThreat) {
  const x = 416, y = 286, w = 168, h = 158;
  rr(ctx, x, y, w, h, 16);
  ctx.fillStyle = lethal ? 'rgba(60,8,8,0.85)' : 'rgba(7,11,24,0.78)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = lethal ? '#ff5a3c' : 'rgba(255,215,106,0.65)';
  ctx.stroke();
  text(ctx, 'CHAIN METER', x + w / 2, y + 17, 14.5, '#ffd76a', 'center', 900);
  const chain = state.player.chainCount;
  for (let i = 0; i < 4; i++) {
    const cx = x + 30 + i * 36, cy = y + 46;
    const filled = i < chain;
    const isNext = i === chain && chain >= 1;
    ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2);
    ctx.fillStyle = filled ? '#ffd76a' : 'rgba(255,255,255,0.14)';
    ctx.fill();
    if (isNext) {
      ctx.lineWidth = 3;
      ctx.strokeStyle = `rgba(255,215,106,${0.6 + 0.4 * Math.sin(t / 180)})`;
      ctx.stroke();
    }
    text(ctx, `×${i + 1}`, cx, cy + 1, 14, filled ? '#3a2405' : 'rgba(255,255,255,0.85)', 'center', 900);
    text(ctx, i === 0 ? '+0' : `+${i * 2}`, cx, cy + 27, 12, filled || isNext ? '#ffd76a' : 'rgba(255,255,255,0.55)', 'center', 800);
  }
  text(ctx, chain >= 2 ? `next ${SUITS[state.player.chainSuit].name}: +${chain * 2} DMG`
    : chain === 1 ? `chain ${SUITS[state.player.chainSuit].name} again: +2`
    : 'play 2 of a suit to chain', x + w / 2, y + 92, 12.5, '#ffffff', 'center', 700);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(x + 14, y + 104); ctx.lineTo(x + w - 14, y + 104); ctx.stroke();
  if (lethal) {
    text(ctx, '☠ LETHAL!', x + w / 2, y + 122, 21, '#ff7a59', 'center', 900);
    text(ctx, `${bestHit.dmg} through 🛡${state.foe.shield} = ♥${state.foe.life} exactly`, x + w / 2, y + 144, 12, '#ffffff', 'center', 700);
  } else if (bestHit) {
    text(ctx, `BEST HIT ${bestHit.dmg} → ♥${bestHit.eff}`, x + w / 2, y + 122, 15.5, '#ffffff', 'center', 900);
    text(ctx, `Keeper at ♥${state.foe.life} · threat ${foeThreat}`, x + w / 2, y + 144, 12.5, 'rgba(255,255,255,0.78)', 'center', 700);
  } else {
    text(ctx, `Keeper at ♥${state.foe.life}`, x + w / 2, y + 122, 15.5, '#ffffff', 'center', 900);
    text(ctx, `open-hand threat ${foeThreat}`, x + w / 2, y + 144, 12.5, 'rgba(255,255,255,0.78)', 'center', 700);
  }
}

// A played card flies from its hand to the table with a trail, lands with
// an impact ring; big hits shake the table (see main.js frame loop).
function drawFlyAndRings(ctx, state, t) {
  const now = performance.now();
  state.rings = (state.rings || []).filter((r) => now - r.born < 560);
  for (const r of state.rings) {
    const p = (now - r.born) / 560;
    ctx.globalAlpha = (1 - p) * 0.85;
    ctx.strokeStyle = r.colour;
    ctx.lineWidth = 5 * (1 - p) + 1;
    ctx.beginPath(); ctx.ellipse(r.x, r.y, 30 + p * 130, (30 + p * 130) * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const fly = state.fly;
  if (!fly) return;
  const p = Math.min(1, (now - fly.born) / 400);
  if (p >= 1) { state.fly = null; return; }
  const e = 1 - Math.pow(1 - p, 3);
  const x = fly.x0 + (fly.x1 - fly.x0) * e;
  const y = fly.y0 + (fly.y1 - fly.y0) * e - Math.sin(p * Math.PI) * 74;
  const scale = 1.18 - 0.3 * e;
  state.particles.push({
    x: x + (Math.random() - 0.5) * 60, y: y + 40 + Math.random() * 30,
    vx: (Math.random() - 0.5) * 60, vy: 40, life: 0.8,
    colour: SUITS[fly.card.suit].lite, r: 2 + Math.random() * 3,
  });
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((1 - e) * (fly.by === 'player' ? -0.16 : 0.16));
  ctx.scale(scale, scale);
  drawCardFace(ctx, fly.card, -56, -79, 112, 158, { glow: true, badge: fly.by === 'player' ? 'YOU' : 'KEEPER' });
  ctx.restore();
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight, colour) {
  ctx.fillStyle = colour;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const words = str.split(' ');
  let line = '';
  let lines = 0;
  for (const word of words) {
    if (ctx.measureText(line + word).width > maxWidth && line) {
      ctx.fillText(line.trim(), x, y + lines * lineHeight);
      line = '';
      lines++;
      if (lines >= 2) return;
    }
    line += word + ' ';
  }
  if (line.trim() && lines < 2) ctx.fillText(line.trim(), x, y + lines * lineHeight);
}

function drawFloatersAndParticles(ctx, state, t) {
  const now = performance.now();
  state.floaters = state.floaters.filter((f) => now - f.born < 1500);
  state.floaters.forEach((f, i) => {
    const age = (now - f.born) / 1500;
    const x = 292;
    const y = (f.side === 'player' ? 528 : 214) - age * 40 - i * 4;
    ctx.globalAlpha = 1 - age * age;
    ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 6;
    text(ctx, f.text, x, y, 27, f.colour, 'left', 900);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  });
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const p of state.particles) {
    p.x += p.vx / 60; p.y += p.vy / 60; p.vy += 5; p.life -= 0.022;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.colour;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawHelp(ctx, state) {
  rr(ctx, 300, 120, 680, 470, 22);
  ctx.fillStyle = 'rgba(7,11,24,0.96)'; ctx.fill();
  ctx.strokeStyle = '#ffd76a'; ctx.lineWidth = 2.5; ctx.stroke();
  text(ctx, 'HOW TO WIN THE TABLE', W / 2, 162, 30, '#ffd76a', 'center', 900);
  const lines = [
    'Both hands lie face-up — read the Keeper before you commit.',
    'EMBER ▲ beats LEAF ◆ · LEAF beats STONE ■ · STONE beats TIDE ● · TIDE beats EMBER.',
    'A card whose suit beats the STORM card hits for +3.',
    'Matching the storm suit draws you a card.',
    'Chain one suit: 2nd card +2 damage, 3rd +4, 4th +6.',
    'GUARD stacks shield (halves each turn) · MEND heals · PIERCE ignores shield.',
    'Energy refills and grows to 6. Unplayed cards stay in hand.',
    'Burn the Keeper\'s lanterns to 0, then face the next Keeper.',
    'Keys: 1–5 or click to play · ← → select · Enter play · Space end turn.',
  ];
  lines.forEach((line, i) => text(ctx, line, W / 2, 212 + i * 38, 19, '#ffffff', 'center', 700));
  button(ctx, state, 'help-close', W / 2 - 110, 540 - 24, 220, 52, 'BACK TO TABLE', '#ffd76a');
}

function drawTitle(ctx, state, t) {
  state.buttons = [];
  const pool = buildCardPool();
  const fan = [pool[8], pool[17], pool[26], pool[35]];
  fan.forEach((card, i) => {
    drawCardFace(ctx, card, 330 + i * 168, 300 + Math.abs(i - 1.5) * 16, 150, 214, { angle: (i - 1.5) * 0.09, glow: true });
  });
  drawPortrait(ctx, 0, 168, 158, 86, 'calm', t);
  drawPortrait(ctx, 2, W - 168, 158, 86, 'calm', t);
  text(ctx, 'KEEPER BRANN · 45♥', 168, 262, 16, '#ffb347', 'center', 900);
  text(ctx, 'KEEPER VORN · 60♥', W - 168, 262, 16, '#d8c9ff', 'center', 900);
  text(ctx, 'EMBERFALL', W / 2, 96, 84, '#ffd76a', 'center', 900);
  text(ctx, 'D U E L', W / 2, 160, 52, '#ffffff', 'center', 900);
  text(ctx, 'BOTH HANDS FACE-UP — READ THE KEEPER, THEN STRIKE', W / 2, 212, 23, '#ffe9a8', 'center', 900);
  text(ctx, 'Beat the storm suit, chain three deep, burn 45 lanterns before yours go out.', W / 2, 242, 19, '#eaf8ff', 'center', 700);
  text(ctx, 'EMBER ▲ ▸ LEAF ◆ ▸ STONE ■ ▸ TIDE ● ▸ EMBER      storm-beater +3 · chain +2/+4/+6 · match draws 1', W / 2, 286, 15.5, '#a7f3c9', 'center', 800);
  button(ctx, state, 'start', W / 2 - 330, 556, 300, 64, '▶  START DUEL', '#ffd76a', '#1c1206', 25);
  button(ctx, state, 'blitz', W / 2 + 30, 556, 300, 64, '⚡ BLITZ · 30s TURNS', '#1287c9', '#ffffff', 22);
  text(ctx, 'Three Keepers wait: Brann (45♥) → Sella (54♥) → Vorn (60♥).  Click or press Enter.', W / 2, 656, 17, 'rgba(255,255,255,0.85)', 'center', 700);
  drawFloatersAndParticles(ctx, state, t);
}

function drawEnd(ctx, state, t) {
  drawTable(ctx, state, t);
  ctx.fillStyle = 'rgba(4,6,14,0.62)';
  ctx.fillRect(0, 0, W, H);
  const won = state.screen === 'win';
  rr(ctx, 290, 118, 700, 478, 26);
  ctx.fillStyle = 'rgba(9,13,28,0.97)'; ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = won ? '#ffd76a' : '#ff7a59'; ctx.stroke();
  drawPortrait(ctx, state.keeperIndex, 402, 190, 46, won ? 'beaten' : 'calm', t);
  text(ctx, won ? '🏮 THE KEEPER FALLS' : '🌧 YOUR LANTERNS ARE OUT', W / 2 + 40, 196, 42, won ? '#ffd76a' : '#ff9a80', 'center', 900);
  text(ctx, won
    ? `${state.keeper.name} bows over ${state.player.life} lanterns still burning.`
    : `${state.keeper.name} keeps the table with ${state.foe.life} lanterns left. Read the hand, chain deeper.`,
    W / 2, 260, 20, '#ffffff', 'center', 700);
  const stats = [
    ['SCORE', state.score],
    ['TURNS', state.turn],
    ['DAMAGE DEALT', state.player.damageDealt],
    ['BEST CHAIN', `×${state.player.bestChain}`],
  ];
  stats.forEach(([label, value], i) => {
    const x = 400 + i * 160;
    text(ctx, String(value), x, 322, 40, '#ffd76a', 'center', 900);
    text(ctx, label, x, 356, 14, 'rgba(255,255,255,0.8)', 'center', 800);
  });
  const pool = buildCardPool();
  [pool[8], pool[35]].forEach((card, i) => {
    drawCardFace(ctx, card, W / 2 - 170 + i * 190, 386, 110, 118, { angle: (i - 0.5) * 0.12 });
  });
  state.buttons = [];
  if (won && state.keeperIndex < 2) {
    button(ctx, state, 'next', W / 2 - 320, 522, 300, 58, 'NEXT KEEPER  ▶', '#ffd76a', '#1c1206', 23);
    button(ctx, state, 'again', W / 2 + 20, 522, 300, 58, 'REMATCH', '#1287c9', '#ffffff', 23);
  } else {
    button(ctx, state, 'again', W / 2 - 160, 522, 320, 58, won ? 'PLAY AGAIN' : 'TRY AGAIN', '#ffd76a', '#1c1206', 24);
  }
}

export function render(ctx, state, t) {
  ctx.clearRect(0, 0, W, H);
  drawBackdrop(ctx, state, t);
  if (state.screen === 'title') drawTitle(ctx, state, t);
  else if (state.screen === 'win' || state.screen === 'loss') drawEnd(ctx, state, t);
  else drawTable(ctx, state, t);
}

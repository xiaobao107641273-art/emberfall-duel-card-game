// Procedural card illustration + Keeper portraits. Every one of the 96
// cards gets its own scene: a layered backdrop (disc, god-rays, ridge
// lines, foreground silhouettes, drifting motes) and a silhouette emblem
// chosen from the card's name, so no two cards in a hand read as the same
// picture at thumbnail size.
import { SUITS } from './config.js';

function hash(n) {
  let x = (n + 1) * 2654435761 % 4294967296;
  x ^= x >> 13; x = x * 1274126177 % 4294967296; x ^= x >> 16;
  return (x % 10000) / 10000;
}

const EMBLEM = [
  [/hex/, 'hex'], [/echo/, 'echo'], [/ward/, 'shield'],
  [/fox|wolf|hound|stag|imp|giant|colossus/, 'beast'], [/ox|ram|titan|golem|boulderback|matriarch/, 'horned'],
  [/serpent|leviathan|riptide|siphon|maw/, 'serpent'], [/crown/, 'crown'],
  [/wall|aegis|oath|guard/, 'shield'], [/dagger|lancer|needle|jab|lash|knife|edge|dart|slinger|toss/, 'blade'],
  [/wave|bath|bottle|bell|deluge|maelstrom|foam|coral|brine|current|pearl|harbour|drowning/, 'wave'],
  [/saint|medic|shrine|reader|courier|runner|keeper|sage|diver|thief|prospector|cartographer|mother|heartfire|firefly/, 'figure'],
  [/phoenix|emberfall|spark|kindle/, 'phoenix'],
  [/ambush|briar|fern|vine|canopy|verdant|seed|moss|thorn|heartwood|grove|acorn|petal|pollen|kelp|world tree|ancient/, 'tree'],
  [/crystal|fault|granite|quarry|pebble|worldspine|mountain|obsidian|amethyst|slate|gravel|runestone|grave|spring/, 'crystal'],
  [/debt|magma|coal|forge|ash|cinder|kiln|slag|hearth|wildfire|sunfall|flare|quake|drift|step/, 'flame'],
];

export function emblemFor(card) {
  const name = card.name.toLowerCase();
  for (const [re, kind] of EMBLEM) if (re.test(name)) return kind;
  return 'flame';
}

function beast(ctx, s, horned) {
  // Quadruped silhouette: body, head, ears/horns, legs, sweeping tail.
  ctx.beginPath();
  ctx.moveTo(-0.95 * s, 0.28 * s);
  ctx.quadraticCurveTo(-1.25 * s, -0.35 * s, -0.78 * s, -0.52 * s); // tail up
  ctx.quadraticCurveTo(-0.55 * s, -0.28 * s, -0.38 * s, -0.34 * s);
  ctx.lineTo(0.28 * s, -0.42 * s);                                   // back
  ctx.lineTo(0.52 * s, -0.78 * s);                                   // neck
  if (horned) {
    ctx.quadraticCurveTo(0.86 * s, -1.02 * s, 0.98 * s, -0.66 * s);  // horn curl
    ctx.quadraticCurveTo(0.78 * s, -0.72 * s, 0.74 * s, -0.5 * s);
  } else {
    ctx.lineTo(0.62 * s, -1.02 * s); ctx.lineTo(0.78 * s, -0.74 * s); // ear
    ctx.lineTo(0.96 * s, -0.94 * s); ctx.lineTo(0.94 * s, -0.6 * s);  // ear 2
  }
  ctx.lineTo(1.08 * s, -0.38 * s);                                   // muzzle
  ctx.lineTo(0.78 * s, -0.22 * s);
  ctx.lineTo(0.62 * s, 0.05 * s);                                    // chest
  ctx.lineTo(0.66 * s, 0.78 * s); ctx.lineTo(0.46 * s, 0.78 * s);    // front leg
  ctx.lineTo(0.38 * s, 0.3 * s);
  ctx.lineTo(-0.3 * s, 0.34 * s);                                    // belly
  ctx.lineTo(-0.34 * s, 0.78 * s); ctx.lineTo(-0.54 * s, 0.78 * s);  // back leg
  ctx.lineTo(-0.62 * s, 0.22 * s);
  ctx.quadraticCurveTo(-0.9 * s, 0.42 * s, -0.95 * s, 0.28 * s);
  ctx.fill();
  // eye
  ctx.save(); ctx.globalCompositeOperation = 'destination-out';
  ctx.beginPath(); ctx.arc(0.72 * s, -0.52 * s, 0.07 * s, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

function emblem(ctx, kind, s, ink, lite) {
  ctx.fillStyle = ink; ctx.strokeStyle = ink; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (kind === 'beast') beast(ctx, s, false);
  else if (kind === 'horned') beast(ctx, s, true);
  else if (kind === 'serpent') {
    ctx.lineWidth = s * 0.34;
    ctx.beginPath();
    ctx.moveTo(-0.95 * s, 0.62 * s);
    ctx.bezierCurveTo(-0.3 * s, 0.95 * s, 0.55 * s, 0.5 * s, 0.3 * s, 0.02 * s);
    ctx.bezierCurveTo(0.08 * s, -0.42 * s, -0.5 * s, -0.3 * s, -0.28 * s, -0.66 * s);
    ctx.stroke();
    ctx.beginPath(); // head
    ctx.moveTo(-0.28 * s, -0.98 * s); ctx.lineTo(0.28 * s, -0.72 * s);
    ctx.lineTo(-0.05 * s, -0.44 * s); ctx.lineTo(-0.52 * s, -0.62 * s);
    ctx.closePath(); ctx.fill();
    ctx.lineWidth = s * 0.09; // tongue
    ctx.beginPath(); ctx.moveTo(0.24 * s, -0.7 * s); ctx.lineTo(0.62 * s, -0.6 * s);
    ctx.moveTo(0.62 * s, -0.6 * s); ctx.lineTo(0.78 * s, -0.74 * s);
    ctx.moveTo(0.62 * s, -0.6 * s); ctx.lineTo(0.8 * s, -0.46 * s); ctx.stroke();
  } else if (kind === 'crown') {
    ctx.beginPath();
    ctx.moveTo(-0.95 * s, 0.55 * s); ctx.lineTo(-0.8 * s, -0.55 * s);
    ctx.lineTo(-0.34 * s, 0.02 * s); ctx.lineTo(0, -0.85 * s);
    ctx.lineTo(0.34 * s, 0.02 * s); ctx.lineTo(0.8 * s, -0.55 * s);
    ctx.lineTo(0.95 * s, 0.55 * s); ctx.closePath(); ctx.fill();
    ctx.fillRect(-0.95 * s, 0.68 * s, 1.9 * s, 0.2 * s);
    ctx.fillStyle = lite;
    for (const dx of [-0.8, 0, 0.8]) { ctx.beginPath(); ctx.arc(dx * s, (dx === 0 ? -0.98 : -0.68) * s, 0.13 * s, 0, Math.PI * 2); ctx.fill(); }
    ctx.beginPath(); ctx.arc(0, 0.3 * s, 0.17 * s, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'shield') {
    ctx.beginPath();
    ctx.moveTo(0, -0.95 * s); ctx.lineTo(0.78 * s, -0.68 * s);
    ctx.quadraticCurveTo(0.82 * s, 0.25 * s, 0, 0.95 * s);
    ctx.quadraticCurveTo(-0.82 * s, 0.25 * s, -0.78 * s, -0.68 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = lite; ctx.lineWidth = s * 0.11;
    ctx.beginPath(); ctx.moveTo(0, -0.72 * s); ctx.lineTo(0, 0.68 * s);
    ctx.moveTo(-0.55 * s, -0.34 * s); ctx.lineTo(0.55 * s, -0.34 * s); ctx.stroke();
  } else if (kind === 'blade') {
    ctx.save(); ctx.rotate(0.6);
    ctx.beginPath();
    ctx.moveTo(0, -1.1 * s); ctx.lineTo(0.17 * s, -0.15 * s);
    ctx.lineTo(0.1 * s, 0.42 * s); ctx.lineTo(-0.1 * s, 0.42 * s);
    ctx.lineTo(-0.17 * s, -0.15 * s); ctx.closePath(); ctx.fill();
    ctx.fillRect(-0.5 * s, 0.42 * s, 1.0 * s, 0.16 * s);
    ctx.fillRect(-0.09 * s, 0.58 * s, 0.18 * s, 0.42 * s);
    ctx.beginPath(); ctx.arc(0, 1.08 * s, 0.14 * s, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  } else if (kind === 'wave') {
    ctx.lineWidth = s * 0.3;
    ctx.beginPath();
    ctx.arc(0.05 * s, 0.05 * s, 0.72 * s, Math.PI * 0.95, Math.PI * 2.25);
    ctx.stroke();
    ctx.lineWidth = s * 0.22;
    ctx.beginPath(); ctx.arc(0.18 * s, 0.12 * s, 0.38 * s, Math.PI * 1.05, Math.PI * 2.3); ctx.stroke();
    ctx.fillStyle = lite;
    for (const [dx, dy, r] of [[-0.78, 0.62, 0.13], [-0.35, 0.82, 0.1], [0.55, 0.78, 0.12], [0.88, 0.45, 0.09]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'figure') {
    ctx.strokeStyle = lite; ctx.lineWidth = s * 0.1; // halo
    ctx.beginPath(); ctx.ellipse(0, -0.88 * s, 0.42 * s, 0.15 * s, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = ink;
    ctx.beginPath(); ctx.arc(0, -0.42 * s, 0.3 * s, 0, Math.PI * 2); ctx.fill(); // head
    ctx.beginPath(); // robe
    ctx.moveTo(-0.26 * s, -0.18 * s); ctx.quadraticCurveTo(0, -0.34 * s, 0.26 * s, -0.18 * s);
    ctx.lineTo(0.62 * s, 0.92 * s); ctx.lineTo(-0.62 * s, 0.92 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = lite; // lantern in hand
    ctx.beginPath(); ctx.arc(0.58 * s, 0.28 * s, 0.17 * s, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = ink; ctx.lineWidth = s * 0.08;
    ctx.beginPath(); ctx.moveTo(0.3 * s, 0.02 * s); ctx.lineTo(0.56 * s, 0.14 * s); ctx.stroke();
  } else if (kind === 'phoenix') {
    for (const dir of [-1, 1]) { // wings
      ctx.beginPath();
      ctx.moveTo(0, 0.1 * s);
      ctx.quadraticCurveTo(dir * 0.85 * s, -0.85 * s, dir * 1.05 * s, -0.95 * s);
      ctx.quadraticCurveTo(dir * 0.72 * s, -0.28 * s, dir * 0.95 * s, -0.18 * s);
      ctx.quadraticCurveTo(dir * 0.55 * s, 0.12 * s, dir * 0.7 * s, 0.34 * s);
      ctx.quadraticCurveTo(dir * 0.3 * s, 0.32 * s, 0, 0.42 * s);
      ctx.fill();
    }
    ctx.beginPath(); // body + head + tail flames
    ctx.moveTo(0, -0.78 * s); ctx.lineTo(0.16 * s, -0.5 * s);
    ctx.quadraticCurveTo(0.3 * s, 0.15 * s, 0.14 * s, 0.5 * s);
    ctx.lineTo(0.34 * s, 1.0 * s); ctx.lineTo(0.02 * s, 0.68 * s);
    ctx.lineTo(-0.3 * s, 1.02 * s); ctx.lineTo(-0.14 * s, 0.5 * s);
    ctx.quadraticCurveTo(-0.3 * s, 0.1 * s, -0.14 * s, -0.5 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = lite;
    ctx.beginPath(); ctx.arc(0.05 * s, -0.62 * s, 0.07 * s, 0, Math.PI * 2); ctx.fill();
  } else if (kind === 'tree') {
    ctx.fillRect(-0.09 * s, 0.15 * s, 0.18 * s, 0.8 * s); // trunk
    for (const [dx, dy, r] of [[0, -0.55, 0.62], [-0.48, -0.12, 0.44], [0.48, -0.12, 0.44], [0, 0.08, 0.5]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, r * s, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = lite;
    for (let i = 0; i < 7; i++) {
      const a = hash(i * 7 + 3) * Math.PI * 2, rr2 = hash(i * 13 + 1) * 0.62 * s;
      ctx.beginPath(); ctx.arc(Math.cos(a) * rr2, -0.28 * s + Math.sin(a) * rr2 * 0.8, 0.07 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'crystal') {
    for (const [dx, h, w] of [[0, 1.05, 0.34], [-0.52, 0.68, 0.26], [0.52, 0.8, 0.28]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, -h * s); ctx.lineTo((dx + w) * s, 0.1 * s);
      ctx.lineTo((dx + w * 0.7) * s, 0.85 * s); ctx.lineTo((dx - w * 0.7) * s, 0.85 * s);
      ctx.lineTo((dx - w) * s, 0.1 * s); ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = lite; ctx.lineWidth = s * 0.07;
    ctx.beginPath(); ctx.moveTo(0, -1.05 * s); ctx.lineTo(0, 0.85 * s); ctx.stroke();
  } else if (kind === 'hex') {
    // A curse pin through a ring: the drain made visible.
    ctx.lineWidth = s * 0.16;
    ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.62 * s, 0, Math.PI * 2); ctx.stroke();
    ctx.save(); ctx.rotate(0.7);
    ctx.beginPath();
    ctx.moveTo(0, -1.15 * s); ctx.lineTo(0.16 * s, -0.2 * s);
    ctx.lineTo(0.07 * s, 0.95 * s); ctx.lineTo(-0.07 * s, 0.95 * s);
    ctx.lineTo(-0.16 * s, -0.2 * s); ctx.closePath(); ctx.fill();
    ctx.restore();
    ctx.fillStyle = lite;
    ctx.beginPath(); ctx.arc(0, 0.05 * s, 0.17 * s, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy] of [[-0.85, -0.7], [0.85, -0.55], [-0.8, 0.75], [0.82, 0.8]]) {
      ctx.beginPath(); ctx.arc(dx * s, dy * s, 0.09 * s, 0, Math.PI * 2); ctx.fill();
    }
  } else if (kind === 'echo') {
    // Concentric sound rings around a struck bell.
    for (const [r, alpha] of [[0.95, 0.35], [0.68, 0.6], [0.42, 0.9]]) {
      ctx.globalAlpha = alpha; ctx.lineWidth = s * 0.13;
      ctx.beginPath(); ctx.arc(0, 0, r * s, Math.PI * 0.65, Math.PI * 1.85); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, r * s, -Math.PI * 0.35, Math.PI * 0.85); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.beginPath(); // bell
    ctx.moveTo(-0.34 * s, 0.42 * s);
    ctx.quadraticCurveTo(-0.3 * s, -0.35 * s, 0, -0.48 * s);
    ctx.quadraticCurveTo(0.3 * s, -0.35 * s, 0.34 * s, 0.42 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = lite;
    ctx.beginPath(); ctx.arc(0, 0.58 * s, 0.13 * s, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -0.62 * s, 0.1 * s, 0, Math.PI * 2); ctx.fill();
  } else { // flame
    for (const [dx, h, w] of [[0, 1.12, 0.55], [-0.48, 0.7, 0.36], [0.48, 0.82, 0.4]]) {
      ctx.beginPath();
      ctx.moveTo(dx * s, -h * s);
      ctx.quadraticCurveTo((dx + w) * s, -0.05 * s, dx * s, 0.72 * s);
      ctx.quadraticCurveTo((dx - w) * s, -0.05 * s, dx * s, -h * s);
      ctx.fill();
    }
    ctx.fillStyle = lite;
    ctx.beginPath();
    ctx.moveTo(0, -0.42 * s);
    ctx.quadraticCurveTo(0.26 * s, 0.12 * s, 0, 0.55 * s);
    ctx.quadraticCurveTo(-0.26 * s, 0.12 * s, 0, -0.42 * s);
    ctx.fill();
  }
}

// Paints the illustration inside the card's art window (already clipped by
// caller to a rounded rect). Deterministic per card id.
export function drawCardArt(ctx, card, x, y, w, h) {
  const suit = SUITS[card.suit];
  const id = card.id ?? 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, suit.lite);
  sky.addColorStop(0.6, suit.mid);
  sky.addColorStop(1, suit.deep);
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  // sun / moon disc, position varies per card
  const discX = x + w * (0.24 + hash(id * 3) * 0.52);
  const discY = y + h * (0.26 + hash(id * 5) * 0.2);
  const discR = h * (0.2 + hash(id * 7) * 0.1);
  ctx.globalAlpha = 0.9; ctx.fillStyle = '#fff8e6';
  ctx.beginPath(); ctx.arc(discX, discY, discR, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 0.28;
  ctx.beginPath(); ctx.arc(discX, discY, discR * 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // god-rays fanning from the disc
  ctx.save();
  ctx.translate(discX, discY);
  ctx.fillStyle = 'rgba(255,248,230,0.13)';
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + hash(id * 41) * 0.7;
    ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.arc(0, 0, w * 1.15, a, a + 0.13); ctx.closePath(); ctx.fill();
  }
  ctx.restore();
  // ridge silhouettes, two depths
  for (const [depth, alpha] of [[0.62, 0.35], [0.78, 0.6]]) {
    ctx.fillStyle = `rgba(10,14,30,${alpha})`;
    ctx.beginPath(); ctx.moveTo(x, y + h);
    const peaks = 5;
    for (let i = 0; i <= peaks; i++) {
      const px = x + (i / peaks) * w;
      const py = y + h * (depth + (hash(id * 11 + i * 17 + depth * 100) - 0.5) * 0.22);
      ctx.lineTo(px, py);
    }
    ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  }
  // drifting motes / stars
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 14; i++) {
    const px = x + hash(id * 19 + i * 23) * w;
    const py = y + hash(id * 29 + i * 31) * h * 0.7;
    ctx.globalAlpha = 0.25 + hash(id + i) * 0.6;
    ctx.beginPath(); ctx.arc(px, py, 1 + hash(i * 3 + id) * 1.8, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // emblem, dark silhouette with a pale rim offset for depth
  const s = Math.min(w, h) * 0.36;
  const cx = x + w / 2, cy = y + h * 0.54;
  ctx.save(); ctx.translate(cx + 2.5, cy + 2.5);
  emblem(ctx, emblemFor(card), s, 'rgba(255,248,230,0.55)', 'rgba(255,248,230,0.55)');
  ctx.restore();
  ctx.save(); ctx.translate(cx, cy);
  emblem(ctx, emblemFor(card), s, 'rgba(12,16,34,0.92)', suit.lite);
  ctx.restore();
  // foreground grass / shard silhouettes along the bottom edge
  ctx.fillStyle = 'rgba(6,9,20,0.85)';
  for (let i = 0; i < 11; i++) {
    const bx = x + (i / 10) * w + (hash(id * 53 + i * 7) - 0.5) * 8;
    const bh = h * (0.1 + hash(id * 59 + i * 11) * 0.16);
    ctx.beginPath();
    ctx.moveTo(bx - 5, y + h); ctx.lineTo(bx, y + h - bh); ctx.lineTo(bx + 5, y + h);
    ctx.closePath(); ctx.fill();
  }
  // vignette so the emblem pops
  const vg = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, w * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(4,6,14,0.38)');
  ctx.fillStyle = vg; ctx.fillRect(x, y, w, h);
  ctx.restore();
}

const KEEPER_LOOK = [
  { hood: '#8a2b12', trim: '#ffb347', skin: '#f0c297', crest: 'flame' },
  { hood: '#0d4a6e', trim: '#a5e3ff', skin: '#e8b48c', crest: 'wave' },
  { hood: '#14532d', trim: '#a7f3c9', skin: '#e8b48c', crest: 'tree' },
  { hood: '#3b2f5e', trim: '#d8c9ff', skin: '#d9a37e', crest: 'crown' },
  { hood: '#155e63', trim: '#b8f1ff', skin: '#f0c297', crest: 'shield' },
  { hood: '#5e4a12', trim: '#ffd76a', skin: '#d9a37e', crest: 'hex' },
  { hood: '#2e2450', trim: '#c9b8ff', skin: '#e8b48c', crest: 'echo' },
  { hood: '#4a1020', trim: '#ff8a70', skin: '#f0c297', crest: 'crown' },
];
const PLAYER_LOOK = { hood: '#0e5c46', trim: '#ffd76a', skin: '#f0c297', crest: 'lantern' };

// Hooded Keeper medallion. mood: 'calm' | 'worried' (lethal in your hand)
// | 'beaten'. Drawn centred at (cx, cy) with radius r.
export function drawPortrait(ctx, who, cx, cy, r, mood = 'calm', t = 0) {
  const look = who === 'player' ? PLAYER_LOOK : KEEPER_LOOK[Math.min(who, KEEPER_LOOK.length - 1)];
  ctx.save();
  // medallion backdrop with rays
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.clip();
  const bg = ctx.createRadialGradient(cx, cy - r * 0.3, r * 0.1, cx, cy, r * 1.25);
  bg.addColorStop(0, look.trim); bg.addColorStop(0.55, look.hood); bg.addColorStop(1, '#0a0e1e');
  ctx.fillStyle = bg; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  ctx.globalAlpha = 0.16; ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t / 9000;
    ctx.beginPath(); ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r * 1.3, a, a + 0.16); ctx.closePath(); ctx.fill();
  }
  ctx.globalAlpha = 1;
  const bob = Math.sin(t / 700 + cx) * r * 0.015;
  ctx.translate(0, bob);
  // shoulders / robe
  ctx.fillStyle = look.hood;
  ctx.beginPath();
  ctx.moveTo(cx - r * 0.78, cy + r * 1.05);
  ctx.quadraticCurveTo(cx - r * 0.72, cy + r * 0.34, cx - r * 0.3, cy + r * 0.26);
  ctx.lineTo(cx + r * 0.3, cy + r * 0.26);
  ctx.quadraticCurveTo(cx + r * 0.72, cy + r * 0.34, cx + r * 0.78, cy + r * 1.05);
  ctx.closePath(); ctx.fill();
  // hood
  ctx.beginPath();
  ctx.moveTo(cx, cy - r * 0.92);
  ctx.quadraticCurveTo(cx + r * 0.62, cy - r * 0.78, cx + r * 0.56, cy - r * 0.05);
  ctx.quadraticCurveTo(cx + r * 0.5, cy + r * 0.42, cx + r * 0.34, cy + r * 0.5);
  ctx.lineTo(cx - r * 0.34, cy + r * 0.5);
  ctx.quadraticCurveTo(cx - r * 0.5, cy + r * 0.42, cx - r * 0.56, cy - r * 0.05);
  ctx.quadraticCurveTo(cx - r * 0.62, cy - r * 0.78, cx, cy - r * 0.92);
  ctx.fill();
  // face
  ctx.fillStyle = look.skin;
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.08, r * 0.34, r * 0.42, 0, 0, Math.PI * 2); ctx.fill();
  // hood shadow crescent
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(cx, cy - r * 0.34, r * 0.34, r * 0.2, 0, Math.PI, Math.PI * 2); ctx.fill();
  // beard for Brann / Vorn / Corin, circlet for the rest of the ladder
  if (who === 0 || who === 3 || who === 5) {
    ctx.fillStyle = who === 0 ? '#5a3a22' : who === 5 ? '#8a6a3a' : '#cfd4e6';
    ctx.beginPath();
    ctx.moveTo(cx - r * 0.3, cy + r * 0.08);
    ctx.quadraticCurveTo(cx, cy + r * 0.78, cx + r * 0.3, cy + r * 0.08);
    ctx.quadraticCurveTo(cx, cy + r * 0.34, cx - r * 0.3, cy + r * 0.08);
    ctx.fill();
  }
  if (who === 1 || who === 2 || who === 4 || who === 6 || who === 7) {
    ctx.strokeStyle = look.trim; ctx.lineWidth = r * 0.07;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.16, r * 0.36, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    ctx.fillStyle = look.trim;
    ctx.beginPath(); ctx.arc(cx, cy - r * 0.5, r * 0.09, 0, Math.PI * 2); ctx.fill();
  }
  // eyes + brows by mood
  const eyeY = cy - r * 0.14, eyeDX = r * 0.15;
  ctx.strokeStyle = '#241407'; ctx.lineWidth = Math.max(1.6, r * 0.055); ctx.lineCap = 'round';
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    if (mood === 'beaten') { // X eyes
      const ex = cx + dir * eyeDX, s2 = r * 0.07;
      ctx.moveTo(ex - s2, eyeY - s2); ctx.lineTo(ex + s2, eyeY + s2);
      ctx.moveTo(ex + s2, eyeY - s2); ctx.lineTo(ex - s2, eyeY + s2);
    } else if (mood === 'worried') { // wide eyes
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.ellipse(cx + dir * eyeDX, eyeY, r * 0.085, r * 0.11, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#241407';
      ctx.beginPath(); ctx.arc(cx + dir * eyeDX, eyeY + r * 0.02, r * 0.04, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); // raised brow
      ctx.moveTo(cx + dir * eyeDX - r * 0.1, eyeY - r * 0.24);
      ctx.lineTo(cx + dir * eyeDX + r * 0.1, eyeY - r * 0.3);
    } else { // calm, stern brows angled in
      ctx.fillStyle = '#241407';
      ctx.beginPath(); ctx.arc(cx + dir * eyeDX, eyeY, r * 0.045, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(cx + dir * eyeDX - dir * r * 0.11, eyeY - r * 0.16);
      ctx.lineTo(cx + dir * eyeDX + dir * r * 0.11, eyeY - r * 0.23);
    }
    ctx.stroke();
  }
  // mouth
  ctx.beginPath();
  if (mood === 'worried') ctx.arc(cx, cy + r * 0.22, r * 0.09, 0, Math.PI * 2);
  else if (mood === 'beaten') ctx.arc(cx, cy + r * 0.3, r * 0.12, Math.PI * 1.15, Math.PI * 1.85);
  else { ctx.moveTo(cx - r * 0.11, cy + r * 0.2); ctx.quadraticCurveTo(cx, cy + r * 0.26, cx + r * 0.11, cy + r * 0.2); }
  if (mood === 'worried') { ctx.fillStyle = '#5a2413'; ctx.fill(); } else ctx.stroke();
  // crest above hood
  ctx.save(); ctx.translate(cx, cy - r * 0.98); ctx.scale(0.55, 0.55);
  emblem(ctx, look.crest === 'lantern' ? 'figure' : look.crest, r * 0.5, look.trim, '#fff8e6');
  ctx.restore();
  // held lantern, bottom corner, flame flickers
  const lx = cx + r * 0.62, ly = cy + r * 0.55;
  const flick = 0.85 + Math.sin(t / 130 + cx) * 0.15;
  const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, r * 0.55 * flick);
  glow.addColorStop(0, 'rgba(255,190,80,0.85)'); glow.addColorStop(1, 'rgba(255,150,40,0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(lx, ly, r * 0.55 * flick, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a1a08';
  ctx.fillRect(lx - r * 0.13, ly - r * 0.2, r * 0.26, r * 0.07);
  ctx.fillRect(lx - r * 0.13, ly + r * 0.14, r * 0.26, r * 0.07);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.ellipse(lx, ly, r * 0.09, r * 0.15 * flick, 0, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // medallion ring
  ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.lineWidth = Math.max(2.5, r * 0.07); ctx.strokeStyle = look.trim; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r * 1.06, 0, Math.PI * 2);
  ctx.lineWidth = 1.6; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.stroke();
}

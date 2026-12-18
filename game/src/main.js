// Emberfall Duel entry point: input (mouse + keyboard), the render loop,
// deterministic screenshot states, and the ladder between Keepers.
import { newDuel, playCard, endPlayerTurn, startDuel, burst, pushFloater, rollRelicChoices } from './duel.js';
import { render, cardRects, W, H } from './render.js';
import { SUITS, KEEPERS, weatherForTurn } from './config.js';
import { ensureAudio, soundPlay, soundHit, soundGuard, soundWin, soundLoss } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 7);

let state = newDuel(seed, 0, false);
state.buttons = [];

function resize() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function toLogical(event) {
  const rect = canvas.getBoundingClientRect();
  const scale = Math.min(rect.width / W, rect.height / H);
  const ox = (rect.width - W * scale) / 2;
  const oy = (rect.height - H * scale) / 2;
  return { x: (event.clientX - rect.left - ox) / scale, y: (event.clientY - rect.top - oy) / scale };
}

function announce() {
  status.textContent = `${state.keeper.name} ${state.foe.life} lanterns, you ${state.player.life}. ` +
    `Storm ${SUITS[state.storm].name}. Energy ${state.player.energy}. ` +
    state.player.hand.map((c, i) => `${i + 1}: ${c.name}, power ${c.power}, cost ${c.cost}`).join('. ');
}

function afterPlay(who, played, fromRect) {
  if (!played) return;
  const { card, preview } = played;
  // Fly the card from its hand to the table; land with a ring, shake on big hits.
  const slotX = 720 + Math.min(1, state.table.length - 1) * 40;
  state.fly = {
    card, by: who, born: performance.now(),
    x0: fromRect ? fromRect.x + fromRect.w / 2 : (who === 'player' ? 640 : 730),
    y0: fromRect ? fromRect.y + fromRect.h / 2 : (who === 'player' ? 585 : 166),
    x1: slotX, y1: 365,
  };
  state.rings = state.rings || [];
  setTimeout(() => {
    state.rings.push({ x: slotX, y: 390, born: performance.now(), colour: SUITS[card.suit].lite });
  }, 380);
  if (preview.damage >= 9) state.shakeUntil = performance.now() + 420;
  soundPlay(state.muted);
  if (card.kind === 'guard' || card.kind === 'mend') soundGuard(state.muted);
  else soundHit(state.muted, preview.damage >= 9);
  burst(state, who === 'player' ? 150 : 1130, who === 'player' ? 150 : 560, SUITS[card.suit].lite, preview.chainNext >= 3 ? 44 : 22);
  if (preview.chainNext >= 3) {
    state.banner = `CHAIN ×${preview.chainNext}! ${card.name} lands for ${preview.damage}.`;
    state.bannerUntil = performance.now() + 1500;
  }
  if (state.screen === 'win') soundWin(state.muted);
  if (state.screen === 'loss') soundLoss(state.muted);
  announce();
}

function tryPlay(index) {
  if (state.screen !== 'play' || state.active !== 'player' || state.busy) return;
  ensureAudio();
  const fromRect = cardRects(state)[index];
  const played = playCard(state, 'player', index);
  if (played) {
    state.selected = Math.min(state.selected, Math.max(0, state.player.hand.length - 1));
    afterPlay('player', played, fromRect);
  } else {
    state.banner = 'Not enough energy for that card.';
    state.bannerUntil = performance.now() + 1100;
  }
}

function advanceKeeper(relicId) {
  const { score, relics, keeperIndex, blitz } = state;
  const carried = relicId ? [...relics, relicId] : relics;
  state = newDuel(seed + 31 * (keeperIndex + 1), keeperIndex + 1, blitz, carried);
  state.buttons = [];
  state.score = score;
  startDuel(state);
}

function pressButton(id) {
  ensureAudio();
  if (id === 'start' || id === 'blitz') {
    state = newDuel(seed + Math.floor(Math.random() * 100000), 0, id === 'blitz');
    state.buttons = [];
    startDuel(state);
  } else if (id === 'end') {
    endPlayerTurn(state, {
      after: (ms, fn) => setTimeout(fn, ms),
      onKeeperCard: (card, pick) => afterPlay('foe', { card, preview: state.lastPlay.preview },
        { x: 470 + pick * 109, y: 96, w: 100, h: 140 }),
    });
  } else if (id === 'next') {
    // Fell a Keeper, draft a relic, then climb. No relics left: climb direct.
    if (rollRelicChoices(state).length) { state.screen = 'relic'; }
    else advanceKeeper(null);
  } else if (id.startsWith('relic-')) {
    advanceKeeper(state.relicChoices[Number(id.slice(6))]);
  } else if (id === 'again') {
    const { score, relics, keeperIndex, blitz } = state;
    state = newDuel(seed + Math.floor(Math.random() * 100000), keeperIndex, blitz, relics);
    state.buttons = [];
    state.score = score;
    startDuel(state);
  } else if (id === 'help-close') {
    state.help = false;
  }
  announce();
}

canvas.addEventListener('pointermove', (event) => {
  const p = toLogical(event);
  state.hover = -1;
  if (state.screen === 'play') {
    cardRects(state).forEach((rect, i) => {
      if (p.x >= rect.x && p.x <= rect.x + rect.w && p.y >= rect.y - 24 && p.y <= rect.y + rect.h) state.hover = i;
    });
  }
});

canvas.addEventListener('pointerdown', (event) => {
  const p = toLogical(event);
  ensureAudio();
  for (const b of state.buttons || []) {
    if (p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h) { pressButton(b.id); return; }
  }
  if (state.screen === 'play' && !state.help) {
    const rects = cardRects(state);
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y - 24 && p.y <= r.y + r.h) { state.selected = i; tryPlay(i); return; }
    }
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'm') { state.muted = !state.muted; return; }
  if (key === 'h') { state.help = !state.help; return; }
  if (state.screen === 'title' && (key === 'enter' || key === ' ')) { pressButton('start'); return; }
  if (state.screen === 'relic' && key >= '1' && key <= '3') { pressButton(`relic-${Number(key) - 1}`); return; }
  if ((state.screen === 'win' || state.screen === 'loss') && key === 'enter') {
    pressButton(state.screen === 'win' && state.keeperIndex < KEEPERS.length - 1 ? 'next' : 'again');
    return;
  }
  if (state.screen !== 'play') return;
  if (key >= '1' && key <= '9') tryPlay(Number(key) - 1);
  else if (key === 'arrowleft') state.selected = Math.max(0, state.selected - 1);
  else if (key === 'arrowright') state.selected = Math.min(state.player.hand.length - 1, state.selected + 1);
  else if (key === 'enter') tryPlay(state.selected);
  else if (key === ' ' || key === 'e') { event.preventDefault(); pressButton('end'); }
  else if (key === 'r') pressButton('again');
});

// Deterministic screenshot states: real game states, staged at the best
// moment of the duel so the cover shows the whole argument at a glance.
function stageShot(name) {
  state = newDuel(7, 0, false);
  state.buttons = [];
  if (name === 'title') { state.screen = 'title'; return; }
  startDuel(state);
  if (name === 'play') {
    // Mid-duel: two ember cards already chained, storm is leaf (ember +3),
    // Keeper hurt, shields up, one card from a ×3 chain.
    const pool = state.player.deck.concat(state.player.hand);
    const pick = (cardName) => pool.find((c) => c.name === cardName);
    state.storm = 'leaf';
    state.turn = 4;
    state.weather = weatherForTurn(4); // Tide Surge: no damage shift, lethal math stays exact
    state.player.life = 31; state.player.shield = 6;
    state.player.energy = 4; state.player.maxEnergy = 6;
    state.foe.life = 12; state.foe.shield = 4; // Emberfall: 9+4 chain+3 storm=16, through shield exactly 12
    state.foe.energy = 2; state.foe.maxEnergy = 6;
    state.score = 640;
    state.relics = ['glass', 'thorn', 'ash'];
    state.player.chainSuit = 'ember'; state.player.chainCount = 2; state.player.bestChain = 2;
    state.player.lastPower = 12; // Canyon Echo will repeat the 12
    state.player.hand = [pick('Emberfall'), pick('Cinder Hex'), pick('Canyon Echo'), pick('Briar Ward'), pick('Kindle Saint')];
    const foePool = state.foe.deck.concat(state.foe.hand);
    const fpick = (cardName) => foePool.find((c) => c.name === cardName);
    state.foe.hand = [fpick('The Deluge'), fpick('Grave Hex'), fpick('Mirror Ward'), fpick('Moonlit Bath'), fpick('Thorn Wolf')];
    state.table = [
      { card: pick('Cinder Spark'), by: 'player', born: performance.now() },
      { card: pick('Ember Fox'), by: 'player', born: performance.now() },
    ];
    state.log = [
      'You play Ember Fox: 12 damage (chain ×2, storm +3).',
      'Keeper Brann plays Harbour Bell: +6 shield.',
      'You play Cinder Spark: 6 damage (storm beaten +3).',
      'Brann is at 12 lanterns behind 4 shield…',
    ];
    state.banner = '';
    state.bannerUntil = performance.now() + 60000;
    state.selected = 0;
    state.player.deck = state.player.deck.slice(0, 89);
    state.player.discard = state.table.map((e) => e.card);
    state.foe.deck = state.foe.deck.slice(0, 91);
    pushFloater(state, state.foe, '−12 lanterns', '#ff7a59');
    burst(state, 720, 350, '#ffb347', 30);
  } else if (name === 'win') {
    // Corin falls; the relic draft is the reward screen.
    state.keeperIndex = 5; state.keeper = KEEPERS[5];
    state.turn = 7; state.score = 4120;
    state.relics = ['lens', 'glass', 'thorn', 'ash', 'coil'];
    state.relicChoices = ['mirror', 'hexpin', 'crownshard'];
    state.player.life = 27; state.player.damageDealt = 84; state.player.bestChain = 4;
    state.foe.life = 0; state.foe.maxLife = KEEPERS[5].life;
    state.player.deck = state.player.deck.slice(0, 82);
    state.foe.deck = state.foe.deck.slice(0, 84);
    state.screen = 'relic';
  } else if (name === 'loss') {
    state.keeperIndex = 7; state.keeper = KEEPERS[7];
    state.turn = 10; state.score = 5980;
    state.relics = ['lens', 'glass', 'ash', 'mirror', 'coil', 'chain', 'thorn'];
    state.player.life = 0; state.player.damageDealt = 71; state.player.bestChain = 4;
    state.foe.life = 14; state.foe.maxLife = KEEPERS[7].life;
    state.player.deck = state.player.deck.slice(0, 78);
    state.foe.deck = state.foe.deck.slice(0, 80);
    state.screen = 'loss';
  }
}

const shot = params.get('shot');
if (shot) stageShot(shot);
announce();
window.__emberfall = { get state() { return state; }, tryPlay, pressButton };

function frame(t) {
  const rect = canvas.getBoundingClientRect();
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(rect.width / W, rect.height / H) * dpr;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#070b18';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  let shakeX = 0, shakeY = 0;
  if (state.shakeUntil && performance.now() < state.shakeUntil) {
    const k = (state.shakeUntil - performance.now()) / 420;
    shakeX = (Math.random() - 0.5) * 14 * k * scale;
    shakeY = (Math.random() - 0.5) * 10 * k * scale;
  }
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2 + shakeX, (canvas.height - H * scale) / 2 + shakeY);
  if (state.blitz && state.screen === 'play' && state.active === 'player' && !state.busy && performance.now() > state.turnEndsAt) {
    pressButton('end');
  }
  render(ctx, state, t);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// The duel itself: open hands, a storm suit to beat, same-suit chains,
// shields, a thinking Keeper, and a three-Keeper ladder.
import { SUITS, SUIT_ORDER, KEEPERS } from './config.js';
import { makeRng, shuffledDeck, drawCards } from './deck.js';

export function newSide(name, life, rng) {
  return {
    name, life, maxLife: life, shield: 0, energy: 3, maxEnergy: 3,
    hand: [], deck: shuffledDeck(rng), discard: [], reshuffles: 0,
    chainSuit: null, chainCount: 0, bestChain: 0, damageDealt: 0,
  };
}

export function newDuel(seed = 7, keeperIndex = 0, blitz = false) {
  const rng = makeRng(seed * 7919 + keeperIndex * 104729);
  const keeper = KEEPERS[Math.min(keeperIndex, KEEPERS.length - 1)];
  const state = {
    rng, seed, keeperIndex, keeper, blitz,
    screen: 'title', // title | play | win | loss
    turn: 1, active: 'player', busy: false,
    player: newSide('You', 45, rng),
    foe: newSide(keeper.name, keeper.life, rng),
    storm: SUIT_ORDER[Math.floor(rng() * 4)],
    table: [], // cards played this round, newest last: {card, by}
    log: ['Both hands face-up. Read the Keeper, beat the storm.'],
    banner: '', bannerUntil: 0, floaters: [], particles: [],
    score: 0, startedAt: 0, turnEndsAt: 0, muted: false, help: false,
    selected: 0, hover: -1, lastPlay: null, fly: null, rings: [], shakeUntil: 0,
  };
  drawCards(state.player, 5, rng);
  drawCards(state.foe, 5, rng);
  return state;
}

export function suitBeatsStorm(card, storm) {
  return SUITS[card.suit].beats === storm;
}

// What a card would do right now, chain and storm included. The UI prints
// this on hover so every decision is readable before it is made.
export function previewPlay(state, side, card) {
  const chainNext = side.chainSuit === card.suit ? side.chainCount + 1 : 1;
  const chainBonus = chainNext >= 2 ? (chainNext - 1) * 2 : 0;
  const stormBonus = suitBeatsStorm(card, state.storm) ? 3 : 0;
  let damage = 0;
  if (card.kind === 'strike' || card.kind === 'pierce') damage = card.power + chainBonus + stormBonus;
  if (card.kind === 'draw') damage = 2 + stormBonus;
  return { chainNext, chainBonus, stormBonus, damage };
}

function hurt(state, target, amount, pierce, label) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed;
    left -= absorbed;
    if (absorbed > 0) pushFloater(state, target, `shield −${absorbed}`, '#a5e3ff');
  }
  target.life = Math.max(0, target.life - left);
  if (left > 0) pushFloater(state, target, `−${left} ${label}`, '#ff7a59');
  return left;
}

export function pushFloater(state, side, text, colour) {
  state.floaters.push({ side: side === state.player ? 'player' : 'foe', text, colour, born: performance.now() });
}

export function burst(state, x, y, colour, count = 26) {
  for (let i = 0; i < count; i++) {
    const a = state.rng() * Math.PI * 2;
    const v = 40 + state.rng() * 190;
    state.particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 1, colour, r: 2 + state.rng() * 4 });
  }
}

export function playCard(state, who, handIndex) {
  const side = who === 'player' ? state.player : state.foe;
  const foe = who === 'player' ? state.foe : state.player;
  const card = side.hand[handIndex];
  if (!card || card.cost > side.energy || state.screen !== 'play') return null;
  side.hand.splice(handIndex, 1);
  side.energy -= card.cost;
  const preview = previewPlay(state, side, card);
  side.chainSuit = card.suit;
  side.chainCount = preview.chainNext;
  side.bestChain = Math.max(side.bestChain, side.chainCount);
  state.table.push({ card, by: who, born: performance.now() });
  if (state.table.length > 6) state.table.shift();
  state.lastPlay = { card, by: who, preview };

  const tags = [];
  if (preview.stormBonus) tags.push('storm beaten +3');
  if (preview.chainBonus) tags.push(`chain ×${preview.chainNext} +${preview.chainBonus}`);
  if (card.kind === 'guard') {
    side.shield += card.power;
    pushFloater(state, side, `+${card.power} shield`, '#a5e3ff');
    state.log.unshift(`${side.name} plays ${card.name}: +${card.power} shield.`);
  } else if (card.kind === 'mend') {
    const healed = Math.min(card.power, side.maxLife - side.life);
    side.life += healed;
    pushFloater(state, side, `+${healed} lanterns`, '#a7f3c9');
    state.log.unshift(`${side.name} plays ${card.name}: heals ${healed}.`);
  } else {
    const dealt = hurt(state, foe, preview.damage, card.kind === 'pierce', 'lanterns');
    side.damageDealt += dealt;
    if (who === 'player') state.score += dealt * 10 + (preview.chainNext >= 3 ? 50 : 0);
    state.log.unshift(`${side.name} plays ${card.name}: ${preview.damage} damage${tags.length ? ' (' + tags.join(', ') + ')' : ''}.`);
    if (card.kind === 'draw') {
      drawCards(side, 2, state.rng);
      state.log.unshift(`${side.name} draws 2 cards.`);
    }
  }
  if (card.suit === state.storm) {
    drawCards(side, 1, state.rng);
    state.log.unshift(`${SUITS[card.suit].name} matches the storm: ${side.name} draws 1.`);
  }
  side.discard.push(card);
  state.log = state.log.slice(0, 5);
  checkEnd(state);
  return { card, preview };
}

export function checkEnd(state) {
  if (state.screen !== 'play') return;
  if (state.foe.life <= 0) {
    state.screen = 'win';
    state.score += 500 + state.player.life * 20;
    state.log.unshift(`${state.keeper.name}'s last lantern goes out. You win!`);
  } else if (state.player.life <= 0) {
    state.screen = 'loss';
    state.log.unshift('Your last lantern goes out. The storm keeps the table.');
  }
}

function beginTurn(state, who) {
  const side = who === 'player' ? state.player : state.foe;
  side.maxEnergy = Math.min(6, 2 + state.turn);
  side.energy = side.maxEnergy;
  side.chainSuit = null;
  side.chainCount = 0;
  side.shield = Math.floor(side.shield / 2);
  drawCards(side, Math.max(0, 5 - side.hand.length), state.rng);
  state.active = who;
  if (state.blitz && who === 'player') state.turnEndsAt = performance.now() + 30000;
}

// The Keeper reads the same open table you do: it values storm-beating and
// chaining, mends when hurt, guards when you hold a big strike, and plays
// its whole energy bar instead of passing with cards unplayed.
export function keeperChoosesCard(state) {
  const foe = state.foe;
  const playerThreat = Math.max(0, ...state.player.hand.map((c) => (c.kind === 'strike' || c.kind === 'pierce' ? c.power : 0)));
  let best = -1;
  let bestValue = 0.4;
  foe.hand.forEach((card, i) => {
    if (card.cost > foe.energy) return;
    const preview = previewPlay(state, foe, card);
    let value = preview.damage * 1.15 + preview.chainBonus + preview.stormBonus;
    if (card.kind === 'guard') value = card.power * (playerThreat >= 7 ? 1.05 : 0.55);
    if (card.kind === 'mend') value = foe.life <= foe.maxLife * 0.45 ? card.power * 1.5 : card.power * 0.25;
    if (card.kind === 'draw') value += 3.2;
    if (card.suit === state.storm) value += 1.6;
    value -= card.cost * 0.35;
    value += (state.rng() - 0.5) * (1.6 - state.keeper.skill * 1.4);
    if (value > bestValue) { bestValue = value; best = i; }
  });
  return best;
}

export function endPlayerTurn(state, schedule) {
  if (state.screen !== 'play' || state.active !== 'player' || state.busy) return;
  state.busy = true;
  state.banner = `${state.keeper.name} answers…`;
  state.bannerUntil = performance.now() + 900;
  beginTurn(state, 'foe');
  const step = () => {
    if (state.screen !== 'play') { state.busy = false; return; }
    const pick = keeperChoosesCard(state);
    if (pick === -1) {
      state.turn += 1;
      state.storm = SUIT_ORDER[Math.floor(state.rng() * 4)];
      state.banner = `Turn ${state.turn} — storm turns ${SUITS[state.storm].name}`;
      state.bannerUntil = performance.now() + 1400;
      beginTurn(state, 'player');
      state.busy = false;
      state.selected = 0;
      return;
    }
    const played = playCard(state, 'foe', pick);
    if (played && schedule.onKeeperCard) schedule.onKeeperCard(played.card, pick);
    schedule.after(620, step);
  };
  schedule.after(650, step);
}

export function startDuel(state) {
  state.screen = 'play';
  state.startedAt = performance.now();
  state.banner = `Turn 1 — storm is ${SUITS[state.storm].name}. Beat it with ${SUITS[SUIT_ORDER.find((s) => SUITS[s].beats === state.storm)].name}.`;
  state.bannerUntil = performance.now() + 2200;
  if (state.blitz) state.turnEndsAt = performance.now() + 30000;
}

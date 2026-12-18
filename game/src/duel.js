// The duel itself: open hands, a storm suit to beat, same-suit chains,
// hex/echo/ward, four rotating weathers, shields, a thinking Keeper, an
// eight-Keeper ladder with passives and twenty-four drafted relics.
import { SUITS, SUIT_ORDER, KEEPERS, RELICS, DAMAGE_KINDS, weatherForTurn } from './config.js';

export const hasRelic = (state, id) => (state.relics || []).includes(id);
import { makeRng, shuffledDeck, drawCards } from './deck.js';

export function newSide(name, life, rng) {
  return {
    name, life, maxLife: life, shield: 0, energy: 3, maxEnergy: 3,
    hand: [], deck: shuffledDeck(rng), discard: [], reshuffles: 0,
    chainSuit: null, chainCount: 0, bestChain: 0, damageDealt: 0,
    lastPower: 0, wardReflect: 0, hexed: 0, cardsThisTurn: 0,
  };
}

export function newDuel(seed = 7, keeperIndex = 0, blitz = false, relics = []) {
  const rng = makeRng(seed * 7919 + keeperIndex * 104729);
  const keeper = KEEPERS[Math.min(keeperIndex, KEEPERS.length - 1)];
  const state = {
    rng, seed, keeperIndex, keeper, blitz, relics: [...relics],
    screen: 'title', // title | play | win | relic | loss
    turn: 1, active: 'player', busy: false, ashUsed: false, relicChoices: [],
    player: newSide('You', 45 + (relics.includes('iron') ? 8 : 0), rng),
    foe: newSide(keeper.name, keeper.life, rng),
    storm: SUIT_ORDER[Math.floor(rng() * 4)],
    table: [], // cards played this round, newest last: {card, by}
    log: ['Both hands face-up. Read the Keeper, beat the storm.'],
    banner: '', bannerUntil: 0, floaters: [], particles: [],
    score: 0, startedAt: 0, turnEndsAt: 0, muted: false, help: false,
    selected: 0, hover: -1, lastPlay: null, fly: null, rings: [], shakeUntil: 0,
  };
  if (relics.includes('glass')) state.player.shield = 6;
  if (relics.includes('coil')) { state.player.energy = 4; state.player.maxEnergy = 4; }
  if (relics.includes('gravebell') && keeperIndex > 0) {
    state.player.maxLife += 12; state.player.life += 12;
  }
  // Keeper passives that are live before the first card is played.
  if (keeperIndex === 0) state.foe.shield = 4;              // Brann
  if (keeperIndex === 4) { state.foe.shield = 6; state.foe.wardReflect = 3; } // Ilya
  state.weather = weatherForTurn(state.turn);
  drawCards(state.player, 5 + (relics.includes('pocket') ? 1 : 0), rng);
  drawCards(state.foe, 5, rng);
  return state;
}

export function suitBeatsStorm(card, storm) {
  return SUITS[card.suit].beats === storm;
}

// What a card would do right now, chain and storm included. The UI prints
// this on hover so every decision is readable before it is made.
export function previewPlay(state, side, card) {
  const mine = side === state.player;
  const weather = state.weather || weatherForTurn(state.turn);
  const chainNext = side.chainSuit === card.suit ? side.chainCount + 1 : 1;
  let chainBonus = chainNext >= 2 ? (chainNext - 1) * 2 : 0;
  if (mine && chainNext >= 2 && hasRelic(state, 'chain')) chainBonus += 1;
  if (!mine && state.keeperIndex === 2 && chainNext >= 2) chainBonus += 1; // Ossa
  const stormBonus = suitBeatsStorm(card, state.storm)
    ? (mine && hasRelic(state, 'lens') ? 4 : 3) : 0;
  let damage = 0;
  if (DAMAGE_KINDS.includes(card.kind)) {
    const base = card.kind === 'echo' ? Math.max(card.power, side.lastPower || 0) : card.power;
    damage = base + chainBonus + stormBonus;
  }
  if (mine && card.kind === 'pierce' && hasRelic(state, 'wick')) damage += 2;
  if (mine && card.kind === 'echo' && hasRelic(state, 'mirror')) damage += 3;
  if (card.kind === 'draw') damage = 2 + stormBonus + (mine && hasRelic(state, 'deepwell') ? 3 : 0);
  if (damage > 0 && weather.id === 'rain') damage += 1;                    // Ember Rain
  if (mine && damage > 0 && side.cardsThisTurn === 0 && hasRelic(state, 'emberheart')) damage += 2;
  return { chainNext, chainBonus, stormBonus, damage };
}

function hurt(state, target, amount, pierce, label, source = null) {
  let left = amount;
  if (!pierce && target.shield > 0) {
    const absorbed = Math.min(target.shield, left);
    target.shield -= absorbed;
    left -= absorbed;
    if (absorbed > 0) pushFloater(state, target, `shield −${absorbed}`, '#a5e3ff');
  }
  target.life = Math.max(0, target.life - left);
  if (target === state.player && target.life <= 0 && hasRelic(state, 'ash') && !state.ashUsed) {
    state.ashUsed = true;
    target.life = 1;
    pushFloater(state, target, '🔥 PHOENIX ASH — 1♥!', '#ffd76a');
    state.log.unshift('Phoenix Ash flares: you survive at 1 lantern.');
  }
  if (left > 0) pushFloater(state, target, `−${left} ${label}`, '#ff7a59');
  // A ward answers the blow once, then it is spent.
  if (source && amount > 0 && target.wardReflect > 0 && target.life > 0) {
    const reflected = target.wardReflect;
    target.wardReflect = 0;
    pushFloater(state, source, `🪞 ward reflects ${reflected}`, '#b8f1ff');
    state.log.unshift(`The ward reflects ${reflected} damage back.`);
    hurt(state, source, reflected, true, 'reflected');
  }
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

  const mine = who === 'player';
  const weather = state.weather || weatherForTurn(state.turn);
  side.cardsThisTurn += 1;
  const tags = [];
  if (preview.stormBonus) tags.push(`storm beaten +${preview.stormBonus}`);
  if (preview.chainBonus) tags.push(`chain ×${preview.chainNext} +${preview.chainBonus}`);
  if (card.kind === 'guard' || card.kind === 'ward') {
    let gained = card.power + (mine && hasRelic(state, 'bell') ? 2 : 0);
    if (weather.id === 'hush') gained += 2;                                // Stone Hush
    side.shield += gained;
    if (card.kind === 'ward') {
      side.wardReflect = mine && hasRelic(state, 'thorn') ? 6 : 3;
      pushFloater(state, side, `🪞 ward ${side.wardReflect}`, '#b8f1ff');
    }
    if (mine && hasRelic(state, 'ironbark')) {
      side.life = Math.min(side.maxLife, side.life + 2);
    }
    pushFloater(state, side, `+${gained} shield`, '#a5e3ff');
    state.log.unshift(`${side.name} plays ${card.name}: +${gained} shield${card.kind === 'ward' ? `, reflects ${side.wardReflect}` : ''}.`);
  } else if (card.kind === 'mend') {
    let amount = card.power + (mine && hasRelic(state, 'wind') ? 2 : 0);
    if (weather.id === 'gale') amount += 2;                                // Green Gale
    const healed = Math.min(amount, side.maxLife - side.life);
    side.life += healed;
    pushFloater(state, side, `+${healed} lanterns`, '#a7f3c9');
    state.log.unshift(`${side.name} plays ${card.name}: heals ${healed}.`);
    if (mine && hasRelic(state, 'oil')) {
      drawCards(side, 1, state.rng);
      state.log.unshift('Lantern Oil: you draw 1 card.');
    }
  } else {
    const dealt = hurt(state, foe, preview.damage, card.kind === 'pierce', 'lanterns', side);
    side.damageDealt += dealt;
    if (preview.damage > 0) side.lastPower = preview.damage;
    if (who === 'player') state.score += dealt * 10 + (preview.chainNext >= 3 ? 50 : 0);
    state.log.unshift(`${side.name} plays ${card.name}: ${preview.damage} damage${tags.length ? ' (' + tags.join(', ') + ')' : ''}.`);
    if (card.kind === 'draw') {
      const n = 2 + (weather.id === 'surge' ? 1 : 0);                      // Tide Surge
      drawCards(side, n, state.rng);
      state.log.unshift(`${side.name} draws ${n} cards.`);
    }
    if (card.kind === 'leech') {
      const want = mine && hasRelic(state, 'charm') ? dealt : Math.ceil(dealt / 2);
      const healed = Math.min(want, side.maxLife - side.life);
      side.life += healed;
      if (healed > 0) pushFloater(state, side, `+${healed} leeched`, '#a7f3c9');
      state.log.unshift(`${side.name} leeches ${healed} lanterns back.`);
      if (mine && hasRelic(state, 'bloodcoin')) side.energy += 1;
    }
    if (card.kind === 'surge') {
      side.energy += 1;
      pushFloater(state, side, '+1⚡ surge', '#ffd76a');
      if (mine && hasRelic(state, 'skyhook')) {
        side.life = Math.min(side.maxLife, side.life + 3);
        pushFloater(state, side, '+3 sky hook', '#a7f3c9');
      }
    }
    if (card.kind === 'hex') {
      const drain = mine && hasRelic(state, 'hexpin') ? 2
        : !mine && state.keeperIndex === 5 ? 2 : 1;                       // Corin
      foe.hexed += drain;
      pushFloater(state, foe, `📌 hexed −${drain}⚡`, '#ffd76a');
      state.log.unshift(`${foe.name} is hexed: −${drain}⚡ next turn.`);
    }
    if (card.kind === 'echo') {
      state.log.unshift(`${side.name} echoes the last blow for ${preview.damage}.`);
    }
  }
  if (mine && preview.chainNext >= 3 && hasRelic(state, 'crownshard')) {
    drawCards(side, 1, state.rng);
    state.log.unshift('Crown Shard: deep chain draws 1 card.');
  }
  if (card.suit === state.storm) {
    let n = 1;
    if (mine && hasRelic(state, 'stormcharm')) n = 2;
    if (!mine && state.keeperIndex === 3) n = 2;                           // Vorn
    drawCards(side, n, state.rng);
    state.log.unshift(`${SUITS[card.suit].name} matches the storm: ${side.name} draws ${n}.`);
    if (mine && hasRelic(state, 'stormheart')) {
      side.life = Math.min(side.maxLife, side.life + 3);
      pushFloater(state, side, '+3 storm heart', '#a7f3c9');
    }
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
  const cap = who === 'player' && hasRelic(state, 'coil') ? 7 : 6;
  side.maxEnergy = Math.min(cap, 2 + state.turn);
  side.energy = Math.max(1, side.maxEnergy - (side.hexed || 0));
  if (side.hexed) {
    pushFloater(state, side, `📌 hexed: ${side.energy}⚡`, '#ffd76a');
    side.hexed = 0;
  }
  side.chainSuit = null;
  side.chainCount = 0;
  side.cardsThisTurn = 0;
  side.shield = Math.floor(side.shield / 2);
  if (who === 'foe' && state.keeperIndex === 1) {                          // Sella
    side.life = Math.min(side.maxLife, side.life + 2);
    pushFloater(state, side, '+2 drowned stair', '#a7f3c9');
  }
  if (who === 'foe' && state.keeperIndex === 6) {                          // Sable
    side.shield += 3;
    pushFloater(state, side, '+3 hollow bell shield', '#a5e3ff');
  }
  if (who === 'player' && state.keeperIndex === 7 && state.turn > 1) {     // Thessa
    hurt(state, state.player, 2, true, 'ashen burn');
    state.log.unshift('The Ashen Queen burns you for 2.');
  }
  state.weather = weatherForTurn(state.turn);
  drawCards(side, Math.max(0, 5 - side.hand.length), state.rng);
  state.active = who;
  if (state.blitz && who === 'player') state.turnEndsAt = performance.now() + 30000;
  checkEnd(state);
}

// The Keeper reads the same open table you do: it values storm-beating and
// chaining, mends when hurt, guards when you hold a big strike, and plays
// its whole energy bar instead of passing with cards unplayed.
export function keeperChoosesCard(state) {
  const foe = state.foe;
  const playerThreat = Math.max(0, ...state.player.hand.map((c) => (DAMAGE_KINDS.includes(c.kind) ? c.power : 0)));
  let best = -1;
  let bestValue = 0.4;
  foe.hand.forEach((card, i) => {
    if (card.cost > foe.energy) return;
    const preview = previewPlay(state, foe, card);
    let value = preview.damage * 1.15 + preview.chainBonus + preview.stormBonus;
    if (card.kind === 'guard') value = card.power * (playerThreat >= 7 ? 1.05 : 0.55);
    if (card.kind === 'ward') value = card.power * (playerThreat >= 7 ? 1.15 : 0.7) + 2.2;
    if (card.kind === 'mend') value = foe.life <= foe.maxLife * 0.45 ? card.power * 1.5 : card.power * 0.25;
    if (card.kind === 'draw') value += 3.2;
    if (card.kind === 'leech') value += foe.life <= foe.maxLife * 0.6 ? 2.6 : 1.2;
    if (card.kind === 'surge') value += 1.8;
    if (card.kind === 'hex') value += 2.4;
    if (card.kind === 'echo') value += foe.lastPower >= 7 ? 1.6 : 0.4;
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
      state.weather = weatherForTurn(state.turn);
      state.banner = `Turn ${state.turn} — storm ${SUITS[state.storm].name} · ${state.weather.icon} ${state.weather.name}: ${state.weather.text}`;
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

// After a Keeper falls: draft one of three relics you do not own yet.
export function rollRelicChoices(state) {
  const owned = new Set(state.relics);
  const pool = RELICS.filter((r) => !owned.has(r.id)).map((r) => r.id);
  const choices = [];
  while (pool.length && choices.length < 3) {
    choices.push(pool.splice(Math.floor(state.rng() * pool.length), 1)[0]);
  }
  state.relicChoices = choices;
  return choices;
}

// Seeded decks: every duelist draws from their own shuffled copy of the pool,
// so a seed always deals the same duel (screenshots and tests rely on that).
import { buildCardPool } from './config.js';

export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function shuffledDeck(rng) {
  const deck = buildCardPool().map((c) => ({ ...c, uid: Math.floor(rng() * 1e9) }));
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function drawCards(side, count, rng) {
  const drawn = [];
  for (let n = 0; n < count; n++) {
    if (side.hand.length >= 7) break; // hand cap: extra draws burn
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = side.discard.splice(0);
      for (let i = side.deck.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [side.deck[i], side.deck[j]] = [side.deck[j], side.deck[i]];
      }
      side.reshuffles += 1;
    }
    const card = side.deck.pop();
    side.hand.push(card);
    drawn.push(card);
  }
  return drawn;
}

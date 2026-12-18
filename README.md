# Emberfall Duel — the open-hand card game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/xiaobao107641273-art/emberfall-duel-card-game/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/xiaobao107641273-art/emberfall-duel-card-game/reward.svg)

**Both hands lie face-up.** Read the Keeper's five cards, beat the storm
suit for +3, chain one suit three deep for +2/+4/+6, and burn the Keeper's
45 lanterns before yours go out — then face Sella (54♥) and Vorn (60♥).

- 36 original cards in 4 suits: EMBER ▲ ▸ LEAF ◆ ▸ STONE ■ ▸ TIDE ● ▸ EMBER
- A storm card turns every round: beat its suit for +3, match it to draw 1
- Same-suit chains, shields that halve each turn, mend, pierce, draw engines
- A Keeper who reads the same open table: guards your big strike, mends
  when hurt, chains and storm-beats back, and spends its whole energy bar
- **Lethal forecast**: the table computes your best affordable hit through
  shield every moment — when it kills, the banner, the card and the Keeper's
  face all say so. A chain meter tracks ×1–×4 and the next bonus
- All 36 cards carry their own illustrated scene (beasts, serpents, crowns,
  blades, phoenixes…), and each Keeper has a portrait that turns worried
  when lethal is in your hand
- Played cards fly to the table with a particle trail, impact ring and
  screen shake on big hits
- Duel mode and Blitz (30-second turns), three-Keeper ladder, score,
  synthesized table sounds, full keyboard play (1–5, ←/→, Enter, Space, H, M)
- Pure static files, no build step, no network requests

## Run it

```sh
node serve.ts   # http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes the dossier with the vendored make.fun library.

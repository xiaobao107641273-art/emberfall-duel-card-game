# Emberfall Duel — the open-hand card game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/xiaobao107641273-art/emberfall-duel-card-game/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/xiaobao107641273-art/emberfall-duel-card-game/reward.svg)

**Both hands lie face-up.** Read the Keeper's five cards, beat the storm
suit for +3, chain one suit three deep for +2/+4/+6, and burn five
Keepers' lanterns — Brann (45♥), Sella (54♥), Ossa (58♥), Vorn (60♥) and
Thessa the Ashen Queen (66♥) — drafting a relic after every Keeper you fell.

- 72 original cards in 4 suits, 7 kinds: EMBER ▲ ▸ LEAF ◆ ▸ STONE ■ ▸ TIDE ● ▸ EMBER
- A storm card turns every round: beat its suit for +3, match it to draw 1
- Same-suit chains, shields that halve each turn, mend, pierce, draw
  engines, leech (heal half your damage), surge (refund 1 energy), and a
  4-energy bomb in every suit — Sunfall, World Tree, The Undermountain,
  The Deluge
- **12 relics, draft 1 of 3 after each Keeper**: Storm Lens (+4 storm
  bonus), Long Chain, Iron Lantern (+8♥), Glass Shield, Deep Pocket
  (6-card opening hand), Energy Coil (cap 7), Phoenix Ash (survive death
  once per duel) and five more — every effect live for the whole run
- A Keeper who reads the same open table: guards your big strike, mends
  when hurt, leeches and surges back, chains and storm-beats, and spends
  its whole energy bar
- **Lethal forecast**: the table computes your best affordable hit through
  shield every moment — when it kills, the banner, the card and the Keeper's
  face all say so. A chain meter tracks ×1–×4 and the next bonus
- All 72 cards carry their own illustrated scene (beasts, serpents, crowns,
  blades, phoenixes…), and each of the five Keepers has a portrait that
  turns worried when lethal is in your hand
- Played cards fly to the table with a particle trail, impact ring and
  screen shake on big hits
- Duel mode and Blitz (30-second turns), five-Keeper ladder, score,
  synthesized table sounds, full keyboard play (1–7, ←/→, Enter, Space, H, M)
- Pure static files, no build step, no network requests

## Run it

```sh
node serve.ts   # http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes the dossier with the vendored make.fun library.

# Emberfall Duel — the open-hand card game

[![make.fun · best-card-game-20261218-0000](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
![rank](https://make.fun/badge/best-card-game-20261218-0000/xiaobao107641273-art/emberfall-duel-card-game/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/xiaobao107641273-art/emberfall-duel-card-game/reward.svg)

**Both hands lie face-up.** Read the Keeper's five cards, beat the storm
suit for +3, chain one suit three deep for +2/+4/+6, and burn eight
Keepers' lanterns — Brann (45♥), Sella (52♥), Ossa (58♥), Vorn (60♥),
Ilya (64♥), Corin (68♥), Sable (70♥) and Thessa the Ashen Queen (78♥),
each with a passive — drafting a relic after every Keeper you fell.

- 96 original cards in 4 suits, 10 kinds: EMBER ▲ ▸ LEAF ◆ ▸ STONE ■ ▸ TIDE ● ▸ EMBER
- A storm card turns every round: beat its suit for +3, match it to draw 1.
  Four weathers rotate on top: Ember Rain (all damage +1), Green Gale
  (MEND +2), Stone Hush (GUARD/WARD +2), Tide Surge (DRAW +1 card)
- Same-suit chains, shields that halve each turn, mend, pierce, draw
  engines, leech (heal half your damage), surge (refund 1 energy), hex
  (drain 1⚡ next turn), echo (repeat your last hit), ward (shield that
  reflects the next blow), and a 4-energy bomb in every suit — Sunfall,
  World Tree, The Undermountain, The Deluge
- **8 Keeper passives**: Brann starts shielded, Sella mends every turn,
  Ossa's chains hit harder, Vorn draws 2 on storm matches, Ilya starts
  warded, Corin's hex drains 2⚡, Sable regains shield, Thessa burns you
  for 2 every turn
- **24 relics, draft 1 of 3 after each Keeper**: Storm Lens (+4 storm
  bonus), Long Chain, Iron Lantern (+8♥), Glass Shield, Deep Pocket,
  Energy Coil, Phoenix Ash (survive death once per duel), Thorn Mirror
  (ward reflects 6), Echo Mirror, Hex Pin, Ember Heart, Crown Shard and
  twelve more — every effect live for the whole run
- A Keeper who reads the same open table: guards your big strike, mends
  when hurt, leeches, surges, hexes and echoes back, chains and
  storm-beats, and spends its whole energy bar
- **Lethal forecast**: the table computes your best affordable hit through
  shield every moment — when it kills, the banner, the card and the Keeper's
  face all say so. A chain meter tracks ×1–×4 and the next bonus
- All 96 cards carry their own illustrated scene (beasts, serpents, crowns,
  blades, phoenixes, curse pins, echo bells…), rare cards wear a gold foil
  frame, and each of the eight Keepers has a portrait that turns worried
  when lethal is in your hand
- Played cards fly to the table with a particle trail, impact ring and
  screen shake on big hits
- Duel mode and Blitz (30-second turns), eight-Keeper ladder, score,
  synthesized table sounds, full keyboard play (1–7, ←/→, Enter, Space, H, M)
- Pure static files, no build step, no network requests

## Run it

```sh
node serve.ts   # http://localhost:8080
```

`main.ts` (Node 22) copies `game/` and `screenshots/` to `/output` and
writes the dossier with the vendored make.fun library.

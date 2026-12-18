// Emberfall Duel — suits, the storm cycle and the 36-card pool.
// One hook: both hands lie face-up. Read the Keeper, beat the storm suit,
// chain one suit three deep, and burn 45 lanterns before yours go out.

export const SUITS = {
  ember: { name: 'EMBER', glyph: '▲', beats: 'leaf',  deep: '#7a1d12', mid: '#c73e1d', lite: '#ffb347', ink: '#fff3e0' },
  leaf:  { name: 'LEAF',  glyph: '◆', beats: 'stone', deep: '#14532d', mid: '#1f9d63', lite: '#a7f3c9', ink: '#ecfff3' },
  stone: { name: 'STONE', glyph: '■', beats: 'tide',  deep: '#3b2f5e', mid: '#7c5cd6', lite: '#d8c9ff', ink: '#f4efff' },
  tide:  { name: 'TIDE',  glyph: '●', beats: 'ember', deep: '#0b3a5c', mid: '#1287c9', lite: '#a5e3ff', ink: '#eaf8ff' },
};
export const SUIT_ORDER = ['ember', 'leaf', 'stone', 'tide'];

// kind: strike = damage, guard = shield, draw = draw cards, mend = heal, pierce = ignores shield
const ROWS = [
  // [name, power, cost, kind, flavour]
  ['Cinder Spark', 3, 1, 'strike', 'A spark with opinions.'],
  ['Ember Fox', 5, 2, 'strike', 'It bites, then apologises.'],
  ['Coal Hound', 6, 2, 'strike', 'Fetches burning sticks.'],
  ['Forge Aegis', 6, 2, 'guard', 'Still warm from the anvil.'],
  ['Ash Runner', 4, 1, 'draw', 'Runs errands through smoke.'],
  ['Kindle Saint', 5, 2, 'mend', 'Keeps one candle for you.'],
  ['Magma Ram', 8, 3, 'strike', 'Doors fear it.'],
  ['Phoenix Debt', 7, 3, 'pierce', 'Collects in full.'],
  ['Emberfall', 9, 3, 'strike', 'The sky, falling politely.'],
  ['Fern Dagger', 3, 1, 'strike', 'Sharper than it looks.'],
  ['Thorn Wolf', 5, 2, 'strike', 'Howls in green.'],
  ['Briar Wall', 7, 2, 'guard', 'Trespassers get scratched.'],
  ['Seed Courier', 4, 1, 'draw', 'Delivers tomorrow, today.'],
  ['Moss Medic', 5, 2, 'mend', 'Bandages made of forest.'],
  ['Vine Lash', 6, 2, 'strike', 'It remembers every wrist.'],
  ['Canopy Titan', 8, 3, 'strike', 'Shade with a temper.'],
  ['Root Ambush', 7, 3, 'pierce', 'The ground was lying.'],
  ['Verdant Crown', 9, 3, 'strike', 'Every leaf votes yes.'],
  ['Pebble Jab', 3, 1, 'strike', 'Small. Rude. Effective.'],
  ['Quarry Ox', 6, 2, 'strike', 'Pulls mountains uphill.'],
  ['Granite Oath', 8, 2, 'guard', 'Sworn in bedrock.'],
  ['Rune Reader', 4, 1, 'draw', 'Reads stones like letters.'],
  ['Spring Shrine', 5, 2, 'mend', 'Water remembers kindness.'],
  ['Fault Line', 6, 2, 'strike', 'The earth clears its throat.'],
  ['Crystal Lancer', 8, 3, 'pierce', 'Aimed by geometry.'],
  ['Mountain Debt', 7, 3, 'strike', 'Interest accrues in boulders.'],
  ['Worldspine', 9, 3, 'strike', 'Hold on to something.'],
  ['Rain Needle', 3, 1, 'strike', 'One drop, precisely placed.'],
  ['Tide Serpent', 5, 2, 'strike', 'It coils around arguments.'],
  ['Harbour Bell', 6, 2, 'guard', 'Rings before the wave.'],
  ['Message Bottle', 4, 1, 'draw', 'Someone wrote back.'],
  ['Moonlit Bath', 6, 2, 'mend', 'The tide does laundry.'],
  ['Riptide', 6, 2, 'strike', 'Swimming is cancelled.'],
  ['Glass Leviathan', 8, 3, 'strike', 'You can see through it. Once.'],
  ['Drowned Crown', 7, 3, 'pierce', 'It still wants taxes.'],
  ['Ninth Wave', 9, 3, 'strike', 'The other eight were warnings.'],
];

export function buildCardPool() {
  const pool = [];
  ROWS.forEach((row, i) => {
    const suit = SUIT_ORDER[Math.floor(i / 9)];
    pool.push({ id: i, name: row[0], power: row[1], cost: row[2], kind: row[3], flavour: row[4], suit });
  });
  return pool;
}

export const KIND_LABEL = { strike: 'STRIKE', guard: 'GUARD', draw: 'DRAW', mend: 'MEND', pierce: 'PIERCE' };
export const KIND_TEXT = {
  strike: (c) => `Deal ${c.power} damage`,
  guard: (c) => `Gain ${c.power} shield`,
  draw: () => 'Deal 2, draw 2 cards',
  mend: (c) => `Heal ${c.power} lanterns`,
  pierce: (c) => `Deal ${c.power}, ignore shield`,
};

export const KEEPERS = [
  { name: 'Keeper Brann', title: 'of the First Lantern', life: 45, skill: 0.55, hue: '#ffb347' },
  { name: 'Keeper Sella', title: 'of the Drowned Stair', life: 54, skill: 0.75, hue: '#a5e3ff' },
  { name: 'Keeper Vorn', title: 'of the Ninth Wave', life: 66, skill: 0.95, hue: '#d8c9ff' },
];

// Emberfall Duel — suits, the storm cycle, the 96-card pool, eight Keepers
// with passives, twenty-four relics and four rotating weathers. One hook:
// both hands lie face-up. Read the Keeper, beat the storm suit, chain one
// suit three deep, draft a relic after every Keeper you fell, and burn the
// Ashen Queen's lanterns last.

export const SUITS = {
  ember: { name: 'EMBER', glyph: '▲', beats: 'leaf',  deep: '#7a1d12', mid: '#c73e1d', lite: '#ffb347', ink: '#fff3e0' },
  leaf:  { name: 'LEAF',  glyph: '◆', beats: 'stone', deep: '#14532d', mid: '#1f9d63', lite: '#a7f3c9', ink: '#ecfff3' },
  stone: { name: 'STONE', glyph: '■', beats: 'tide',  deep: '#3b2f5e', mid: '#7c5cd6', lite: '#d8c9ff', ink: '#f4efff' },
  tide:  { name: 'TIDE',  glyph: '●', beats: 'ember', deep: '#0b3a5c', mid: '#1287c9', lite: '#a5e3ff', ink: '#eaf8ff' },
};
export const SUIT_ORDER = ['ember', 'leaf', 'stone', 'tide'];

// kind: strike = damage, guard = shield, draw = draw cards, mend = heal,
// pierce = ignores shield, leech = damage + heal half, surge = damage +1
// energy, hex = damage + drain 1 energy next turn, echo = repeats your
// last hit's power, ward = shield that reflects the next blow.
// 24 cards per suit, 96 in the pool; each suit ends in a 4-energy bomb.
const SUIT_ROWS = {
  ember: [
    ['Cinder Spark', 3, 1, 'strike', 'A spark with opinions.'],
    ['Ember Fox', 5, 2, 'strike', 'It bites, then apologises.'],
    ['Coal Hound', 6, 2, 'strike', 'Fetches burning sticks.'],
    ['Forge Aegis', 6, 2, 'guard', 'Still warm from the anvil.'],
    ['Ash Runner', 4, 1, 'draw', 'Runs errands through smoke.'],
    ['Kindle Saint', 5, 2, 'mend', 'Keeps one candle for you.'],
    ['Magma Ram', 8, 3, 'strike', 'Doors fear it.'],
    ['Phoenix Debt', 7, 3, 'pierce', 'Collects in full.'],
    ['Emberfall', 9, 3, 'strike', 'The sky, falling politely.'],
    ['Spark Imp', 3, 1, 'strike', 'Small. Loud. Flammable.'],
    ['Kiln Guard', 7, 2, 'guard', 'Baked hard, holds harder.'],
    ['Ash Siphon', 5, 2, 'leech', 'Drinks the warmth back.'],
    ['Flare Step', 3, 1, 'surge', 'One step, twice the fire.'],
    ['Hearth Keeper', 6, 2, 'mend', 'Soup is a kind of armour.'],
    ['Slag Golem', 7, 3, 'strike', 'It used to be a gate.'],
    ['Wildfire', 8, 3, 'strike', 'Negotiations are over.'],
    ['Phoenix Matriarch', 8, 3, 'pierce', 'She has died before.'],
    ['Cinder Hex', 4, 2, 'hex', 'Your next breath costs extra.'],
    ['Phoenix Echo', 5, 2, 'echo', 'The last blow, again.'],
    ['Ember Ward', 6, 2, 'ward', 'Hit it and it hits back.'],
    ['Lantern Thief', 4, 1, 'draw', 'Borrowed light, kept.'],
    ['Ashen Giant', 9, 3, 'strike', 'It remembers being a mountain.'],
    ['Heartfire', 7, 2, 'mend', 'Warmth with a heartbeat.'],
    ['Sunfall', 10, 4, 'strike', 'Daylight, weaponised.'],
  ],
  leaf: [
    ['Fern Dagger', 3, 1, 'strike', 'Sharper than it looks.'],
    ['Thorn Wolf', 5, 2, 'strike', 'Howls in green.'],
    ['Briar Wall', 7, 2, 'guard', 'Trespassers get scratched.'],
    ['Seed Courier', 4, 1, 'draw', 'Delivers tomorrow, today.'],
    ['Moss Medic', 5, 2, 'mend', 'Bandages made of forest.'],
    ['Vine Lash', 6, 2, 'strike', 'It remembers every wrist.'],
    ['Canopy Titan', 8, 3, 'strike', 'Shade with a temper.'],
    ['Root Ambush', 7, 3, 'pierce', 'The ground was lying.'],
    ['Verdant Crown', 9, 3, 'strike', 'Every leaf votes yes.'],
    ['Petal Knife', 3, 1, 'strike', 'Pretty. Final.'],
    ['Acorn Slinger', 4, 1, 'strike', 'Aims for the forehead.'],
    ['Sap Siphon', 5, 2, 'leech', 'The forest takes its tithe.'],
    ['Pollen Drift', 3, 1, 'surge', 'Sneeze, then strike.'],
    ['Grove Aegis', 8, 2, 'guard', 'A wall that photosynthesises.'],
    ['Elder Stag', 7, 3, 'strike', 'Antlers older than the road.'],
    ['Heartwood', 6, 2, 'mend', 'The tree remembers you kindly.'],
    ['Thorn Matriarch', 8, 3, 'pierce', 'Every rose answers to her.'],
    ['Briar Hex', 4, 2, 'hex', 'Thorns in the gears.'],
    ['Canopy Echo', 5, 2, 'echo', 'The forest repeats itself.'],
    ['Briar Ward', 6, 2, 'ward', 'A hedge with opinions.'],
    ['Firefly Court', 4, 1, 'draw', 'A thousand tiny lanterns.'],
    ['Ancient Grove', 9, 3, 'strike', 'Older than the storm.'],
    ['Rainmother', 7, 2, 'mend', 'She waters the wounded.'],
    ['World Tree', 10, 4, 'strike', 'Roots in every argument.'],
  ],
  stone: [
    ['Pebble Jab', 3, 1, 'strike', 'Small. Rude. Effective.'],
    ['Quarry Ox', 6, 2, 'strike', 'Pulls mountains uphill.'],
    ['Granite Oath', 8, 2, 'guard', 'Sworn in bedrock.'],
    ['Rune Reader', 4, 1, 'draw', 'Reads stones like letters.'],
    ['Spring Shrine', 5, 2, 'mend', 'Water remembers kindness.'],
    ['Fault Line', 6, 2, 'strike', 'The earth clears its throat.'],
    ['Crystal Lancer', 8, 3, 'pierce', 'Aimed by geometry.'],
    ['Mountain Debt', 7, 3, 'strike', 'Interest accrues in boulders.'],
    ['Worldspine', 9, 3, 'strike', 'Hold on to something.'],
    ['Gravel Toss', 3, 1, 'strike', 'Pocket-sized landslide.'],
    ['Slate Guard', 7, 2, 'guard', 'Written on, never erased.'],
    ['Ore Siphon', 5, 2, 'leech', 'Mines the warmth out.'],
    ['Quake Step', 3, 1, 'surge', 'The floor joins in.'],
    ['Amethyst Sage', 6, 2, 'mend', 'Calm, cut and polished.'],
    ['Runestone', 4, 1, 'draw', 'It hums when read.'],
    ['Boulderback', 7, 3, 'strike', 'A hill that walks.'],
    ['Obsidian Edge', 8, 3, 'pierce', 'Sharper than the argument.'],
    ['Grave Hex', 4, 2, 'hex', 'The ledger always collects.'],
    ['Canyon Echo', 5, 2, 'echo', 'Shout once, hear it twice.'],
    ['Mirror Ward', 6, 2, 'ward', 'Your blow, returned.'],
    ['Gem Prospector', 4, 1, 'draw', 'Digs up tomorrow.'],
    ['Stone Colossus', 9, 3, 'strike', 'The horizon stands up.'],
    ['Deep Spring', 7, 2, 'mend', 'Cold water, warm mercy.'],
    ['The Undermountain', 10, 4, 'strike', 'It was sleeping. Was.'],
  ],
  tide: [
    ['Rain Needle', 3, 1, 'strike', 'One drop, precisely placed.'],
    ['Tide Serpent', 5, 2, 'strike', 'It coils around arguments.'],
    ['Harbour Bell', 6, 2, 'guard', 'Rings before the wave.'],
    ['Message Bottle', 4, 1, 'draw', 'Someone wrote back.'],
    ['Moonlit Bath', 6, 2, 'mend', 'The tide does laundry.'],
    ['Riptide', 6, 2, 'strike', 'Swimming is cancelled.'],
    ['Glass Leviathan', 8, 3, 'strike', 'You can see through it. Once.'],
    ['Drowned Crown', 7, 3, 'pierce', 'It still wants taxes.'],
    ['Ninth Wave', 9, 3, 'strike', 'The other eight were warnings.'],
    ['Foam Dart', 3, 1, 'strike', 'Mostly bubbles. Mostly.'],
    ['Coral Guard', 7, 2, 'guard', 'Built by ten thousand tenants.'],
    ['Brine Siphon', 5, 2, 'leech', 'Salt in, strength out.'],
    ['Current Step', 3, 1, 'surge', 'Ride it, then hit.'],
    ['Pearl Diver', 4, 1, 'draw', 'Brings up more than pearls.'],
    ['Kelp Medic', 6, 2, 'mend', 'Wraps wounds in green.'],
    ['Maelstrom', 8, 3, 'strike', 'The sea, spinning a grudge.'],
    ['Abyssal Maw', 8, 3, 'pierce', 'Teeth all the way down.'],
    ['Drowning Hex', 4, 2, 'hex', 'One breath, taxed.'],
    ['Tide Echo', 5, 2, 'echo', 'Every wave returns.'],
    ['Coral Ward', 6, 2, 'ward', 'A reef that bites back.'],
    ['Storm Cartographer', 4, 1, 'draw', 'Maps the next gust.'],
    ['Moon Leviathan', 9, 3, 'strike', 'It eclipses politely.'],
    ['Harbour Mother', 7, 2, 'mend', 'All boats come home.'],
    ['The Deluge', 10, 4, 'strike', 'Bring a bigger boat.'],
  ],
};

export function buildCardPool() {
  const pool = [];
  for (const suit of SUIT_ORDER) {
    for (const row of SUIT_ROWS[suit]) {
      pool.push({ id: pool.length, name: row[0], power: row[1], cost: row[2], kind: row[3], flavour: row[4], suit });
    }
  }
  return pool;
}

export const KIND_LABEL = {
  strike: 'STRIKE', guard: 'GUARD', draw: 'DRAW', mend: 'MEND',
  pierce: 'PIERCE', leech: 'LEECH', surge: 'SURGE',
  hex: 'HEX', echo: 'ECHO', ward: 'WARD',
};
export const KIND_TEXT = {
  strike: (c) => `Deal ${c.power} damage`,
  guard: (c) => `Gain ${c.power} shield`,
  draw: () => 'Deal 2, draw 2 cards',
  mend: (c) => `Heal ${c.power} lanterns`,
  pierce: (c) => `Deal ${c.power}, ignore shield`,
  leech: (c) => `Deal ${c.power}, heal half`,
  surge: (c) => `Deal ${c.power}, gain 1⚡`,
  hex: (c) => `Deal ${c.power}, drain 1⚡`,
  echo: () => 'Repeat your last hit',
  ward: (c) => `+${c.power} shield, reflect 3`,
};
export const DAMAGE_KINDS = ['strike', 'pierce', 'leech', 'surge', 'hex', 'echo'];

// Four weathers rotate one per round; each bends one number for both sides.
export const WEATHERS = [
  { id: 'rain', icon: '🌧', name: 'EMBER RAIN', text: 'all damage +1' },
  { id: 'gale', icon: '🍃', name: 'GREEN GALE', text: 'MEND heals +2' },
  { id: 'hush', icon: '🪨', name: 'STONE HUSH', text: 'GUARD/WARD +2 shield' },
  { id: 'surge', icon: '🌊', name: 'TIDE SURGE', text: 'DRAW draws +1 card' },
];
export const weatherForTurn = (turn) => WEATHERS[(turn - 1) % WEATHERS.length];

// Eight Keepers, each with a passive that is live from the first turn.
export const KEEPERS = [
  { name: 'Keeper Brann', title: 'of the First Lantern', life: 45, skill: 0.55, hue: '#ffb347', passive: 'starts behind +4 shield' },
  { name: 'Keeper Sella', title: 'of the Drowned Stair', life: 52, skill: 0.75, hue: '#a5e3ff', passive: 'mends 2 every turn' },
  { name: 'Keeper Ossa', title: 'of the Ember Stair', life: 58, skill: 0.85, hue: '#a7f3c9', passive: 'her chains hit +1 harder' },
  { name: 'Keeper Vorn', title: 'of the Ninth Wave', life: 60, skill: 0.95, hue: '#d8c9ff', passive: 'storm matches draw him 2' },
  { name: 'Keeper Ilya', title: 'of the Glass Orchard', life: 64, skill: 0.97, hue: '#b8f1ff', passive: 'starts warded: reflects 3' },
  { name: 'Keeper Corin', title: 'of the Ash Ledger', life: 68, skill: 1.0, hue: '#ffd76a', passive: 'his HEX drains 2⚡' },
  { name: 'Keeper Sable', title: 'of the Hollow Bell', life: 70, skill: 1.0, hue: '#c9b8ff', passive: 'regains 3 shield every turn' },
  { name: 'Keeper Thessa', title: 'the Ashen Queen', life: 78, skill: 1.0, hue: '#ff8a70', passive: 'burns you for 2 every turn' },
];

// Twenty-four relics. Fell a Keeper, draft one of three; every effect is
// wired into duel.js and applies for the rest of the run.
export const RELICS = [
  { id: 'lens', icon: '◎', name: 'Storm Lens', text: 'Storm-beater bonus +4' },
  { id: 'chain', icon: '⛓', name: 'Long Chain', text: 'Chain bonus +1 more' },
  { id: 'iron', icon: '🏮', name: 'Iron Lantern', text: '+8 max lanterns' },
  { id: 'glass', icon: '🛡', name: 'Glass Shield', text: 'Start duels +6 shield' },
  { id: 'pocket', icon: '🃏', name: 'Deep Pocket', text: 'Opening hand +1 card' },
  { id: 'wind', icon: '🌿', name: 'Second Wind', text: 'MEND heals +2 more' },
  { id: 'wick', icon: '🕯', name: 'Piercing Wick', text: 'PIERCE deals +2 more' },
  { id: 'coil', icon: '⚡', name: 'Energy Coil', text: 'Energy cap 7, start +1⚡' },
  { id: 'charm', icon: '🩸', name: 'Leech Charm', text: 'LEECH heals in full' },
  { id: 'bell', icon: '🔔', name: 'Guard Bell', text: 'GUARD gives +2 shield' },
  { id: 'stormcharm', icon: '🌪', name: 'Storm Charm', text: 'Storm match draws 2' },
  { id: 'ash', icon: '🔥', name: 'Phoenix Ash', text: 'Survive death once/duel' },
  { id: 'thorn', icon: '🌵', name: 'Thorn Mirror', text: 'WARD reflects 6 instead of 3' },
  { id: 'mirror', icon: '🪞', name: 'Echo Mirror', text: 'ECHO hits +3 harder' },
  { id: 'hexpin', icon: '📌', name: 'Hex Pin', text: 'HEX drains 2⚡ instead of 1' },
  { id: 'stormheart', icon: '💙', name: 'Storm Heart', text: 'Storm match also heals 3' },
  { id: 'emberheart', icon: '❤️‍🔥', name: 'Ember Heart', text: 'First card each turn +2 DMG' },
  { id: 'oil', icon: '🫙', name: 'Lantern Oil', text: 'MEND also draws 1 card' },
  { id: 'ironbark', icon: '🌳', name: 'Ironbark', text: 'GUARD/WARD also heal 2' },
  { id: 'deepwell', icon: '🕳', name: 'Deep Well', text: 'DRAW cards deal +3 more' },
  { id: 'bloodcoin', icon: '🪙', name: 'Blood Coin', text: 'LEECH also gains 1⚡' },
  { id: 'skyhook', icon: '🪝', name: 'Sky Hook', text: 'SURGE also heals 3' },
  { id: 'gravebell', icon: '🛎', name: 'Grave Bell', text: '+12 lanterns after each Keeper' },
  { id: 'crownshard', icon: '👑', name: 'Crown Shard', text: 'Chain ×3 or deeper draws 1' },
];
export const relicById = (id) => RELICS.find((r) => r.id === id);

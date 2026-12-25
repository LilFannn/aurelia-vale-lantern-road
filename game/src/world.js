// Aurelia Vale world data: one hand-placed open world, 3600 x 2600 units.
// Five biomes, three settlements, six named landmarks, a road network that
// crosses a river bridge to the coast, and a five-beacon lantern quest route.

export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: 'emberwick', name: 'EMBERWICK VILLAGE', x: 720, y: 1780, kind: 'village', color: '#e4572e' },
  { id: 'windmill', name: 'WINDMILL HILL', x: 1180, y: 1020, kind: 'windmill', color: '#f2a541', beacon: true },
  { id: 'pinewood', name: 'PINEWOOD CAMP', x: 620, y: 720, kind: 'camp', color: '#2e7d4f' },
  { id: 'spire', name: 'CRYSTAL SPIRE', x: 1780, y: 560, kind: 'spire', color: '#7fd8e8', beacon: true },
  { id: 'castle', name: 'SUNSPIRE CASTLE', x: 2620, y: 760, kind: 'castle', color: '#c94f6d', beacon: true },
  { id: 'observatory', name: 'STAR OBSERVATORY', x: 2280, y: 1420, kind: 'observatory', color: '#8e6cc8' },
  { id: 'oasis', name: 'DUNE MARKET OASIS', x: 1480, y: 2180, kind: 'oasis', color: '#e9c46a', beacon: true },
  { id: 'harbor', name: 'PORT LANTERN', x: 2980, y: 2080, kind: 'harbor', color: '#2a9d8f' },
  { id: 'lighthouse', name: 'LIGHTHOUSE POINT', x: 3180, y: 1500, kind: 'lighthouse', color: '#e63946', beacon: true },
];

export const QUESTS = [
  { target: 'windmill', title: 'Relight the Windmill Beacon', hint: 'Follow the gold route north-west to Windmill Hill.' },
  { target: 'spire', title: 'Relight the Crystal Spire', hint: 'Cross the pine forest into the snowy north.' },
  { target: 'castle', title: 'Relight Sunspire Castle', hint: 'Ride east along the mountain road.' },
  { target: 'lighthouse', title: 'Relight Lighthouse Point', hint: 'Take the coast road south to the lighthouse.' },
  { target: 'oasis', title: 'Relight the Dune Market Oasis', hint: 'Cross the bridge and the dunes for the last flame.' },
];

// Road network: polylines joining every settlement and landmark.
export const ROADS = [
  [[720, 1780], [900, 1520], [1180, 1020], [1450, 760], [1780, 560], [2200, 600], [2620, 760]],
  [[720, 1780], [1050, 1900], [1480, 2180], [1950, 2050], [2500, 2100], [2980, 2080]],
  [[2620, 760], [2750, 1150], [3180, 1500], [3080, 1820], [2980, 2080]],
  [[720, 1780], [660, 1250], [620, 720], [980, 620], [1450, 760]],
  [[1180, 1020], [1600, 1250], [2050, 1500], [2280, 1420], [2750, 1150]],
  [[1480, 2180], [1700, 1820], [2050, 1500]],
  [[720, 1780], [1250, 1650], [1700, 1820]],
];

export const BRIDGES = [
  { x: 1960, y: 1435, w: 210, h: 130 },
  { x: 1615, y: 1755, w: 190, h: 130 },
];

export const LAKE = { x: 1050, y: 1380, rx: 300, ry: 190 };
export const OASIS_POOL = { x: 1480, y: 2260, rx: 170, ry: 80 };

export function riverX(y) {
  return 2050 + Math.sin(y / 420) * 130 + Math.sin(y / 170) * 35;
}

export function biomeAt(x, y) {
  if (x > 3320 - Math.sin(y / 500) * 60) return 'sea';
  const dl = ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2;
  if (dl < 1) return 'lake';
  const dp = ((x - OASIS_POOL.x) / OASIS_POOL.rx) ** 2 + ((y - OASIS_POOL.y) / OASIS_POOL.ry) ** 2;
  if (dp < 1) return 'lake';
  if (Math.abs(x - riverX(y)) < 62 && y > 240) return 'river';
  if (y < 620 - Math.sin(x / 600) * 90) return 'snow';
  if (y > 1980 && x < 2350) return 'desert';
  if (x < 1150 && y < 1250) return 'forest';
  if (x > 2850) return 'coast';
  if (y < 950 && x > 2050) return 'highland';
  return 'meadow';
}

export const BIOME_COLORS = {
  meadow: ['#66b15b', '#62ab57', '#6ab65f'],
  forest: ['#3d7a48', '#3a7444', '#41804c'],
  snow: ['#eef4f8', '#e2edf4', '#f7fbfd'],
  desert: ['#eac87d', '#e7c276', '#eed084'],
  coast: ['#a4cc89', '#a0c785', '#a8d08d'],
  highland: ['#8cab68', '#88a664', '#90b06c'],
  lake: ['#3d9db8', '#3590ab', '#47aac4'],
  river: ['#3d9db8', '#3590ab', '#47aac4'],
  sea: ['#2b7fa8', '#25749c', '#338bb4'],
};

export function hash2(x, y) {
  let h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return h - Math.floor(h);
}

export function distToRoads(x, y) {
  let best = 1e9;
  for (const road of ROADS) {
    for (let i = 0; i < road.length - 1; i++) {
      const [ax, ay] = road[i], [bx, by] = road[i + 1];
      const dx = bx - ax, dy = by - ay;
      const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
      const px = ax + dx * t, py = ay + dy * t;
      best = Math.min(best, Math.hypot(x - px, y - py));
    }
  }
  return best;
}

function mulberry(seed) {
  return function () {
    seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Deterministic scenery: trees, pines, cacti, rocks, flowers, houses, tents.
export function generateScenery() {
  const rnd = mulberry(20261224);
  const items = [];
  const nearLandmark = (x, y, r) => LANDMARKS.some(l => Math.hypot(x - l.x, y - l.y) < r);
  for (let i = 0; i < 2600; i++) {
    const x = 60 + rnd() * (WORLD.w - 120);
    const y = 60 + rnd() * (WORLD.h - 120);
    const b = biomeAt(x, y);
    if (b === 'sea' || b === 'lake' || b === 'river') continue;
    if (distToRoads(x, y) < 78) continue;
    if (nearLandmark(x, y, 150)) continue;
    const roll = rnd();
    if (b === 'forest' && roll < 0.82) items.push({ kind: 'pine', x, y, s: 0.85 + rnd() * 0.7, v: rnd() });
    else if (b === 'snow' && roll < 0.5) items.push({ kind: 'snowpine', x, y, s: 0.85 + rnd() * 0.6, v: rnd() });
    else if (b === 'desert' && roll < 0.34) items.push({ kind: 'cactus', x, y, s: 0.8 + rnd() * 0.6, v: rnd() });
    else if (b === 'desert' && roll < 0.5) items.push({ kind: 'dune', x, y, s: 1 + rnd(), v: rnd() });
    else if (roll < 0.42) items.push({ kind: 'tree', x, y, s: 0.8 + rnd() * 0.75, v: rnd() });
    else if (roll < 0.55) items.push({ kind: 'rock', x, y, s: 0.7 + rnd() * 0.9, v: rnd() });
    else if (roll < 0.8) items.push({ kind: 'flowers', x, y, s: 0.8 + rnd() * 0.6, v: rnd() });
    else items.push({ kind: 'grass', x, y, s: 0.8 + rnd() * 0.6, v: rnd() });
  }
  // Mountain ridge along the north-east.
  for (let i = 0; i < 46; i++) {
    const x = 2050 + rnd() * 1250;
    const y = 120 + rnd() * 330 + Math.sin(x / 500) * 60;
    if (nearLandmark(x, y, 210) || distToRoads(x, y) < 120) continue;
    items.push({ kind: 'mountain', x, y, s: 0.9 + rnd() * 1.1, v: rnd() });
  }
  // Settlement houses around the three towns.
  const towns = [
    { x: 720, y: 1780, n: 9, roof: '#c94f3d' },
    { x: 2980, y: 2080, n: 8, roof: '#2a7f8f' },
    { x: 1480, y: 2180, n: 7, roof: '#d98a3d' },
    { x: 620, y: 720, n: 4, roof: '#5d7a4a' },
  ];
  for (const town of towns) {
    for (let i = 0; i < town.n; i++) {
      const a = (i / town.n) * Math.PI * 2 + rnd() * 0.5;
      const r = 120 + rnd() * 130;
      const x = town.x + Math.cos(a) * r;
      const y = town.y + Math.sin(a) * r * 0.78;
      const b = biomeAt(x, y);
      if (b === 'sea' || b === 'lake' || b === 'river' || distToRoads(x, y) < 70) continue;
      items.push({ kind: 'house', x, y, s: 0.9 + rnd() * 0.35, v: rnd(), roof: town.roof });
    }
  }
  items.sort((a, b) => a.y - b.y);
  return items;
}

export const NPCS = [
  { name: 'Elder Mira', x: 760, y: 1720, color: '#8e44ad', line: 'The five beacons went dark, traveller. Follow the gold route and relight them — take the sail-wagon, the Vale is wide!' },
  { name: 'Finn the Fisher', x: 3040, y: 2010, color: '#2471a3', line: 'Port Lantern ships sail when the lighthouse burns. Mind the slimes on the coast road.' },
  { name: 'Sahara', x: 1420, y: 2120, color: '#ca6f1e', line: 'Dune Market trades star shards for coin. The oasis beacon is the last flame of the Lantern Road.' },
  { name: 'Old Bram', x: 660, y: 680, color: '#1e8449', line: 'Pinewood nights are cold. Sprint with Shift, swing with Space, and press M to read the world map.' },
  { name: 'Captain Yara', x: 2900, y: 2150, color: '#922b21', line: 'A sail-wagon crosses the whole Vale faster than any horse. Press E to climb aboard.' },
];

export const SHARD_SPOTS = [
  [900, 1450], [1180, 880], [620, 980], [1550, 700], [2050, 900], [2400, 620],
  [2750, 1050], [3050, 1350], [2280, 1280], [1750, 1650], [1200, 2000], [2650, 1950],
];

export const SLIME_SPOTS = [
  [1000, 1300], [1350, 850], [800, 950], [1900, 750], [2450, 900], [2900, 1250],
  [1650, 1950], [2200, 1750], [2800, 1900], [950, 1950], [3100, 1750], [2050, 1200],
];

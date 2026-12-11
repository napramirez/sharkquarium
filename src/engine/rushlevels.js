import { loadJSON, saveJSON } from './storage.js';
import { RUSH_PROGRESS_KEY, SKINS, SHOP_KEY, REEF_RUSH, LOGICAL_HEIGHT } from '../config.js';

const GROUND = LOGICAL_HEIGHT * REEF_RUSH.groundY;
const ROCK = 48;
const STEP = ROCK * 0.85;

const L = (x, kind, h, count = 1) => ({ x, kind, h, count });
const portal = (x, form) => ({ x, kind: 'portal', h: 90, count: 1, form });
const pillar = (x, holeTop, holeBottom) => [
  { x, kind: 'ceilrock', h: ROCK, count: Math.max(1, Math.round(holeTop / STEP)) },
  { x, kind: 'rock', h: ROCK, count: Math.max(1, Math.round((GROUND - holeBottom) / STEP)) },
];
const eelGate = (x, gapTop, gapBottom) => [
  { x, kind: 'ceilweed', h: gapTop },
  { x, kind: 'rock', h: ROCK, count: Math.max(1, Math.round((GROUND - gapBottom) / STEP)) },
];

const COURSE_PAGE = {
  title: 'REEF RUSH — THE COURSE',
  lines: [
    'ONE CLICK / SPACE IS YOUR ONLY BUTTON — WHAT IT DOES DEPENDS ON YOUR MODE.',
    'REACH THE GOAL MARKER TO CLEAR THE LEVEL.',
    'SPIKES, WEEDS AND WALLS END THE RUN ON CONTACT; PEARLS ARE BONUS.',
  ],
};

const MODE_PAGES = {
  fish: [
    {
      title: 'FISH — THE BASICS',
      lines: [
        'CLICK OR SPACE TO JUMP.',
        'TIME YOUR JUMPS OVER SHELLS, SEAWEED AND LOW WALLS.',
        'THIS IS THE DEFAULT SWIMMER YOU START RUNS IN.',
      ],
    },
  ],
  stingray: [
    {
      title: 'STINGRAY — FLIGHT',
      lines: [
        'SPAM THE CLICK (OR SPACE) TO STRAIGHT-FLY.',
        'HOLD TO CLIMB; LET GO TO SINK BACK DOWN UNDER GRAVITY.',
        'THREAD THE HOLES IN THE PILLARS AND TIME YOUR CLIMB.',
      ],
    },
  ],
  eel: [
    {
      title: 'ZIP EEL — CLIMB AND WAVE',
      lines: [
        'HOLD TO CLIMB ALONG THE DIAGONAL.',
        'A SHORT TAP MAKES A SMALL WAVE.',
        'WITH NO INPUT IT SINKS — KEEP CLICKING TO STAY HIGH.',
      ],
    },
  ],
  crab: [
    {
      title: 'CRAB — SURFACE HOP',
      lines: [
        'EACH CLICK FLIPS GRAVITY.',
        'THE CRAB SNAPS TO THE NEAREST LANDABLE SURFACE — FLOOR, CEILING, ROCK, OR LEDGE.',
        'CHAIN CLICKS TO HOP BETWEEN THEM.',
      ],
    },
  ],
  urchin: [
    {
      title: 'URCHIN — GENTLE DRIFT',
      lines: [
        'EACH CLICK FLIPS GRAVITY, LIKE THE CRAB.',
        'BUT THE URCHIN DRIFTS UP INSTEAD OF SNAPPING TO A SURFACE.',
        'TIME YOUR CLICKS TO FLOAT THROUGH THE GAPS.',
      ],
    },
  ],
  jelly: [
    {
      title: 'JELLY — PULSE HOP',
      lines: [
        'TAP TO PULSE UPWARD.',
        'HOLDING DOES NOTHING.',
        'IT SINKS BETWEEN PULSES, SO SPAM THE CLICK TO HOVER.',
      ],
    },
  ],
  nautilus: [
    {
      title: 'NAUTILUS — THE SWING',
      lines: [
        'EACH CLICK SWINGS A WAVE DOWN; THE NEXT CLICK SWINGS ONE UP.',
        'THE FLOOR, CEILING, CEILING ROCKS AND LEDGE FACES ARE SAFE TO TOUCH.',
        'BUT LEDGE ENDS AND ROCK SIDES ARE FATAL \u2014 AND WATCH THE JET FOR YOUR NEXT WAVE.',
      ],
    },
  ],
  shrimp: [
    {
      title: 'MANTIS SHRIMP — SWIMMERET JUMP',
      lines: [
        'PRESS TO HOP THE INSTANT YOU HOLD.',
        'KEEP HOLDING AND THE SWIMMERETS LIFT YOU HIGHER \u2014 A BIGGER JUMP, NOT FLIGHT.',
        'IT STILL ARCS BACK DOWN \u2014 HOLD LONGER FOR THE TALL WALLS.',
      ],
    },
  ],
};

export function rushLevelPages(level) {
  if (!level) return [];
  const pages = [COURSE_PAGE];
  if (level.pages && level.pages.length) {
    pages.push(...level.pages);
  } else {
    const mode = MODE_PAGES[level.form];
    if (mode) pages.push(...mode);
  }
  return pages;
}

export const RUSH_LEVELS = [
  {
    id: 'tut-fish',
    name: 'FISH BASICS',
    blurb: 'LEARN THE DEFAULT SWIMMER',
    skin: null,
    form: 'fish',
    tutorial: true,
    goal: 2600,
    items: [
      L(900, 'seaweed', 22),
      L(1300, 'shell', 40),
      L(1700, 'rock', 44),
      L(2200, 'shell', 44),
    ],
  },
  {
    id: 'tut-stingray',
    name: 'STINGRAY FLIGHT',
    blurb: 'SPAM CLICK TO STRAIGHT-FLY',
    skin: null,
    form: 'stingray',
    tutorial: true,
    goal: 3000,
    items: [
      ...pillar(1000, 180, 330),
      L(1500, 'bubble', 90),
      ...pillar(2000, 180, 330),
    ],
  },
  {
    id: 'tut-eel',
    name: 'ZIP EEL WAVE',
    blurb: 'CLIMB THE DIAGONAL',
    skin: null,
    form: 'eel',
    tutorial: true,
    goal: 3200,
    items: [
      ...eelGate(1000, 200, 350),
      ...eelGate(1700, 210, 350),
      ...eelGate(2400, 200, 345),
    ],
  },
  {
    id: 'tut-crab',
    name: 'CRAB HOP',
    blurb: 'FLIP BETWEEN SURFACES',
    skin: null,
    form: 'crab',
    tutorial: true,
    goal: 3000,
    items: [
      L(900, 'rock', 48, 2),
      L(1400, 'ceilrock', 48, 2),
      L(1900, 'rock', 48, 2),
      L(2400, 'ceilrock', 48, 2),
    ],
  },
  {
    id: 'tut-urchin',
    name: 'URCHIN DRIFT',
    blurb: 'FLIP AND FLOAT UP',
    skin: null,
    form: 'urchin',
    tutorial: true,
    goal: 3000,
    items: [
      L(900, 'rock', 48, 2),
      L(1400, 'ceilrock', 48, 2),
      L(2000, 'rock', 48, 2),
    ],
  },
  {
    id: 'tut-jelly',
    name: 'JELLY HOVER',
    blurb: 'TAP TO PULSE UP',
    skin: null,
    form: 'jelly',
    tutorial: true,
    goal: 2800,
    items: [
      L(900, 'shell', 40),
      L(1300, 'seaweed', 24),
      L(1800, 'shell', 44),
    ],
  },
  {
    id: 'tut-nautilus',
    name: 'NAUTILUS SWING',
    blurb: 'ONE CLICK, ONE WAVE CURVE \u2014 ALTERNATING DOWN AND UP',
    skin: null,
    form: 'nautilus',
    tutorial: true,
    goal: 2600,
    items: [
      L(900, 'pearl', 80),
      L(1300, 'pearl', 210),
      L(1700, 'pearl', 330),
      L(2100, 'pearl', 140),
    ],
  },
  {
    id: 'tut-shrimp',
    name: 'SHRIMP SUPER-JUMP',
    blurb: 'CHARGE FOR BIG HOP',
    skin: null,
    form: 'shrimp',
    tutorial: true,
    goal: 3000,
    items: [
      L(900, 'rock', 48, 2),
      L(1500, 'rock', 48, 3),
      L(2100, 'rock', 48, 2),
    ],
  },
  {
    id: 'tut-bubbles',
    name: 'BUBBLES',
    blurb: 'CLICK BUBBLES TO BOOST',
    skin: null,
    form: 'fish',
    tutorial: true,
    goal: 3400,
    pages: [
      {
        title: 'BUBBLES — PRESSURE BUBBLE',
        lines: [
          'THE BLUE PRESSURE BUBBLE IS AIR.',
          'TOUCH IT, THEN CLICK FOR A FREE JUMP-BOOST \u2014 EVEN IN MID-AIR.',
          'USE IT TO REACH HIGHER THAN A NORMAL JUMP.',
        ],
      },
      {
        title: 'BUBBLES — GRAVITY BUBBLE',
        lines: [
          'THE PURPLE GRAVITY BUBBLE FLIPS GRAVITY UPSIDE-DOWN.',
          'TOUCH IT AND CLICK TO FALL UPWARD; A GRAVITY PAD OR PORTAL SETS YOU BACK.',
        ],
      },
    ],
    items: [
      L(900, 'bubble', 90),
      L(1500, 'shell', 44),
      L(2100, 'bubble', 90),
      L(2800, 'gravity', 90),
    ],
  },
  {
    id: 'tut-pads',
    name: 'BUBBLE PADS',
    blurb: 'TOUCH PADS TO BOUNCE',
    skin: null,
    form: 'fish',
    tutorial: true,
    goal: 3800,
    pages: [
      {
        title: 'PADS — THRUST BUBBLE PAD',
        lines: [
          'THE THRUST BUBBLE PAD FIRES AN AUTOMATIC EXTRA JUMP THE MOMENT YOU TOUCH IT.',
          'NO CLICK NEEDED \u2014 JUST LAND ON ONE.',
          'THE GREEN-TOPPED CEILING PAD DOES THE SAME FROM ABOVE.',
        ],
      },
      {
        title: 'PADS — GRAVITY BUBBLE PAD',
        lines: [
          'THE GRAVITY BUBBLE PAD FLIPS GRAVITY THE MOMENT YOU TOUCH IT \u2014 NO CLICK NEEDED.',
          'HOLD THE FLIP UNTIL YOU TOUCH ANOTHER PAD OR PORTAL.',
        ],
      },
    ],
    items: [
      L(1000, 'pad', 20),
      L(1500, 'shell', 44),
      L(2100, 'pad', 20),
      L(2800, 'gravpad', 20),
      L(3400, 'shell', 50),
    ],
  },
  {
    id: 'tut-portals',
    name: 'PORTALS',
    blurb: 'SWAP MODES MID-RUN',
    skin: null,
    form: 'fish',
    tutorial: true,
    goal: 3800,
    pages: [
      {
        title: 'PORTALS — CHANGE YOUR MODE',
        lines: [
          'A PORTAL TRANSFORMS YOU INTO THAT SWIMMER THE MOMENT YOU PASS THROUGH IT.',
          'FISH, STINGRAY, ZIP EEL, CRAB, URCHIN, JELLY, NAUTILUS AND SHRIMP EACH MOVE DIFFERENTLY.',
          'MATCH THE MODE TO THE OBSTACLE AHEAD.',
        ],
      },
      {
        title: 'PORTALS — GRAVITY PORTALS',
        lines: [
          'THE PURPLE GRAVITY PORTAL TURNS YOU UPSIDE-DOWN; THE BLUE ONE SETS GRAVITY BACK.',
          'GRAVITY PORTALS WORK IN ANY MODE.',
        ],
      },
    ],
    items: [
      L(900, 'shell', 44),
      portal(1400, 'stingray'),
      ...pillar(1900, 170, 300),
      portal(2500, 'fish'),
      L(3000, 'shell', 50),
      L(3500, 'gravup', 90),
    ],
  },
  {
    id: 'sunlit',
    name: 'SUNLIT REEF',
    blurb: 'A GENTLE FIRST DIVE',
    skin: 'spottedray',
    form: 'fish',
    goal: 4200,
    items: [
      L(950, 'seaweed', 22),
      L(1300, 'shell', 40),
      L(1650, 'shell', 44),
      L(2000, 'rock', 44),
      L(2350, 'seaweed', 26),
      L(2700, 'shell', 50),
      L(3050, 'pearl', 90),
      L(3400, 'shell', 54),
      L(3750, 'seaweed', 28),
      L(4100, 'shell', 58),
    ],
  },
  {
    id: 'kelp',
    name: 'KELP CROSSING',
    blurb: 'WEAVE THE FRONDS',
    skin: 'tigerray',
    form: 'eel',
    goal: 4600,
    items: [
      L(900, 'seaweed', 30),
      L(1200, 'ceilweed', 260),
      L(1500, 'rock', 48, 3),
      ...eelGate(1900, 200, 350),
      ...eelGate(2400, 240, 350),
      ...eelGate(2900, 180, 310),
      ...eelGate(3500, 220, 350),
      L(4000, 'seaweed', 34),
    ],
  },
  {
    id: 'stingray',
    name: 'STINGRAY ALLEY',
    blurb: 'THREAD THE PILLARS',
    skin: 'violetray',
    form: 'stingray',
    goal: 5000,
    items: [
      ...pillar(1100, 170, 300),
      L(1500, 'bubble', 90),
      ...pillar(1900, 170, 300),
      L(2300, 'gravity', 90),
      ...pillar(2700, 170, 300),
      ...pillar(3400, 170, 290),
      L(3800, 'pad', 20),
      ...pillar(4200, 170, 300),
    ],
  },
  {
    id: 'jelly',
    name: 'JELLY BLOOM',
    blurb: 'FLOAT THROUGH THE BLOOM',
    skin: 'mintray',
    form: 'jelly',
    goal: 5200,
    items: [
      L(800, 'bubble', 90),
      ...pillar(1300, 220, 390),
      L(1800, 'bubble', 110),
      ...pillar(2200, 220, 390),
      ...pillar(2900, 210, 385),
      L(3300, 'gravity', 90),
      ...pillar(3700, 220, 390),
      ...pillar(4400, 220, 390),
    ],
  },
  {
    id: 'current',
    name: 'DEEP CURRENT',
    blurb: 'EVERYTHING AT ONCE',
    skin: 'goldray',
    form: 'urchin',
    goal: 6200,
    items: [
      L(800, 'shell', 50),
      ...pillar(1400, 180, 340),
      L(1800, 'bubble', 90),
      ...pillar(2200, 180, 340),
      portal(2600, 'crab'),
      L(3000, 'shell', 50),
      L(3350, 'ceilshell', 44),
      L(3700, 'shell', 55),
      L(4050, 'ceilshell', 46),
      L(4400, 'shell', 58),
      portal(4700, 'urchin'),
      ...pillar(5100, 180, 340),
    ],
  },
];

export function rushLevelById(id) {
  return RUSH_LEVELS.find((level) => level.id === id) ?? null;
}

export function getRushProgress() {
  const saved = loadJSON(RUSH_PROGRESS_KEY, { beaten: [] });
  return { beaten: Array.isArray(saved.beaten) ? saved.beaten : [] };
}

export function isLevelBeaten(id) {
  return getRushProgress().beaten.includes(id);
}

export function beatenCount() {
  return getRushProgress().beaten.length;
}

export function rushSkinLabel(key) {
  const skin = SKINS.find((entry) => entry.key === key);
  return skin ? skin.label : String(key).toUpperCase();
}

export function beatLevel(level) {
  const progress = getRushProgress();
  const first = !progress.beaten.includes(level.id);
  if (first) {
    progress.beaten.push(level.id);
    saveJSON(RUSH_PROGRESS_KEY, progress);
  }
  let unlocked = null;
  if (level.skin) {
    const shop = { owned: ['natural'], passes: [], ...loadJSON(SHOP_KEY, {}) };
    const owned = new Set(shop.owned ?? ['natural']);
    if (!owned.has(level.skin)) {
      owned.add(level.skin);
      shop.owned = [...owned];
      saveJSON(SHOP_KEY, shop);
      unlocked = level.skin;
    }
  }
  return { first, unlocked };
}
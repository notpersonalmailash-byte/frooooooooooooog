import { Theme } from '../types';

export interface Festival {
  id: string;
  name: string;
  emoji: string;
  greeting: string;
  themeId: string;
  ambientPresetId: string;
  ambientPresetName: string;
  freeRadioStationId: string;
  dateLabel: string;
  accentColor: string;
  /** Month (1-12) and day (1-31) inclusive start */
  start: { month: number; day: number };
  /** Month (1-12) and day (1-31) inclusive end; handles year wrap when end < start */
  end: { month: number; day: number };
}

export const FESTIVALS: Festival[] = [
  {
    id: 'CHRISTMAS',
    name: 'Christmas',
    emoji: '🎄',
    greeting: 'Merry Christmas — free holiday theme & music unlocked!',
    themeId: 'FEST_CHRISTMAS',
    ambientPresetId: 'FEST_CHRISTMAS_BELLS',
    ambientPresetName: 'Christmas Music Box',
    freeRadioStationId: '1YBtzAAChU8',
    dateLabel: 'Dec 1 – Dec 30',
    accentColor: '#dc2626',
    start: { month: 12, day: 1 },
    end: { month: 12, day: 30 },
  },
  {
    id: 'NEW_YEAR',
    name: 'New Year',
    emoji: '🎆',
    greeting: 'Happy New Year — free golden theme & chimes unlocked!',
    themeId: 'FEST_NEW_YEAR',
    ambientPresetId: 'FEST_NEW_YEAR_CHIME',
    ambientPresetName: 'New Year Chimes',
    freeRadioStationId: '4xDzrDKqGNo',
    dateLabel: 'Dec 31 – Jan 7',
    accentColor: '#d97706',
    start: { month: 12, day: 31 },
    end: { month: 1, day: 7 },
  },
  {
    id: 'VALENTINE',
    name: "Valentine's Day",
    emoji: '💖',
    greeting: "Happy Valentine's Day — free rose theme & piano unlocked!",
    themeId: 'FEST_VALENTINE',
    ambientPresetId: 'FEST_VALENTINE_PIANO',
    ambientPresetName: 'Sweetheart Waltz',
    freeRadioStationId: 'kgx4WGK0oNU',
    dateLabel: 'Feb 10 – Feb 16',
    accentColor: '#e11d48',
    start: { month: 2, day: 10 },
    end: { month: 2, day: 16 },
  },
  {
    id: 'SPRING',
    name: 'Spring & Holi',
    emoji: '🌸',
    greeting: 'Happy Spring — free blossom theme & garden melody unlocked!',
    themeId: 'FEST_SPRING',
    ambientPresetId: 'FEST_SPRING_FLUTE',
    ambientPresetName: 'Spring Garden',
    freeRadioStationId: '7NOSDKb0HlU',
    dateLabel: 'Mar 15 – Mar 31',
    accentColor: '#db2777',
    start: { month: 3, day: 15 },
    end: { month: 3, day: 31 },
  },
  {
    id: 'SUMMER',
    name: 'Summer',
    emoji: '☀️',
    greeting: 'Summer Vibes — free sunshine theme & breeze unlocked!',
    themeId: 'FEST_SUMMER',
    ambientPresetId: 'FEST_SUMMER_BREEZE',
    ambientPresetName: 'Sunlit Breeze',
    freeRadioStationId: 'oZD8dYSGVrc',
    dateLabel: 'Jun 15 – Jun 30',
    accentColor: '#ea580c',
    start: { month: 6, day: 15 },
    end: { month: 6, day: 30 },
  },
  {
    id: 'HALLOWEEN',
    name: 'Halloween',
    emoji: '🎃',
    greeting: 'Happy Halloween — free pumpkin theme & spooky chimes unlocked!',
    themeId: 'FEST_HALLOWEEN',
    ambientPresetId: 'FEST_HALLOWEEN_BOX',
    ambientPresetName: 'Spooky Music Box',
    freeRadioStationId: 'TURbeWK2wwg',
    dateLabel: 'Oct 18 – Nov 1',
    accentColor: '#ea580c',
    start: { month: 10, day: 18 },
    end: { month: 11, day: 1 },
  },
  {
    id: 'DIWALI',
    name: 'Diwali',
    emoji: '🪔',
    greeting: 'Happy Diwali — free festival lights theme & melody unlocked!',
    themeId: 'FEST_DIWALI',
    ambientPresetId: 'FEST_DIWALI_LAMPS',
    ambientPresetName: 'Festival Lamps',
    freeRadioStationId: '5yx6BWlEVcU',
    dateLabel: 'Nov 2 – Nov 16',
    accentColor: '#d97706',
    start: { month: 11, day: 2 },
    end: { month: 11, day: 16 },
  },
];

export const FESTIVAL_THEMES: Theme[] = [
  {
    id: 'FEST_CHRISTMAS',
    name: 'Christmas Evergreen',
    description: 'Cozy pine greens, crisp snow canvas, and warm holiday cheer.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'CHRISTMAS',
    colors: {
      background: '#fafcfa',
      frog: {
        50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#86efac', 400: '#22c55e',
        500: '#15803d', 600: '#dc2626', 700: '#166534', 800: '#14532d', 900: '#052e16',
      },
      stone: {
        50: '#f9fbf9', 100: '#f1f5f1', 200: '#e2e8e2', 300: '#cfd8cf', 400: '#94a394',
        500: '#647264', 600: '#495449', 700: '#353e35', 800: '#222822', 900: '#141814',
      },
    },
  },
  {
    id: 'FEST_NEW_YEAR',
    name: 'New Year Champagne',
    description: 'Warm ivory skies and shimmering golden celebration tones.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'NEW_YEAR',
    colors: {
      background: '#fdfbf5',
      frog: {
        50: '#fefce8', 100: '#fef9c3', 200: '#fef08a', 300: '#fde047', 400: '#facc15',
        500: '#d97706', 600: '#b45309', 700: '#92400e', 800: '#78350f', 900: '#451a03',
      },
      stone: {
        50: '#fafaf7', 100: '#f4f3ee', 200: '#e6e4dc', 300: '#d3d0c4', 400: '#a39f90',
        500: '#716d60', 600: '#535046', 700: '#3d3a32', 800: '#272520', 900: '#171612',
      },
    },
  },
  {
    id: 'FEST_VALENTINE',
    name: 'Valentine Rose',
    description: 'Soft blush petals paired with warm berry rose highlights.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'VALENTINE',
    colors: {
      background: '#fff8f9',
      frog: {
        50: '#fff1f2', 100: '#ffe4e6', 200: '#fecdd3', 300: '#fda4af', 400: '#fb7185',
        500: '#e11d48', 600: '#be123c', 700: '#9f1239', 800: '#881337', 900: '#4c0519',
      },
      stone: {
        50: '#fcf9f9', 100: '#f5eff0', 200: '#e8dfe1', 300: '#d6c8cb', 400: '#a6969a',
        500: '#76676b', 600: '#574a4e', 700: '#42373a', 800: '#2a2224', 900: '#1a1416',
      },
    },
  },
  {
    id: 'FEST_SPRING',
    name: 'Spring Blossom',
    description: 'Playful festival pinks and light springtime air.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'SPRING',
    colors: {
      background: '#fef9fc',
      frog: {
        50: '#fdf2f8', 100: '#fce7f3', 200: '#fbcfe8', 300: '#f9a8d4', 400: '#f472b6',
        500: '#db2777', 600: '#be185d', 700: '#9d174d', 800: '#831843', 900: '#500724',
      },
      stone: {
        50: '#faf9fb', 100: '#f3f1f5', 200: '#e6e2ea', 300: '#d4cedb', 400: '#9e95a8',
        500: '#6e6678', 600: '#524b5c', 700: '#3f3947', 800: '#28242e', 900: '#18151d',
      },
    },
  },
  {
    id: 'FEST_SUMMER',
    name: 'Summer Sunshine',
    description: 'Bright sunlit cream with cheerful coral-mango energy.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'SUMMER',
    colors: {
      background: '#fffdf4',
      frog: {
        50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c',
        500: '#ea580c', 600: '#c2410c', 700: '#9a3412', 800: '#7c2d12', 900: '#431407',
      },
      stone: {
        50: '#fbfaf6', 100: '#f4f2ea', 200: '#e6e2d5', 300: '#d3cebc', 400: '#9e9884',
        500: '#6f6a59', 600: '#524e41', 700: '#3d3a30', 800: '#26241d', 900: '#171510',
      },
    },
  },
  {
    id: 'FEST_HALLOWEEN',
    name: 'Halloween Pumpkin',
    description: 'Warm autumn parchment with glowing pumpkin orange accents.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'HALLOWEEN',
    colors: {
      background: '#fdf8f3',
      frog: {
        50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#fb923c',
        500: '#ea580c', 600: '#c2410c', 700: '#9a3412', 800: '#7c2d12', 900: '#431407',
      },
      stone: {
        50: '#f7f6fa', 100: '#eeedf4', 200: '#dddae8', 300: '#c5c1d6', 400: '#8f89a8',
        500: '#615c78', 600: '#474359', 700: '#353144', 800: '#211f2c', 900: '#14121b',
      },
    },
  },
  {
    id: 'FEST_DIWALI',
    name: 'Diwali Lanterns',
    description: 'Warm glowing marigolds and soft candlelit cream tones.',
    minTier: 'Egg',
    coinCost: 0,
    festivalId: 'DIWALI',
    colors: {
      background: '#fffaf2',
      frog: {
        50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d', 400: '#fbbf24',
        500: '#d97706', 600: '#b45309', 700: '#92400e', 800: '#78350f', 900: '#451a03',
      },
      stone: {
        50: '#fbf8f6', 100: '#f4eee9', 200: '#e7ddd4', 300: '#d4c6ba', 400: '#a39181',
        500: '#746354', 600: '#56493e', 700: '#41372e', 800: '#29221c', 900: '#191410',
      },
    },
  },
];

function toMMDD(month: number, day: number): number {
  return month * 100 + day;
}

export function getActiveFestival(date: Date = new Date()): Festival | null {
  const mmdd = toMMDD(date.getMonth() + 1, date.getDate());
  for (const festival of FESTIVALS) {
    const start = toMMDD(festival.start.month, festival.start.day);
    const end = toMMDD(festival.end.month, festival.end.day);
    if (start <= end) {
      if (mmdd >= start && mmdd <= end) return festival;
    } else {
      // Year-wrapping window (e.g., Dec 31 – Jan 7)
      if (mmdd >= start || mmdd <= end) return festival;
    }
  }
  return null;
}

export function getFestivalById(id?: string): Festival | null {
  if (!id) return null;
  return FESTIVALS.find((f) => f.id === id) || null;
}

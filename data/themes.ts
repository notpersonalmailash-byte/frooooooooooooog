import { Theme } from '../types';

export const THEMES: Theme[] = [
  // 1. Egg — Starter
  {
    id: 'EGG_STONE',
    name: 'Baby Green',
    description: 'Soft, cute baby green palette for the default Frog Type look.',
    minTier: 'Egg',
    coinCost: 0,
    colors: {
      background: '#f2fbf3',
      frog: {
        50: '#effcf1', 100: '#daf7de', 200: '#b7efc0', 300: '#8ae399', 400: '#63d476',
        500: '#43be5a', 600: '#2ea146', 700: '#237f38', 800: '#1e642e', 900: '#195126',
      },
      stone: {
        50: '#f7fcf7', 100: '#ecf5ed', 200: '#dbe9dc', 300: '#c3d7c5', 400: '#8ca58f',
        500: '#607863', 600: '#485d4b', 700: '#354638', 800: '#222e24', 900: '#131b15',
      },
    },
  },
  {
    id: 'EGG_WARM_STONE',
    name: 'Warm Stone',
    description: 'Minimal porcelain paper with quiet slate-stone ink.',
    minTier: 'Egg',
    coinCost: 20,
    colors: {
      background: '#fafaf8',
      frog: {
        50: '#f5f5f4', 100: '#e7e5e4', 200: '#d6d3d1', 300: '#a8a29e', 400: '#78716c',
        500: '#57534e', 600: '#44403c', 700: '#292524', 800: '#1c1917', 900: '#0c0a09',
      },
      stone: {
        50: '#fafaf9', 100: '#f5f5f4', 200: '#e7e5e4', 300: '#d6d3d1', 400: '#a8a29e',
        500: '#78716c', 600: '#57534e', 700: '#44403c', 800: '#292524', 900: '#1c1917',
      },
    },
  },

  // 2. Tadpole — Lime & Matcha
  {
    id: 'TADPOLE_LIME',
    name: 'Lime Pond',
    description: 'Fresh sunlit lime greens inspired by the Tadpole stage.',
    minTier: 'Tadpole',
    coinCost: 30,
    colors: {
      background: '#f8fced',
      frog: {
        50: '#f7fee7', 100: '#ecfccb', 200: '#d9f99d', 300: '#bef264', 400: '#84cc16',
        500: '#65a30d', 600: '#4d7c0f', 700: '#3f6212', 800: '#365314', 900: '#1a2e05',
      },
      stone: {
        50: '#fafbf7', 100: '#f3f5ed', 200: '#e4e8d9', 300: '#d2d8c2', 400: '#9ea68a',
        500: '#6d755a', 600: '#515742', 700: '#3c4131', 800: '#26291f', 900: '#161812',
      },
    },
  },
  {
    id: 'TADPOLE_MATCHA',
    name: 'Matcha Latte',
    description: 'Creamy oat milk canvas paired with velvety matcha greens.',
    minTier: 'Tadpole',
    coinCost: 35,
    colors: {
      background: '#f5f6ee',
      frog: {
        50: '#f3f6ec', 100: '#e3ebd4', 200: '#c7d8a8', 300: '#a7bf7b', 400: '#86a354',
        500: '#6f8b3e', 600: '#597031', 700: '#465827', 800: '#374620', 900: '#222b14',
      },
      stone: {
        50: '#fafaf5', 100: '#f2f1e8', 200: '#e4e2d5', 300: '#cfccbc', 400: '#9e9b8a',
        500: '#726f60', 600: '#565448', 700: '#403e35', 800: '#292822', 900: '#171612',
      },
    },
  },

  // 3. Polliwog — Emerald & Mint
  {
    id: 'POLLIWOG_EMERALD',
    name: 'Emerald Reed',
    description: 'Lush botanical emerald matching the Polliwog stage.',
    minTier: 'Polliwog',
    coinCost: 50,
    colors: {
      background: '#f2fbf6',
      frog: {
        50: '#ecfdf5', 100: '#d1fae5', 200: '#a7f3d0', 300: '#6ee7b7', 400: '#10b981',
        500: '#059669', 600: '#047857', 700: '#065f46', 800: '#064e3b', 900: '#022c22',
      },
      stone: {
        50: '#f8faf9', 100: '#f0f4f2', 200: '#e0e8e4', 300: '#cbd6d1', 400: '#94a39c',
        500: '#64736c', 600: '#4a5650', 700: '#36403b', 800: '#222825', 900: '#141816',
      },
    },
  },
  {
    id: 'POLLIWOG_MINT',
    name: 'Mint Sorbet',
    description: 'Cool airy mint cream with refreshing seafoam teal.',
    minTier: 'Polliwog',
    coinCost: 55,
    colors: {
      background: '#effcfa',
      frog: {
        50: '#f0fdfa', 100: '#ccfbf1', 200: '#99f6e4', 300: '#5eead4', 400: '#2dd4bf',
        500: '#14b8a6', 600: '#0d9488', 700: '#0f766e', 800: '#115e59', 900: '#134e4a',
      },
      stone: {
        50: '#f6fbfa', 100: '#ebf4f2', 200: '#d8e7e4', 300: '#bed3cf', 400: '#89a39e',
        500: '#5d7470', 600: '#455855', 700: '#32413e', 800: '#1f2927', 900: '#111817',
      },
    },
  },

  // 4. Froglet — Cyan & Sakura
  {
    id: 'FROGLET_CYAN',
    name: 'Cyan Splash',
    description: 'Crisp sky-cyan tones matching the Froglet stage.',
    minTier: 'Froglet',
    coinCost: 75,
    colors: {
      background: '#f1fafd',
      frog: {
        50: '#ecfeff', 100: '#cffafe', 200: '#a5f3fc', 300: '#67e8f9', 400: '#06b6d4',
        500: '#0891b2', 600: '#0e7490', 700: '#155e75', 800: '#164e63', 900: '#083344',
      },
      stone: {
        50: '#f7fafb', 100: '#eef4f6', 200: '#dce7ea', 300: '#c5d5da', 400: '#8ea2a8',
        500: '#607379', 600: '#47565b', 700: '#333f43', 800: '#20282b', 900: '#121719',
      },
    },
  },
  {
    id: 'FROGLET_SAKURA',
    name: 'Sakura Milk',
    description: 'Soft dreamy cherry blossom pink on warm milk white.',
    minTier: 'Froglet',
    coinCost: 85,
    colors: {
      background: '#fff4f7',
      frog: {
        50: '#fff1f5', 100: '#ffe1ea', 200: '#fec6d7', 300: '#fda0bd', 400: '#f7709b',
        500: '#e84c80', 600: '#cc3267', 700: '#aa2352', 800: '#8c1f45', 900: '#5e142f',
      },
      stone: {
        50: '#fcf8f9', 100: '#f5edf0', 200: '#e8dce0', 300: '#d7c5cb', 400: '#ab949c',
        500: '#79646c', 600: '#59484f', 700: '#42353a', 800: '#2a2024', 900: '#191215',
      },
    },
  },

  // 5. Hopper — Blue & Honey
  {
    id: 'HOPPER_BLUE',
    name: 'Azure Leap',
    description: 'Clear energetic blues for the Hopper stage.',
    minTier: 'Hopper',
    coinCost: 100,
    colors: {
      background: '#f2f7ff',
      frog: {
        50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#3b82f6',
        500: '#2563eb', 600: '#1d4ed8', 700: '#1e40af', 800: '#1e3a8a', 900: '#172554',
      },
      stone: {
        50: '#f8fafc', 100: '#f1f5f9', 200: '#e2e8f0', 300: '#cbd5e1', 400: '#94a3b8',
        500: '#64748b', 600: '#475569', 700: '#334155', 800: '#1e293b', 900: '#0f172a',
      },
    },
  },
  {
    id: 'HOPPER_HONEY',
    name: 'Honey Cream',
    description: 'Cozy buttercream paper accented with golden honey amber.',
    minTier: 'Hopper',
    coinCost: 110,
    colors: {
      background: '#fffaf0',
      frog: {
        50: '#fffbeb', 100: '#fef3c7', 200: '#fde68a', 300: '#fcd34d', 400: '#f59e0b',
        500: '#d97706', 600: '#b45309', 700: '#92400e', 800: '#78350f', 900: '#451a03',
      },
      stone: {
        50: '#fcfaf5', 100: '#f5f0e6', 200: '#e8e0cf', 300: '#d6cbb5', 400: '#a89a80',
        500: '#786b54', 600: '#594f3d', 700: '#433b2d', 800: '#2b251c', 900: '#1a1610',
      },
    },
  },

  // 6. Tree Frog — Violet & Lavender
  {
    id: 'TREE_FROG_VIOLET',
    name: 'Violet Canopy',
    description: 'Vibrant woodland violets for the Tree Frog stage.',
    minTier: 'Tree Frog',
    coinCost: 140,
    colors: {
      background: '#f8f4ff',
      frog: {
        50: '#f5f3ff', 100: '#ede9fe', 200: '#ddd6fe', 300: '#c4b5fd', 400: '#8b5cf6',
        500: '#7c3aed', 600: '#6d28d9', 700: '#5b21b6', 800: '#4c1d95', 900: '#2e1065',
      },
      stone: {
        50: '#faf9fc', 100: '#f2f0f7', 200: '#e4e0ed', 300: '#cfc9de', 400: '#9b93ad',
        500: '#6a627d', 600: '#4e485d', 700: '#3a3546', 800: '#25212d', 900: '#16131c',
      },
    },
  },
  {
    id: 'TREE_FROG_LAVENDER',
    name: 'Lavender Cloud',
    description: 'Dreamy muted periwinkle-lavender with calm dusty iris ink.',
    minTier: 'Tree Frog',
    coinCost: 150,
    colors: {
      background: '#f4f3fc',
      frog: {
        50: '#f3f4fb', 100: '#e5e7f6', 200: '#cbd0ed', 300: '#a8b0df', 400: '#7f89ce',
        500: '#636cb8', 600: '#4f569c', 700: '#40457d', 800: '#343866', 900: '#222442',
      },
      stone: {
        50: '#f8f8fc', 100: '#eff0f6', 200: '#e0e1ec', 300: '#cbcde0', 400: '#9698b0',
        500: '#65677f', 600: '#4a4c60', 700: '#373948', 800: '#22242e', 900: '#14151c',
      },
    },
  },

  // 7. Bullfrog — Orange & Peach
  {
    id: 'BULLFROG_ORANGE',
    name: 'Amber Croak',
    description: 'Bold warm oranges honoring the Bullfrog stage.',
    minTier: 'Bullfrog',
    coinCost: 180,
    colors: {
      background: '#fff7ee',
      frog: {
        50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74', 400: '#f97316',
        500: '#ea580c', 600: '#c2410c', 700: '#9a3412', 800: '#7c2d12', 900: '#431407',
      },
      stone: {
        50: '#fcfaf8', 100: '#f5f1ec', 200: '#e7e0d8', 300: '#d5cbc0', 400: '#a69889',
        500: '#75685a', 600: '#574c41', 700: '#423930', 800: '#2a241e', 900: '#1a1512',
      },
    },
  },
  {
    id: 'BULLFROG_PEACH',
    name: 'Peach Tea',
    description: 'Sweet sunlit apricot background with soft coral-peach ink.',
    minTier: 'Bullfrog',
    coinCost: 195,
    colors: {
      background: '#fff4ef',
      frog: {
        50: '#fff3ed', 100: '#ffe3d5', 200: '#ffc4a8', 300: '#ff9b70', 400: '#f87849',
        500: '#e85d35', 600: '#cc4522', 700: '#a6341a', 800: '#852b18', 900: '#561b0e',
      },
      stone: {
        50: '#fcf8f6', 100: '#f5eeea', 200: '#e9ddd7', 300: '#d7c6be', 400: '#aa968c',
        500: '#78665d', 600: '#594b44', 700: '#423732', 800: '#2b231f', 900: '#1a1412',
      },
    },
  },

  // 8. Frog Sage — Crimson & Plum
  {
    id: 'FROG_SAGE_RED',
    name: 'Crimson Sage',
    description: 'Radiant crimson mastery for the Frog Sage capstone.',
    minTier: 'Frog Sage',
    coinCost: 250,
    colors: {
      background: '#fff4f4',
      frog: {
        50: '#fef2f2', 100: '#fee2e2', 200: '#fecaca', 300: '#fca5a5', 400: '#ef4444',
        500: '#dc2626', 600: '#b91c1c', 700: '#991b1b', 800: '#7f1d1d', 900: '#450a0a',
      },
      stone: {
        50: '#fcf9f9', 100: '#f5efef', 200: '#e8dfdf', 300: '#d6c8c8', 400: '#a69595',
        500: '#766666', 600: '#574a4a', 700: '#423737', 800: '#2a2222', 900: '#1a1414',
      },
    },
  },
  {
    id: 'FROG_SAGE_PLUM',
    name: 'Royal Plum',
    description: 'Velvet berry-plum highlights on soft lilac-ivory paper.',
    minTier: 'Frog Sage',
    coinCost: 275,
    colors: {
      background: '#faf2f7',
      frog: {
        50: '#fdf2f8', 100: '#f8dfed', 200: '#f1c2dc', 300: '#e294bf', 400: '#c9629c',
        500: '#a63e79', 600: '#8a2e62', 700: '#70244f', 800: '#5b1e41', 900: '#3a1229',
      },
      stone: {
        50: '#fbf8fa', 100: '#f4edf1', 200: '#e6dbe2', 300: '#d4c3ce', 400: '#a4909d',
        500: '#74606d', 600: '#554650', 700: '#3f343b', 800: '#282026', 900: '#181216',
      },
    },
  },
];

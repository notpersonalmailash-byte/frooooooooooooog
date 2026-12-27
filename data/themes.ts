import { Theme } from '../types';
import { FESTIVAL_THEMES } from './festivals';

export const THEMES: Theme[] = [
  // 1. Default — Cute Baby Green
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

  // 2. Tadpole (Lime)
  {
    id: 'TADPOLE_LIME',
    name: 'Lime Pond',
    description: 'Fresh lime greens inspired by the Tadpole stage.',
    minTier: 'Tadpole',
    coinCost: 30,
    colors: {
      background: '#f9fcee',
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

  // 3. Polliwog (Emerald)
  {
    id: 'POLLIWOG_EMERALD',
    name: 'Emerald Reed',
    description: 'Lush emerald greens matching the Polliwog stage.',
    minTier: 'Polliwog',
    coinCost: 50,
    colors: {
      background: '#f4fbf7',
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

  // 4. Froglet (Cyan)
  {
    id: 'FROGLET_CYAN',
    name: 'Cyan Splash',
    description: 'Crisp sky-cyan tones matching the Froglet stage.',
    minTier: 'Froglet',
    coinCost: 75,
    colors: {
      background: '#f2fafc',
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

  // 5. Hopper (Blue)
  {
    id: 'HOPPER_BLUE',
    name: 'Azure Leap',
    description: 'Clear energetic blues for the Hopper stage.',
    minTier: 'Hopper',
    coinCost: 100,
    colors: {
      background: '#f4f8ff',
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

  // 6. Tree Frog (Violet)
  {
    id: 'TREE_FROG_VIOLET',
    name: 'Violet Canopy',
    description: 'Vibrant woodland violets for the Tree Frog stage.',
    minTier: 'Tree Frog',
    coinCost: 140,
    colors: {
      background: '#f9f6ff',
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

  // 7. Bullfrog (Orange)
  {
    id: 'BULLFROG_ORANGE',
    name: 'Amber Croak',
    description: 'Bold warm oranges honoring the Bullfrog stage.',
    minTier: 'Bullfrog',
    coinCost: 180,
    colors: {
      background: '#fff9f2',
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

  // 8. Frog Sage (Red)
  {
    id: 'FROG_SAGE_RED',
    name: 'Crimson Sage',
    description: 'Radiant crimson mastery for the Frog Sage capstone.',
    minTier: 'Frog Sage',
    coinCost: 250,
    colors: {
      background: '#fff6f6',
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

  ...FESTIVAL_THEMES,
];

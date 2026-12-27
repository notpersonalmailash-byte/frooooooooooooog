import { MusicSource } from "../types";

export interface RadioStation {
  id: string;
  name: string;
  type: MusicSource;
  tier: string;
  minLevelName?: string;
  coinCost: number;
  festivalId?: string;
}

export const RADIO_STATIONS: RadioStation[] = [
  // Egg Level Unlocks
  {
    id: "PLbYsdgANCo0t7yNaAGSEtAuXVQ4CFaeCd",
    name: "YouTube Music Playlist",
    type: "YOUTUBE",
    tier: "Egg",
    minLevelName: "Egg II",
    coinCost: 15,
  },
  {
    id: "37i9dQZF1DWWQRwui0ExPn",
    name: "Lofi Beats",
    type: "SPOTIFY",
    tier: "Egg",
    minLevelName: "Egg II",
    coinCost: 15,
  },

  // Tadpole
  {
    id: "1YBtzAAChU8",
    name: "Lofi Girl Christmas",
    type: "YOUTUBE",
    tier: "Tadpole",
    coinCost: 25,
    festivalId: "CHRISTMAS",
  },
  {
    id: "4xDzrDKqGNo",
    name: "Lofi Hip Hop",
    type: "YOUTUBE",
    tier: "Tadpole",
    coinCost: 25,
  },
  {
    id: "7NOSDKb0HlU",
    name: "Chillhop Beats",
    type: "YOUTUBE",
    tier: "Tadpole",
    coinCost: 25,
  },

  // Polliwog
  {
    id: "oZD8dYSGVrc",
    name: "Spanish Cafe",
    type: "YOUTUBE",
    tier: "Polliwog",
    coinCost: 45,
  },
  {
    id: "TURbeWK2wwg",
    name: "Synthwave Boy",
    type: "YOUTUBE",
    tier: "Polliwog",
    coinCost: 45,
  },

  // Froglet
  {
    id: "kgx4WGK0oNU",
    name: "Jazz Relax",
    type: "YOUTUBE",
    tier: "Froglet",
    coinCost: 70,
  },
  {
    id: "5yx6BWlEVcU",
    name: "Chillstep",
    type: "YOUTUBE",
    tier: "Froglet",
    coinCost: 70,
  },

  // Hopper
  {
    id: "PLeoxRnwmVqfQZCWYczEfAc0XCI4rknrmi",
    name: "Drake Vibes",
    type: "YOUTUBE",
    tier: "Hopper",
    coinCost: 100,
  },
  {
    id: "PLNV0nD2r5jTVDTQVQw_ro9hc_W_6LrbZF",
    name: "Yeezus Instrumentals",
    type: "YOUTUBE",
    tier: "Hopper",
    coinCost: 100,
  },

  // Tree Frog
  {
    id: "PLNV0nD2r5jTWBKnZtgU-2FqvNkuLv7Vch",
    name: "ye",
    type: "YOUTUBE",
    tier: "Tree Frog",
    coinCost: 130,
  },
  {
    id: "PLKupHL0zLuoYSTZx29FxeRgjBk4G4lDnm",
    name: "SpiderVerse",
    type: "YOUTUBE",
    tier: "Tree Frog",
    coinCost: 130,
  },

  // Bullfrog
  {
    id: "vZmR38nm3Vo",
    name: "You did it.",
    type: "YOUTUBE",
    tier: "Bullfrog",
    coinCost: 180,
  },
];

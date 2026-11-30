import type { Unit } from './types';
import { fuzzyLookup } from './normaliser';

export interface ItemDef {
  canonical: string;
  category: 'produce' | 'dairy' | 'grocery' | 'other';
  loose: boolean;
  defaultUnit: Unit;
  variableUnits?: Unit[];
  labels: { en: string; hi: string; kn: string };
}

export const ITEMS: Record<string, ItemDef> = {
  tomato: {
    canonical: 'tomato',
    category: 'produce',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Tomato', hi: 'टमाटर', kn: 'ಟೊಮೇಟೊ' },
  },
  onion: {
    canonical: 'onion',
    category: 'produce',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Onion', hi: 'प्याज़', kn: 'ಈರುಳ್ಳಿ' },
  },
  potato: {
    canonical: 'potato',
    category: 'produce',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Potato', hi: 'आलू', kn: 'ಆಲೂಗಡ್ಡೆ' },
  },
  coriander: {
    canonical: 'coriander',
    category: 'produce',
    loose: true,
    defaultUnit: 'bunch',
    labels: { en: 'Coriander', hi: 'धनिया', kn: 'ಕೊತ್ತಂಬರಿ' },
  },
  lemon: {
    canonical: 'lemon',
    category: 'produce',
    loose: true,
    defaultUnit: 'piece',
    labels: { en: 'Lemon', hi: 'नींबू', kn: 'ನಿಂಬೆಹಣ್ಣು' },
  },
  banana: {
    canonical: 'banana',
    category: 'produce',
    loose: true,
    defaultUnit: 'dozen',
    variableUnits: ['kg', 'dozen', 'piece'],
    labels: { en: 'Banana', hi: 'केला', kn: 'ಬಾಳೆಹಣ್ಣು' },
  },
  coconut: {
    canonical: 'coconut',
    category: 'produce',
    loose: true,
    defaultUnit: 'piece',
    labels: { en: 'Coconut', hi: 'नारियल', kn: 'ತೆಂಗಿನಕಾಯಿ' },
  },
  green_chilli: {
    canonical: 'green_chilli',
    category: 'produce',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Green Chilli', hi: 'हरी मिर्च', kn: 'ಹಸಿಮೆಣಸಿನಕಾಯಿ' },
  },
  carrot: {
    canonical: 'carrot',
    category: 'produce',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Carrot', hi: 'गाजर', kn: 'ಕ್ಯಾರೆಟ್' },
  },
  okra: {
    canonical: 'okra',
    category: 'produce',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Okra (Bhindi)', hi: 'भिंडी', kn: 'ಬೆಂಡೆಕಾಯಿ' },
  },
  cauliflower: {
    canonical: 'cauliflower',
    category: 'produce',
    loose: true,
    defaultUnit: 'piece',
    labels: { en: 'Cauliflower', hi: 'फूलगोभी', kn: 'ಹೂಕೋಸು' },
  },
  chicken: {
    canonical: 'chicken',
    category: 'other',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Chicken', hi: 'चिकन', kn: 'ಚಿಕನ್' },
  },
  paneer: {
    canonical: 'paneer',
    category: 'dairy',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Paneer', hi: 'पनीर', kn: 'ಪನೀರ್' },
  },
  milk: {
    canonical: 'milk',
    category: 'dairy',
    loose: false,
    defaultUnit: 'l',
    labels: { en: 'Milk', hi: 'दूध', kn: 'ಹಾಲು' },
  },
  rice: {
    canonical: 'rice',
    category: 'grocery',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Rice', hi: 'चावल', kn: 'ಅಕ್ಕಿ' },
  },
  egg: {
    canonical: 'egg',
    category: 'other',
    loose: true,
    defaultUnit: 'dozen',
    variableUnits: ['dozen', 'piece'],
    labels: { en: 'Eggs', hi: 'अंडा', kn: 'ಮೊಟ್ಟೆ' },
  },
  toor_dal: {
    canonical: 'toor_dal',
    category: 'grocery',
    loose: true,
    defaultUnit: 'kg',
    labels: { en: 'Toor Dal', hi: 'तूर दाल', kn: 'ತೊಗರಿ ಬೇಳೆ' },
  },
};

const SURFACE_TO_CANONICAL: Record<string, string> = {
  tamatar: 'tomato',
  tomato: 'tomato',
  tomatoes: 'tomato',
  टमाटर: 'tomato',
  ಟೊಮೇಟೊ: 'tomato',
  pyaaz: 'onion',
  pyaz: 'onion',
  kanda: 'onion',
  eerulli: 'onion',
  irulli: 'onion',
  onion: 'onion',
  onions: 'onion',
  प्याज: 'onion',
  प्याज़: 'onion',
  ಈರುಳ್ಳಿ: 'onion',
  aloo: 'potato',
  alu: 'potato',
  batata: 'potato',
  alugadde: 'potato',
  potato: 'potato',
  potatoes: 'potato',
  आलू: 'potato',
  ಆಲೂಗಡ್ಡೆ: 'potato',
  dhaniya: 'coriander',
  kothambari: 'coriander',
  kothimbir: 'coriander',
  coriander: 'coriander',
  धनिया: 'coriander',
  ಕೊತ್ತಂಬರಿ: 'coriander',
  nimbu: 'lemon',
  nimbehannu: 'lemon',
  lemon: 'lemon',
  lemons: 'lemon',
  नींबू: 'lemon',
  ನಿಂಬೆಹಣ್ಣು: 'lemon',
  kele: 'banana',
  kela: 'banana',
  bale: 'banana',
  balehannu: 'banana',
  banana: 'banana',
  bananas: 'banana',
  केला: 'banana',
  ಕೆಲೆ: 'banana',
  ಬಾಳೆಹಣ್ಣು: 'banana',
  nariyal: 'coconut',
  thengina: 'coconut',
  thenginakai: 'coconut',
  coconut: 'coconut',
  नारियल: 'coconut',
  ತೆಂಗಿನಕಾಯಿ: 'coconut',
  mirchi: 'green_chilli',
  chilli: 'green_chilli',
  menasinakayi: 'green_chilli',
  मिर्च: 'green_chilli',
  ಮೆಣಸಿನಕಾಯಿ: 'green_chilli',
  gajar: 'carrot',
  carrot: 'carrot',
  carrots: 'carrot',
  गाजर: 'carrot',
  bhindi: 'okra',
  bendekayi: 'okra',
  okra: 'okra',
  भिंडी: 'okra',
  gobhi: 'cauliflower',
  gobi: 'cauliflower',
  cauliflower: 'cauliflower',
  गोभी: 'cauliflower',
  chicken: 'chicken',
  चिकन: 'chicken',
  paneer: 'paneer',
  पनीर: 'paneer',
  milk: 'milk',
  doodh: 'milk',
  haalu: 'milk',
  दूध: 'milk',
  ಹಾಲು: 'milk',
  rice: 'rice',
  chawal: 'rice',
  akki: 'rice',
  चावल: 'rice',
  ಅಕ್ಕಿ: 'rice',
  anda: 'egg',
  egg: 'egg',
  eggs: 'egg',
  motte: 'egg',
  dal: 'toor_dal',
  bele: 'toor_dal',
};

export function findItem(
  tokens: string[],
): { def: ItemDef; surface: string; exact: boolean } | null {
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i]!;
    const twoWord = tokens[i + 1] ? `${t}${tokens[i + 1]}` : '';
    if (twoWord && SURFACE_TO_CANONICAL[twoWord]) {
      const def = ITEMS[SURFACE_TO_CANONICAL[twoWord]!]!;
      return { def, surface: `${t} ${tokens[i + 1]}`, exact: true };
    }
    const match = fuzzyLookup(t, SURFACE_TO_CANONICAL, 5);
    if (match) {
      const def = ITEMS[match.value]!;
      return { def, surface: t, exact: match.exact };
    }
  }
  return null;
}

export function getItemLabel(canonical: string, lang: 'en' | 'hi' | 'kn'): string {
  const def = ITEMS[canonical];
  if (!def) return canonical;
  return def.labels[lang];
}

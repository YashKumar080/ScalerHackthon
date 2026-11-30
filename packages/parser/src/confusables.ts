import type { Language } from './types';

interface ConfusablePair {
  alt: number;
  chosenWord: string;
  altWord: string;
}

const HI_EN_CONFUSABLES: Record<number, ConfusablePair> = {
  13: { alt: 30, chosenWord: 'terah / thirteen', altWord: 'tees / thirty' },
  30: { alt: 13, chosenWord: 'tees / thirty', altWord: 'terah / thirteen' },
  14: { alt: 40, chosenWord: 'chaudah / fourteen', altWord: 'chalis / forty' },
  40: { alt: 14, chosenWord: 'chalis / forty', altWord: 'chaudah / fourteen' },
  15: { alt: 50, chosenWord: 'pandrah / fifteen', altWord: 'pachaas / fifty' },
  50: { alt: 15, chosenWord: 'pachaas / fifty', altWord: 'pandrah / fifteen' },
  16: { alt: 60, chosenWord: 'solah / sixteen', altWord: 'saath / sixty' },
  60: { alt: 16, chosenWord: 'saath / sixty', altWord: 'solah / sixteen' },
  17: { alt: 70, chosenWord: 'satrah / seventeen', altWord: 'sattar / seventy' },
  70: { alt: 17, chosenWord: 'sattar / seventy', altWord: 'satrah / seventeen' },
  18: { alt: 80, chosenWord: 'atharah / eighteen', altWord: 'assi / eighty' },
  80: { alt: 18, chosenWord: 'assi / eighty', altWord: 'atharah / eighteen' },
  19: { alt: 90, chosenWord: 'unnis / nineteen', altWord: 'nabbe / ninety' },
  90: { alt: 19, chosenWord: 'nabbe / ninety', altWord: 'unnis / nineteen' },
};

const KN_CONFUSABLES: Record<number, ConfusablePair> = {
  20: { alt: 70, chosenWord: 'ippattu', altWord: 'eppattu' },
  70: { alt: 20, chosenWord: 'eppattu', altWord: 'ippattu' },
  50: { alt: 60, chosenWord: 'aivattu', altWord: 'aravattu' },
  60: { alt: 50, chosenWord: 'aravattu', altWord: 'aivattu' },
  14: { alt: 40, chosenWord: 'hadinaalku', altWord: 'nalavattu' },
  40: { alt: 14, chosenWord: 'nalavattu', altWord: 'hadinaalku' },
  17: { alt: 70, chosenWord: 'hadinelu', altWord: 'eppattu' },
  18: { alt: 80, chosenWord: 'hadinentu', altWord: 'embattu' },
  80: { alt: 18, chosenWord: 'embattu', altWord: 'hadinentu' },
};

export function detectConfusable(
  rupees: number,
  lang: Language,
): { chosen: number; alternative: number; chosenWord: string; altWord: string } | undefined {
  if (!Number.isInteger(rupees)) return undefined;
  const table = lang === 'kn' ? KN_CONFUSABLES : HI_EN_CONFUSABLES;
  const hit = table[rupees] ?? HI_EN_CONFUSABLES[rupees];
  if (!hit) return undefined;
  return {
    chosen: rupees,
    alternative: hit.alt,
    chosenWord: hit.chosenWord,
    altWord: hit.altWord,
  };
}

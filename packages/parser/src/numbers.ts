import { fuzzyLookup } from './normaliser';

export const HINDI_NUMBERS: Record<string, number> = {
  ek: 1,
  एक: 1,
  do: 2,
  दो: 2,
  teen: 3,
  तीन: 3,
  char: 4,
  chaar: 4,
  चार: 4,
  paanch: 5,
  panch: 5,
  पांच: 5,
  पाँच: 5,
  chhe: 6,
  che: 6,
  छह: 6,
  छः: 6,
  saat: 7,
  सात: 7,
  aath: 8,
  आठ: 8,
  nau: 9,
  नौ: 9,
  das: 10,
  दस: 10,
  gyarah: 11,
  ग्यारह: 11,
  barah: 12,
  बारह: 12,
  terah: 13,
  तेरह: 13,
  chaudah: 14,
  चौदह: 14,
  pandrah: 15,
  पंद्रह: 15,
  पन्द्रह: 15,
  solah: 16,
  सोलह: 16,
  satrah: 17,
  सत्रह: 17,
  atharah: 18,
  अठारह: 18,
  unnis: 19,
  उन्नीस: 19,
  bees: 20,
  बीस: 20,
  ikkis: 21,
  इक्कीस: 21,
  baais: 22,
  बाईस: 22,
  teis: 23,
  तेईस: 23,
  chaubis: 24,
  चौबीस: 24,
  pachchis: 25,
  पच्चीस: 25,
  chhabbis: 26,
  छब्बीस: 26,
  sattais: 27,
  सत्ताईस: 27,
  atthais: 28,
  अट्ठाईस: 28,
  unatis: 29,
  untees: 29,
  उनतीस: 29,
  tees: 30,
  तीस: 30,
  ikatis: 31,
  इकतीस: 31,
  battis: 32,
  बत्तीस: 32,
  tentis: 33,
  तैंतीस: 33,
  chauntis: 34,
  चौंतीस: 34,
  paintis: 35,
  पैंतीस: 35,
  chhattis: 36,
  छत्तीस: 36,
  saintis: 37,
  सैंतीस: 37,
  adtis: 38,
  अड़तीस: 38,
  untalis: 39,
  उनतालीस: 39,
  chalis: 40,
  chaalis: 40,
  चालीस: 40,
  iktalis: 41,
  इकतालीस: 41,
  bayalis: 42,
  बयालीस: 42,
  taintalis: 43,
  तैंतालीस: 43,
  chauvalis: 44,
  चौवालीस: 44,
  paintalis: 45,
  पैंतालीस: 45,
  chhiyalis: 46,
  छियालीस: 46,
  saintalis: 47,
  सैंतालीस: 47,
  adtalis: 48,
  अड़तालीस: 48,
  unchas: 49,
  उनचास: 49,
  pachaas: 50,
  pachas: 50,
  पचास: 50,
  ikyavan: 51,
  इक्यावन: 51,
  baavan: 52,
  बावन: 52,
  trepan: 53,
  तिरपन: 53,
  chauvan: 54,
  चौवन: 54,
  pachpan: 55,
  पचपन: 55,
  chhappan: 56,
  छप्पन: 56,
  sattavan: 57,
  सत्तावन: 57,
  atthavan: 58,
  अट्ठावन: 58,
  unsath: 59,
  उनसठ: 59,
  saath: 60,
  sath: 60,
  साठ: 60,
  iksath: 61,
  इकसठ: 61,
  baasath: 62,
  बासठ: 62,
  tirsath: 63,
  तिरसठ: 63,
  chausath: 64,
  चौंसठ: 64,
  painsath: 65,
  पैंसठ: 65,
  chhiyasath: 66,
  छियासठ: 66,
  sarsath: 67,
  सड़सठ: 67,
  adsath: 68,
  अड़सठ: 68,
  unhattar: 69,
  उनहत्तर: 69,
  sattar: 70,
  satar: 70,
  सत्तर: 70,
  ikhattar: 71,
  इकहत्तर: 71,
  bahattar: 72,
  बहत्तर: 72,
  tihattar: 73,
  तिहत्तर: 73,
  chauhattar: 74,
  चौहत्तर: 74,
  pachhattar: 75,
  पचहत्तर: 75,
  chhihattar: 76,
  छिहत्तर: 76,
  satattar: 77,
  सतहत्तर: 77,
  athattar: 78,
  अठहत्तर: 78,
  unasi: 79,
  उनासी: 79,
  assi: 80,
  अस्सी: 80,
  ikyasi: 81,
  इक्यासी: 81,
  bayasi: 82,
  बयासी: 82,
  tirasi: 83,
  तिरासी: 83,
  chaurasi: 84,
  चौरासी: 84,
  pachasi: 85,
  पचासी: 85,
  chhiyasi: 86,
  छियासी: 86,
  satasi: 87,
  सतासी: 87,
  athasi: 88,
  अठासी: 88,
  nawasi: 89,
  नवासी: 89,
  nabbe: 90,
  नब्बे: 90,
  ikyanave: 91,
  इक्यानवे: 91,
  baanave: 92,
  बानवे: 92,
  tiranave: 93,
  तिरानवे: 93,
  chauranave: 94,
  चौरानवे: 94,
  pachanave: 95,
  पचानवे: 95,
  chhiyanave: 96,
  छियानवे: 96,
  sattanave: 97,
  सत्तानवे: 97,
  atthanave: 98,
  अट्ठानवे: 98,
  ninyanave: 99,
  निन्यानवे: 99,
  sau: 100,
  सौ: 100,
};

export const KANNADA_NUMBERS: Record<string, number> = {
  ondu: 1,
  ಒಂದು: 1,
  eradu: 2,
  ಎರಡು: 2,
  mooru: 3,
  ಮೂರು: 3,
  naalku: 4,
  nalku: 4,
  ನಾಲ್ಕು: 4,
  aidu: 5,
  ಐದು: 5,
  aaru: 6,
  ಆರು: 6,
  eelu: 7,
  elu: 7,
  ಏಳು: 7,
  entu: 8,
  ಎಂಟು: 8,
  ombattu: 9,
  ಒಂಬತ್ತು: 9,
  hattu: 10,
  ಹತ್ತು: 10,
  hannondu: 11,
  ಹನ್ನೊಂದು: 11,
  hanneradu: 12,
  ಹನ್ನೆರಡು: 12,
  hadimooru: 13,
  ಹದಿಮೂರು: 13,
  hadinaalku: 14,
  ಹದಿನಾಲ್ಕು: 14,
  hadinaidu: 15,
  ಹದಿನೈದು: 15,
  hadinaaru: 16,
  ಹದಿನಾರು: 16,
  hadinelu: 17,
  ಹದಿನೇಳು: 17,
  hadinentu: 18,
  ಹದಿನೆಂಟು: 18,
  hattombattu: 19,
  hhandombattu: 19,
  ಹತ್ತೊಂಬತ್ತು: 19,
  ippattu: 20,
  ಇಪ್ಪತ್ತು: 20,
  muvattu: 30,
  ಮೂವತ್ತು: 30,
  nalavattu: 40,
  ನಲವತ್ತು: 40,
  aivattu: 50,
  ಐವತ್ತು: 50,
  aravattu: 60,
  ಅರವತ್ತು: 60,
  eppattu: 70,
  ಎಪ್ಪತ್ತು: 70,
  embattu: 80,
  ಎಂಬತ್ತು: 80,
  tombattu: 90,
  ತೊಂಬತ್ತು: 90,
  nooru: 100,
  ನೂರು: 100,
};

export const ENGLISH_NUMBERS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
  hundred: 100,
};

export const FRACTIONS: Record<string, number> = {
  aadha: 0.5,
  adha: 0.5,
  आधा: 0.5,
  half: 0.5,
  ardha: 0.5,
  ಅರ್ಧ: 0.5,
  paun: 0.75,
  पौन: 0.75,
  sawa: 1.25,
  सवा: 1.25,
  dedh: 1.5,
  देढ़: 1.5,
  डेढ़: 1.5,
  dhai: 2.5,
  ढाई: 2.5,
};

export interface NumberSpan {
  value: number;
  startIdx: number;
  endIdx: number;
  surface: string;
  lang: 'hi' | 'kn' | 'en' | 'digit';
}

function lookupBaseNumber(
  token: string,
): { value: number; lang: 'hi' | 'kn' | 'en' | 'digit' } | null {
  if (/^\d+(\.\d+)?$/.test(token)) {
    return { value: Number(token), lang: 'digit' };
  }
  const hi = fuzzyLookup(token, HINDI_NUMBERS, 5);
  if (hi) return { value: hi.value, lang: 'hi' };

  const kn = fuzzyLookup(token, KANNADA_NUMBERS, 5);
  if (kn) return { value: kn.value, lang: 'kn' };

  const en = fuzzyLookup(token, ENGLISH_NUMBERS, 5);
  if (en) return { value: en.value, lang: 'en' };

  return null;
}

export function extractNumberSpans(tokens: string[]): NumberSpan[] {
  const spans: NumberSpan[] = [];
  let i = 0;

  while (i < tokens.length) {
    const t = tokens[i]!;
    const next = tokens[i + 1];
    const next2 = tokens[i + 2];

    // Hindi modifiers: paune N = N - 0.25, saade N = N + 0.5
    if (t === 'paune' || t === 'पौने') {
      const n = next ? lookupBaseNumber(next) : null;
      if (n) {
        spans.push({
          value: n.value - 0.25,
          startIdx: i,
          endIdx: i + 1,
          surface: `${t} ${next}`,
          lang: 'hi',
        });
        i += 2;
        continue;
      }
    }

    if (t === 'saade' || t === 'sade' || t === 'साढ़े') {
      const n = next ? lookupBaseNumber(next) : null;
      if (n) {
        if (next2 === 'sau' || next2 === 'सौ') {
          spans.push({
            value: (n.value + 0.5) * 100,
            startIdx: i,
            endIdx: i + 2,
            surface: `${t} ${next} ${next2}`,
            lang: 'hi',
          });
          i += 3;
          continue;
        }
        spans.push({
          value: n.value + 0.5,
          startIdx: i,
          endIdx: i + 1,
          surface: `${t} ${next}`,
          lang: 'hi',
        });
        i += 2;
        continue;
      }
    }

    // Standalone fractions: dedh sau, dhai sau, aadha, sawa, dedh, dhai
    if (FRACTIONS[t] !== undefined) {
      const frac = FRACTIONS[t]!;
      if ((t === 'dedh' || t === 'dhai' || t === 'sawa') && (next === 'sau' || next === 'सौ')) {
        spans.push({
          value: frac * 100,
          startIdx: i,
          endIdx: i + 1,
          surface: `${t} ${next}`,
          lang: 'hi',
        });
        i += 2;
        continue;
      }
      spans.push({
        value: frac,
        startIdx: i,
        endIdx: i,
        surface: t,
        lang: t === 'half' ? 'en' : 'hi',
      });
      i += 1;
      continue;
    }

    const base = lookupBaseNumber(t);
    if (base) {
      // Hindi/Kannada hundred compounds: "do sau pachaas", "do sau", "eradu nooru"
      if (
        (next === 'sau' ||
          next === 'सौ' ||
          next === 'nooru' ||
          next === 'ನೂರು' ||
          next === 'hundred') &&
        base.value >= 1 &&
        base.value <= 9
      ) {
        const rem = next2 ? lookupBaseNumber(next2) : null;
        if (rem && rem.value < 100) {
          spans.push({
            value: base.value * 100 + rem.value,
            startIdx: i,
            endIdx: i + 2,
            surface: `${t} ${next} ${next2}`,
            lang: base.lang,
          });
          i += 3;
          continue;
        }
        spans.push({
          value: base.value * 100,
          startIdx: i,
          endIdx: i + 1,
          surface: `${t} ${next}`,
          lang: base.lang,
        });
        i += 2;
        continue;
      }

      // English colloquial hundreds: "one twenty" = 120, "two fifty" = 250
      if (base.lang === 'en' && base.value >= 1 && base.value <= 9 && next !== undefined) {
        const nextNum = lookupBaseNumber(next);
        if (nextNum && nextNum.lang === 'en' && nextNum.value >= 10 && nextNum.value < 100) {
          spans.push({
            value: base.value * 100 + nextNum.value,
            startIdx: i,
            endIdx: i + 1,
            surface: `${t} ${next}`,
            lang: 'en',
          });
          i += 2;
          continue;
        }
      }

      // Compound tens + units: English ("thirty five"), Kannada ("muvattu aidu")
      if (
        (base.lang === 'en' || base.lang === 'kn') &&
        base.value >= 20 &&
        base.value <= 90 &&
        base.value % 10 === 0 &&
        next !== undefined
      ) {
        const unitNum = lookupBaseNumber(next);
        if (unitNum && unitNum.lang === base.lang && unitNum.value >= 1 && unitNum.value <= 9) {
          spans.push({
            value: base.value + unitNum.value,
            startIdx: i,
            endIdx: i + 1,
            surface: `${t} ${next}`,
            lang: base.lang,
          });
          i += 2;
          continue;
        }
      }

      spans.push({
        value: base.value,
        startIdx: i,
        endIdx: i,
        surface: t,
        lang: base.lang,
      });
      i += 1;
      continue;
    }

    i += 1;
  }

  return spans;
}

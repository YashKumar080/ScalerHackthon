import type { ParseResult, ReadbackOutput } from './types';
import { getItemLabel } from './items';

const UNIT_WORDS: Record<'en' | 'hi' | 'kn', Record<string, string>> = {
  en: {
    kg: 'kg',
    g: 'grams',
    l: 'litre',
    ml: 'ml',
    dozen: 'dozen',
    piece: 'piece',
    bunch: 'bunch',
    pack: 'pack',
  },
  hi: {
    kg: 'किलो',
    g: 'ग्राम',
    l: 'लीटर',
    ml: 'एमएल',
    dozen: 'दर्जन',
    piece: 'पीस',
    bunch: 'गड्डी',
    pack: 'पैकेट',
  },
  kn: {
    kg: 'ಕಿಲೋ',
    g: 'ಗ್ರಾಂ',
    l: 'ಲೀಟರ್',
    ml: 'ಎಂಎಲ್',
    dozen: 'ಡಜನ್',
    piece: 'ಪೀಸ್',
    bunch: 'ಕಟ್ಟು',
    pack: 'ಪ್ಯಾಕೆಟ್',
  },
};

export function buildReadback(
  parse: ParseResult,
  sellerLang: 'en' | 'hi' | 'kn' = 'hi',
): ReadbackOutput {
  const itemLabel = parse.item
    ? getItemLabel(parse.item.canonical, sellerLang)
    : sellerLang === 'hi'
      ? 'सामान'
      : sellerLang === 'kn'
        ? 'ವಸ್ತು'
        : 'Item';

  const rupees = parse.price?.rupees ?? 0;
  const unit = parse.derived?.unit ?? parse.quantity?.unit ?? parse.item?.defaultUnit ?? 'kg';
  const unitWord = UNIT_WORDS[sellerLang][unit] ?? unit;

  const qtyText = parse.quantity
    ? `${parse.quantity.value} ${UNIT_WORDS[sellerLang][parse.quantity.unit] ?? parse.quantity.unit}`
    : unitWord;

  const confusableNote = parse.confusable
    ? sellerLang === 'hi'
      ? ` (${parse.confusable.chosen} — ${parse.confusable.alternative} नहीं)`
      : sellerLang === 'kn'
        ? ` (${parse.confusable.chosen} — ${parse.confusable.alternative} ಅಲ್ಲ)`
        : ` (${parse.confusable.chosen}, not ${parse.confusable.alternative})`
    : '';

  let spoken: string;
  let display: string;

  if (sellerLang === 'hi') {
    spoken = `${itemLabel}, ${qtyText}, ${rupees} रुपये${confusableNote}. सही है?`;
    display = `${itemLabel} · ${qtyText} · ₹${rupees}${confusableNote}`;
  } else if (sellerLang === 'kn') {
    spoken = `${itemLabel}, ${qtyText}, ${rupees} ರೂಪಾಯಿ${confusableNote}. ಸರಿಯಾ?`;
    display = `${itemLabel} · ${qtyText} · ₹${rupees}${confusableNote}`;
  } else {
    spoken = `${itemLabel}, ${qtyText}, ${rupees} rupees${confusableNote}. Is this right?`;
    display = `${itemLabel} · ${qtyText} · ₹${rupees}${confusableNote}`;
  }

  return {
    spoken,
    display,
    highlightWords: [itemLabel, qtyText, `₹${rupees}`],
  };
}

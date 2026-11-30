import { detectScriptLanguage, normalizeText, tokenize } from './normaliser';
import { extractNumberSpans, type NumberSpan } from './numbers';
import { SPECIAL_QUANTITIES, UNIT_MAP, toBaseUnitMultiplier } from './units';
import { findItem, ITEMS } from './items';
import { detectConfusable } from './confusables';
import type { Ambiguity, Basis, Language, ParseContext, ParseResult, Unit } from './types';

const YES_WORDS = new Set([
  'haan',
  'ha',
  'han',
  'ji',
  'sahi',
  'theek',
  'thik',
  'bilkul',
  'ok',
  'okay',
  'yes',
  'correct',
  'right',
  'yup',
  'yeah',
  'houdu',
  'howdu',
  'sari',
  'aagutte',
  'हाँ',
  'हां',
  'जी',
  'सही',
  'ठीक',
  'ಹೌದು',
  'ಸರಿ',
]);

const NO_WORDS = new Set([
  'nahi',
  'nahin',
  'na',
  'galat',
  'ruko',
  'mat',
  'no',
  'wrong',
  'nope',
  'not',
  'illa',
  'beda',
  'tappu',
  'नहीं',
  'गलत',
  'ಇಲ್ಲ',
  'ಬೇಡ',
  'ತಪ್ಪು',
]);

const CURRENCY_MARKERS = new Set([
  'rupaye',
  'rupees',
  'rupee',
  'rupayi',
  'rs',
  'रुपये',
  'रुपए',
  'ರೂಪಾಯಿ',
]);

const PER_MARKERS = new Set(['per', 'each', 'का', 'ಕೆ', 'ಗೆ']);

export function parseYesNo(text: string, _lang?: 'hi' | 'kn' | 'en'): 'YES' | 'NO' | 'UNKNOWN' {
  const norm = normalizeText(text);
  const tokens = tokenize(norm);
  let hasYes = false;
  let hasNo = false;

  for (const t of tokens) {
    if (YES_WORDS.has(t)) hasYes = true;
    if (NO_WORDS.has(t)) hasNo = true;
  }

  if (hasNo) return 'NO';
  if (hasYes) return 'YES';
  return 'UNKNOWN';
}

function inferLanguage(raw: string, spans: NumberSpan[], tokens: string[]): Language {
  const script = detectScriptLanguage(raw);
  if (script !== 'unknown') return script;
  if (
    spans.some((s) => s.lang === 'kn') ||
    tokens.some((t) => t === 'rupayi' || t === 'kattu' || t === 'houdu' || t === 'illa')
  ) {
    return 'kn';
  }
  if (
    spans.some((s) => s.lang === 'hi') ||
    tokens.some((t) => t === 'rupaye' || t === 'haan' || t === 'nahi' || t === 'kilo')
  ) {
    return 'hi';
  }
  if (
    spans.some((s) => s.lang === 'en') ||
    tokens.some((t) => t === 'rupees' || t === 'each' || t === 'dozen')
  ) {
    return 'en';
  }
  return 'hinglish';
}

function computeDerived(
  pricePaise: number,
  basis: Basis,
  qty: { value: number; unit: Unit } | undefined,
  defaultUnit: Unit,
): ParseResult['derived'] {
  if (basis === 'PER_UNIT' || basis === 'ASSUMED_PER_UNIT' || !qty) {
    return {
      unitPrice: Number((pricePaise / 100).toFixed(2)),
      unitPricePaise: pricePaise,
      unit: qty?.unit ?? defaultUnit,
      totalPrice: Number((pricePaise / 100).toFixed(2)),
      totalPricePaise: pricePaise,
    };
  }

  let targetUnit: Unit = qty.unit;
  let effectiveQty = qty.value;
  if (qty.unit === 'g') {
    const kg = toBaseUnitMultiplier(qty.value, 'g', 'kg');
    if (kg !== null) {
      effectiveQty = kg;
      targetUnit = 'kg';
    }
  } else if (qty.unit === 'ml') {
    const l = toBaseUnitMultiplier(qty.value, 'ml', 'l');
    if (l !== null) {
      effectiveQty = l;
      targetUnit = 'l';
    }
  }

  const unitPricePaise = effectiveQty > 0 ? Math.round(pricePaise / effectiveQty) : pricePaise;
  return {
    unitPrice: Number((unitPricePaise / 100).toFixed(2)),
    unitPricePaise,
    unit: targetUnit,
    totalPrice: Number((pricePaise / 100).toFixed(2)),
    totalPricePaise: pricePaise,
  };
}

export function parseUtterance(rawTranscript: string, ctx: ParseContext = {}): ParseResult {
  const normalizedTranscript = normalizeText(rawTranscript);
  const tokens = tokenize(normalizedTranscript);
  const spans = extractNumberSpans(tokens);
  const language = inferLanguage(rawTranscript, spans, tokens);
  const explain: string[] = [];

  const yn = parseYesNo(rawTranscript);
  const hasCounterCue =
    normalizedTranscript.includes('mein de do') ||
    normalizedTranscript.includes('me de do') ||
    normalizedTranscript.includes('kam karo') ||
    normalizedTranscript.includes('lagao') ||
    normalizedTranscript.includes('laga do');

  if (hasCounterCue) {
    const firstSpan = spans[0];
    const ambiguity: Ambiguity[] = firstSpan ? [] : ['PRICE_VALUE'];
    const paise = firstSpan ? Math.round(firstSpan.value * 100) : undefined;
    explain.push(
      `Counter-offer cue detected${firstSpan ? `: ₹${firstSpan.value}` : ' (no amount)'}`,
    );
    return {
      intent: 'COUNTER_OFFER',
      rawTranscript,
      normalizedTranscript,
      language,
      price:
        firstSpan && paise !== undefined
          ? {
              rupees: firstSpan.value,
              paise,
              basis: 'ASSUMED_PER_UNIT',
              surface: firstSpan.surface,
            }
          : undefined,
      confusable: firstSpan ? detectConfusable(firstSpan.value, language) : undefined,
      ambiguity,
      confidence: { item: 1, qty: 1, price: firstSpan ? 0.9 : 0.3, overall: firstSpan ? 0.9 : 0.4 },
      explain,
    };
  }

  // Handle awaitingConfirm intents (CONFIRM_YES, CONFIRM_NO, CORRECTION)
  if (ctx.expectedState === 'awaitingConfirm') {
    if (yn === 'NO' && spans.length > 0) {
      const corrected = spans[spans.length - 1]!;
      const paise = Math.round(corrected.value * 100);
      explain.push(`Correction in awaitingConfirm: ₹${corrected.value}`);
      return {
        intent: 'CORRECTION',
        rawTranscript,
        normalizedTranscript,
        language,
        price: {
          rupees: corrected.value,
          paise,
          basis: 'ASSUMED_PER_UNIT',
          surface: corrected.surface,
        },
        confusable: detectConfusable(corrected.value, language),
        ambiguity: [],
        confidence: { item: 1, qty: 1, price: 0.9, overall: 0.9 },
        explain,
      };
    }
    if (yn === 'YES') {
      const lastSpan = spans[spans.length - 1];
      const paise = lastSpan ? Math.round(lastSpan.value * 100) : ctx.pendingPricePaise;
      explain.push('Confirmed YES in awaitingConfirm');
      return {
        intent: 'CONFIRM_YES',
        rawTranscript,
        normalizedTranscript,
        language,
        price:
          paise !== undefined
            ? {
                rupees: paise / 100,
                paise,
                basis: 'ASSUMED_PER_UNIT',
                surface: lastSpan?.surface ?? String(paise / 100),
              }
            : undefined,
        ambiguity: [],
        confidence: { item: 1, qty: 1, price: 0.95, overall: 0.95 },
        explain,
      };
    }
    if (yn === 'NO') {
      explain.push('Rejected NO in awaitingConfirm');
      return {
        intent: 'CONFIRM_NO',
        rawTranscript,
        normalizedTranscript,
        language,
        ambiguity: [],
        confidence: { item: 1, qty: 1, price: 0.95, overall: 0.95 },
        explain,
      };
    }
  }

  const itemMatch = findItem(tokens);
  const item = itemMatch
    ? {
        canonical: itemMatch.def.canonical,
        surface: itemMatch.surface,
        category: itemMatch.def.category,
        loose: itemMatch.def.loose,
        defaultUnit: itemMatch.def.defaultUnit,
      }
    : undefined;
  if (item) explain.push(`Item matched: ${item.canonical} ("${item.surface}")`);

  // Check special quantities like paav
  let specialQty: ParseResult['quantity'] | undefined;
  for (const t of tokens) {
    if (SPECIAL_QUANTITIES[t]) {
      const sq = SPECIAL_QUANTITIES[t]!;
      specialQty = { value: sq.value, unit: sq.unit, grams: sq.grams, surface: sq.surface };
      explain.push(`Special quantity: ${sq.value}${sq.unit}`);
      break;
    }
  }

  // Classify each number span as quantity or price
  let qtySpan: { span: NumberSpan; unit: Unit } | undefined;
  let priceSpan: NumberSpan | undefined;
  let explicitPerUnit = false;

  for (let idx = 0; idx < spans.length; idx++) {
    const sp = spans[idx]!;
    const after1 = tokens[sp.endIdx + 1];
    const after2 = tokens[sp.endIdx + 2];

    const after1Unit = after1 ? UNIT_MAP[after1] : undefined;
    const after2Unit = after2 ? UNIT_MAP[after2] : undefined;
    const after1Currency = after1 ? CURRENCY_MARKERS.has(after1) : false;
    const after1Per = after1 ? PER_MARKERS.has(after1) : false;

    // Case: "chalis rupaye kilo" or "pandrah rupaye kilo"
    if (after1Currency && after2Unit) {
      priceSpan = sp;
      explicitPerUnit = true;
      explain.push(`Span ${sp.value} followed by currency+unit -> PER_UNIT`);
      continue;
    }

    // Case: "paanch ka" or "5 ka" or "thirty five rupees each"
    if (
      after1 === 'ka' ||
      after1 === 'ke' ||
      after1Per ||
      (after1Currency && after2 && PER_MARKERS.has(after2))
    ) {
      priceSpan = sp;
      if (after1 === 'ka' || after1 === 'ke') {
        // "do sau pachaas ka paneer aadha kilo" has another span/unit later -> total for qty if qty exists
        explicitPerUnit = spans.length === 1 && !specialQty;
      } else {
        explicitPerUnit = true;
      }
      explain.push(`Span ${sp.value} followed by ka/per/each`);
      continue;
    }

    // Case: "chicken dhai sau kilo" (only 1 number span, followed by unit, and value >= 15 or item not countable)
    if (after1Unit && spans.length === 1 && !specialQty) {
      priceSpan = sp;
      explicitPerUnit = true;
      explain.push(`Single span ${sp.value} followed by unit ${after1Unit} -> PER_UNIT`);
      continue;
    }

    if (after1Unit && !qtySpan) {
      qtySpan = { span: sp, unit: after1Unit };
      explain.push(`Quantity span: ${sp.value} ${after1Unit}`);
      continue;
    }

    priceSpan = sp;
  }

  // If no priceSpan was selected and we have neither item nor price -> NO_INTENT
  if (!priceSpan && !item && yn === 'UNKNOWN') {
    return {
      intent: 'NO_INTENT',
      rawTranscript,
      normalizedTranscript,
      language,
      ambiguity: [],
      confidence: { item: 0, qty: 0, price: 0, overall: 0 },
      explain: ['No item or price detected'],
    };
  }

  if (!priceSpan && yn !== 'UNKNOWN') {
    return {
      intent: yn === 'YES' ? 'CONFIRM_YES' : 'CONFIRM_NO',
      rawTranscript,
      normalizedTranscript,
      language,
      ambiguity: [],
      confidence: { item: 1, qty: 1, price: 0.9, overall: 0.9 },
      explain: [`Standalone ${yn}`],
    };
  }

  if (!priceSpan) {
    return {
      intent: 'NO_INTENT',
      rawTranscript,
      normalizedTranscript,
      language,
      item,
      ambiguity: ['PRICE_VALUE'],
      confidence: { item: item ? 0.9 : 0, qty: 0, price: 0, overall: 0.2 },
      explain: ['Item found but no price'],
    };
  }

  const quantity: ParseResult['quantity'] =
    specialQty ??
    (qtySpan
      ? {
          value: qtySpan.span.value,
          unit: qtySpan.unit,
          grams:
            qtySpan.unit === 'kg'
              ? Math.round(qtySpan.span.value * 1000)
              : qtySpan.unit === 'g'
                ? qtySpan.span.value
                : undefined,
          surface: `${qtySpan.span.surface} ${tokens[qtySpan.span.endIdx + 1] ?? qtySpan.unit}`,
        }
      : undefined);

  let basis: Basis = 'ASSUMED_PER_UNIT';
  if (quantity) {
    basis = 'TOTAL_FOR_QTY';
  } else if (explicitPerUnit) {
    basis = 'PER_UNIT';
  }

  const defaultUnit: Unit = item?.defaultUnit ?? 'kg';
  const paise = Math.round(priceSpan.value * 100);
  const derived = computeDerived(paise, basis, quantity, defaultUnit);
  const confusable = detectConfusable(priceSpan.value, language);
  if (confusable)
    explain.push(`Confusable pair: ${confusable.chosen} vs ${confusable.alternative}`);

  const ambiguity: Ambiguity[] = [];
  if (!item) ambiguity.push('ITEM');
  if (basis === 'ASSUMED_PER_UNIT' && item && ITEMS[item.canonical]?.variableUnits) {
    ambiguity.push('PRICE_BASIS');
  }
  if (ctx.referenceBand && derived && derived.unitPrice > ctx.referenceBand.p90 * 5) {
    ambiguity.push('PRICE_VALUE');
  }

  const itemConf = item ? (itemMatch?.exact ? 0.95 : 0.8) : 0.4;
  const qtyConf = quantity ? 0.95 : 0.85;
  const priceConf = Math.max(0.4, 0.95 - (confusable ? 0.2 : 0));
  const overall = Number(((itemConf + qtyConf + priceConf) / 3).toFixed(2));

  return {
    intent: 'PRICE_QUOTE',
    rawTranscript,
    normalizedTranscript,
    language,
    item,
    quantity,
    price: {
      rupees: priceSpan.value,
      paise,
      basis,
      surface: priceSpan.surface,
    },
    derived,
    confusable,
    ambiguity,
    confidence: { item: itemConf, qty: qtyConf, price: priceConf, overall },
    explain,
  };
}

export function applyCorrection(prevParse: ParseResult, correctionText: string): ParseResult {
  const corr = parseUtterance(correctionText, {
    expectedState: 'awaitingConfirm',
    pendingPricePaise: prevParse.price?.paise,
  });

  if (!corr.price) return prevParse;

  const defaultUnit = prevParse.item?.defaultUnit ?? 'kg';
  const basis = prevParse.price?.basis ?? 'ASSUMED_PER_UNIT';
  const derived = computeDerived(corr.price.paise, basis, prevParse.quantity, defaultUnit);

  return {
    ...prevParse,
    intent: 'PRICE_QUOTE',
    price: {
      ...corr.price,
      basis,
    },
    derived,
    confusable: corr.confusable,
    explain: [...prevParse.explain, ...corr.explain, `Applied correction -> ₹${corr.price.rupees}`],
  };
}

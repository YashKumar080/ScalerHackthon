export type Basis = 'PER_UNIT' | 'TOTAL_FOR_QTY' | 'ASSUMED_PER_UNIT';
export type Unit = 'kg' | 'g' | 'l' | 'ml' | 'dozen' | 'piece' | 'bunch' | 'pack';
export type Language = 'hi' | 'kn' | 'en' | 'hinglish' | 'unknown';
export type Intent =
  'PRICE_QUOTE' | 'CONFIRM_YES' | 'CONFIRM_NO' | 'CORRECTION' | 'COUNTER_OFFER' | 'NO_INTENT';
export type Ambiguity = 'PRICE_BASIS' | 'QUANTITY' | 'ITEM' | 'PRICE_VALUE';

export interface ParseContext {
  expectedState?: 'idle' | 'awaitingConfirm' | 'pendingQuote';
  pendingPricePaise?: number;
  pendingUnit?: Unit;
  pendingItemCanonical?: string;
  pendingItemSurface?: string;
  pendingQuantity?: { value: number; unit: Unit; grams?: number; surface: string };
  shopperLang?: 'hi' | 'kn' | 'en';
  sellerLang?: 'hi' | 'kn' | 'en';
  referenceBand?: { p10: number; p50: number; p90: number; unit: Unit };
}

export interface ParseResult {
  intent: Intent;
  rawTranscript: string;
  normalizedTranscript: string;
  language: Language;
  item?: {
    canonical: string;
    surface: string;
    category: 'produce' | 'dairy' | 'grocery' | 'other';
    loose: boolean;
    defaultUnit: Unit;
  };
  quantity?: {
    value: number;
    unit: Unit;
    grams?: number;
    surface: string;
  };
  price?: {
    rupees: number;
    paise: number;
    basis: Basis;
    surface: string;
  };
  derived?: {
    unitPrice: number;
    unitPricePaise: number;
    unit: Unit;
    totalPrice: number;
    totalPricePaise: number;
  };
  confusable?: {
    chosen: number;
    alternative: number;
    chosenWord: string;
    altWord: string;
  };
  ambiguity: Ambiguity[];
  confidence: {
    item: number;
    qty: number;
    price: number;
    overall: number;
  };
  explain: string[];
}

export interface ReadbackOutput {
  spoken: string;
  display: string;
  highlightWords: string[];
}

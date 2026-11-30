import type { Unit } from './types';

export const UNIT_MAP: Record<string, Unit> = {
  kg: 'kg',
  kilo: 'kg',
  kilogram: 'kg',
  kilograms: 'kg',
  kilos: 'kg',
  किलो: 'kg',
  किग्रा: 'kg',
  ಕಿಲೋ: 'kg',
  ಕೆಜಿ: 'kg',
  g: 'g',
  gm: 'g',
  gms: 'g',
  gram: 'g',
  grams: 'g',
  ग्राम: 'g',
  ಗ್ರಾಂ: 'g',
  l: 'l',
  ltr: 'l',
  litre: 'l',
  liter: 'l',
  litres: 'l',
  liters: 'l',
  लीटर: 'l',
  ಲೀಟರ್: 'l',
  ml: 'ml',
  dozen: 'dozen',
  darjan: 'dozen',
  दर्जन: 'dozen',
  ಡಜನ್: 'dozen',
  piece: 'piece',
  pieces: 'piece',
  pcs: 'piece',
  pc: 'piece',
  each: 'piece',
  nag: 'piece',
  पीस: 'piece',
  bunch: 'bunch',
  gaddi: 'bunch',
  gaddhi: 'bunch',
  kattu: 'bunch',
  ಕಟ್ಟು: 'bunch',
  गड्डी: 'bunch',
  pack: 'pack',
  packet: 'pack',
  पैकेट: 'pack',
};

export interface SpecialQuantity {
  value: number;
  unit: Unit;
  grams?: number;
  surface: string;
}

export const SPECIAL_QUANTITIES: Record<string, SpecialQuantity> = {
  paav: { value: 250, unit: 'g', grams: 250, surface: 'paav' },
  pav: { value: 250, unit: 'g', grams: 250, surface: 'pav' },
  पाव: { value: 250, unit: 'g', grams: 250, surface: 'पाव' },
};

export function toBaseUnitMultiplier(
  qtyValue: number,
  qtyUnit: Unit,
  targetUnit: Unit,
): number | null {
  if (qtyUnit === targetUnit) return qtyValue;
  if (qtyUnit === 'g' && targetUnit === 'kg') return qtyValue / 1000;
  if (qtyUnit === 'kg' && targetUnit === 'g') return qtyValue * 1000;
  if (qtyUnit === 'ml' && targetUnit === 'l') return qtyValue / 1000;
  if (qtyUnit === 'l' && targetUnit === 'ml') return qtyValue * 1000;
  return null;
}

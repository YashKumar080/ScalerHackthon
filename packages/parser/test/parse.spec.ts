import { describe, expect, it, afterAll } from 'vitest';
import corpus from './corpus.json';
import { parseUtterance, buildReadback, parseYesNo, applyCorrection } from '../src/index';
import type { ParseContext } from '../src/types';

interface CorpusCase {
  id: number;
  category: string;
  utterance: string;
  must: boolean;
  context?: ParseContext;
  expect: {
    intent: string;
    item?: string;
    qty?: { value: number; unit: string } | null;
    price?: { rupees?: number; paise?: number; basis?: string };
    derivedUnitPrice?: number;
    confusable?: [number, number];
    ambiguityIncludes?: string;
  };
}

const results: Array<{ category: string; must: boolean; passed: boolean; id: number }> = [];

describe('@priceboli/parser corpus', () => {
  for (const tc of corpus as CorpusCase[]) {
    it(`[#${tc.id}][${tc.category}] "${tc.utterance}"`, () => {
      let passed = false;
      try {
        const res = parseUtterance(tc.utterance, tc.context);

        expect(res.intent).toBe(tc.expect.intent);
        if (tc.expect.item !== undefined) {
          expect(res.item?.canonical).toBe(tc.expect.item);
        }
        if (tc.expect.qty === null) {
          expect(res.quantity).toBeUndefined();
        } else if (tc.expect.qty !== undefined) {
          expect(res.quantity?.value).toBeCloseTo(tc.expect.qty.value, 2);
          expect(res.quantity?.unit).toBe(tc.expect.qty.unit);
        }
        if (tc.expect.price?.rupees !== undefined) {
          expect(res.price?.rupees).toBeCloseTo(tc.expect.price.rupees, 2);
        }
        if (tc.expect.price?.paise !== undefined) {
          expect(res.price?.paise).toBe(tc.expect.price.paise);
        }
        if (tc.expect.price?.basis !== undefined) {
          expect(res.price?.basis).toBe(tc.expect.price.basis);
        }
        if (tc.expect.derivedUnitPrice !== undefined) {
          expect(res.derived?.unitPrice).toBeCloseTo(tc.expect.derivedUnitPrice, 1);
        }
        if (tc.expect.confusable !== undefined) {
          expect(res.confusable?.chosen).toBe(tc.expect.confusable[0]);
          expect(res.confusable?.alternative).toBe(tc.expect.confusable[1]);
        }
        if (tc.expect.ambiguityIncludes !== undefined) {
          expect(res.ambiguity).toContain(tc.expect.ambiguityIncludes);
        }

        passed = true;
      } finally {
        results.push({ category: tc.category, must: tc.must, passed, id: tc.id });
      }
    });
  }

  it('meets < 5 ms per utterance performance benchmark', () => {
    const start = performance.now();
    for (const tc of corpus as CorpusCase[]) {
      parseUtterance(tc.utterance, tc.context);
    }
    const elapsed = performance.now() - start;
    const perUtterance = elapsed / corpus.length;
    expect(elapsed).toBeLessThan(1000);
    expect(perUtterance).toBeLessThan(5);
  });

  it('generates readback in hi, kn, and en with confusable digit cue', () => {
    const parsed = parseUtterance('tamatar ek kilo chalis rupaye');
    const hiRb = buildReadback(parsed, 'hi');
    const knRb = buildReadback(parsed, 'kn');
    const enRb = buildReadback(parsed, 'en');

    expect(hiRb.spoken).toContain('40');
    expect(hiRb.display).toContain('40');
    expect(knRb.spoken).toContain('40');
    expect(enRb.spoken).toContain('14');
  });

  it('parseYesNo handles hi, kn, en and rejects ambiguous haan nahi', () => {
    expect(parseYesNo('haan sahi hai', 'hi')).toBe('YES');
    expect(parseYesNo('houdu sari', 'kn')).toBe('YES');
    expect(parseYesNo('yes correct', 'en')).toBe('YES');
    expect(parseYesNo('illa tappu', 'kn')).toBe('NO');
    expect(parseYesNo('haan... nahi nahi', 'hi')).toBe('NO');
    expect(parseYesNo('bhaiya kaise ho', 'hi')).toBe('UNKNOWN');
  });

  it('applyCorrection preserves item and quantity while updating price', () => {
    const initial = parseUtterance('tamatar dedh kilo pachaas rupaye');
    const corrected = applyCorrection(initial, 'nahi nahi, pachaas nahi, pandrah');
    expect(corrected.item?.canonical).toBe('tomato');
    expect(corrected.quantity?.value).toBe(1.5);
    expect(corrected.quantity?.unit).toBe('kg');
    expect(corrected.price?.rupees).toBe(15);
    expect(corrected.derived?.unitPrice).toBe(10);
  });

  afterAll(() => {
    const byCategory = new Map<string, { pass: number; total: number }>();
    for (const r of results) {
      const entry = byCategory.get(r.category) ?? { pass: 0, total: 0 };
      entry.total += 1;
      if (r.passed) entry.pass += 1;
      byCategory.set(r.category, entry);
    }
    const totalPass = results.filter((r) => r.passed).length;
    console.table(
      Array.from(byCategory.entries()).map(([category, v]) => ({
        category,
        pass: v.pass,
        total: v.total,
        rate: `${((v.pass / v.total) * 100).toFixed(1)}%`,
      })),
    );
    console.log(
      `Corpus total: ${totalPass}/${results.length} (${((totalPass / results.length) * 100).toFixed(1)}%)`,
    );
  });
});

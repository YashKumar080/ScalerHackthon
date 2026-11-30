import type { Language } from './types';

const DEVANAGARI_DIGITS = '०१२३४५६७८९';
const KANNADA_DIGITS = '೦೧೨೩೪೫೬೭೮೯';

export function normalizeDigits(input: string): string {
  let out = '';
  for (const ch of input) {
    const devIdx = DEVANAGARI_DIGITS.indexOf(ch);
    if (devIdx !== -1) {
      out += String(devIdx);
      continue;
    }
    const kanIdx = KANNADA_DIGITS.indexOf(ch);
    if (kanIdx !== -1) {
      out += String(kanIdx);
      continue;
    }
    out += ch;
  }
  return out;
}

export function detectScriptLanguage(input: string): Language {
  const hasDevanagari = /[\u0900-\u097F]/.test(input);
  const hasKannada = /[\u0C80-\u0CFF]/.test(input);
  if (hasKannada) return 'kn';
  if (hasDevanagari) return 'hi';
  return 'unknown';
}

export function normalizeText(input: string): string {
  const withDigits = normalizeDigits(input);
  return withDigits
    .toLowerCase()
    .replace(/[.,!?;:'"()[\]{}₹/\\-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenize(normalized: string): string[] {
  if (!normalized) return [];
  return normalized.split(' ').filter(Boolean);
}

export function editDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (Math.abs(m - n) > 2) return 99;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = i - 1;
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j]!;
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j]!, dp[j - 1]!);
      }
      prev = temp;
    }
  }
  return dp[n]!;
}

export function fuzzyLookup<T>(
  token: string,
  dict: Record<string, T>,
  minLen = 5,
): { key: string; value: T; exact: boolean } | null {
  const exact = dict[token];
  if (exact !== undefined) {
    return { key: token, value: exact, exact: true };
  }
  if (token.length < minLen) return null;
  let bestKey: string | null = null;
  let bestDist = 2;
  for (const key of Object.keys(dict)) {
    if (key.length < minLen - 1) continue;
    const d = editDistance(token, key);
    if (d <= 1 && d < bestDist) {
      bestDist = d;
      bestKey = key;
    }
  }
  if (bestKey !== null) {
    return { key: bestKey, value: dict[bestKey]!, exact: false };
  }
  return null;
}

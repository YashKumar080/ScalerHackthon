import type { ParseResult } from '@priceboli/parser';
import { getItemLabel } from '@priceboli/parser';

interface ClarifySheetProps {
  open: boolean;
  parse: ParseResult | null;
  lang: 'en' | 'hi' | 'kn';
  onAnswerBasis: (basis: 'PER_UNIT' | 'TOTAL_FOR_QTY') => void;
  onCancel: () => void;
}

export function ClarifySheet({ open, parse, lang, onAnswerBasis, onCancel }: ClarifySheetProps) {
  if (!open || !parse) return null;
  const itemLabel = parse.item ? getItemLabel(parse.item.canonical, lang) : 'Item';
  const rupees = parse.price?.rupees ?? 0;
  const unit = parse.item?.defaultUnit ?? 'kg';

  return (
    <div className="fixed inset-0 z-40 bg-ink/45 flex items-end justify-center">
      <div
        role="dialog"
        aria-label="Clarify price basis"
        className="w-full max-w-[430px] bg-paper rounded-t-sheet border-t border-line p-6 shadow-warm space-y-4"
      >
        <div className="text-xs font-bold uppercase tracking-wider text-turmeric">Quick Check</div>
        <h2 className="font-display text-2xl font-bold">
          {itemLabel} · ₹{rupees}
        </h2>
        <p className="text-sm text-ink-soft">
          Is ₹{rupees} per {unit} or total for your bag?
        </p>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => onAnswerBasis('PER_UNIT')}
            className="min-h-[56px] rounded-xl bg-leaf text-white font-bold"
          >
            ₹{rupees} per {unit}
          </button>
          <button
            type="button"
            onClick={() => onAnswerBasis('TOTAL_FOR_QTY')}
            className="min-h-[56px] rounded-xl bg-paper-2 border border-line font-bold"
          >
            ₹{rupees} total
          </button>
        </div>
        <button
          type="button"
          onClick={onCancel}
          className="w-full min-h-[48px] text-sm text-ink-soft font-semibold"
        >
          Cancel
        </button>
      </div>
    </div>
  );
}

import { Pencil, Trash2 } from 'lucide-react';
import type { LockEntry } from '../db/dexie';
import { LockSeal } from './LockSeal';
import { formatPaise } from './PriceDisplay';
import { evaluateFairPrice } from '../stores/useAppStore';
import { getItemLabel } from '@priceboli/parser';

interface TicketRowProps {
  entry: LockEntry;
  lang: 'en' | 'hi' | 'kn';
  onEditQty: (entry: LockEntry) => void;
  onRemove: (entry: LockEntry) => void;
  onOpenFairDetail?: (entry: LockEntry) => void;
}

export function TicketRow({ entry, lang, onEditQty, onRemove, onOpenFairDetail }: TicketRowProps) {
  const fair = evaluateFairPrice(entry.item.canonical, entry.unitPricePaise);
  const label = getItemLabel(entry.item.canonical, lang);

  return (
    <article className="relative bg-paper-2 border border-line rounded-card px-4 py-3.5 shadow-warm">
      {/* Perforated side notches */}
      <span
        aria-hidden="true"
        className="absolute -left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-paper border-r border-line"
      />
      <span
        aria-hidden="true"
        className="absolute -right-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full bg-paper border-l border-line"
      />

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline gap-2 flex-wrap">
            <h3 className="font-display text-lg font-bold text-ink truncate">{label}</h3>
            <span className="text-sm text-ink-soft">
              {entry.quantity.value} {entry.quantity.unit}
            </span>
            {entry.version > 1 && (
              <span className="text-[11px] px-1.5 py-0.5 rounded bg-paper border border-line text-ink-soft">
                v{entry.version}
              </span>
            )}
          </div>
          <div className="text-xs text-ink-soft mt-0.5">
            ₹{formatPaise(entry.unitPricePaise)}/{entry.quantity.unit}
            {entry.verification === 'SHOPPER_OVERRIDE' && (
              <span className="ml-2 text-turmeric font-semibold">· Shopper override</span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <span className="tabular-price text-xl font-bold text-ink">
            ₹{formatPaise(entry.totalPaise)}
          </span>
          <LockSeal level={entry.verification} size="sm" />
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-dashed border-line flex items-center justify-between gap-2">
        {fair ? (
          <button
            type="button"
            onClick={() => onOpenFairDetail?.(entry)}
            className="text-xs font-semibold inline-flex items-center gap-1.5 text-ink-soft hover:text-ink"
          >
            <span
              className={`px-2 py-0.5 rounded-full ${
                fair.rating === 'Great' || fair.rating === 'Fair'
                  ? 'bg-leaf/15 text-leaf'
                  : 'bg-chili/15 text-chili'
              }`}
            >
              {fair.rating}
            </span>
            <span>
              {fair.diffRupees === 0
                ? 'at sample avg'
                : fair.diffRupees < 0
                  ? `₹${Math.abs(fair.diffRupees)} below avg`
                  : `₹${fair.diffRupees} above avg`}
            </span>
          </button>
        ) : (
          <span className="text-xs text-ink-soft">Sample band n/a</span>
        )}

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEditQty(entry)}
            aria-label={`Edit ${label} quantity`}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-paper text-ink-soft"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onRemove(entry)}
            aria-label={`Remove ${label}`}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl hover:bg-paper text-chili"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </article>
  );
}

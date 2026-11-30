import { useState } from 'react';
import { Volume2, RotateCw, Check, X, HandCoins } from 'lucide-react';
import { buildReadback, getItemLabel, type ParseResult } from '@priceboli/parser';
import { PriceDisplay, formatPaise } from './PriceDisplay';
import { ConfusableChip } from './ConfusableChip';
import { ConfidenceDots } from './ConfidenceDots';
import { evaluateFairPrice } from '../stores/useAppStore';
import type { NegotiationStep } from '../features/lockloop/machine';

interface ReadbackSheetProps {
  open: boolean;
  parse: ParseResult | null;
  sellerLang: 'en' | 'hi' | 'kn';
  awaitingConfirm: boolean;
  timedOut: boolean;
  negotiation: NegotiationStep[];
  onFlipToSeller: () => void;
  onConfirmShopper: () => void;
  onReject: () => void;
  onOverride: () => void;
  onReplayReadback: () => void;
  onCounterOffer: (paise: number) => void;
}

export function ReadbackSheet({
  open,
  parse,
  sellerLang,
  awaitingConfirm,
  timedOut,
  negotiation,
  onFlipToSeller,
  onConfirmShopper,
  onReject,
  onOverride,
  onReplayReadback,
  onCounterOffer,
}: ReadbackSheetProps) {
  const [showBargain, setShowBargain] = useState(false);

  if (!open || !parse) return null;

  const rb = buildReadback(parse, sellerLang);
  const paise = parse.derived?.totalPricePaise ?? parse.price?.paise ?? 0;
  const unitPaise = parse.derived?.unitPricePaise ?? paise;
  const unit = parse.derived?.unit ?? parse.quantity?.unit ?? 'kg';
  const itemLabel = parse.item ? getItemLabel(parse.item.canonical, sellerLang) : 'Item';
  const fair = parse.item ? evaluateFairPrice(parse.item.canonical, unitPaise) : null;

  return (
    <div className="fixed inset-0 z-40 bg-ink/45 flex items-end justify-center">
      <div
        role="dialog"
        aria-label="Verify price readback"
        className="w-full max-w-[430px] bg-paper rounded-t-sheet border-t border-line p-5 shadow-warm space-y-4"
      >
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={onReplayReadback}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-paper-2 border border-line text-sm font-semibold text-leaf"
          >
            <Volume2 className="w-4 h-4" />
            <span>{awaitingConfirm ? 'Listening for Sahi / Houdu…' : 'Reading back…'}</span>
          </button>
          <ConfidenceDots
            item={parse.confidence.item}
            qty={parse.confidence.qty}
            price={parse.confidence.price}
          />
        </div>

        <div className="text-center space-y-1.5 py-2">
          <div className="text-lg font-semibold text-ink-soft">
            {itemLabel}
            {parse.quantity ? ` · ${parse.quantity.value} ${parse.quantity.unit}` : ''}
          </div>
          <div>
            <PriceDisplay paise={paise} className="text-6xl font-bold text-ink" />
          </div>
          <div className="text-sm text-ink-soft">
            (₹{formatPaise(unitPaise)} / {unit})
          </div>
          {parse.confusable && (
            <div className="pt-1">
              <ConfusableChip
                chosen={parse.confusable.chosen}
                alternative={parse.confusable.alternative}
              />
            </div>
          )}
        </div>

        <div className="rounded-xl bg-paper-2 border border-line px-3.5 py-2.5 text-sm text-center font-medium text-ink">
          &ldquo;{rb.spoken}&rdquo;
        </div>

        {negotiation.length > 1 && (
          <div className="flex items-center justify-center gap-2 flex-wrap text-xs">
            {negotiation.map((n, i) => (
              <span key={n.at + i} className="inline-flex items-center gap-1">
                <span
                  className={
                    i < negotiation.length - 1
                      ? 'line-through text-ink-soft tabular-price'
                      : 'font-bold text-leaf tabular-price'
                  }
                >
                  ₹{formatPaise(n.paise)}
                </span>
                {i < negotiation.length - 1 && <span>→</span>}
              </span>
            ))}
          </div>
        )}

        {fair && (
          <div className="flex items-center justify-between rounded-xl bg-paper-2 border border-line px-3 py-2 text-xs">
            <span>
              Market band: <strong className="text-ink">{fair.rating}</strong> (₹{fair.band.p10}–₹
              {fair.band.p90})
            </span>
            <button
              type="button"
              onClick={() => setShowBargain((v) => !v)}
              className="inline-flex items-center gap-1 font-semibold text-sky"
            >
              <HandCoins className="w-3.5 h-3.5" />
              Bargain Coach
            </button>
          </div>
        )}

        {showBargain && fair && (
          <div className="rounded-xl bg-marigold-soft/40 border border-marigold p-3 flex items-center justify-between gap-2">
            <div className="text-xs">
              Suggested counter:{' '}
              <strong className="tabular-price">₹{fair.suggestedCounterRupees}</strong>
            </div>
            <button
              type="button"
              onClick={() => {
                onCounterOffer(fair.suggestedCounterRupees * 100);
                setShowBargain(false);
              }}
              className="min-h-[40px] px-3 rounded-lg bg-marigold text-leaf-deep text-xs font-bold"
            >
              Offer ₹{fair.suggestedCounterRupees}
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onFlipToSeller}
          className="w-full min-h-[56px] rounded-card bg-ink text-paper font-display text-lg font-bold flex items-center justify-center gap-2"
        >
          <RotateCw className="w-5 h-5" />
          <span>Flip to seller</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onReject}
            className="min-h-[56px] rounded-xl bg-chili/15 border border-chili text-chili font-bold flex items-center justify-center gap-1.5"
          >
            <X className="w-5 h-5" />
            <span>Galat / No</span>
          </button>
          <button
            type="button"
            onClick={onConfirmShopper}
            className="min-h-[56px] rounded-xl bg-leaf text-white font-bold flex items-center justify-center gap-1.5"
          >
            <Check className="w-5 h-5" />
            <span>Sahi, lock it</span>
          </button>
        </div>

        {timedOut && (
          <div className="text-center pt-1">
            <button
              type="button"
              onClick={onOverride}
              className="text-xs underline text-turmeric font-semibold"
            >
              Seller didn&apos;t respond? Save as Shopper Override (unverified)
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

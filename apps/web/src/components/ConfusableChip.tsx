interface ConfusableChipProps {
  chosen: number;
  alternative: number;
}

export function ConfusableChip({ chosen, alternative }: ConfusableChipProps) {
  return (
    <div
      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-marigold-soft border border-marigold text-ink text-sm font-semibold"
      role="status"
    >
      <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded bg-paper/70 text-ink-soft line-through tabular-price text-xs">
        {alternative}
      </span>
      <span className="text-xs text-ink-soft">not {alternative} · it&apos;s</span>
      <span className="inline-flex items-center justify-center px-2 py-0.5 rounded bg-leaf text-white tabular-price font-bold">
        {chosen}
      </span>
    </div>
  );
}

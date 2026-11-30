import { formatPaise } from './PriceDisplay';

interface BudgetRingProps {
  spentPaise: number;
  budgetPaise: number;
}

export function BudgetRing({ spentPaise, budgetPaise }: BudgetRingProps) {
  const ratio = budgetPaise > 0 ? Math.min(1, spentPaise / budgetPaise) : 0;
  const radius = 14;
  const circ = 2 * Math.PI * radius;
  const dash = circ * (1 - ratio);
  const strokeColor =
    ratio >= 0.9 ? 'var(--chili)' : ratio >= 0.7 ? 'var(--marigold)' : 'var(--leaf)';

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-paper-2 border border-line">
      <svg width="34" height="34" viewBox="0 0 36 36" aria-hidden="true">
        <circle cx="18" cy="18" r={radius} fill="none" stroke="var(--line)" strokeWidth="4" />
        <circle
          cx="18"
          cy="18"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="4"
          strokeDasharray={circ}
          strokeDashoffset={dash}
          strokeLinecap="round"
          transform="rotate(-90 18 18)"
        />
      </svg>
      <div className="text-xs leading-tight">
        <span className="text-ink-soft">Budget </span>
        <span className="tabular-price font-bold text-ink">
          ₹{formatPaise(spentPaise)} / ₹{formatPaise(budgetPaise)}
        </span>
      </div>
    </div>
  );
}

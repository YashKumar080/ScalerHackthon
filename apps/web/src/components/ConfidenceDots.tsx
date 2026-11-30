interface ConfidenceDotsProps {
  item: number;
  qty: number;
  price: number;
}

export function ConfidenceDots({ item, qty, price }: ConfidenceDotsProps) {
  const dots = [
    { label: 'Item', val: item },
    { label: 'Qty', val: qty },
    { label: 'Price', val: price },
  ];
  return (
    <div
      className="inline-flex items-center gap-3 text-xs text-ink-soft"
      aria-label="Parse confidence"
    >
      {dots.map((d) => (
        <span key={d.label} className="inline-flex items-center gap-1">
          <span
            className={`w-2.5 h-2.5 rounded-full ${d.val >= 0.75 ? 'bg-leaf' : 'bg-turmeric'}`}
          />
          <span>{d.label}</span>
        </span>
      ))}
    </div>
  );
}

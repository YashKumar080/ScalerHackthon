import { useState } from 'react';
import { Delete, X } from 'lucide-react';

interface NumberPadFallbackProps {
  open: boolean;
  onClose: () => void;
  onSubmitUtterance: (utterance: string) => void;
}

const QUICK_ITEMS = [
  { label: 'Tomato', phrase: 'tamatar' },
  { label: 'Onion', phrase: 'pyaaz' },
  { label: 'Potato', phrase: 'aloo' },
  { label: 'Coriander', phrase: 'dhaniya' },
  { label: 'Banana', phrase: 'kele' },
  { label: 'Lemon', phrase: 'nimbu' },
];

export function NumberPadFallback({ open, onClose, onSubmitUtterance }: NumberPadFallbackProps) {
  const [item, setItem] = useState('tamatar');
  const [qty, setQty] = useState('1');
  const [unit, setUnit] = useState('kilo');
  const [digits, setDigits] = useState('');

  if (!open) return null;

  const pushDigit = (d: string) => {
    setDigits((prev) => (prev.length < 4 ? prev + d : prev));
  };

  const handleSubmit = () => {
    if (!digits) return;
    onSubmitUtterance(`${item} ${qty} ${unit} ${digits} rupaye`);
    setDigits('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-ink/50 flex items-end justify-center">
      <div className="w-full max-w-[430px] bg-paper rounded-t-sheet p-5 border-t border-line shadow-warm space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold">Enter Seller&apos;s Price</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close number pad"
            className="min-w-[56px] min-h-[56px] flex items-center justify-center rounded-full bg-paper-2"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {QUICK_ITEMS.map((qi) => (
            <button
              key={qi.phrase}
              type="button"
              onClick={() => setItem(qi.phrase)}
              className={`min-h-[44px] px-3.5 rounded-full text-sm font-semibold shrink-0 border ${
                item === qi.phrase
                  ? 'bg-leaf text-white border-leaf'
                  : 'bg-paper-2 border-line text-ink'
              }`}
            >
              {qi.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <select
            aria-label="Quantity"
            value={qty}
            onChange={(e) => setQty(e.target.value)}
            className="min-h-[48px] px-3 rounded-xl bg-paper-2 border border-line font-semibold"
          >
            <option value="0.5">0.5</option>
            <option value="1">1</option>
            <option value="1.5">1.5</option>
            <option value="2">2</option>
          </select>
          <select
            aria-label="Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value)}
            className="min-h-[48px] px-3 rounded-xl bg-paper-2 border border-line font-semibold"
          >
            <option value="kilo">kg</option>
            <option value="bunch">bunch</option>
            <option value="dozen">dozen</option>
            <option value="piece">piece</option>
          </select>
          <div className="flex-1 min-h-[48px] px-4 rounded-xl bg-paper-2 border border-line flex items-center justify-end tabular-price text-2xl font-bold">
            ₹{digits || '0'}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => pushDigit(d)}
              className="min-h-[56px] rounded-xl bg-paper-2 border border-line tabular-price text-xl font-bold active:scale-95"
            >
              {d}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setDigits((p) => p.slice(0, -1))}
            aria-label="Backspace"
            className="min-h-[56px] rounded-xl bg-paper-2 border border-line flex items-center justify-center"
          >
            <Delete className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => pushDigit('0')}
            className="min-h-[56px] rounded-xl bg-paper-2 border border-line tabular-price text-xl font-bold"
          >
            0
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!digits}
            className="min-h-[56px] rounded-xl bg-leaf text-white font-bold text-base disabled:opacity-40"
          >
            Verify
          </button>
        </div>
      </div>
    </div>
  );
}

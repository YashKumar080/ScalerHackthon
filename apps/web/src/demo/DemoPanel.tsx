import { Play, RotateCcw } from 'lucide-react';

export interface DemoScenario {
  id: string;
  title: string;
  utterance: string;
  sellerLang?: 'hi' | 'kn' | 'en';
  action: 'happy' | 'confusable' | 'bargain' | 'translate' | 'billguard';
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: 'happy',
    title: '1. Happy path (Tomato ₹40)',
    utterance: 'tamatar ek kilo chalis rupaye',
    sellerLang: 'hi',
    action: 'happy',
  },
  {
    id: 'confusable',
    title: '2. Confusable catch (15 vs 50)',
    utterance: 'aloo pandrah rupaye kilo',
    sellerLang: 'hi',
    action: 'confusable',
  },
  {
    id: 'bargain',
    title: '3. Bargain Coach (40 → 30)',
    utterance: 'tamatar chalis rupaye kilo',
    sellerLang: 'hi',
    action: 'bargain',
  },
  {
    id: 'translate',
    title: '4. Translate (Hindi → Kannada)',
    utterance: 'eerulli eradu kilo eppattu rupayi',
    sellerLang: 'kn',
    action: 'translate',
  },
  {
    id: 'billguard',
    title: '5. Bill Guard Mismatch (₹52.5 → ₹75)',
    utterance: 'pyaaz dedh kilo pachaas rupaye',
    sellerLang: 'kn',
    action: 'billguard',
  },
];

interface DemoPanelProps {
  onRunScenario: (s: DemoScenario) => void;
  onReset: () => void;
}

export function DemoPanel({ onRunScenario, onReset }: DemoPanelProps) {
  return (
    <aside
      aria-label="Demo Mode scenarios"
      className="rounded-card bg-marigold-soft/60 border-2 border-marigold p-3 space-y-2"
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-bold uppercase tracking-wider text-leaf-deep">
          Demo Mode (?demo=1)
        </span>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-semibold inline-flex items-center gap-1 text-ink-soft hover:text-ink"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>
      <div className="flex flex-wrap gap-1.5">
        {DEMO_SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => onRunScenario(s)}
            className="min-h-[36px] px-2.5 py-1 rounded-lg bg-paper border border-line text-xs font-semibold inline-flex items-center gap-1 hover:bg-leaf hover:text-white transition-colors"
          >
            <Play className="w-3 h-3" />
            {s.title}
          </button>
        ))}
      </div>
    </aside>
  );
}

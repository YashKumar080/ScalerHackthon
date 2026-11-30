import { useState } from 'react';
import { CheckCircle2, Circle, Plus } from 'lucide-react';
import { useAppStore } from '../../stores/useAppStore';

export function BoliListView() {
  const { boliList, addBoliItem, toggleBoliItem } = useAppStore();
  const [input, setInput] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;
    await addBoliItem(input.trim());
    setInput('');
  };

  return (
    <section aria-label="Boli List" className="space-y-4">
      <div className="space-y-1">
        <h2 className="font-display text-2xl font-bold">Boli List</h2>
        <p className="text-sm text-ink-soft">
          Add items before shopping. They tick off automatically when locked.
        </p>
      </div>

      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="e.g. tomato, pyaaz, dhaniya"
          aria-label="Add item to Boli List"
          className="flex-1 min-h-[56px] px-4 rounded-xl bg-paper-2 border border-line text-base"
        />
        <button
          type="submit"
          aria-label="Add to list"
          className="min-w-[56px] min-h-[56px] rounded-xl bg-leaf text-white flex items-center justify-center font-bold"
        >
          <Plus className="w-6 h-6" />
        </button>
      </form>

      {boliList.length === 0 ? (
        <div className="rounded-card bg-paper-2 border border-dashed border-line p-6 text-center text-sm text-ink-soft">
          Your Boli List is empty. Add items like tomato, onion, or coriander.
        </div>
      ) : (
        <ul className="space-y-2">
          {boliList.map((item) => (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => void toggleBoliItem(item.id)}
                className="w-full min-h-[56px] px-4 py-3 rounded-card bg-paper-2 border border-line flex items-center justify-between gap-3 text-left"
              >
                <span className="flex items-center gap-3">
                  {item.checked ? (
                    <CheckCircle2 className="w-5 h-5 text-leaf shrink-0" />
                  ) : (
                    <Circle className="w-5 h-5 text-ink-soft shrink-0" />
                  )}
                  <span className={item.checked ? 'line-through text-ink-soft' : 'font-semibold'}>
                    {item.text}
                  </span>
                </span>
                <span className="text-xs text-ink-soft">
                  {item.checked ? 'Locked ✓' : 'Not asked yet'}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

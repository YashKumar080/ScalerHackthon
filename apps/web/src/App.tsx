import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMachine } from '@xstate/react';
import {
  BookOpen,
  ClipboardList,
  Keyboard,
  Moon,
  Receipt,
  Settings as SettingsIcon,
  ShieldCheck,
  ShoppingBasket,
  Sun,
  WifiOff,
} from 'lucide-react';
import { buildReadback, getItemLabel, parseUtterance } from '@priceboli/parser';
import { lockLoopMachine } from './features/lockloop/machine';
import {
  pickVoiceInAdapter,
  playTone,
  sharedDemoAdapter,
  toBcp47,
  triggerHaptic,
  voiceOut,
  type VoiceInAdapter,
} from './features/voice';
import { selectActiveLocks, selectBasketTotalPaise, useAppStore } from './stores/useAppStore';
import type { AppLang } from './i18n';
import type { LockEntry } from './db/dexie';
import { BudgetRing } from './components/BudgetRing';
import { TicketRow } from './components/TicketRow';
import { MicButton } from './components/MicButton';
import { CaptureSheet } from './components/CaptureSheet';
import { ClarifySheet } from './components/ClarifySheet';
import { ReadbackSheet } from './components/ReadbackSheet';
import { SellerFlip } from './components/SellerFlip';
import { NumberPadFallback } from './components/NumberPadFallback';
import { formatPaise } from './components/PriceDisplay';
import { BoliListView } from './features/list/BoliListView';
import { BillGuardView } from './features/bill/BillGuardView';
import { DiaryView } from './features/diary/DiaryView';
import { SettingsModal } from './features/settings/SettingsModal';
import { DemoPanel, type DemoScenario } from './demo/DemoPanel';

const LANGS: Array<{ code: AppLang; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'kn', label: 'ಕನ್ನ' },
];

type Tab = 'bazaar' | 'list' | 'bill' | 'diary';

export function App() {
  const { t, i18n } = useTranslation();
  const [state, send] = useMachine(lockLoopMachine);
  const {
    allLocks,
    budgetPaise,
    shopName,
    settings,
    hydrate,
    updateSettings,
    appendLock,
    editLockQuantity,
    removeLock,
    setBillLine,
    deleteEverything,
  } = useAppStore();

  const [tab, setTab] = useState<Tab>('bazaar');
  const [showKeypad, setShowKeypad] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showFlip, setShowFlip] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState('');
  const [offline, setOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );

  const adapterRef = useRef<VoiceInAdapter | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const searchParams =
    typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
  const isDemoMode = searchParams?.get('demo') === '1';
  const isDevMode = searchParams?.get('dev') === '1';

  useEffect(() => {
    void hydrate();
  }, [hydrate]);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    void i18n.changeLanguage(settings.appLang);
  }, [settings.theme, settings.appLang, i18n]);

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setLiveAnnouncement(msg);
    setTimeout(() => setToast(null), 3200);
  }, []);

  const activeLocks = selectActiveLocks(allLocks);
  const totalPaise = selectBasketTotalPaise(allLocks);

  const processTranscript = useCallback(
    (transcript: string, confidence = 0.9) => {
      send({ type: 'TRANSCRIPT', transcript, confidence });
      const parsed = parseUtterance(transcript, {
        shopperLang: settings.shopperLang,
        sellerLang: settings.sellerLang,
      });

      if (parsed.intent === 'NO_INTENT' || !parsed.price) {
        send({ type: 'PARSED_LOW', error: 'Could not hear a price. Try again or use keypad.' });
        showToast('Could not hear a price. Try keypad.');
        return;
      }

      send({ type: 'PARSED_OK', result: parsed });
    },
    [send, settings.shopperLang, settings.sellerLang, showToast],
  );

  const triggerReadback = useCallback(async () => {
    const parsed = state.context.parseResult;
    if (!parsed) return;
    const rb = buildReadback(parsed, settings.sellerLang);
    triggerHaptic('readback', settings.haptics);
    playTone('tick', settings.sound);
    setLiveAnnouncement(rb.spoken);

    await voiceOut.speak(rb.spoken, {
      lang: settings.sellerLang,
      rate: settings.voiceSpeed,
    });

    send({ type: 'READBACK_DONE' });
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      send({ type: 'TIMEOUT' });
    }, 8000);
  }, [
    state.context.parseResult,
    settings.sellerLang,
    settings.haptics,
    settings.sound,
    settings.voiceSpeed,
    send,
  ]);

  useEffect(() => {
    if (state.matches('readback')) {
      void triggerReadback();
    }
  }, [state.value]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLockConfirmed = useCallback(
    async (confirmEvent: 'CONFIRM_VOICE' | 'CONFIRM_SELLER_TAP' | 'SHOPPER_OVERRIDE') => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      const parsed = state.context.parseResult;
      if (!parsed) return;

      send({ type: confirmEvent });
      const verification =
        confirmEvent === 'CONFIRM_SELLER_TAP'
          ? 'SELLER_TAPPED'
          : confirmEvent === 'SHOPPER_OVERRIDE'
            ? 'SHOPPER_OVERRIDE'
            : 'READBACK_CONFIRMED';

      const entry = await appendLock({
        parse: parsed,
        verification,
        negotiation: state.context.negotiation,
      });

      setShowFlip(false);
      triggerHaptic('locked', settings.haptics);
      playTone('tak', settings.sound);

      const itemLabel = getItemLabel(entry.item.canonical, settings.appLang);
      showToast(`Locked ${itemLabel} ₹${formatPaise(entry.totalPaise)} · ${shopName}`);

      // Budget warning
      const nextTotal = totalPaise + entry.totalPaise;
      if (budgetPaise > 0 && nextTotal >= budgetPaise * 0.9) {
        const left = Math.max(0, budgetPaise - nextTotal);
        setLiveAnnouncement(`Budget warning: ₹${formatPaise(left)} left`);
      }

      send({ type: 'RESET' });
    },
    [
      state.context.parseResult,
      state.context.negotiation,
      send,
      appendLock,
      settings.haptics,
      settings.sound,
      settings.appLang,
      shopName,
      totalPaise,
      budgetPaise,
      showToast,
    ],
  );

  const startListening = useCallback(() => {
    send({ type: 'MIC_DOWN' });
    triggerHaptic('heard', settings.haptics);
    const adapter = pickVoiceInAdapter(isDemoMode ? 'demo' : settings.adapter);
    adapterRef.current = adapter;

    void adapter.start(toBcp47(settings.shopperLang), {
      onPartial: (transcript) => {
        send({ type: 'PARTIAL_TRANSCRIPT', transcript });
      },
      onLevel: (_rms, isNoisy) => {
        if (isNoisy) {
          send({
            type: 'PARTIAL_TRANSCRIPT',
            transcript: state.context.partialTranscript,
            isNoisy: true,
          });
        }
      },
      onFinal: (res) => {
        processTranscript(res.transcript, res.confidence);
      },
      onError: () => {
        send({ type: 'PARSED_LOW', error: 'Mic unavailable — use keypad' });
        setShowKeypad(true);
      },
    });
  }, [
    send,
    settings.haptics,
    settings.adapter,
    settings.shopperLang,
    isDemoMode,
    processTranscript,
    state.context.partialTranscript,
  ]);

  const stopListening = useCallback(() => {
    send({ type: 'MIC_UP' });
    void adapterRef.current?.stop();
  }, [send]);

  const handleRunDemoScenario = async (scenario: DemoScenario) => {
    send({ type: 'RESET' });
    if (scenario.sellerLang) {
      updateSettings({ sellerLang: scenario.sellerLang });
    }
    sharedDemoAdapter.clear();
    sharedDemoAdapter.queue(scenario.utterance);
    setTab('bazaar');
    processTranscript(scenario.utterance, 0.96);

    if (scenario.action === 'billguard') {
      const parsed = parseUtterance(scenario.utterance, { sellerLang: 'kn' });
      const entry = await appendLock({
        parse: {
          ...parsed,
          price: { rupees: 52.5, paise: 5250, basis: 'TOTAL_FOR_QTY', surface: '52.5' },
          derived: {
            unitPrice: 35,
            unitPricePaise: 3500,
            unit: 'kg',
            totalPrice: 52.5,
            totalPricePaise: 5250,
          },
        },
        verification: 'READBACK_CONFIRMED',
      });
      await setBillLine(entry.id, 7500, 'TYPED');
      send({ type: 'RESET' });
      setTab('bill');
      showToast('Bill Guard: Onion billed ₹75 vs locked ₹52.50');
    }
  };

  const handleEditQty = (entry: LockEntry) => {
    const next = entry.quantity.value === 1 ? 1.5 : entry.quantity.value + 0.5;
    void editLockQuantity(entry.id, next);
    showToast(`Updated ${entry.item.canonical} to ${next} ${entry.quantity.unit}`);
  };

  return (
    <div className="min-h-dvh bg-paper text-ink flex flex-col items-center">
      <div role="status" aria-live="polite" className="sr-only">
        {liveAnnouncement}
      </div>

      <div className="w-full max-w-[430px] min-h-dvh flex flex-col justify-between px-4 pt-3 pb-24">
        <header className="flex items-center justify-between gap-2 pb-2">
          <div className="flex items-center gap-1 rounded-full bg-paper-2 p-1 border border-line">
            {LANGS.map((l) => {
              const active = settings.appLang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => updateSettings({ appLang: l.code, shopperLang: l.code })}
                  className={`min-h-[40px] px-3 rounded-full text-sm font-semibold transition-colors ${
                    active ? 'bg-leaf text-white' : 'text-ink-soft hover:text-ink'
                  }`}
                >
                  {l.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() =>
                updateSettings({ theme: settings.theme === 'light' ? 'dark' : 'light' })
              }
              aria-label="Toggle theme"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full bg-paper-2 border border-line"
            >
              {settings.theme === 'light' ? (
                <Moon className="w-5 h-5" />
              ) : (
                <Sun className="w-5 h-5" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setShowSettings(true)}
              aria-label="Open settings"
              className="min-w-[48px] min-h-[48px] flex items-center justify-center rounded-full bg-paper-2 border border-line"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </header>

        {offline && (
          <div className="mb-3 px-3 py-2 rounded-xl bg-turmeric/20 border border-turmeric text-xs font-semibold flex items-center gap-2">
            <WifiOff className="w-4 h-4 shrink-0" />
            <span>Offline mode — Lock Loop &amp; keypad work locally.</span>
          </div>
        )}

        {isDemoMode && (
          <div className="mb-3">
            <DemoPanel
              onRunScenario={(s) => void handleRunDemoScenario(s)}
              onReset={() => void deleteEverything()}
            />
          </div>
        )}

        <main className="flex-1 space-y-4">
          {tab === 'bazaar' && (
            <>
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <BudgetRing spentPaise={totalPaise} budgetPaise={budgetPaise} />
                <span className="text-xs font-semibold px-3 py-1.5 rounded-full bg-paper-2 border border-line text-ink-soft">
                  {shopName}
                </span>
              </div>

              {settings.eyesFree ? (
                <div className="rounded-card bg-paper-2 border-2 border-leaf p-6 text-center space-y-3">
                  <div className="text-sm font-bold uppercase tracking-wider text-leaf">
                    Eyes-Free Mode
                  </div>
                  <div className="tabular-price text-5xl font-bold">₹{formatPaise(totalPaise)}</div>
                  <div className="text-sm text-ink-soft">{activeLocks.length} locked items</div>
                </div>
              ) : activeLocks.length === 0 ? (
                <div className="rounded-card bg-paper-2 border border-dashed border-line p-6 text-center space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-marigold-soft text-xs font-semibold">
                    <ShieldCheck className="w-4 h-4 text-leaf" />
                    <span>{t('privacy')}</span>
                  </div>
                  <h1 className="font-display text-2xl font-bold">{t('tagline')}</h1>
                  <p className="text-sm text-ink-soft">
                    Hold the mic below and say a price, e.g.{' '}
                    <span className="font-semibold text-ink">
                      &ldquo;tamatar ek kilo chalis rupaye&rdquo;
                    </span>
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowKeypad(true)}
                    className="inline-flex items-center gap-2 min-h-[48px] px-4 rounded-xl bg-paper border border-line text-sm font-semibold"
                  >
                    <Keyboard className="w-4 h-4" />
                    Or type with Number Pad
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {activeLocks.map((entry) => (
                    <TicketRow
                      key={entry.id}
                      entry={entry}
                      lang={settings.appLang}
                      onEditQty={handleEditQty}
                      onRemove={(e) => void removeLock(e.id)}
                    />
                  ))}
                  <div className="rounded-card bg-paper-2 border border-line px-4 py-3 flex items-center justify-between">
                    <span className="text-sm font-semibold text-ink-soft">Total locked</span>
                    <span className="tabular-price text-2xl font-bold text-leaf">
                      ₹{formatPaise(totalPaise)}
                    </span>
                  </div>
                </div>
              )}

              <div className="pt-2 flex flex-col items-center gap-2">
                <MicButton
                  listening={state.matches('listening')}
                  label={t('mic_hint')}
                  onStart={startListening}
                  onStop={stopListening}
                />
                <button
                  type="button"
                  onClick={() => setShowKeypad(true)}
                  className="text-xs font-semibold text-ink-soft underline"
                >
                  Keypad fallback
                </button>
              </div>
            </>
          )}

          {tab === 'list' && <BoliListView />}
          {tab === 'bill' && <BillGuardView />}
          {tab === 'diary' && <DiaryView />}

          {isDevMode && (
            <pre className="p-3 rounded-xl bg-ink text-paper text-[11px] overflow-x-auto">
              {JSON.stringify(
                {
                  machineState: state.value,
                  adapter: settings.adapter,
                  sellerLang: settings.sellerLang,
                  explain: state.context.parseResult?.explain ?? [],
                },
                null,
                2,
              )}
            </pre>
          )}
        </main>
      </div>

      {/* Bottom 4-tab navigation */}
      <nav
        aria-label="Primary"
        className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-paper-2 border-t border-line px-2 py-1.5 grid grid-cols-4 gap-1 z-30"
      >
        {(
          [
            { id: 'bazaar', icon: ShoppingBasket, label: t('nav.bazaar') },
            { id: 'list', icon: ClipboardList, label: t('nav.list') },
            { id: 'bill', icon: Receipt, label: t('nav.bill') },
            { id: 'diary', icon: BookOpen, label: t('nav.diary') },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`min-h-[56px] rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-0.5 ${
                active ? 'bg-leaf text-white' : 'text-ink-soft'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Modals & Sheets */}
      <CaptureSheet
        open={state.matches('listening')}
        partialTranscript={state.context.partialTranscript}
        isNoisy={state.context.isNoisy}
        noisyText={t('noisy')}
        onStop={stopListening}
        onUseKeypad={() => {
          void adapterRef.current?.stop();
          send({ type: 'RESET' });
          setShowKeypad(true);
        }}
      />

      <ClarifySheet
        open={state.matches('needsClarification')}
        parse={state.context.parseResult}
        lang={settings.appLang}
        onAnswerBasis={(basis) => send({ type: 'CLARIFY_ANSWER', basis })}
        onCancel={() => send({ type: 'RESET' })}
      />

      <ReadbackSheet
        open={(state.matches('readback') || state.matches('awaitingConfirm')) && !showFlip}
        parse={state.context.parseResult}
        sellerLang={settings.sellerLang}
        awaitingConfirm={state.matches('awaitingConfirm')}
        timedOut={state.context.timedOut}
        negotiation={state.context.negotiation}
        onFlipToSeller={() => setShowFlip(true)}
        onConfirmShopper={() => void handleLockConfirmed('CONFIRM_VOICE')}
        onReject={() => {
          voiceOut.stop();
          send({ type: 'REJECT' });
          setShowKeypad(true);
        }}
        onOverride={() => void handleLockConfirmed('SHOPPER_OVERRIDE')}
        onReplayReadback={() => void triggerReadback()}
        onCounterOffer={(paise) => send({ type: 'COUNTER_OFFER', paise, by: 'SHOPPER' })}
      />

      {showFlip && state.context.parseResult && (
        <SellerFlip
          parse={state.context.parseResult}
          sellerLang={settings.sellerLang}
          onConfirm={() => void handleLockConfirmed('CONFIRM_SELLER_TAP')}
          onDeny={() => {
            setShowFlip(false);
            send({ type: 'REJECT' });
            setShowKeypad(true);
          }}
          onExitFlip={() => setShowFlip(false)}
        />
      )}

      <NumberPadFallback
        open={showKeypad}
        onClose={() => setShowKeypad(false)}
        onSubmitUtterance={(u) => processTranscript(u, 1)}
      />

      <SettingsModal open={showSettings} onClose={() => setShowSettings(false)} />

      {toast && (
        <div
          role="status"
          className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-ink text-paper text-xs font-bold shadow-warm"
        >
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;

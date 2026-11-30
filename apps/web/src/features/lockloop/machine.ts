import { setup, assign } from 'xstate';
import type { ParseResult, Unit } from '@priceboli/parser';
import type { VerificationLevel } from '../../db/dexie';

export interface NegotiationStep {
  at: number;
  paise: number;
  by: 'SELLER' | 'SHOPPER';
}

export interface LockLoopContext {
  partialTranscript: string;
  transcript: string;
  parseResult: ParseResult | null;
  confidence: number;
  isNoisy: boolean;
  failureCount: number;
  timedOut: boolean;
  verificationLevel: VerificationLevel | null;
  lastConfirmEvent: 'CONFIRM_VOICE' | 'CONFIRM_SELLER_TAP' | 'MRP_MATCHED' | null;
  negotiation: NegotiationStep[];
  error: string | null;
}

export type LockLoopEvent =
  | { type: 'MIC_DOWN' }
  | { type: 'MIC_UP' }
  | { type: 'VAD_END' }
  | { type: 'PARTIAL_TRANSCRIPT'; transcript: string; isNoisy?: boolean }
  | { type: 'TRANSCRIPT'; transcript: string; confidence?: number }
  | { type: 'PARSED_OK'; result: ParseResult }
  | { type: 'PARSED_LOW'; error?: string }
  | {
      type: 'CLARIFY_ANSWER';
      basis?: 'PER_UNIT' | 'TOTAL_FOR_QTY';
      unit?: Unit;
      pricePaise?: number;
    }
  | { type: 'READBACK_DONE' }
  | { type: 'CONFIRM_VOICE' }
  | { type: 'CONFIRM_SELLER_TAP' }
  | { type: 'MRP_MATCHED' }
  | { type: 'REJECT' }
  | { type: 'COUNTER_OFFER'; paise: number; by: 'SHOPPER' | 'SELLER' }
  | { type: 'TIMEOUT' }
  | { type: 'SHOPPER_OVERRIDE' }
  | { type: 'RESET' };

const initialContext: LockLoopContext = {
  partialTranscript: '',
  transcript: '',
  parseResult: null,
  confidence: 0,
  isNoisy: false,
  failureCount: 0,
  timedOut: false,
  verificationLevel: null,
  lastConfirmEvent: null,
  negotiation: [],
  error: null,
};

export const lockLoopMachine = setup({
  types: {
    context: {} as LockLoopContext,
    events: {} as LockLoopEvent,
  },
  guards: {
    needsClarification: ({ event }) => {
      if (event.type !== 'PARSED_OK') return false;
      return event.result.ambiguity.length > 0;
    },
    isAllowedConfirmEvent: ({ event }) =>
      event.type === 'CONFIRM_VOICE' ||
      event.type === 'CONFIRM_SELLER_TAP' ||
      event.type === 'MRP_MATCHED',
  },
}).createMachine({
  id: 'lockLoop',
  initial: 'idle',
  context: initialContext,
  states: {
    idle: {
      on: {
        MIC_DOWN: {
          target: 'listening',
          actions: assign({
            partialTranscript: '',
            transcript: '',
            error: null,
            timedOut: false,
            verificationLevel: null,
            lastConfirmEvent: null,
          }),
        },
        TRANSCRIPT: {
          target: 'parsing',
          actions: assign({
            transcript: ({ event }) => event.transcript,
            confidence: ({ event }) => event.confidence ?? 0.9,
          }),
        },
      },
    },
    listening: {
      on: {
        PARTIAL_TRANSCRIPT: {
          actions: assign({
            partialTranscript: ({ event }) => event.transcript,
            isNoisy: ({ event }) => Boolean(event.isNoisy),
          }),
        },
        MIC_UP: 'transcribing',
        VAD_END: 'transcribing',
        TRANSCRIPT: {
          target: 'parsing',
          actions: assign({
            transcript: ({ event }) => event.transcript,
            confidence: ({ event }) => event.confidence ?? 0.9,
          }),
        },
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    transcribing: {
      on: {
        TRANSCRIPT: {
          target: 'parsing',
          actions: assign({
            transcript: ({ event }) => event.transcript,
            confidence: ({ event }) => event.confidence ?? 0.9,
          }),
        },
        PARSED_LOW: {
          target: 'idle',
          actions: assign({
            failureCount: ({ context }) => context.failureCount + 1,
            error: ({ event }) => event.error ?? 'Could not hear clearly. Please repeat.',
          }),
        },
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    parsing: {
      on: {
        PARSED_OK: [
          {
            guard: 'needsClarification',
            target: 'needsClarification',
            actions: assign({
              parseResult: ({ event }) => event.result,
              failureCount: 0,
              negotiation: ({ event }) =>
                event.result.price
                  ? [{ at: Date.now(), paise: event.result.price.paise, by: 'SELLER' as const }]
                  : [],
            }),
          },
          {
            target: 'readback',
            actions: assign({
              parseResult: ({ event }) => event.result,
              failureCount: 0,
              negotiation: ({ event }) =>
                event.result.price
                  ? [{ at: Date.now(), paise: event.result.price.paise, by: 'SELLER' as const }]
                  : [],
            }),
          },
        ],
        PARSED_LOW: {
          target: 'idle',
          actions: assign({
            failureCount: ({ context }) => context.failureCount + 1,
            error: ({ event }) => event.error ?? 'Low confidence. Please repeat or use number pad.',
          }),
        },
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    needsClarification: {
      on: {
        CLARIFY_ANSWER: {
          target: 'readback',
          actions: assign({
            parseResult: ({ context, event }) => {
              if (!context.parseResult) return null;
              const prev = context.parseResult;
              const nextPaise = event.pricePaise ?? prev.price?.paise ?? 0;
              const nextUnit = event.unit ?? prev.derived?.unit ?? prev.item?.defaultUnit ?? 'kg';
              const nextBasis = event.basis ?? prev.price?.basis ?? 'PER_UNIT';
              return {
                ...prev,
                ambiguity: [],
                price: prev.price
                  ? { ...prev.price, paise: nextPaise, rupees: nextPaise / 100, basis: nextBasis }
                  : undefined,
                derived: {
                  unitPrice: Number((nextPaise / 100).toFixed(2)),
                  unitPricePaise: nextPaise,
                  unit: nextUnit,
                  totalPrice: Number((nextPaise / 100).toFixed(2)),
                  totalPricePaise: nextPaise,
                },
              };
            },
          }),
        },
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    readback: {
      on: {
        READBACK_DONE: 'awaitingConfirm',
        CONFIRM_VOICE: {
          guard: 'isAllowedConfirmEvent',
          target: 'locked',
          actions: assign({
            verificationLevel: 'READBACK_CONFIRMED' as const,
            lastConfirmEvent: 'CONFIRM_VOICE' as const,
          }),
        },
        CONFIRM_SELLER_TAP: {
          guard: 'isAllowedConfirmEvent',
          target: 'locked',
          actions: assign({
            verificationLevel: 'SELLER_TAPPED' as const,
            lastConfirmEvent: 'CONFIRM_SELLER_TAP' as const,
          }),
        },
        REJECT: 'correcting',
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    awaitingConfirm: {
      on: {
        CONFIRM_VOICE: {
          guard: 'isAllowedConfirmEvent',
          target: 'locked',
          actions: assign({
            verificationLevel: 'READBACK_CONFIRMED' as const,
            lastConfirmEvent: 'CONFIRM_VOICE' as const,
          }),
        },
        CONFIRM_SELLER_TAP: {
          guard: 'isAllowedConfirmEvent',
          target: 'locked',
          actions: assign({
            verificationLevel: 'SELLER_TAPPED' as const,
            lastConfirmEvent: 'CONFIRM_SELLER_TAP' as const,
          }),
        },
        MRP_MATCHED: {
          guard: 'isAllowedConfirmEvent',
          target: 'locked',
          actions: assign({
            verificationLevel: 'MRP_MATCHED' as const,
            lastConfirmEvent: 'MRP_MATCHED' as const,
          }),
        },
        REJECT: 'correcting',
        COUNTER_OFFER: {
          target: 'readback',
          actions: assign({
            negotiation: ({ context, event }) => [
              ...context.negotiation,
              { at: Date.now(), paise: event.paise, by: event.by },
            ],
            parseResult: ({ context, event }) => {
              if (!context.parseResult) return null;
              const prev = context.parseResult;
              const qtyVal = prev.quantity?.value ?? 1;
              const unitPricePaise =
                prev.price?.basis === 'TOTAL_FOR_QTY' && qtyVal > 0
                  ? Math.round(event.paise / qtyVal)
                  : event.paise;
              return {
                ...prev,
                price: prev.price
                  ? { ...prev.price, paise: event.paise, rupees: event.paise / 100 }
                  : undefined,
                derived: prev.derived
                  ? {
                      ...prev.derived,
                      totalPricePaise: event.paise,
                      totalPrice: Number((event.paise / 100).toFixed(2)),
                      unitPricePaise,
                      unitPrice: Number((unitPricePaise / 100).toFixed(2)),
                    }
                  : undefined,
              };
            },
          }),
        },
        TIMEOUT: {
          target: 'awaitingConfirm',
          actions: assign({ timedOut: true }),
        },
        SHOPPER_OVERRIDE: {
          target: 'overridden',
          actions: assign({
            verificationLevel: 'SHOPPER_OVERRIDE' as const,
          }),
        },
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    correcting: {
      on: {
        PARSED_OK: {
          target: 'readback',
          actions: assign({
            parseResult: ({ event }) => event.result,
            negotiation: ({ context, event }) =>
              event.result.price
                ? [
                    ...context.negotiation,
                    { at: Date.now(), paise: event.result.price.paise, by: 'SELLER' as const },
                  ]
                : context.negotiation,
          }),
        },
        TRANSCRIPT: {
          target: 'parsing',
          actions: assign({
            transcript: ({ event }) => event.transcript,
          }),
        },
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    locked: {
      on: {
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
    overridden: {
      on: {
        RESET: {
          target: 'idle',
          actions: assign(initialContext),
        },
      },
    },
  },
});

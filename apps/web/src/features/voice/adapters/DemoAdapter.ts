import type { VoiceInAdapter, VoiceInCallbacks, VoiceLang } from '../types';

export class DemoAdapter implements VoiceInAdapter {
  readonly name = 'demo' as const;
  private queuedTranscripts: string[] = [];
  private timer: ReturnType<typeof setTimeout> | null = null;

  queue(transcript: string): void {
    this.queuedTranscripts.push(transcript);
  }

  clear(): void {
    this.queuedTranscripts = [];
  }

  isAvailable(): boolean {
    return true;
  }

  async start(_lang: VoiceLang, callbacks: VoiceInCallbacks): Promise<void> {
    const next = this.queuedTranscripts.shift() ?? 'tamatar ek kilo chalis rupaye';
    const words = next.split(' ');
    let idx = 0;

    const tick = () => {
      idx += 1;
      if (idx < words.length) {
        callbacks.onPartial?.(words.slice(0, idx).join(' '));
        callbacks.onLevel?.(0.35 + (idx % 3) * 0.15, false);
        this.timer = setTimeout(tick, 120);
      } else {
        callbacks.onFinal({
          transcript: next,
          confidence: 0.96,
          isFinal: true,
          adapter: 'demo',
        });
      }
    };

    this.timer = setTimeout(tick, 120);
  }

  async stop(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}

export const sharedDemoAdapter = new DemoAdapter();

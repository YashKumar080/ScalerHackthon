import type { VoiceInAdapter, VoiceInCallbacks, VoiceLang } from '../types';

export class ServerAsrAdapter implements VoiceInAdapter {
  readonly name = 'server-asr' as const;
  private recorder: MediaRecorder | null = null;
  private chunks: Blob[] = [];
  private stream: MediaStream | null = null;
  private maxTimer: ReturnType<typeof setTimeout> | null = null;

  isAvailable(): boolean {
    return typeof navigator !== 'undefined' && !!navigator.mediaDevices?.getUserMedia;
  }

  async start(lang: VoiceLang, callbacks: VoiceInCallbacks): Promise<void> {
    if (!this.isAvailable()) {
      callbacks.onError('Microphone unavailable');
      return;
    }
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      this.chunks = [];
      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm';
      const recorder = new MediaRecorder(this.stream, { mimeType });

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) this.chunks.push(e.data);
      };

      recorder.onstop = async () => {
        this.cleanupStream();
        const blob = new Blob(this.chunks, { type: mimeType });
        this.chunks = [];
        try {
          const form = new FormData();
          form.append('audio', blob, 'utterance.webm');
          form.append('lang', lang);
          const res = await fetch('/api/asr', { method: 'POST', body: form });
          if (!res.ok) throw new Error(`ASR HTTP ${res.status}`);
          const data = (await res.json()) as { transcript: string; confidence?: number };
          callbacks.onFinal({
            transcript: data.transcript ?? '',
            confidence: data.confidence ?? 0.85,
            isFinal: true,
            adapter: 'server-asr',
          });
        } catch (err) {
          callbacks.onError(err instanceof Error ? err.message : 'server_asr_failed');
        }
      };

      this.recorder = recorder;
      recorder.start();
      // 10s hard cap
      this.maxTimer = setTimeout(() => {
        void this.stop();
      }, 10000);
    } catch (err) {
      this.cleanupStream();
      callbacks.onError(err instanceof Error ? err.message : 'mic_denied');
    }
  }

  async stop(): Promise<void> {
    if (this.maxTimer) {
      clearTimeout(this.maxTimer);
      this.maxTimer = null;
    }
    if (this.recorder && this.recorder.state !== 'inactive') {
      this.recorder.stop();
    } else {
      this.cleanupStream();
    }
  }

  private cleanupStream(): void {
    this.stream?.getTracks().forEach((t) => t.stop());
    this.stream = null;
  }
}

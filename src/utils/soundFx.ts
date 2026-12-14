// Tactile Web Audio API sound effects & natural Gemini TTS narration with clean local fallback

let audioCtx: AudioContext | null = null;
let soundEnabled = true;

function getContext(): AudioContext | null {
  if (!soundEnabled || typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
}

function playTone(
  freq: number,
  durationSec: number,
  type: OscillatorType,
  gainPeak = 0.06,
  delaySec = 0
) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const start = ctx.currentTime + delaySec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + durationSec);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + durationSec + 0.02);
  } catch {
    // Ignore audio context limits
  }
}

export function playClick(): void {
  playTone(520, 0.06, 'triangle', 0.04);
}

export function playSuccess(): void {
  playTone(523.25, 0.12, 'sine', 0.07, 0);
  playTone(659.25, 0.16, 'sine', 0.07, 0.07);
}

export function playHint(): void {
  playTone(330, 0.12, 'triangle', 0.05, 0);
  playTone(293.66, 0.16, 'triangle', 0.04, 0.08);
}

export function playVictory(): void {
  playTone(523.25, 0.14, 'triangle', 0.07, 0);
  playTone(659.25, 0.14, 'triangle', 0.07, 0.09);
  playTone(783.99, 0.16, 'triangle', 0.07, 0.18);
  playTone(1046.5, 0.3, 'sine', 0.08, 0.28);
}

// --- Natural French Voice Narration (Gemini TTS primary + best fr-FR voice fallback) ---

const clientAudioCache = new Map<string, string>();
let activeAudio: HTMLAudioElement | null = null;
let speechRequestCounter = 0;

function base64ToWavUrl(base64: string, mimeType = 'audio/wav'): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: mimeType });
  return URL.createObjectURL(blob);
}

function pickBestFrenchBrowserVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const frenchVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('fr')
  );
  if (frenchVoices.length === 0) return null;

  const preferredKeywords = [
    'natural',
    'neural',
    'denise',
    'henri',
    'eloise',
    'vivienne',
    'google français',
    'amelie',
    'amélie',
    'thomas',
    'aurélie',
  ];

  for (const keyword of preferredKeywords) {
    const match = frenchVoices.find((v) =>
      v.name.toLowerCase().includes(keyword)
    );
    if (match) return match;
  }

  return frenchVoices.find((v) => v.lang.toLowerCase() === 'fr-fr') ?? frenchVoices[0];
}

function speakWithBrowserFallback(text: string): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'fr-FR';
    const bestVoice = pickBestFrenchBrowserVoice();
    if (bestVoice) {
      utterance.voice = bestVoice;
    }
    utterance.rate = 0.94;
    utterance.pitch = 1.02;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore unsupported speech synthesis
  }
}

export function stopSpeaking(): void {
  speechRequestCounter += 1;
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio element teardown errors
    }
    activeAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore unsupported speech synthesis
    }
  }
}

export async function speakFrench(
  text: string,
  tone: 'young' | 'standard' = 'young'
): Promise<void> {
  if (typeof window === 'undefined') return;
  const trimmed = text.trim();
  if (!trimmed) return;

  stopSpeaking();
  const requestId = speechRequestCounter;
  const cacheKey = `${tone}:${trimmed}`;

  const playUrl = async (url: string) => {
    if (requestId !== speechRequestCounter) return;
    const audio = new Audio(url);
    activeAudio = audio;
    await audio.play();
  };

  const cachedUrl = clientAudioCache.get(cacheKey);
  if (cachedUrl) {
    try {
      await playUrl(cachedUrl);
      return;
    } catch {
      // Fall through if autoplay or element fails
    }
  }

  try {
    const response = await fetch('./api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: trimmed, tone }),
    });

    if (requestId !== speechRequestCounter) return;

    if (!response.ok) {
      speakWithBrowserFallback(trimmed);
      return;
    }

    const payload = (await response.json()) as {
      audioBase64?: string;
      mimeType?: string;
    };

    if (requestId !== speechRequestCounter || !payload.audioBase64) {
      if (requestId === speechRequestCounter) {
        speakWithBrowserFallback(trimmed);
      }
      return;
    }

    const blobUrl = base64ToWavUrl(
      payload.audioBase64,
      payload.mimeType || 'audio/wav'
    );
    clientAudioCache.set(cacheKey, blobUrl);
    await playUrl(blobUrl);
  } catch {
    if (requestId === speechRequestCounter) {
      speakWithBrowserFallback(trimmed);
    }
  }
}

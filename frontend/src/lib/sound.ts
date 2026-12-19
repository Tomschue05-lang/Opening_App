// Zug-Sounds. Liegen Sounddateien in frontend/public/sounds/ (lokal, nicht im Repo, siehe .gitignore),
// werden die abgespielt. Sonst erzeugt der Browser einen ähnlichen Holz-Klick selbst (Web Audio, offline).

import { progress } from './progress.svelte';

export type SoundKind = 'move' | 'opponent' | 'capture' | 'castle' | 'check' | 'promote' | 'wrong' | 'done';

// Dateinamen in public/sounds/ je Sound
const FILE: Record<SoundKind, string> = {
  move: 'move-self',
  opponent: 'move-opponent',
  capture: 'capture',
  castle: 'castle',
  check: 'move-check',
  promote: 'promote',
  wrong: 'illegal',
  done: 'game-end',
};
// geladene Dateien; null = nicht vorhanden, dann der erzeugte Klang
const buffers = new Map<SoundKind, AudioBuffer | null>();
let loading: Promise<void> | null = null;

function loadFiles(a: AudioContext) {
  loading ??= Promise.all(
    (Object.keys(FILE) as SoundKind[]).map(async (k) => {
      try {
        const r = await fetch(`/sounds/${FILE[k]}.mp3`);
        const type = r.headers.get('content-type') ?? '';
        if (!r.ok || !type.includes('audio')) throw new Error('keine Sounddatei');
        buffers.set(k, await a.decodeAudioData(await r.arrayBuffer()));
      } catch {
        buffers.set(k, null);
      }
    }),
  ).then(() => undefined);
  return loading;
}

/** Früh laden, damit der erste Zug schon klingt. */
export function preload() {
  const a = audio();
  if (a) void loadFiles(a);
}

let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !('AudioContext' in window)) return null;
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
  if (!noise) {
    noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.08), ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3;
  }
  return ctx;
}

/** Holz-Klick: gefiltertes Rauschen (Anschlag) plus kurzer tiefer Ton (Körper). */
function knock(a: AudioContext, t: number, gain: number, freq: number, body: number) {
  const src = a.createBufferSource();
  src.buffer = noise;
  const bp = a.createBiquadFilter();
  bp.type = 'bandpass';
  bp.frequency.value = freq;
  bp.Q.value = 1.4;
  const g = a.createGain();
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
  src.connect(bp).connect(g).connect(a.destination);
  src.start(t);

  const o = a.createOscillator();
  o.type = 'sine';
  o.frequency.setValueAtTime(body, t);
  o.frequency.exponentialRampToValueAtTime(body * 0.6, t + 0.08);
  const og = a.createGain();
  og.gain.setValueAtTime(gain * 0.55, t);
  og.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
  o.connect(og).connect(a.destination);
  o.start(t);
  o.stop(t + 0.1);
}

function tone(a: AudioContext, t: number, freq: number, dur: number, gain: number, type: OscillatorType = 'sine') {
  const o = a.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  const g = a.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(gain, t + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination);
  o.start(t);
  o.stop(t + dur + 0.02);
}

export function play(kind: SoundKind) {
  if (!progress.settings.sound) return;
  const a = audio();
  if (!a) return;
  void loadFiles(a);
  const buf = buffers.get(kind);
  if (buf) {
    const src = a.createBufferSource();
    src.buffer = buf;
    src.connect(a.destination);
    src.start();
    return;
  }
  const t = a.currentTime + 0.005;
  switch (kind) {
    case 'move':
    case 'opponent':
      knock(a, t, 0.9, 1900, 180);
      break;
    case 'capture':
      knock(a, t, 1, 2600, 150);
      knock(a, t + 0.035, 0.8, 1500, 120);
      break;
    case 'castle':
      knock(a, t, 0.8, 1900, 180);
      knock(a, t + 0.09, 0.8, 1700, 170);
      break;
    case 'promote':
      knock(a, t, 0.9, 1900, 180);
      tone(a, t + 0.03, 880, 0.18, 0.12, 'triangle');
      break;
    case 'check':
      knock(a, t, 0.9, 2200, 180);
      tone(a, t + 0.02, 1046, 0.2, 0.1, 'triangle');
      break;
    case 'wrong':
      tone(a, t, 196, 0.16, 0.18, 'triangle');
      tone(a, t + 0.09, 156, 0.2, 0.16, 'triangle');
      break;
    case 'done':
      [523, 659, 784].forEach((f, i) => tone(a, t + 0.25 + i * 0.09, f, 0.35, 0.1, 'triangle'));
      break;
  }
}

/** Passender Sound zu einem Zug in SAN (englisch oder deutsch); own = Zug des Lernenden. */
export function soundFor(san: string, own = true): SoundKind {
  if (san.includes('#') || san.includes('+')) return 'check';
  if (san.startsWith('O-O') || san.startsWith('0-0')) return 'castle';
  if (san.includes('=')) return 'promote';
  if (san.includes('x')) return 'capture';
  return own ? 'move' : 'opponent';
}

// Lightweight Web Audio API pentatonic harp/chime synthesizer (zero external files)

const PENTATONIC_FREQS = [
  523.25, // C5
  587.33, // D5
  659.25, // E5
  783.99, // G5
  880.0, // A5
  1046.5, // C6
  1174.66, // D6
  1318.51, // E6
];

let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBloomChime(pitchIndex?: number) {
  const ctx = getContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const idx =
    pitchIndex !== undefined
      ? pitchIndex % PENTATONIC_FREQS.length
      : Math.floor(Math.random() * PENTATONIC_FREQS.length);
  const freq = PENTATONIC_FREQS[idx];

  // Main crystalline bell tone
  const osc = ctx.createOscillator();
  const harmonic = ctx.createOscillator();
  const gain = ctx.createGain();
  const harmonicGain = ctx.createGain();

  osc.type = "sine";
  osc.frequency.setValueAtTime(freq, now);

  harmonic.type = "triangle";
  harmonic.frequency.setValueAtTime(freq * 2, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

  harmonicGain.gain.setValueAtTime(0.0001, now);
  harmonicGain.gain.exponentialRampToValueAtTime(0.032, now + 0.02);
  harmonicGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.75);

  osc.connect(gain);
  harmonic.connect(harmonicGain);
  gain.connect(ctx.destination);
  harmonicGain.connect(ctx.destination);

  osc.start(now);
  harmonic.start(now);
  osc.stop(now + 1.5);
  harmonic.stop(now + 0.8);
}

export function playArpeggioShow() {
  PENTATONIC_FREQS.forEach((_, idx) => {
    setTimeout(() => {
      playBloomChime(idx);
    }, idx * 105);
  });
}

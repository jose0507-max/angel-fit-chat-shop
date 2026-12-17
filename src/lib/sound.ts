/**
 * Sonidos sutiles generados con Web Audio (sin archivos).
 * Solo suenan cuando el usuario los activa con el botón de sonido.
 */
export type SoundName = "pop" | "send" | "receive" | "add" | "wings" | "toggle";

let ctx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor = window.AudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(
  audio: AudioContext,
  freq: number,
  start: number,
  duration: number,
  type: OscillatorType = "sine",
  gain = 0.05,
  slideTo?: number,
) {
  const osc = audio.createOscillator();
  const amp = audio.createGain();
  const t0 = audio.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + duration);
  amp.gain.setValueAtTime(0.0001, t0);
  amp.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
  osc.connect(amp).connect(audio.destination);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

export function playSound(name: SoundName): void {
  const audio = getContext();
  if (!audio) return;
  switch (name) {
    case "pop":
      tone(audio, 520, 0, 0.09, "sine", 0.05, 880);
      break;
    case "send":
      tone(audio, 660, 0, 0.08, "triangle", 0.04, 990);
      break;
    case "receive":
      tone(audio, 784, 0, 0.09, "sine", 0.04);
      tone(audio, 1046, 0.07, 0.12, "sine", 0.035);
      break;
    case "add":
      tone(audio, 523, 0, 0.08, "triangle", 0.05);
      tone(audio, 659, 0.07, 0.08, "triangle", 0.05);
      tone(audio, 784, 0.14, 0.16, "triangle", 0.05);
      break;
    case "wings":
      [523, 659, 784, 1046, 1318].forEach((f, i) => tone(audio, f, i * 0.09, 0.5, "sine", 0.035));
      break;
    case "toggle":
      tone(audio, 440, 0, 0.06, "square", 0.02, 660);
      break;
  }
}

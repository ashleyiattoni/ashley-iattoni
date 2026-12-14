/** Tiny chiptune blips made with WebAudio (no audio files). Created lazily after the visitor unmutes. */

let ctx: AudioContext | null = null;

function audio() {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function tone(from: number, to: number, dur: number, type: OscillatorType, vol = 0.06, delay = 0) {
  const a = audio();
  const t = a.currentTime + delay;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

export const sfx = {
  /** Call from the unmute click so the AudioContext starts inside a user gesture. */
  unlock: () => void audio(),
  jump: () => tone(420, 880, 0.12, "square", 0.05),
  duck: () => tone(300, 180, 0.08, "triangle", 0.07),
  milestone: () => {
    tone(880, 880, 0.08, "square", 0.04);
    tone(1320, 1320, 0.12, "square", 0.04, 0.09);
  },
  hit: () => tone(260, 60, 0.35, "sawtooth", 0.06),
};

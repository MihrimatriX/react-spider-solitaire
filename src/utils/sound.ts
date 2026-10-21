/** Tiny synthesized sound effects (Web Audio): no audio files, nothing to download. */

const MUTE_KEY = "spider:muted";

const readMuted = (): boolean => {
  try {
    return localStorage.getItem(MUTE_KEY) === "1";
  } catch {
    return false;
  }
};

let muted = readMuted();
let ctx: AudioContext | undefined;

export const isMuted = (): boolean => muted;

export const setMuted = (value: boolean): void => {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? "1" : "0");
  } catch {
    /* private mode: setting just won't persist */
  }
};

/** Created lazily: browsers only allow audio after a user gesture, and every sfx call follows one. */
const audio = (): AudioContext | undefined => {
  if (muted || typeof AudioContext === "undefined") return undefined;
  ctx ??= new AudioContext();
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
};

const vibrate = (ms: number): void => {
  if (!muted) navigator.vibrate?.(ms);
};

/** Pitched blip with a fast attack and exponential decay. */
const tone = (
  freq: number,
  dur: number,
  at = 0,
  type: OscillatorType = "sine",
  vol = 0.1,
): void => {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const osc = a.createOscillator();
  const gain = a.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(a.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
};

/** Band-passed noise burst: a card sliding onto felt. */
const swish = (dur: number, at = 0, freq = 2400, vol = 0.25): void => {
  const a = audio();
  if (!a) return;
  const t = a.currentTime + at;
  const len = Math.ceil(a.sampleRate * dur);
  const buf = a.createBuffer(1, len, a.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 2;
  const src = a.createBufferSource();
  src.buffer = buf;
  const filter = a.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = freq;
  filter.Q.value = 0.9;
  const gain = a.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(a.destination);
  src.start(t);
};

const C_MAJOR = [523.25, 659.25, 783.99, 1046.5];

export const sfx = {
  pick: () => swish(0.04, 0, 3400, 0.12),
  place: () => {
    swish(0.07, 0, 1700, 0.3);
    tone(190, 0.07, 0, "triangle", 0.05);
  },
  deal: () => {
    for (let i = 0; i < 10; i++) swish(0.05, i * 0.045, 2600 + i * 40, 0.16);
  },
  undo: () => swish(0.09, 0, 1100, 0.22),
  hint: () => {
    tone(1318.5, 0.14, 0, "sine", 0.05);
    tone(1760, 0.18, 0.07, "sine", 0.04);
  },
  invalid: () => {
    tone(155, 0.1, 0, "square", 0.03);
    tone(116, 0.14, 0.07, "square", 0.03);
    vibrate(35);
  },
  complete: () => {
    C_MAJOR.forEach((f, i) => tone(f, 0.32, i * 0.08, "triangle", 0.08));
    vibrate(20);
  },
  win: () => {
    [...C_MAJOR, 1318.5, 1568].forEach((f, i) => tone(f, 0.5, i * 0.11, "triangle", 0.08));
    tone(261.63, 1.2, 0.66, "sine", 0.06);
    vibrate(80);
  },
};

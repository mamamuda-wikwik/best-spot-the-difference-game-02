// Tiny WebAudio synth: every sound is oscillators, no audio files, no network.
// The context is created lazily on the first user gesture (browser autoplay rules).

let ctx = null;
let master = null;

function ensureAudio() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

// One soft plucked note: sine + a whisper of triangle an octave up.
function note(freq, at, dur, vol = 0.22, type = 'sine') {
  if (!ctx) return;
  const t = ctx.currentTime + at;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(vol, t + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.05);
}

export const sound = {
  unlock() { ensureAudio(); },

  // A find: bright pentatonic chime that climbs with the streak.
  found(streak = 0) {
    if (!ensureAudio()) return;
    const base = 660 * Math.pow(2, Math.min(streak, 8) / 12);
    note(base, 0, 0.34, 0.24);
    note(base * 1.5, 0.07, 0.4, 0.2);
    note(base * 2, 0.14, 0.5, 0.14);
  },

  // A wrong tap: low wooden thunk.
  wrong() {
    if (!ensureAudio()) return;
    note(150, 0, 0.18, 0.26, 'triangle');
    note(98, 0.02, 0.24, 0.2, 'sine');
  },

  hint() {
    if (!ensureAudio()) return;
    note(1180, 0, 0.3, 0.12);
    note(1560, 0.1, 0.38, 0.1);
  },

  click() {
    if (!ensureAudio()) return;
    note(520, 0, 0.09, 0.1, 'triangle');
  },

  levelClear() {
    if (!ensureAudio()) return;
    [523, 659, 784, 1047].forEach((f, i) => note(f, i * 0.11, 0.55, 0.2));
    note(1319, 0.46, 0.8, 0.16);
  },

  gameOver() {
    if (!ensureAudio()) return;
    [392, 330, 262].forEach((f, i) => note(f, i * 0.17, 0.5, 0.18, 'triangle'));
  },

  // Last-ten-seconds tick.
  tick() {
    if (!ctx) return;
    note(880, 0, 0.06, 0.07, 'square');
  },
};

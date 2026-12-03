// Sound: tiny WebAudio synth, no files. A short blip per pick, a rising
// arpeggio for a FLIP, a low buzz for a lost life, a jingle for a completed
// round. Mute lives on the game state; the AudioContext is created lazily
// on the first user gesture so headless/quiet runs stay silent.
let ctx = null;

function ac() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  } catch {
    return null;
  }
  return ctx;
}

function tone(freq, dur, type = 'sine', when = 0, vol = 0.12) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  g.gain.setValueAtTime(vol, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  o.connect(g);
  g.connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export const audio = {
  blip() { tone(660, 0.09, 'sine', 0, 0.1); },
  /** Sound for the pick that just happened: read the state's last feedback. */
  pickSound(state) {
    if (state.muted) return;
    const fb = state.feedback;
    if (!fb) return;
    if (fb.headline.includes('PERFECT')) {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', i * 0.07, 0.14));
    } else if (fb.headline.startsWith('+')) {
      tone(740, 0.1, 'sine', 0, 0.12);
    } else {
      tone(160, 0.25, 'sawtooth', 0, 0.08);
    }
    if (fb.roundBonus > 0) [392, 523, 659].forEach((f, i) => tone(f, 0.14, 'triangle', 0.1 + i * 0.08, 0.12));
  },
};

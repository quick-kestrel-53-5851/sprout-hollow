// Sprout Hollow — tiny generated sounds with WebAudio. No audio files, no network.

let ctx = null;
let muted = false;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function toggleMute() {
  muted = !muted;
  return muted;
}

function tone(freq, dur, type, gain, when = 0) {
  if (muted) return;
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  g.gain.setValueAtTime(gain, ac.currentTime + when);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + dur);
  osc.connect(g).connect(ac.destination);
  osc.start(ac.currentTime + when);
  osc.stop(ac.currentTime + when + dur);
}

export const sfx = {
  plant() { tone(420, 0.12, 'sine', 0.12); tone(640, 0.1, 'sine', 0.08, 0.06); },
  water() { tone(900, 0.08, 'sine', 0.06); tone(700, 0.1, 'sine', 0.06, 0.08); tone(520, 0.12, 'sine', 0.05, 0.16); },
  harvest() { tone(523, 0.1, 'triangle', 0.12); tone(659, 0.1, 'triangle', 0.12, 0.08); tone(784, 0.16, 'triangle', 0.12, 0.16); },
  coin() { tone(988, 0.08, 'square', 0.05); tone(1319, 0.14, 'square', 0.05, 0.07); },
  click() { tone(600, 0.05, 'sine', 0.06); },
  day() { tone(392, 0.14, 'triangle', 0.09); tone(523, 0.14, 'triangle', 0.09, 0.12); },
};

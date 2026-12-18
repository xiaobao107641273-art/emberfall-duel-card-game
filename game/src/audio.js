// Tiny synthesized table sounds: card snap, ember hit, shield ring, win chime.
let ctx = null;

export function ensureAudio() {
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch { ctx = null; }
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

function tone(freq, dur, type, gain, slideTo) {
  const ac = ensureAudio();
  if (!ac) return;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  amp.gain.setValueAtTime(gain, ac.currentTime);
  amp.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start();
  osc.stop(ac.currentTime + dur);
}

export function soundPlay(muted) { if (!muted) tone(520, 0.09, 'triangle', 0.08, 880); }
export function soundHit(muted, big) { if (!muted) tone(big ? 160 : 220, 0.18, 'sawtooth', 0.06, 70); }
export function soundGuard(muted) { if (!muted) tone(740, 0.22, 'sine', 0.07, 990); }
export function soundWin(muted) {
  if (muted) return;
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.32, 'triangle', 0.09), i * 130));
}
export function soundLoss(muted) {
  if (muted) return;
  [392, 330, 262, 196].forEach((f, i) => setTimeout(() => tone(f, 0.36, 'sine', 0.09), i * 160));
}

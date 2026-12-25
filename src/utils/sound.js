let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, startOffset, duration, type = 'sine', peak = 0.08) {
  const ac = getAudioContext();
  if (!ac) return;
  const now = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export const sfx = {
  pop(enabled) {
    if (!enabled) return;
    playTone(587.33, 0, 0.14, 'triangle', 0.055);
    playTone(880, 0.04, 0.16, 'sine', 0.04);
  },
  boop(enabled) {
    if (!enabled) return;
    playTone(340, 0, 0.12, 'triangle', 0.055);
    playTone(255, 0.06, 0.18, 'sine', 0.05);
  },
  celebrate(enabled) {
    if (!enabled) return;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((n, i) => playTone(n, i * 0.075, 0.42, 'sine', 0.07));
  },
  hug(enabled) {
    if (!enabled) return;
    playTone(440, 0, 0.25, 'sine', 0.055);
    playTone(659.25, 0.06, 0.28, 'sine', 0.055);
    playTone(880, 0.12, 0.36, 'triangle', 0.05);
  },
};

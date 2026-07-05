/**
 * Sonic Learning Adventure - Synthesizer Sound Effects
 * Built purely with Web Audio API for safe, responsive, asset-free game audio.
 */

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

// Helper to play a customizable oscillator tone
function playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1, delay: number = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;
  
  // Resume context if suspended (browser security blocks autoplay)
  if (ctx.state === 'suspended') {
    ctx.resume();
  }

  const osc = ctx.createOscillator();
  const gainNode = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, ctx.currentTime + delay);

  gainNode.gain.setValueAtTime(volume, ctx.currentTime + delay);
  // smooth fade-out
  gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + delay + duration);

  osc.connect(gainNode);
  gainNode.connect(ctx.destination);

  osc.start(ctx.currentTime + delay);
  osc.stop(ctx.currentTime + delay + duration);
}

export const SOUNDS = {
  // Classic double-chime Sonic ring collect sound
  ring() {
    playTone(1200, 'sine', 0.15, 0.08, 0);
    playTone(1500, 'sine', 0.25, 0.08, 0.08);
  },

  // Upward frequency sweep for Sonic's jump
  jump() {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume();

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(200, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, ctx.currentTime + 0.2);

    gainNode.gain.setValueAtTime(0.1, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.22);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.22);
  },

  // Magical sparkling emerald sound
  sparkle() {
    // Cascading fast sparkling notes
    const notes = [600, 800, 1000, 1200, 1400];
    notes.forEach((freq, idx) => {
      playTone(freq, 'sine', 0.15, 0.05, idx * 0.04);
    });
  },

  // Letter button selection chime
  tapLetter() {
    playTone(440, 'triangle', 0.1, 0.08);
  },

  // Failure / try again buzzer
  tryAgain() {
    playTone(180, 'sawtooth', 0.3, 0.08);
    playTone(150, 'sawtooth', 0.3, 0.08, 0.05);
  },

  // Complete level / correct answer victory melody
  victory() {
    // Upbeat major triad arpeggio + hold
    const notes = [261.63, 329.63, 392.00, 523.25, 659.25]; // C E G C E
    notes.forEach((freq, idx) => {
      const isLast = idx === notes.length - 1;
      playTone(freq, 'sine', isLast ? 0.6 : 0.2, 0.08, idx * 0.1);
    });
  }
};

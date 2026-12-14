// Bruitages legers 100% generes par Web Audio API

let audioCtx = null;
let enabled = true;

function getCtx() {
  if (!enabled) return null;
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    audioCtx = new AC();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function isSoundEnabled() { return enabled; }
export function setSoundEnabled(val) { enabled = Boolean(val); }

function playTone({ freq = 220, endFreq = null, duration = 0.08, type = 'triangle', gain = 0.12 }) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  g.gain.setValueAtTime(gain, now);
  g.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function playSfx(name) {
  if (!enabled) return;
  switch (name) {
    case 'wood': playTone({ freq: 185, endFreq: 95, duration: 0.075, type: 'triangle', gain: 0.14 }); break;
    case 'stone': playTone({ freq: 520, endFreq: 240, duration: 0.065, type: 'square', gain: 0.07 }); break;
    case 'bush': playTone({ freq: 340, endFreq: 190, duration: 0.06, type: 'sine', gain: 0.09 }); break;
    case 'slash': playTone({ freq: 420, endFreq: 160, duration: 0.07, type: 'sawtooth', gain: 0.05 }); break;
    case 'dagger': playTone({ freq: 680, endFreq: 310, duration: 0.05, type: 'sawtooth', gain: 0.05 }); break;
    case 'club': playTone({ freq: 150, endFreq: 55, duration: 0.13, type: 'triangle', gain: 0.18 }); break;
    case 'fire': playTone({ freq: 290, endFreq: 110, duration: 0.14, type: 'sawtooth', gain: 0.09 }); break;
    case 'cook': playTone({ freq: 440, endFreq: 660, duration: 0.14, type: 'sine', gain: 0.11 }); break;
    case 'bow': playTone({ freq: 560, endFreq: 190, duration: 0.09, type: 'triangle', gain: 0.11 }); break;
    case 'bone': playTone({ freq: 720, endFreq: 420, duration: 0.07, type: 'triangle', gain: 0.10 }); break;
    case 'animal': playTone({ freq: 260, endFreq: 180, duration: 0.12, type: 'triangle', gain: 0.11 }); break;
    case 'hitMob': playTone({ freq: 160, endFreq: 65, duration: 0.09, type: 'sawtooth', gain: 0.13 }); break;
    case 'hurt': playTone({ freq: 140, endFreq: 55, duration: 0.16, type: 'sawtooth', gain: 0.16 }); break;
    case 'place': playTone({ freq: 210, endFreq: 130, duration: 0.08, type: 'triangle', gain: 0.13 }); break;
    case 'craft': playTone({ freq: 390, endFreq: 580, duration: 0.11, type: 'triangle', gain: 0.11 }); break;
    case 'door': playTone({ freq: 240, endFreq: 170, duration: 0.12, type: 'triangle', gain: 0.1 }); break;
    case 'chest': playTone({ freq: 280, endFreq: 195, duration: 0.11, type: 'triangle', gain: 0.11 }); break;
    case 'drink': playTone({ freq: 320, endFreq: 540, duration: 0.12, type: 'sine', gain: 0.1 }); break;
    case 'bed': playTone({ freq: 330, endFreq: 495, duration: 0.18, type: 'sine', gain: 0.11 }); break;
    case 'siege': playTone({ freq: 120, endFreq: 60, duration: 0.11, type: 'triangle', gain: 0.11 }); break;
    case 'emerge': playTone({ freq: 95, endFreq: 50, duration: 0.14, type: 'triangle', gain: 0.08 }); break;
    case 'denied': playTone({ freq: 140, endFreq: 110, duration: 0.09, type: 'square', gain: 0.06 }); break;
  }
}

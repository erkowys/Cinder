// Bruitages legers 100% generes par Web Audio API

let audioCtx = null;
let enabled = true;
let noiseBuffer = null;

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

function getNoiseBuffer(ctx) {
  if (noiseBuffer && noiseBuffer.sampleRate === ctx.sampleRate) return noiseBuffer;
  const len = Math.floor(ctx.sampleRate * 0.25);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
  noiseBuffer = buf;
  return buf;
}

export function isSoundEnabled() { return enabled; }
export function setSoundEnabled(val) { enabled = Boolean(val); }

function playTone({ freq = 220, endFreq = null, duration = 0.08, type = 'triangle', gain = 0.12, delay = 0 }) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), start + duration);
  }
  g.gain.setValueAtTime(0.0001, start);
  g.gain.linearRampToValueAtTime(gain, start + Math.min(0.012, duration * 0.25));
  g.gain.exponentialRampToValueAtTime(0.001, start + duration);
  osc.connect(g);
  g.connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.01);
}

function playCrunch(delay, centerFreq, dur, vol) {
  const ctx = getCtx();
  if (!ctx) return;
  const start = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  src.buffer = getNoiseBuffer(ctx);

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(centerFreq, start);
  filter.frequency.exponentialRampToValueAtTime(centerFreq * 0.55, start + dur);
  filter.Q.setValueAtTime(2.6, start);

  const g = ctx.createGain();
  g.gain.setValueAtTime(0.001, start);
  g.gain.linearRampToValueAtTime(vol, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.001, start + dur);

  src.connect(filter);
  filter.connect(g);
  g.connect(ctx.destination);
  src.start(start);
  src.stop(start + dur + 0.01);
}

export function playSfx(name) {
  if (!enabled) return;
  switch (name) {
    case 'eat':
      // Trois petits croquements realistes de mastication
      playCrunch(0.00, 1250, 0.075, 0.22);
      playTone({ freq: 190, endFreq: 110, duration: 0.055, type: 'triangle', gain: 0.07, delay: 0.00 });
      playCrunch(0.11, 1500, 0.07, 0.20);
      playTone({ freq: 210, endFreq: 120, duration: 0.05, type: 'triangle', gain: 0.06, delay: 0.11 });
      playCrunch(0.22, 1100, 0.085, 0.18);
      break;
    case 'drink':
      // Gorgees fluides (glouglou en 3 bulles)
      playTone({ freq: 260, endFreq: 520, duration: 0.085, type: 'sine', gain: 0.12, delay: 0.00 });
      playTone({ freq: 290, endFreq: 580, duration: 0.085, type: 'sine', gain: 0.11, delay: 0.10 });
      playTone({ freq: 240, endFreq: 490, duration: 0.10, type: 'sine', gain: 0.10, delay: 0.20 });
      break;
    case 'fill':
      playTone({ freq: 340, endFreq: 680, duration: 0.15, type: 'sine', gain: 0.10 });
      break;
    case 'hammer':
      // Coup de marteau lourd + clouage bois/pierre
      playTone({ freq: 170, endFreq: 62, duration: 0.12, type: 'triangle', gain: 0.20 });
      playTone({ freq: 620, endFreq: 260, duration: 0.09, type: 'square', gain: 0.06, delay: 0.02 });
      playTone({ freq: 190, endFreq: 75, duration: 0.10, type: 'triangle', gain: 0.14, delay: 0.13 });
      break;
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
    case 'bed': playTone({ freq: 330, endFreq: 495, duration: 0.18, type: 'sine', gain: 0.11 }); break;
    case 'siege': playTone({ freq: 120, endFreq: 60, duration: 0.11, type: 'triangle', gain: 0.11 }); break;
    case 'emerge': playTone({ freq: 95, endFreq: 50, duration: 0.14, type: 'triangle', gain: 0.08 }); break;
    case 'denied': playTone({ freq: 140, endFreq: 110, duration: 0.09, type: 'square', gain: 0.06 }); break;
    case 'heartbeat':
      playTone({ freq: 68, endFreq: 46, duration: 0.11, type: 'sine', gain: 0.14 });
      setTimeout(() => playTone({ freq: 58, endFreq: 40, duration: 0.10, type: 'sine', gain: 0.10 }), 140);
      break;
    case 'dig': playTone({ freq: 145, endFreq: 75, duration: 0.09, type: 'triangle', gain: 0.14 }); break;
    case 'breakTool': playTone({ freq: 240, endFreq: 52, duration: 0.24, type: 'sawtooth', gain: 0.18 }); break;
    case 'tear':
      playTone({ freq: 520, endFreq: 190, duration: 0.14, type: 'sawtooth', gain: 0.11 });
      setTimeout(() => playTone({ freq: 380, endFreq: 120, duration: 0.16, type: 'sawtooth', gain: 0.10 }), 95);
      break;
    case 'treasure':
      playTone({ freq: 440, endFreq: 554, duration: 0.12, type: 'triangle', gain: 0.14 });
      setTimeout(() => playTone({ freq: 659, endFreq: 880, duration: 0.20, type: 'triangle', gain: 0.14 }), 110);
      break;
    case 'lowOxygen':
      playTone({ freq: 420, endFreq: 760, duration: 0.09, type: 'sine', gain: 0.09 });
      break;
  }
}

// audio.js — tiny synthesized sounds, WebAudio only, no files.
// Every sound is built from oscillators at play time, so the
// game loads nothing over the network for audio.

let audioCtx = null;
let audioMuted = false;

function audioEnsure() {
  if (audioCtx === null) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      audioCtx = new AC();
    } catch (e) {
      audioCtx = false;
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx || null;
}

function audioTone(freq, dur, type, vol, when) {
  const ctx = audioEnsure();
  if (!ctx || audioMuted) return;
  const t0 = ctx.currentTime + (when || 0);
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(vol || 0.08, t0 + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Named game sounds. Each is one short phrase of tones.
function playSfx(name) {
  if (name === 'click') {
    audioTone(660, 0.07, 'triangle', 0.05);
  } else if (name === 'step') {
    audioTone(190, 0.05, 'sine', 0.03);
  } else if (name === 'pickup') {
    audioTone(520, 0.09, 'triangle', 0.06);
    audioTone(780, 0.12, 'triangle', 0.06, 0.07);
  } else if (name === 'pour') {
    audioTone(330, 0.25, 'sine', 0.05);
    audioTone(440, 0.25, 'sine', 0.04, 0.12);
  } else if (name === 'remember') {
    audioTone(220, 0.3, 'sawtooth', 0.04);
    audioTone(165, 0.4, 'sawtooth', 0.04, 0.18);
  } else if (name === 'token') {
    audioTone(880, 0.12, 'triangle', 0.07);
    audioTone(1174, 0.16, 'triangle', 0.07, 0.1);
    audioTone(1568, 0.22, 'triangle', 0.06, 0.2);
  } else if (name === 'chime') {
    const notes = [523, 659, 784, 1046, 1318, 1568];
    for (let i = 0; i < notes.length; i++) {
      audioTone(notes[i], 0.5, 'sine', 0.07, i * 0.16);
    }
  } else if (name === 'fail') {
    audioTone(196, 0.5, 'sawtooth', 0.05);
    audioTone(147, 0.7, 'sawtooth', 0.05, 0.3);
  }
}

function toggleMute() {
  audioMuted = !audioMuted;
  return audioMuted;
}

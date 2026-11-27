// All sound in Gobble Dash is synthesized live with WebAudio — no audio files,
// no copied music. Short gobbles, chirps and thuds for events, plus a cheerful
// little autumn folk loop (plucked triangle-wave melody over a soft bass) that
// plays while the turkey runs. Audio starts only after a user gesture, and M mutes.

const MELODY = [
  // [midi note, beats] — an original autumn jig in C major
  [72, 1], [76, 1], [79, 1], [76, 1], [81, 2], [79, 1], [76, 1],
  [74, 1], [76, 1], [79, 1], [81, 1], [79, 2], [76, 1], [74, 1],
  [72, 1], [74, 1], [76, 1], [79, 1], [76, 2], [74, 1], [72, 1],
  [74, 2], [67, 2], [72, 2], [0, 1],
];
const BASS = [48, 55, 48, 55, 53, 55, 48, 55];
const BEAT_SECONDS = 0.22;

function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

export function createAudio() {
  let ctx = null;
  let master = null;
  let musicGain = null;
  let muted = false;
  let musicTimer = null;
  let melodyIndex = 0;
  let bassIndex = 0;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume();
      return true;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
      musicGain = ctx.createGain();
      musicGain.gain.value = 0.16;
      musicGain.connect(master);
    } catch {
      return false;
    }
    return true;
  }

  function tone({ freq = 440, freqEnd = null, type = 'sine', at = 0, dur = 0.15, vol = 0.3, slide = false }) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + at;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (freqEnd !== null) {
      if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + dur);
      else osc.frequency.linearRampToValueAtTime(freqEnd, t0 + dur);
    }
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise({ at = 0, dur = 0.12, vol = 0.25, low = 800 }) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + at;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = low;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  function scheduleMusicStep() {
    if (!ctx || muted) return;
    const [note, beats] = MELODY[melodyIndex % MELODY.length];
    const bass = BASS[bassIndex % BASS.length];
    melodyIndex += 1;
    bassIndex += 1;
    if (note > 0) {
      tone({ freq: midiToFreq(note), type: 'triangle', dur: BEAT_SECONDS * beats * 0.95, vol: 0.5 });
      tone({ freq: midiToFreq(note) * 2, type: 'sine', dur: BEAT_SECONDS * beats * 0.5, vol: 0.12 });
    }
    tone({ freq: midiToFreq(bass), type: 'sine', dur: BEAT_SECONDS * beats, vol: 0.3 });
    musicTimer = setTimeout(scheduleMusicStep, BEAT_SECONDS * beats * 1000);
  }

  return {
    unlock() {
      ensure();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted && musicTimer) {
        clearTimeout(musicTimer);
        musicTimer = null;
      } else if (!muted && ctx && !musicTimer) {
        scheduleMusicStep();
      }
      return muted;
    },
    startMusic() {
      if (!ensure() || musicTimer || muted) return;
      scheduleMusicStep();
    },
    stopMusic() {
      if (musicTimer) {
        clearTimeout(musicTimer);
        musicTimer = null;
      }
    },
    jump() {
      tone({ freq: 320, freqEnd: 640, type: 'sine', dur: 0.16, vol: 0.25, slide: true });
    },
    gobble() {
      // A comic two-syllable gobble: fast pitch wobble on a low square wave.
      tone({ freq: 180, freqEnd: 90, type: 'square', dur: 0.09, vol: 0.16, slide: true });
      tone({ freq: 220, freqEnd: 110, type: 'square', at: 0.1, dur: 0.12, vol: 0.16, slide: true });
      tone({ freq: 160, freqEnd: 80, type: 'square', at: 0.22, dur: 0.1, vol: 0.14, slide: true });
    },
    corn() {
      tone({ freq: 880, type: 'sine', dur: 0.08, vol: 0.22 });
      tone({ freq: 1318, type: 'sine', at: 0.06, dur: 0.12, vol: 0.22 });
    },
    feather() {
      tone({ freq: 660, freqEnd: 1320, type: 'sine', dur: 0.25, vol: 0.22, slide: true });
      tone({ freq: 990, freqEnd: 1760, type: 'sine', at: 0.08, dur: 0.25, vol: 0.15, slide: true });
    },
    thud() {
      noise({ dur: 0.16, vol: 0.4, low: 500 });
      tone({ freq: 120, freqEnd: 55, type: 'sine', dur: 0.18, vol: 0.35, slide: true });
    },
    knifeThunk() {
      noise({ dur: 0.07, vol: 0.3, low: 2400 });
      tone({ freq: 200, freqEnd: 90, type: 'triangle', dur: 0.1, vol: 0.25, slide: true });
    },
    hide() {
      noise({ dur: 0.25, vol: 0.12, low: 1200 });
      tone({ freq: 500, freqEnd: 700, type: 'sine', dur: 0.14, vol: 0.15, slide: true });
    },
    spotted() {
      tone({ freq: 300, freqEnd: 520, type: 'sawtooth', dur: 0.22, vol: 0.18, slide: true });
    },
    caught() {
      tone({ freq: 392, type: 'sawtooth', dur: 0.22, vol: 0.22 });
      tone({ freq: 311, type: 'sawtooth', at: 0.2, dur: 0.22, vol: 0.22 });
      tone({ freq: 233, type: 'sawtooth', at: 0.4, dur: 0.5, vol: 0.24 });
      noise({ at: 0.05, dur: 0.3, vol: 0.2, low: 700 });
    },
    win() {
      const notes = [72, 76, 79, 84, 79, 84, 88];
      notes.forEach((n, i) => tone({ freq: midiToFreq(n), type: 'triangle', at: i * 0.13, dur: 0.28, vol: 0.28 }));
    },
    stageClear() {
      tone({ freq: 523, type: 'triangle', dur: 0.12, vol: 0.25 });
      tone({ freq: 659, type: 'triangle', at: 0.11, dur: 0.12, vol: 0.25 });
      tone({ freq: 784, type: 'triangle', at: 0.22, dur: 0.25, vol: 0.28 });
    },
  };
}

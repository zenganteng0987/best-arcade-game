// All sound is synthesized with WebAudio: no audio files, nothing loaded over the
// network. The context only starts after the player's first gesture.

export function createAudio() {
  let context = null;
  let master = null;
  let muted = false;
  let musicTimer = null;
  let musicStep = 0;

  // A slow neon bass line: A minor, one note per beat, quiet under the effects.
  const BASS_LINE = [55, 0, 55, 65.41, 55, 0, 49, 55, 55, 0, 55, 65.41, 82.41, 73.42, 65.41, 49];

  function ensure() {
    if (context) return true;
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return false;
      context = new AudioContext();
      master = context.createGain();
      master.gain.value = 0.35;
      master.connect(context.destination);
    } catch {
      return false;
    }
    return true;
  }

  function unlock() {
    if (ensure() && context.state === 'suspended') context.resume().catch(() => {});
  }

  function tone({ frequency, endFrequency, duration, type, volume, when = 0 }) {
    if (!context || muted) return;
    const start = context.currentTime + when;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    if (endFrequency !== undefined) {
      oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    }
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(master);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.02);
  }

  function noise({ duration, volume, lowpass }) {
    if (!context || muted) return;
    const start = context.currentTime;
    const length = Math.max(1, Math.floor(context.sampleRate * duration));
    const buffer = context.createBuffer(1, length, context.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const filter = context.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = lowpass;
    const gain = context.createGain();
    gain.gain.setValueAtTime(volume, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    source.start(start);
  }

  function startMusic() {
    if (!context || musicTimer !== null) return;
    musicTimer = window.setInterval(() => {
      if (muted || !context) return;
      const note = BASS_LINE[musicStep % BASS_LINE.length];
      musicStep += 1;
      if (note > 0) tone({ frequency: note, duration: 0.42, type: 'triangle', volume: 0.10 });
    }, 240);
  }

  return {
    unlock,
    startMusic,
    toggleMute() {
      muted = !muted;
      return muted;
    },
    isMuted() {
      return muted;
    },
    shoot() {
      tone({ frequency: 880, endFrequency: 220, duration: 0.09, type: 'square', volume: 0.08 });
    },
    explosion() {
      noise({ duration: 0.5, volume: 0.5, lowpass: 900 });
      tone({ frequency: 120, endFrequency: 30, duration: 0.4, type: 'sine', volume: 0.35 });
    },
    orb(multiplier) {
      const base = 520 * Math.pow(1.059463, Math.min(multiplier - 1, 12));
      tone({ frequency: base, duration: 0.12, type: 'sine', volume: 0.16 });
      tone({ frequency: base * 1.5, duration: 0.16, type: 'sine', volume: 0.10, when: 0.05 });
    },
    nearMiss() {
      tone({ frequency: 1400, endFrequency: 1900, duration: 0.08, type: 'sine', volume: 0.07 });
    },
    wave() {
      tone({ frequency: 330, duration: 0.14, type: 'triangle', volume: 0.14 });
      tone({ frequency: 495, duration: 0.2, type: 'triangle', volume: 0.14, when: 0.13 });
    },
    gameOver() {
      tone({ frequency: 392, duration: 0.3, type: 'triangle', volume: 0.16 });
      tone({ frequency: 311, duration: 0.3, type: 'triangle', volume: 0.16, when: 0.28 });
      tone({ frequency: 233, duration: 0.6, type: 'triangle', volume: 0.16, when: 0.56 });
    },
  };
}

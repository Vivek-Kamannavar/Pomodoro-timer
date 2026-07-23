// Audio synthesizer using Web Audio API for rich, notification chime sounds
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

export function playNotificationSound(soundType: 'chime' | 'digital' | 'bell' | 'marimba' = 'chime', volume: number = 0.8) {
  try {
    const ctx = getAudioContext();
    const now = ctx.currentTime;
    const masterGain = ctx.createGain();
    masterGain.gain.setValueAtTime(Math.max(0, Math.min(1, volume)), now);
    masterGain.connect(ctx.destination);

    if (soundType === 'chime') {
      // Gentle 3-tone ascending zen chime (E5, G#5, B5)
      const frequencies = [659.25, 830.61, 987.77];
      frequencies.forEach((freq, index) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + index * 0.15);

        gain.gain.setValueAtTime(0, now + index * 0.15);
        gain.gain.linearRampToValueAtTime(0.3, now + index * 0.15 + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + index * 0.15 + 1.8);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now + index * 0.15);
        osc.stop(now + index * 0.15 + 1.85);
      });
    } else if (soundType === 'bell') {
      // Tibetan Meditation Bell tone with harmonics
      const baseFreq = 440; // A4
      const harmonics = [1, 2.76, 5.4, 8.93];
      const gains = [0.5, 0.25, 0.15, 0.08];

      harmonics.forEach((h, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * h, now);

        gain.gain.setValueAtTime(gains[i], now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.5);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now);
        osc.stop(now + 2.5);
      });
    } else if (soundType === 'digital') {
      // Classic electronic beep sequence (3 short double beeps)
      const times = [0, 0.15, 0.35, 0.5];
      times.forEach((t) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'square';
        osc.frequency.setValueAtTime(880, now + t);

        gain.gain.setValueAtTime(0.15, now + t);
        gain.gain.setValueAtTime(0, now + t + 0.08);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now + t);
        osc.stop(now + t + 0.1);
      });
    } else if (soundType === 'marimba') {
      // Warm marimba-style wooden triad (C5, E5, G5, C6)
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + idx * 0.1);

        gain.gain.setValueAtTime(0.4, now + idx * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.1 + 0.8);

        osc.connect(gain);
        gain.connect(masterGain);

        osc.start(now + idx * 0.1);
        osc.stop(now + idx * 0.1 + 0.85);
      });
    }
  } catch (err) {
    console.error('Failed to play notification audio:', err);
  }
}

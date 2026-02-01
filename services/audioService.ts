// Simple synth-based audio service for offline cartoon sounds
let audioCtx: AudioContext | null = null;
let isMuted = false;
let musicInterval: number | null = null;

// Initialize the AudioContext (must be called after user interaction)
export const initAudio = () => {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
};

export const toggleMute = () => {
  isMuted = !isMuted;
  if (isMuted) stopMusic();
  else if (audioCtx && audioCtx.state === 'running') startMusic();
  return isMuted;
};

export const getMuted = () => isMuted;

// Play a cheerful "pop" sound for collecting items
export const playCollect = () => {
  if (!audioCtx || isMuted) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.type = 'sine';
  osc.frequency.setValueAtTime(800, t);
  osc.frequency.exponentialRampToValueAtTime(1200, t + 0.1);

  gain.gain.setValueAtTime(0.1, t);
  gain.gain.exponentialRampToValueAtTime(0.01, t + 0.1);

  osc.start(t);
  osc.stop(t + 0.1);
};

// Play a mystical/arcade power-up sound
export const playPowerUp = () => {
  if (!audioCtx || isMuted) return;
  const t = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.type = 'triangle';
  // Rapid rising arpeggio
  osc.frequency.setValueAtTime(440, t);
  osc.frequency.setValueAtTime(554, t + 0.1); // C#
  osc.frequency.setValueAtTime(659, t + 0.2); // E
  osc.frequency.setValueAtTime(880, t + 0.3); // A

  gain.gain.setValueAtTime(0.1, t);
  gain.gain.linearRampToValueAtTime(0, t + 0.4);

  osc.start(t);
  osc.stop(t + 0.4);
};

// Play a heavy "boom" / slow down sound
export const playBomb = () => {
  if (!audioCtx || isMuted) return;
  const t = audioCtx.currentTime;
  
  // Noise burst
  const bufferSize = audioCtx.sampleRate * 0.5; 
  const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const noiseGain = audioCtx.createGain();
  
  // Low pass filter to make it a "boom" not a "hiss"
  const filter = audioCtx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 100;

  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioCtx.destination);

  noiseGain.gain.setValueAtTime(0.5, t);
  noiseGain.gain.exponentialRampToValueAtTime(0.01, t + 0.5);
  
  noise.start(t);

  // Descending tone (Power down effect)
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.frequency.setValueAtTime(300, t);
  osc.frequency.exponentialRampToValueAtTime(50, t + 0.8);
  gain.gain.setValueAtTime(0.3, t);
  gain.gain.linearRampToValueAtTime(0, t + 0.8);
  osc.start(t);
  osc.stop(t + 0.8);
};

// Play a "sad trombone" / crash style sound for game over
export const playGameOver = () => {
  if (!audioCtx || isMuted) return;
  const t = audioCtx.currentTime;
  
  // Oscillator 1: Low saw drop
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(200, t);
  osc.frequency.linearRampToValueAtTime(50, t + 1.5);
  
  gain.gain.setValueAtTime(0.2, t);
  gain.gain.linearRampToValueAtTime(0, t + 1.5);
  
  osc.start(t);
  osc.stop(t + 1.5);

  // Oscillator 2: Dissonant tone
  const osc2 = audioCtx.createOscillator();
  const gain2 = audioCtx.createGain();
  osc2.connect(gain2);
  gain2.connect(audioCtx.destination);
  
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(190, t); // Slightly off-pitch
  osc2.frequency.linearRampToValueAtTime(40, t + 1.5);
  
  gain2.gain.setValueAtTime(0.1, t);
  gain2.gain.linearRampToValueAtTime(0, t + 1.5);
  
  osc2.start(t);
  osc2.stop(t + 1.5);
};

// Start a goofy, rhythmic chase loop
export const startMusic = () => {
  if (musicInterval || isMuted) return;
  if (!audioCtx) initAudio();

  let beat = 0;
  
  const playBeat = () => {
    if (!audioCtx || isMuted) return;
    const t = audioCtx.currentTime;
    
    // Bass line pattern
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    // Simple "Cartoon Chase" Bassline: C - E - G - A
    const notes = [130.81, 164.81, 196.00, 220.00]; 
    // Alternate octave occasionally
    const freq = notes[beat % 4] * (beat % 8 >= 4 ? 2 : 1);

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    
    // Short pluck
    gain.gain.setValueAtTime(0.05, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);
    
    osc.start(t);
    osc.stop(t + 0.25);
    
    // Hi-hat noise (every other beat)
    if (beat % 2 === 1) {
       const bufferSize = audioCtx.sampleRate * 0.05; // 50ms
       const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
       const data = buffer.getChannelData(0);
       for (let i = 0; i < bufferSize; i++) {
         data[i] = Math.random() * 2 - 1;
       }
       const noise = audioCtx.createBufferSource();
       noise.buffer = buffer;
       const noiseGain = audioCtx.createGain();
       noiseGain.gain.value = 0.03;
       noise.connect(noiseGain);
       noiseGain.connect(audioCtx.destination);
       noise.start(t);
    }

    beat++;
  };

  playBeat();
  // 150ms interval = fast tempo (approx 400bpm eighth notes)
  musicInterval = window.setInterval(playBeat, 150);
};

export const stopMusic = () => {
  if (musicInterval) {
    clearInterval(musicInterval);
    musicInterval = null;
  }
};
// Sound helpers. Browsers (especially iOS) only allow audio after a tap,
// so call unlockAudio() from a click handler first.

let audio = null;

export function unlockAudio() {
  if (!audio) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    audio = new AudioCtx();
  }
  if (audio.state === 'suspended') audio.resume();
}

// Short tone. freq in Hz, ms = length.
export function beep(freq = 880, ms = 220, volume = 0.3) {
  if (!audio || audio.state !== 'running') return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const end = audio.currentTime + ms / 1000;
  osc.type = 'sine';
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, audio.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, end);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(end);
}

// Spoken cue. tag is a BCP-47 language tag such as 'en-US', 'ml-IN' or 'ar-SA'.
// A device without a voice for that language stays silent rather than reading it wrong.
export function speak(text, enabled, tag = 'en-US') {
  if (!enabled || !('speechSynthesis' in window)) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = tag;
  u.rate = 1.05;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(u);
}

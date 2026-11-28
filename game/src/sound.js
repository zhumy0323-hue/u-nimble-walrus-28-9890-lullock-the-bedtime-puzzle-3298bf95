// sound.js — the night hum: a soft two-tone pad and a slow breath of wind,
// made with the Web Audio API only. It starts on the first touch and quiets
// as the puzzle settles, so the room gets quieter as the player does.

let ctx = null;
let padGain = null;
let windGain = null;
let muted = false;

// The pad's loudest, at the bright start of a session. Still only a whisper.
const PAD_START_LEVEL = 0.045;
const WIND_START_LEVEL = 0.02;

function makePad(context) {
  const gain = context.createGain();
  gain.gain.value = PAD_START_LEVEL;
  gain.connect(context.destination);
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.connect(gain);
  for (const [freq, detune] of [[110, -4], [164.81, 3], [220, 0]]) {
    const osc = context.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = detune;
    osc.connect(filter);
    osc.start();
  }
  return gain;
}

function makeWind(context) {
  const gain = context.createGain();
  gain.gain.value = WIND_START_LEVEL;
  gain.connect(context.destination);
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 320;
  filter.Q.value = 0.6;
  filter.connect(gain);
  const length = context.sampleRate * 3;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  noise.connect(filter);
  noise.start();
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 110;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();
  return gain;
}

// Start the hum on the player's first gesture (browsers need a gesture).
export function startNightSound() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return;
  }
  const AudioContextClass = window.AudioContext ?? window.webkitAudioContext;
  if (!AudioContextClass) return;
  ctx = new AudioContextClass();
  padGain = makePad(ctx);
  windGain = makeWind(ctx);
}

// progress is 0..1 from the puzzle. The hum fades to a fifth of itself by the end.
export function quietNightSound(progress) {
  if (!ctx || !padGain || !windGain) return;
  const level = muted ? 0 : 1 - progress * 0.8;
  const now = ctx.currentTime;
  padGain.gain.setTargetAtTime(PAD_START_LEVEL * level, now, 0.8);
  windGain.gain.setTargetAtTime(WIND_START_LEVEL * level, now, 0.8);
}

// One soft chime when a ring finds its home. Low, short, never a sting.
export function ringSettledChime() {
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.value = 523.25;
  gain.gain.setValueAtTime(0.0001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.05);
  gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + 1.7);
}

export function setNightSoundMuted(next) {
  muted = next;
  if (ctx && padGain && windGain) {
    const now = ctx.currentTime;
    const level = muted ? 0 : 1;
    padGain.gain.setTargetAtTime(PAD_START_LEVEL * level, now, 0.3);
    windGain.gain.setTargetAtTime(WIND_START_LEVEL * level, now, 0.3);
  }
}

export function nightSoundOn() {
  return !muted;
}

// main.js — Lullock's session: one slow rotating puzzle that dims and quiets,
// then ends on a short breathing cue. No score, no timer, no fail state.

import {
  SETTLE_TOLERANCE,
  newPuzzle,
  puzzleProgress,
  allSettled,
  easeRing,
  turnRing,
  nudgeRing,
  settleRing,
  ringDistance,
  wrapAngle,
} from './puzzle.js';
import { drawPuzzle, drawBreathing, drawGoodnight } from './render.js';
import {
  startNightSound,
  quietNightSound,
  ringSettledChime,
  setNightSoundMuted,
  nightSoundOn,
} from './sound.js';
import {
  newBreathing,
  advanceBreathing,
  breathCircleScale,
  breathCaption,
} from './breath.js';

const canvas = document.getElementById('sky');
const ctx = canvas.getContext('2d');
const caption = document.getElementById('caption');
const hint = document.getElementById('hint');
const beginBtn = document.getElementById('beginBtn');
const soundBtn = document.getElementById('soundBtn');
const againBtn = document.getElementById('againBtn');

// Session phases: title -> playing -> breathing -> goodnight.
let phase = 'title';
let puzzle = newPuzzle();
let breathing = null;
let selectedRing = 0;
let progress = 0;
let settledHold = 0;
let chimePlayed = [false, false, false];
let lastTime = performance.now();
let keysDown = new Set();

const params = new URLSearchParams(location.search);
const shot = params.get('shot');

// Screenshot poses, so the session can be shown as it goes: the puzzle near
// its start, the scene dimmed and quieted later, and the closing breathing cue.
function applyShotPose() {
  if (shot === 'start') {
    phase = 'playing';
    puzzle = newPuzzle(() => 0.5);
  } else if (shot === 'dimmed') {
    phase = 'playing';
    puzzle = newPuzzle(() => 0.5);
    for (const ring of puzzle.rings) {
      ring.angle = ring.home + 0.22;
      ring.target = ring.angle;
    }
  } else if (shot === 'breath') {
    phase = 'breathing';
    breathing = newBreathing();
    breathing.phase = 'in';
    breathing.phaseTime = 1.5;
    progress = 1;
  } else if (shot === 'goodnight') {
    phase = 'goodnight';
    progress = 1;
  }
}

function setCaption(text) {
  caption.textContent = text;
}

function ringName(i) {
  return puzzle.rings[i].name;
}

function beginSession() {
  startNightSound();
  phase = 'playing';
  beginBtn.hidden = true;
  hint.hidden = false;
  setCaption('Turn the rings, slowly. Bring each diamond home to the moon.');
}

beginBtn.addEventListener('click', beginSession);
soundBtn.addEventListener('click', () => {
  startNightSound();
  setNightSoundMuted(nightSoundOn());
  soundBtn.textContent = nightSoundOn() ? 'Sound on' : 'Sound off';
  soundBtn.setAttribute('aria-pressed', String(nightSoundOn()));
});
againBtn.addEventListener('click', () => {
  puzzle = newPuzzle();
  breathing = null;
  progress = 0;
  settledHold = 0;
  chimePlayed = [false, false, false];
  phase = 'playing';
  againBtn.hidden = true;
  hint.hidden = false;
  setCaption('Turn the rings, slowly. Bring each diamond home to the moon.');
});

// --- turning the rings -------------------------------------------------------

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function ringAtPoint(x, y) {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2 + 20;
  const size = Math.min(canvas.width, canvas.height) * 0.42;
  const dist = Math.hypot(x - cx, y - cy);
  let best = -1;
  let bestGap = Infinity;
  puzzle.rings.forEach((ring, i) => {
    const gap = Math.abs(dist - ring.radius * size);
    if (gap < bestGap) {
      bestGap = gap;
      best = i;
    }
  });
  return bestGap < 34 ? best : -1;
}

let dragging = -1;
let lastAngle = 0;

canvas.addEventListener('pointerdown', (event) => {
  startNightSound();
  if (phase !== 'playing') return;
  const p = canvasPoint(event);
  const hit = ringAtPoint(p.x, p.y);
  if (hit === -1) return;
  dragging = hit;
  selectedRing = hit;
  const cx = canvas.width / 2;
  const cy = canvas.height / 2 + 20;
  lastAngle = Math.atan2(p.y - cy, p.x - cx);
  canvas.setPointerCapture(event.pointerId);
});

canvas.addEventListener('pointermove', (event) => {
  if (dragging === -1 || phase !== 'playing') return;
  const p = canvasPoint(event);
  const cx = canvas.width / 2;
  const cy = canvas.height / 2 + 20;
  const angle = Math.atan2(p.y - cy, p.x - cx);
  const delta = wrapAngle(angle - lastAngle);
  lastAngle = angle;
  turnRing(puzzle.rings[dragging], delta);
});

canvas.addEventListener('pointerup', () => {
  dragging = -1;
});

window.addEventListener('keydown', (event) => {
  if (event.key === '1' || event.key === '2' || event.key === '3') {
    selectedRing = Number(event.key) - 1;
    setCaption(`${ringName(selectedRing)} chosen. Turn it with the arrow keys, slowly.`);
    return;
  }
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight' || event.key === 'a' || event.key === 'A' || event.key === 'd' || event.key === 'D') {
    if (phase === 'playing') {
      startNightSound();
      keysDown.add(event.key);
      event.preventDefault();
    }
  }
  if (event.key === 'Enter' && phase === 'title') beginSession();
});

window.addEventListener('keyup', (event) => {
  keysDown.delete(event.key);
});

// --- the session's slow loop -------------------------------------------------

function keyDirection() {
  let dir = 0;
  if (keysDown.has('ArrowLeft') || keysDown.has('a') || keysDown.has('A')) dir -= 1;
  if (keysDown.has('ArrowRight') || keysDown.has('d') || keysDown.has('D')) dir += 1;
  return dir;
}

function tick(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (phase === 'playing') {
    const dir = keyDirection();
    if (dir !== 0) nudgeRing(puzzle.rings[selectedRing], dir, dt);
    for (const ring of puzzle.rings) easeRing(ring, dt);

    // A ring that has found home eases the last little way and chimes, once.
    puzzle.rings.forEach((ring, i) => {
      if (ringDistance(ring) <= SETTLE_TOLERANCE && !ring.settled) {
        settleRing(ring, dt);
        if (ring.settled && !chimePlayed[i]) {
          chimePlayed[i] = true;
          ringSettledChime();
        }
      }
    });

    progress = puzzleProgress(puzzle);
    quietNightSound(progress);

    if (allSettled(puzzle)) {
      settledHold += dt;
      if (settledHold > 0.6) {
        setCaption('All three rings home. The night is quiet now.');
      }
      if (settledHold > 1.6) {
        phase = 'breathing';
        breathing = newBreathing();
        hint.hidden = true;
        setCaption(breathCaption(breathing));
      }
    } else {
      settledHold = 0;
    }
  } else if (phase === 'breathing' && breathing) {
    const result = advanceBreathing(breathing, dt);
    setCaption(breathCaption(breathing));
    if (result === 'done') {
      phase = 'goodnight';
      againBtn.hidden = false;
      setCaption('');
    }
  }

  // --- draw ---------------------------------------------------------------
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (phase === 'breathing' && breathing) {
    drawBreathing(ctx, canvas.width, canvas.height, breathCircleScale(breathing), progress);
  } else if (phase === 'goodnight') {
    drawGoodnight(ctx, canvas.width, canvas.height);
  } else {
    drawPuzzle(ctx, canvas.width, canvas.height, puzzle, progress, selectedRing, now);
  }

  requestAnimationFrame(tick);
}

function boot() {
  if (shot) {
    applyShotPose();
    beginBtn.hidden = true;
    if (phase === 'playing') setCaption('Turn the rings, slowly. Bring each diamond home to the moon.');
    if (phase === 'breathing') {
      hint.hidden = true;
      setCaption(breathCaption(breathing));
    }
    if (phase === 'goodnight') {
      hint.hidden = true;
      againBtn.hidden = false;
      setCaption('');
    }
  } else {
    setCaption('Lullock — one slow puzzle, then sleep. No score, no timer, no hurry.');
  }
  requestAnimationFrame(tick);
}

boot();

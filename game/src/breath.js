// breath.js — the closing breathing cue: three slow breaths, in for four
// seconds, out for six, then the night is done. No counting, no hurrying.

export const BREATHS_TOTAL = 3;
export const BREATHE_IN_SECONDS = 4;
export const BREATHE_OUT_SECONDS = 6;

export function newBreathing() {
  return { breath: 1, phase: 'in', phaseTime: 0 };
}

// Advance the cue by dt seconds. Returns 'done' after the last breath out.
export function advanceBreathing(state, dt) {
  state.phaseTime += dt;
  const phaseLength = state.phase === 'in' ? BREATHE_IN_SECONDS : BREATHE_OUT_SECONDS;
  if (state.phaseTime < phaseLength) return 'breathing';
  state.phaseTime = 0;
  if (state.phase === 'in') {
    state.phase = 'out';
    return 'breathing';
  }
  if (state.breath >= BREATHS_TOTAL) return 'done';
  state.breath += 1;
  state.phase = 'in';
  return 'breathing';
}

// The breathing circle's size, 0.55 at rest, swelling gently to 1 on the in-breath.
export function breathCircleScale(state) {
  const length = state.phase === 'in' ? BREATHE_IN_SECONDS : BREATHE_OUT_SECONDS;
  const t = Math.min(1, state.phaseTime / length);
  const eased = t * t * (3 - 2 * t);
  return state.phase === 'in' ? 0.55 + 0.45 * eased : 1 - 0.45 * eased;
}

export function breathCaption(state) {
  if (state.phase === 'in') return `Breathe in… (${state.breath} of ${BREATHS_TOTAL})`;
  return `Breathe out… (${state.breath} of ${BREATHS_TOTAL})`;
}

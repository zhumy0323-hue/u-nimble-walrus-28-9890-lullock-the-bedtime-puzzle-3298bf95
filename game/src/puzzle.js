// puzzle.js — the slow rotating puzzle: three concentric rings, one gentle job each.
// A ring turns only as fast as a sleepy hand turns it. Nothing here counts, times or fails.

export const RING_COUNT = 3;

// How close a ring must be to its home angle to count as settled (radians).
export const SETTLE_TOLERANCE = 0.10;

// The slowest a held key turns a ring, and the fastest a dragged ring may spin.
export const KEY_TURN_SPEED = 0.55;
export const MAX_DRAG_SPEED = 1.1;

function wrapAngle(a) {
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function makeRing(name, radius, home, start, tint) {
  return { name, radius, home, angle: start, target: start, velocity: 0, tint, settled: false };
}

// Fresh rings, each started away from home by a sleepy, uneven amount.
export function newPuzzle(random = Math.random) {
  // Every ring's home is straight up, at the moon's marker: all three diamonds
  // meet the moon together when the puzzle settles.
  const homes = [-Math.PI * 0.5, -Math.PI * 0.5, -Math.PI * 0.5];
  const starts = homes.map((h) => h + (random() - 0.5) * 2.4 + (random() < 0.5 ? 1.1 : -1.1));
  return {
    rings: [
      makeRing('Moon ring', 0.30, homes[0], starts[0], '#e8d9a8'),
      makeRing('Star ring', 0.44, homes[1], starts[1], '#b9c8ee'),
      makeRing('Cloud ring', 0.58, homes[2], starts[2], '#a8c8c0'),
    ],
    settledAt: null,
  };
}

// How far a ring still is from home, 0 when it sits exactly right.
export function ringDistance(ring) {
  return Math.abs(wrapAngle(ring.angle - ring.home));
}

// Whole-puzzle progress, 0 at the start of a session, 1 when every ring is home.
// Used for the dimming and the quieting: progress, never a score.
export function puzzleProgress(puzzle) {
  const distances = puzzle.rings.map(ringDistance);
  const worst = Math.PI;
  const mean = distances.reduce((sum, d) => sum + d, 0) / distances.length;
  return Math.max(0, Math.min(1, 1 - mean / worst));
}

export function allSettled(puzzle) {
  return puzzle.rings.every((ring) => ringDistance(ring) <= SETTLE_TOLERANCE);
}

// Ease a ring toward where the hand left it; a dragged ring glides, then rests.
export function easeRing(ring, dt) {
  const diff = wrapAngle(ring.target - ring.angle);
  ring.velocity = diff * 2.2;
  ring.angle += ring.velocity * dt;
  if (Math.abs(diff) < 0.002) {
    ring.angle = ring.target;
    ring.velocity = 0;
  }
}

// Turn a ring by hand: slow, capped, and it remembers where the hand left it.
export function turnRing(ring, delta) {
  const capped = Math.max(-MAX_DRAG_SPEED, Math.min(MAX_DRAG_SPEED, delta));
  ring.target = wrapAngle(ring.target + capped);
  ring.angle = ring.target;
}

// Nudge a ring with a key, one small unhurried step.
export function nudgeRing(ring, direction, dt) {
  ring.target = wrapAngle(ring.target + direction * KEY_TURN_SPEED * dt);
  ring.angle = ring.target;
}

// After a ring settles, ease it the last little way home so it rests exactly.
export function settleRing(ring, dt) {
  const diff = wrapAngle(ring.home - ring.angle);
  ring.angle += diff * Math.min(1, dt * 1.4);
  ring.target = ring.angle;
  if (Math.abs(diff) < 0.004) {
    ring.angle = ring.home;
    ring.target = ring.home;
    ring.settled = true;
  }
}

export { wrapAngle };

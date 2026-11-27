// Screenshot scenes behind ?shot=title|play|kitchen|end&seed=N. Each scene plays the
// real rules forward from a fresh world for a fixed time, steered by a simple
// autopilot (jump timed to the turkey's jump range so it clears what is ahead,
// grab corn when the way is clear), so every frame is what a real run looks
// like and the same seed always gives the same frame. The end scene's pilot
// never jumps, so the turkey is caught the way a careless player would be.

import { PLAYER_WIDTH, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, STAGES } from './config.js';
import { OBSTACLE_HAY, resetWorld, stepWorld } from './world.js';

const STEP = 1 / 60;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 62;
const END_LIMIT_SECONDS = 120;

// How late the turkey may jump and still clear `obstacle`: the jump's height
// is 900t - 900t^2, so it drops back below the obstacle's top (its height
// minus the hitbox forgiveness) at tDesc; the obstacle's right edge must have
// passed the turkey's hitbox by then. Jumping later than this lands the turkey
// on the obstacle's edge — the exact failure the first playtest caught.
function jumpDistance(world, obstacle) {
  const speed = STAGES[world.stage].speed + Math.min(60, world.distance * 0.05);
  const mustClear = obstacle.h - 10;
  const disc = 810000 - 3600 * mustClear;
  const tDesc = (900 + Math.sqrt(Math.max(0, disc))) / 1800;
  return speed * tDesc - (obstacle.w + 58) - 12;
}

export function autopilot(world) {
  const p = world.player;
  const nose = p.x + PLAYER_WIDTH;
  let threat = null;
  let threatDist = Infinity;
  for (const o of world.obstacles) {
    if (o.kind === OBSTACLE_HAY) continue;
    const d = o.x - nose;
    if (d >= -10 && d < threatDist) {
      threat = o;
      threatDist = d;
    }
  }
  if (threat && p.grounded) {
    const want = jumpDistance(world, threat);
    if (threatDist <= Math.max(50, Math.min(260, want))) return { jump: true, duck: false };
  }
  // Grab low corn when nothing threatens.
  if (!threat && p.grounded) {
    for (const u of world.pickups) {
      if (u.kind === 'corn' && u.x - nose > 0 && u.x - nose < 110) return { jump: true, duck: false };
    }
  }
  // Duck into a hay bale when the farmer is closing in.
  if (p.grounded && world.farmerGap < 50) {
    const bale = world.obstacles.find(
      (o) => o.kind === OBSTACLE_HAY && Math.abs(o.x + o.w / 2 - (p.x + PLAYER_WIDTH / 2)) < 60,
    );
    if (bale) return { jump: false, duck: true };
  }
  return { jump: false, duck: false };
}

function noPilot() {
  return { jump: false, duck: false };
}

/**
 * Set `world` to the named scene (title, play, kitchen or end; any other name is
 * title) by playing it forward, and return the screen to draw and the best score.
 */
export function stageShot(name, world, seed) {
  resetWorld(world, seed);
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : name === 'kitchen' ? KITCHEN_SECONDS : PLAY_SECONDS;
  const pilot = name === 'end' ? noPilot : autopilot;
  for (let t = 0; t < limit; t += STEP) {
    stepWorld(world, STEP, pilot(world));
    if (world.over) break;
  }
  const over = world.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: Math.floor(world.score) };
}

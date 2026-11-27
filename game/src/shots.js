// Screenshot scenes behind ?shot=title|play|kitchen|end&seed=N. Each scene plays the
// real rules forward from a fresh world for a fixed time, steered by a simple
// autopilot (jump timed to the turkey's jump range so it clears what is ahead,
// grab corn when the way is clear), so every frame is what a real run looks
// like and the same seed always gives the same frame. The end scene's pilot
// never jumps, so the turkey is caught the way a careless player would be.

import { PLAYER_WIDTH, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, STAGES } from './config.js';
import { KNIFE_FALL_TIME, OBSTACLE_HAY, resetWorld, stepWorld } from './world.js';

const STEP = 1 / 60;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 62;
const END_LIMIT_SECONDS = 120;

// How late the turkey may jump and still clear `obstacle`: the jump's height
// is 750t - 625t^2, so it drops back below the obstacle's top (its height
// minus the hitbox forgiveness) at tDesc; the obstacle's right edge must have
// passed the turkey's hitbox by then. Jumping later than this lands the turkey
// on the obstacle's edge — the exact failure the first playtest caught.
// The 16 px margin covers the frame-step integration, which lands the turkey
// a few pixels lower than the continuous arc.
function jumpDistance(world, obstacle) {
  const speed = STAGES[world.stage].speed + Math.min(60, world.distance * 0.05);
  const mustClear = obstacle.h - 16;
  const disc = 562500 - 2500 * mustClear;
  const tDesc = (750 + Math.sqrt(Math.max(0, disc))) / 1250;
  return speed * tDesc - (obstacle.w + 44) - 16;
}

export function autopilot(world) {
  const p = world.player;
  const nose = p.x + PLAYER_WIDTH;
  const speed = STAGES[world.stage].speed + Math.min(60, world.distance * 0.05);
  let threat = null;
  let threatDist = Infinity;
  const consider = (kind, x, w, h) => {
    const d = x - nose;
    if (d >= -10 && d < threatDist) {
      threat = { kind, w, h };
      threatDist = d;
    }
  };
  for (const o of world.obstacles) {
    if (o.kind === OBSTACLE_HAY) continue;
    consider(o.kind, o.x, o.w, o.h);
  }
  // A knife still falling will stick where it lands — judge it by its landing
  // spot, not where it hangs now. Otherwise the turkey jumps for corn and
  // comes down on a blade that landed mid-jump (the second playtest's
  // kitchen hits: the old code never looked at knivesFalling at all).
  for (const k of world.knivesFalling) {
    const landX = k.x - speed * (KNIFE_FALL_TIME - k.t);
    consider('knife', landX, k.size.w, k.size.h);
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

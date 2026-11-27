// The world of Gobble Dash: the turkey, the farmer, the obstacles, the pickups,
// the three stages and the rules that decide caught vs escaped. Pure logic —
// art.js draws it, main.js drives it, shots.js stages it.

import {
  DUCK_HEIGHT,
  ESCAPE_DISTANCE,
  FARMER_CORN_BONUS,
  FARMER_DECAY_PER_SECOND,
  FARMER_HIDE_BONUS,
  FARMER_HIT_PENALTY,
  FARMER_START_GAP,
  GRAVITY,
  GROUND_Y,
  JUMP_SPEED,
  PIXELS_PER_METRE,
  PLAYER_WIDTH,
  PLAYER_X,
  SCORE_CORN,
  SCORE_ESCAPE_BONUS,
  SCORE_FEATHER,
  SCORE_PER_METRE,
  SCORE_STAGE_BONUS,
  STAGES,
  STAND_HEIGHT,
} from './config.js';
import { makeRng, pick, range } from './rng.js';

export const OBSTACLE_FENCE = 'fence';
export const OBSTACLE_PUMPKIN = 'pumpkin';
export const OBSTACLE_OVEN = 'oven';
export const OBSTACLE_KNIFE = 'knife';
export const OBSTACLE_HAY = 'hay';

export const KNIFE_FALL_TIME = 0.9; // seconds from warning shadow to stuck blade
const HIDE_TIME = 1.6;

function stageIndexFor(distance) {
  for (let i = 0; i < STAGES.length; i++) {
    if (distance < STAGES[i].to) return i;
  }
  return STAGES.length - 1;
}

function obstacleTable(stage) {
  if (stage === 0) return [OBSTACLE_FENCE, OBSTACLE_FENCE, OBSTACLE_PUMPKIN, OBSTACLE_HAY];
  if (stage === 1) return [OBSTACLE_FENCE, OBSTACLE_PUMPKIN, OBSTACLE_KNIFE, OBSTACLE_HAY, OBSTACLE_HAY];
  return [OBSTACLE_OVEN, OBSTACLE_KNIFE, OBSTACLE_KNIFE, OBSTACLE_FENCE, OBSTACLE_HAY];
}

function obstacleSize(kind) {
  if (kind === OBSTACLE_FENCE) return { w: 46, h: 52 };
  if (kind === OBSTACLE_PUMPKIN) return { w: 52, h: 34 };
  if (kind === OBSTACLE_OVEN) return { w: 92, h: 68 };
  if (kind === OBSTACLE_KNIFE) return { w: 30, h: 56 };
  return { w: 62, h: 40 }; // hay
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    rng,
    time: 0,
    distance: 0,
    scrollX: 0,
    score: 0,
    lives: 3,
    stage: 0,
    farmerGap: FARMER_START_GAP,
    farmerSearching: false,
    runPhase: 0,
    invulnerableUntil: -1,
    hidingUntil: -1,
    hidden: false,
    over: false,
    overReason: '',
    escaped: false,
    bestCombo: 0,
    cornStreak: 0,
    events: [],
    player: {
      x: PLAYER_X,
      y: GROUND_Y - STAND_HEIGHT,
      vy: 0,
      grounded: true,
      ducking: false,
      width: PLAYER_WIDTH,
      height: STAND_HEIGHT,
    },
    obstacles: [],
    pickups: [],
    knivesFalling: [],
    nextSpawnAt: 420,
    nextCornAt: 200,
    nextFeatherAt: 520,
    toasts: [],
    stageAnnounced: 0,
  };
  return world;
}

export function resetWorld(world, seed) {
  const fresh = createWorld(seed);
  for (const key of Object.keys(fresh)) world[key] = fresh[key];
}

function addToast(world, text, color) {
  world.toasts.push({ text, color: color || '#fff', life: 1.6, max: 1.6 });
}

function spawnObstacle(world) {
  const stage = world.stage;
  const kind = pick(world.rng, obstacleTable(stage));
  const size = obstacleSize(kind);
  const x = 1000;
  if (kind === OBSTACLE_KNIFE) {
    // A knife drops from the sky with a warning shadow, then sticks in the ground.
    world.knivesFalling.push({ x, t: 0, landed: false, y: -80, size });
  } else {
    world.obstacles.push({ kind, x, y: GROUND_Y - size.h, w: size.w, h: size.h, size });
  }
  const table = STAGES[stage];
  world.nextSpawnAt = world.distance * PIXELS_PER_METRE + range(world.rng, table.gapMin, table.gapMax);
}

function spawnCorn(world, x) {
  for (let i = 0; i < 3; i++) {
    world.pickups.push({
      kind: 'corn',
      x: x + i * 34,
      y: GROUND_Y - 96 - (i === 1 ? 26 : 0),
      w: 22,
      h: 28,
      taken: false,
    });
  }
  world.nextCornAt = world.distance * PIXELS_PER_METRE + range(world.rng, 260, 520);
}

function spawnFeather(world, x) {
  world.pickups.push({ kind: 'feather', x, y: GROUND_Y - 190, w: 24, h: 32, taken: false });
  world.nextFeatherAt = world.distance * PIXELS_PER_METRE + range(world.rng, 700, 1100);
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function playerBox(world) {
  const p = world.player;
  const height = p.ducking ? DUCK_HEIGHT : STAND_HEIGHT;
  // Forgiving core-body hitbox: the tail feathers and beak tip (the outer
  // ~10 px each side of the art) never count as a hit, so a jump that clears
  // the obstacle visually is never punished for the art's outline.
  return { x: p.x + 2, y: p.y + (STAND_HEIGHT - height), w: 30, h: height - 4 };
}

function hitPlayer(world, what) {
  if (world.time < world.invulnerableUntil) return;
  world.lives -= 1;
  world.farmerGap = Math.max(0, world.farmerGap - FARMER_HIT_PENALTY);
  world.cornStreak = 0;
  world.invulnerableUntil = world.time + 1.4;
  world.events.push({ type: 'hit', what });
  if (world.lives <= 0) {
    endRun(world, false, `The farmer caught you after ${Math.floor(world.distance)} m — dinner is served.`);
  } else if (world.farmerGap <= 0) {
    endRun(world, false, 'The farmer grabbed you by the tail feathers!');
  } else {
    addToast(world, what === 'oven' ? 'TOO HOT! Ouch!' : what === 'knife' ? 'THE KNIFE GOT YOU!' : 'OUCH!', '#ff6b4a');
  }
}

function endRun(world, escaped, reason) {
  world.over = true;
  world.escaped = escaped;
  world.overReason = reason;
  if (escaped) {
    world.score += SCORE_ESCAPE_BONUS;
    world.events.push({ type: 'win' });
  } else {
    world.events.push({ type: 'caught' });
  }
}

// One fixed step of the run. `input` is { jump, duck } for this frame.
// Returns nothing; callers read world.events (cleared each step) for sounds.
export function stepWorld(world, dt, input) {
  world.events.length = 0;
  if (world.over) return;
  world.time += dt;
  const stage = stageIndexFor(world.distance);
  if (stage !== world.stage) {
    world.stage = stage;
    world.score += SCORE_STAGE_BONUS;
    world.events.push({ type: 'stage', stage });
    addToast(world, stage === 1 ? 'INTO THE BARN!' : 'THE KITCHEN — RUN!', '#f2c14e');
  }
  const speed = STAGES[world.stage].speed + Math.min(60, world.distance * 0.05);
  const dx = speed * dt;
  world.scrollX += dx;
  world.distance += dx / PIXELS_PER_METRE;
  world.score += (dx / PIXELS_PER_METRE) * SCORE_PER_METRE;
  world.runPhase += dt * (world.player.grounded ? speed / 26 : 4);

  // Farmer: always gaining a little, pushed back by corn and hiding.
  if (!world.hidden) {
    world.farmerGap = Math.max(0, world.farmerGap - FARMER_DECAY_PER_SECOND * dt);
    if (world.farmerGap <= 0) {
      endRun(world, false, 'The farmer ran you down — too slow, turkey!');
      return;
    }
  }
  world.farmerSearching = world.hidden;

  // Player physics.
  const p = world.player;
  const wasGrounded = p.grounded;
  if (input.jump && p.grounded && !world.hidden) {
    p.vy = -JUMP_SPEED;
    p.grounded = false;
    world.events.push({ type: 'jump' });
  }
  p.ducking = input.duck && p.grounded;
  if (!p.grounded) {
    p.vy += GRAVITY * dt;
    p.y += p.vy * dt;
    if (p.y >= GROUND_Y - STAND_HEIGHT) {
      p.y = GROUND_Y - STAND_HEIGHT;
      p.vy = 0;
      p.grounded = true;
      if (!wasGrounded) world.events.push({ type: 'land' });
    }
  }

  // Hiding behind a hay bale.
  if (world.hidden) {
    if (world.time > world.hidingUntil || !input.duck) {
      world.hidden = false;
    }
  } else if (input.duck && p.grounded) {
    const bale = world.obstacles.find(
      (o) => o.kind === OBSTACLE_HAY && Math.abs(o.x + o.w / 2 - (p.x + PLAYER_WIDTH / 2)) < 60,
    );
    if (bale && world.farmerGap < 88) {
      world.hidden = true;
      world.hidingUntil = world.time + HIDE_TIME;
      world.farmerGap = Math.min(100, world.farmerGap + FARMER_HIDE_BONUS);
      world.events.push({ type: 'hide' });
      addToast(world, 'HIDDEN! The farmer lost you!', '#7ddc8a');
    }
  }

  // Spawning.
  const travelled = world.distance * PIXELS_PER_METRE;
  if (travelled >= world.nextSpawnAt) spawnObstacle(world);
  if (travelled >= world.nextCornAt) spawnCorn(world, 1020);
  if (travelled >= world.nextFeatherAt) spawnFeather(world, 1020);

  // Move obstacles and pickups with the world.
  for (const o of world.obstacles) o.x -= dx;
  for (const u of world.pickups) u.x -= dx;
  for (const k of world.knivesFalling) {
    k.t += dt;
    if (!k.landed && k.t >= KNIFE_FALL_TIME) {
      k.landed = true;
      k.y = GROUND_Y - k.size.h;
      world.events.push({ type: 'knifeThunk' });
      world.obstacles.push({ kind: OBSTACLE_KNIFE, x: k.x, y: k.y, w: k.size.w, h: k.size.h, size: k.size });
    } else if (!k.landed) {
      k.y = -80 + (GROUND_Y - k.size.h + 80) * (k.t / KNIFE_FALL_TIME) ** 2;
    }
    k.x -= dx;
  }
  world.obstacles = world.obstacles.filter((o) => o.x + o.w > -80);
  world.pickups = world.pickups.filter((u) => u.x + u.w > -80 && !u.taken);
  // A landed knife now lives in obstacles; only falling ones stay here.
  world.knivesFalling = world.knivesFalling.filter((k) => !k.landed);

  // Collisions.
  const box = playerBox(world);
  if (!world.hidden) {
    for (const o of world.obstacles) {
      if (o.kind === OBSTACLE_HAY) continue; // hay is shelter, not a hazard
      // Forgiving hitbox: shrink each obstacle a little, so the turkey's
      // landing just past an edge it visibly cleared is never a hit.
      const ob = { x: o.x + 10, y: o.y + 12, w: o.w - 20, h: o.h - 12 };
      if (rectsOverlap(box, ob)) {
        hitPlayer(world, o.kind);
        if (world.over) return;
        break;
      }
    }
    // A falling knife hurts only while it is dropping onto the turkey.
    for (const k of world.knivesFalling) {
      if (!k.landed && k.t > KNIFE_FALL_TIME * 0.55) {
        const kb = { x: k.x + 10, y: k.y, w: k.size.w - 20, h: k.size.h };
        if (rectsOverlap(box, kb)) {
          hitPlayer(world, 'knife');
          if (world.over) return;
          break;
        }
      }
    }
  }
  for (const u of world.pickups) {
    if (!u.taken && rectsOverlap(box, { x: u.x, y: u.y, w: u.w, h: u.h })) {
      u.taken = true;
      if (u.kind === 'corn') {
        world.score += SCORE_CORN;
        world.cornStreak += 1;
        world.bestCombo = Math.max(world.bestCombo, world.cornStreak);
        world.farmerGap = Math.min(100, world.farmerGap + FARMER_CORN_BONUS);
        world.events.push({ type: 'corn' });
      } else {
        world.score += SCORE_FEATHER;
        world.events.push({ type: 'feather' });
        addToast(world, 'GOLDEN FEATHER! +50', '#f2c14e');
      }
    }
  }

  // Toasts fade.
  for (const toast of world.toasts) toast.life -= dt;
  world.toasts = world.toasts.filter((t) => t.life > 0);

  // Escape: reach the forest gate.
  if (world.distance >= ESCAPE_DISTANCE) {
    endRun(world, true, `You made it ${ESCAPE_DISTANCE} m to the forest — no Thanksgiving dinner today!`);
  }
}

export function farmerScreenX(world) {
  // The farmer trails behind the turkey by a screen distance set by the gap,
  // but never slides off the left edge — he should always be visible, closing in.
  return Math.max(34, PLAYER_X - 90 - world.farmerGap * 1.1);
}

export function gateScreenX(world) {
  const remaining = ESCAPE_DISTANCE - world.distance;
  if (remaining > 120) return null;
  return PLAYER_X + remaining * PIXELS_PER_METRE;
}

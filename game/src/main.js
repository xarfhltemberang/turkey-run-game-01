// Gobble Dash — boot, game loop, screens and HUD. The world (world.js) holds the
// rules; art.js draws the scene; this file owns the state machine (title → play →
// over/win), the HUD, the buttons, and the frame loop.

import {
  ESCAPE_DISTANCE,
  GROUND_Y,
  SCREEN_OVER,
  SCREEN_PLAY,
  SCREEN_TITLE,
  SCREEN_WIN,
  STAGES,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createWorld, farmerScreenX, gateScreenX, resetWorld, stepWorld } from './world.js';
import {
  drawBackground,
  drawCorn,
  drawFarmer,
  drawFeather,
  drawFence,
  drawForestGate,
  drawHayBale,
  drawKnife,
  drawOven,
  drawPumpkin,
  drawTurkey,
} from './art.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

let screen = SCREEN_TITLE;
let world = createWorld((Date.now() % 2147483647) | 0);
let best = 0;
let paused = false;
let lastTime = performance.now();
let titleBob = 0;
let gobbleTimer = 0;

const START_BUTTON = { x: VIEW_WIDTH / 2 - 130, y: 398, w: 260, h: 56 };
const AGAIN_BUTTON = { x: VIEW_WIDTH / 2 - 130, y: 420, w: 260, h: 56 };

function buttonAt(x, y, b) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

function startRun() {
  resetWorld(world, (Date.now() % 2147483647) | 0);
  screen = SCREEN_PLAY;
  paused = false;
  audio.unlock();
  audio.startMusic();
  audio.gobble();
}

function backToTitle() {
  screen = SCREEN_TITLE;
  audio.stopMusic();
}

function handleEvents() {
  for (const event of world.events) {
    if (event.type === 'jump') audio.jump();
    else if (event.type === 'corn') audio.corn();
    else if (event.type === 'feather') audio.feather();
    else if (event.type === 'hit') audio.thud();
    else if (event.type === 'knifeThunk') audio.knifeThunk();
    else if (event.type === 'hide') audio.hide();
    else if (event.type === 'stage') audio.stageClear();
    else if (event.type === 'caught') {
      audio.stopMusic();
      audio.caught();
    } else if (event.type === 'win') {
      audio.stopMusic();
      audio.win();
    }
  }
}

function update(dt) {
  titleBob += dt;
  gobbleTimer -= dt;

  // Global keys.
  if (input.wasPressed('KeyM')) {
    audio.toggleMute();
  }

  if (screen === SCREEN_TITLE) {
    if (input.wasPressed('Enter', 'Space')) startRun();
    for (const click of input.takeClicks()) {
      if (buttonAt(click.x, click.y, START_BUTTON)) startRun();
    }
    if (gobbleTimer <= 0) {
      gobbleTimer = 3.5;
      audio.gobble();
    }
    return;
  }

  if (screen === SCREEN_PLAY) {
    if (input.wasPressed('KeyP')) {
      paused = !paused;
      if (paused) audio.stopMusic();
      else audio.startMusic();
    }
    if (!paused) {
      const jump = input.wasPressed('Space', 'ArrowUp', 'KeyW') || input.takeClicks().length > 0;
      stepWorld(world, dt, { jump, duck: input.duckHeld });
      handleEvents();
      if (world.over) {
        screen = world.escaped ? SCREEN_WIN : SCREEN_OVER;
        best = Math.max(best, Math.floor(world.score));
      }
    }
    return;
  }

  // End screens.
  if (input.wasPressed('KeyR', 'Enter', 'Space')) startRun();
  if (input.wasPressed('Escape')) backToTitle();
  for (const click of input.takeClicks()) {
    if (buttonAt(click.x, click.y, AGAIN_BUTTON)) startRun();
  }
}

// ---------------------------------------------------------------- drawing

function roundRect(x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawButton(b, label, hover) {
  ctx.fillStyle = hover ? '#e8a33d' : '#d97b2b';
  roundRect(b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  ctx.strokeStyle = '#7b241c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, b.x + b.w / 2, b.y + b.h / 2 + 1);
}

function drawTitle() {
  drawBackground(ctx, 0, titleBob * 30, titleBob);
  // A sleepy farm scene behind the title: the farmer chasing the turkey.
  drawHayBale(ctx, 120, GROUND_Y, 1.4);
  drawTurkey(ctx, 800, GROUND_Y - 57, 1.5, titleBob * 6, false, false, false);
  drawFarmer(ctx, 250, GROUND_Y - 40, 1.15, titleBob * 6, false);

  ctx.fillStyle = 'rgba(40, 20, 5, 0.45)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';

  ctx.fillStyle = '#f2c14e';
  ctx.font = 'bold 76px Georgia, serif';
  ctx.strokeStyle = '#7b241c';
  ctx.lineWidth = 8;
  ctx.strokeText('GOBBLE DASH', VIEW_WIDTH / 2, 130);
  ctx.fillText('GOBBLE DASH', VIEW_WIDTH / 2, 130);

  ctx.fillStyle = '#fff8e6';
  ctx.font = 'italic 28px Georgia, serif';
  ctx.fillText('The Great Turkey Escape', VIEW_WIDTH / 2, 172);

  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Thanksgiving is coming. The farmer wants you for dinner.', VIEW_WIDTH / 2, 224);
  ctx.fillText('Outrun him 1000 m to the forest — dodge the oven and the carving knife,', VIEW_WIDTH / 2, 252);
  ctx.fillText('grab corn, and hide in the hay when he gets too close!', VIEW_WIDTH / 2, 280);

  ctx.font = 'bold 18px Georgia, serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('SPACE / CLICK — jump      DOWN — duck & hide in hay      P — pause      M — mute', VIEW_WIDTH / 2, 330);
  ctx.font = '17px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText('Fences and pumpkins: jump them. The oven: jump it too, it is HOT.', VIEW_WIDTH / 2, 360);
  ctx.fillText('Falling knives: keep moving. Golden feathers are worth 50.', VIEW_WIDTH / 2, 384);

  const hover = buttonAt(input.mouse.x, input.mouse.y, START_BUTTON);
  drawButton(START_BUTTON, 'START THE ESCAPE', hover);

  if (best > 0) {
    ctx.fillStyle = '#f2c14e';
    ctx.font = 'bold 18px Georgia, serif';
    ctx.fillText(`Best score: ${best}`, VIEW_WIDTH / 2, 490);
  }
  ctx.fillStyle = '#fff8e6';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('An original game — art, sound and music made in code. No turkeys were harmed.', VIEW_WIDTH / 2, 522);
}

function drawHud() {
  // Top bar.
  ctx.fillStyle = 'rgba(40, 20, 5, 0.55)';
  roundRect(12, 10, 250, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#fff8e6';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`SCORE ${Math.floor(world.score)}`, 26, 38);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#ffe9b0';
  ctx.fillText(`BEST ${best}`, 26, 62);

  // Distance progress: farmyard → barn → kitchen → forest.
  const barX = 290;
  const barW = 380;
  ctx.fillStyle = 'rgba(40, 20, 5, 0.55)';
  roundRect(barX - 8, 10, barW + 16, 64, 10);
  ctx.fill();
  const progress = Math.min(1, world.distance / ESCAPE_DISTANCE);
  ctx.fillStyle = '#3d2b18';
  roundRect(barX, 30, barW, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ddc8a';
  if (progress > 0) {
    roundRect(barX, 30, Math.max(14, barW * progress), 14, 7);
    ctx.fill();
  }
  ctx.fillStyle = '#fff8e6';
  ctx.font = 'bold 17px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${STAGES[world.stage].name}  •  ${Math.floor(world.distance)} / ${ESCAPE_DISTANCE} m`, barX + barW / 2, 24);
  ctx.textAlign = 'left';

  // Lives as hearts.
  ctx.fillStyle = 'rgba(40, 20, 5, 0.55)';
  roundRect(700, 10, 120, 64, 10);
  ctx.fill();
  ctx.font = '26px Georgia, serif';
  ctx.textAlign = 'center';
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < world.lives ? '#e74c3c' : 'rgba(255,255,255,0.25)';
    ctx.fillText('♥', 730 + i * 32, 52);
  }
  ctx.textAlign = 'left';

  // Farmer proximity: how close he is behind you.
  const fx = 838;
  ctx.fillStyle = 'rgba(40, 20, 5, 0.55)';
  roundRect(fx, 10, 110, 64, 10);
  ctx.fill();
  ctx.fillStyle = '#ffb3a0';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMER', fx + 55, 28);
  ctx.fillStyle = '#3d2b18';
  roundRect(fx + 12, 36, 86, 12, 6);
  ctx.fill();
  const gapFrac = world.farmerGap / 100;
  ctx.fillStyle = gapFrac > 0.5 ? '#7ddc8a' : gapFrac > 0.25 ? '#f2c14e' : '#e74c3c';
  if (gapFrac > 0) {
    roundRect(fx + 12, 36, Math.max(12, 86 * gapFrac), 12, 6);
    ctx.fill();
  }
  ctx.fillStyle = '#fff8e6';
  ctx.font = '12px Georgia, serif';
  ctx.fillText(gapFrac > 0.5 ? 'far behind' : gapFrac > 0.25 ? 'gaining!' : 'TOO CLOSE!', fx + 55, 64);
  ctx.textAlign = 'left';

  // Toasts.
  ctx.textAlign = 'center';
  let ty = 120;
  for (const toast of world.toasts) {
    ctx.globalAlpha = Math.min(1, toast.life / 0.6);
    ctx.fillStyle = toast.color;
    ctx.font = 'bold 26px Georgia, serif';
    ctx.strokeStyle = 'rgba(40,20,5,0.8)';
    ctx.lineWidth = 5;
    ctx.strokeText(toast.text, VIEW_WIDTH / 2, ty);
    ctx.fillText(toast.text, VIEW_WIDTH / 2, ty);
    ctx.globalAlpha = 1;
    ty += 34;
  }
  ctx.textAlign = 'left';

  if (paused) {
    ctx.fillStyle = 'rgba(40, 20, 5, 0.55)';
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fff8e6';
    ctx.font = 'bold 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('PAUSED', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 - 10);
    ctx.font = '20px Georgia, serif';
    ctx.fillText('Press P to keep running', VIEW_WIDTH / 2, VIEW_HEIGHT / 2 + 30);
    ctx.textAlign = 'left';
  }
}

function drawPlay() {
  drawBackground(ctx, world.stage, world.scrollX, world.time);

  // Forest gate when close to escaping.
  const gateX = gateScreenX(world);
  if (gateX !== null) drawForestGate(ctx, gateX, world.time);

  // Pickups.
  for (const u of world.pickups) {
    if (u.kind === 'corn') drawCorn(ctx, u.x + 11, u.y + 14, 1, Math.sin(world.time * 4 + u.x) * 2);
    else drawFeather(ctx, u.x + 12, u.y + 16, 1, world.time);
  }

  // Obstacles.
  for (const o of world.obstacles) {
    if (o.kind === 'fence') drawFence(ctx, o.x + o.w / 2, GROUND_Y, 1);
    else if (o.kind === 'pumpkin') drawPumpkin(ctx, o.x + o.w / 2, GROUND_Y, 1);
    else if (o.kind === 'oven') drawOven(ctx, o.x + o.w / 2, GROUND_Y, 1, world.time);
    else if (o.kind === 'knife') drawKnife(ctx, o.x + o.w / 2, GROUND_Y - 2, 1, 0.35);
    else if (o.kind === 'hay') drawHayBale(ctx, o.x + o.w / 2, GROUND_Y, 1);
  }

  // Falling knives, blade-down, with their warning shadow.
  for (const k of world.knivesFalling) {
    const alpha = 0.25 + 0.45 * (k.t / 0.9);
    ctx.fillStyle = `rgba(200, 30, 20, ${alpha})`;
    ctx.beginPath();
    ctx.ellipse(k.x + k.size.w / 2, GROUND_Y - 2, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(200, 30, 20, ${alpha})`;
    ctx.font = 'bold 18px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', k.x + k.size.w / 2, GROUND_Y - 46);
    ctx.textAlign = 'left';
    drawKnife(ctx, k.x + k.size.w / 2, k.y, 1, Math.PI);
  }

  // Farmer behind, turkey ahead.
  drawFarmer(ctx, farmerScreenX(world), GROUND_Y - 35, 1.05, world.runPhase * 1.4, world.farmerSearching);
  const p = world.player;
  drawTurkey(ctx, p.x + 28, p.y + 24 + (p.ducking ? 12 : 0), 1, world.runPhase, p.ducking, world.time < world.invulnerableUntil, world.hidden);

  drawHud();
}

function drawEnd(won) {
  drawBackground(ctx, won ? 0 : world.stage, world.scrollX, world.time);
  ctx.fillStyle = 'rgba(40, 20, 5, 0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Card.
  ctx.fillStyle = '#fff8e6';
  roundRect(180, 74, 600, 330, 16);
  ctx.fill();
  ctx.strokeStyle = '#7b241c';
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.fillStyle = won ? '#2e7d32' : '#b03a2e';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText(won ? 'ESCAPED!' : 'CAUGHT!', VIEW_WIDTH / 2, 140);
  ctx.fillStyle = '#3d2b18';
  ctx.font = '20px Georgia, serif';
  ctx.fillText(world.overReason, VIEW_WIDTH / 2, 182);

  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillStyle = '#7b241c';
  ctx.fillText(`FINAL SCORE  ${Math.floor(world.score)}`, VIEW_WIDTH / 2, 232);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#3d2b18';
  ctx.fillText(
    `Distance ${Math.floor(world.distance)} m  •  Best corn streak ${world.bestCombo}  •  Stage ${STAGES[world.stage].name}`,
    VIEW_WIDTH / 2,
    264,
  );
  ctx.fillText(won ? 'The forest is safe. Happy Thanksgiving, turkey!' : 'The farmer is already sharpening the knife…', VIEW_WIDTH / 2, 292);
  ctx.font = '16px Georgia, serif';
  ctx.fillStyle = '#8a6d3b';
  ctx.fillText('Best score this session: ' + best, VIEW_WIDTH / 2, 322);
  ctx.fillText('Press R or click below to run again', VIEW_WIDTH / 2, 348);
  ctx.textAlign = 'left';

  const hover = buttonAt(input.mouse.x, input.mouse.y, AGAIN_BUTTON);
  drawButton(AGAIN_BUTTON, won ? 'RUN AGAIN' : 'TRY AGAIN', hover);
}

function draw() {
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (screen === SCREEN_TITLE) drawTitle();
  else if (screen === SCREEN_PLAY) drawPlay();
  else drawEnd(screen === SCREEN_WIN);
  input.endFrame();
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(frame);
}

// Screenshot staging: ?shot=title|play|kitchen|end&seed=N renders a deterministic
// scene from the real game code (the same autopilot a player would use).
const params = new URLSearchParams(location.search);
const shotName = params.get('shot');
if (shotName) {
  const seed = Number(params.get('seed') || '7');
  const staged = stageShot(shotName, world, seed);
  screen = staged.screen;
  best = staged.best;
  draw();
} else {
  requestAnimationFrame(frame);
}

// Exposed for the playtest driver: the live game state, read-only.
window.__gobbleDash = {
  get screen() {
    return screen;
  },
  get state() {
    return {
      screen,
      score: Math.floor(world.score),
      distance: Math.floor(world.distance),
      lives: world.lives,
      stage: STAGES[world.stage].name,
      farmerGap: Math.round(world.farmerGap),
      over: world.over,
      escaped: world.escaped,
      reason: world.overReason,
      obstacles: world.obstacles.length,
      paused,
      // Debug surface for the playtest driver: nearest hazard ahead of the turkey.
      nearest: (() => {
        let best = null;
        for (const o of world.obstacles) {
          if (o.kind === 'hay') continue;
          const d = o.x - (world.player.x + world.player.width);
          if (d >= -10 && (best === null || d < best.d)) best = { kind: o.kind, d: Math.round(d), w: o.w, h: o.h };
        }
        return best;
      })(),
      grounded: world.player.grounded,
    };
  },
  start: startRun,
};

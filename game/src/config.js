// Gobble Dash — The Great Turkey Escape: shared tuning constants.
// One place for every number the world, the art and the screenshots agree on.

export const VIEW_WIDTH = 960;
export const VIEW_HEIGHT = 540;
export const GROUND_Y = 468;
export const PLAYER_X = 190;
export const PIXELS_PER_METRE = 25;
export const ESCAPE_DISTANCE = 1000; // metres to the forest gate

export const GRAVITY = 1250;
export const JUMP_SPEED = 750; // airtime 1.2 s, apex 225 px — long enough that a
// jump started a fair distance out still clears the fence instead of landing
// on its far edge (the first playtest's three hits in 100 m were all jumps
// started ~190 px out, which the old 1.0 s jump could never clear).
export const DUCK_HEIGHT = 34;
export const STAND_HEIGHT = 62;
export const PLAYER_WIDTH = 56;

export const STAGES = [
  // gapMin is always wider than one full jump at the stage's top speed, so
  // every obstacle is clearable on its own — no two hazards ever overlap a jump.
  { name: 'THE FARMYARD', from: 0, to: 300, speed: 250, gapMin: 400, gapMax: 620 },
  { name: 'THE BARN', from: 300, to: 650, speed: 300, gapMin: 460, gapMax: 600 },
  { name: 'THE KITCHEN', from: 650, to: 1000, speed: 350, gapMin: 580, gapMax: 660 },
];

export const FARMER_START_GAP = 70; // 0 = caught, 100 = far behind
export const FARMER_HIT_PENALTY = 22;
export const FARMER_DECAY_PER_SECOND = 0.6;
export const FARMER_CORN_BONUS = 1.5;
export const FARMER_HIDE_BONUS = 18;

export const SCORE_PER_METRE = 1;
export const SCORE_CORN = 10;
export const SCORE_FEATHER = 50;
export const SCORE_STAGE_BONUS = 100;
export const SCORE_ESCAPE_BONUS = 500;

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

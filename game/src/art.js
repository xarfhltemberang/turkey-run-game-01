// Every picture in Gobble Dash is drawn here in code — no image files, no copied
// art. A plump brown turkey with a fanned tail, a red-faced farmer in overalls,
// a glowing kitchen oven, a carving knife, and three autumn backdrops (farmyard,
// barn, kitchen) plus the forest gate the turkey runs toward.

import { GROUND_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

// ---------------------------------------------------------------- the turkey

export function drawTurkey(ctx, x, y, scale, runPhase, ducking, invulnerable, hidden) {
  if (hidden) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (invulnerable && Math.floor(performance.now() / 90) % 2 === 0) ctx.globalAlpha = 0.35;
  const legSwing = Math.sin(runPhase) * (ducking ? 2 : 7);
  const bob = ducking ? 0 : Math.abs(Math.sin(runPhase)) * -3;

  // Fanned tail feathers behind the body.
  const tailColors = ['#b4551d', '#d97b2b', '#8a3b12', '#e09a3e', '#b4551d'];
  for (let i = 0; i < 5; i++) {
    const angle = -Math.PI / 2 + (i - 2) * 0.34;
    ctx.save();
    ctx.translate(-14, -8 + bob);
    ctx.rotate(angle + Math.PI / 2);
    ctx.fillStyle = tailColors[i];
    ctx.beginPath();
    ctx.ellipse(0, -20, 7, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2c14e';
    ctx.beginPath();
    ctx.ellipse(0, -34, 3.5, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs.
  ctx.strokeStyle = '#e8a33d';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, 26 + bob);
  ctx.lineTo(-4 + legSwing, 38);
  ctx.moveTo(6, 26 + bob);
  ctx.lineTo(6 - legSwing, 38);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#7a4a21';
  ellipse(ctx, 0, 4 + bob, 26, 24);
  ctx.fillStyle = '#8f5a2b';
  ellipse(ctx, 2, 8 + bob, 20, 18);
  // Wing.
  ctx.fillStyle = '#5d3413';
  ctx.beginPath();
  ctx.ellipse(-2, 2 + bob, 15, 11, -0.5 + Math.sin(runPhase) * 0.12, 0, Math.PI * 2);
  ctx.fill();

  if (ducking) {
    // Low crouch: head tucked, body flattened.
    ctx.fillStyle = '#7a4a21';
    ellipse(ctx, 0, 12 + bob, 28, 14);
    ctx.fillStyle = '#c94f32';
    ellipse(ctx, 20, 4 + bob, 7, 5);
  } else {
    // Neck and head.
    ctx.fillStyle = '#c98a4b';
    ctx.beginPath();
    ctx.ellipse(20, -16 + bob, 6, 14, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a05b';
    circle(ctx, 24, -30 + bob, 10);
    // Beak.
    ctx.fillStyle = '#e8a33d';
    ctx.beginPath();
    ctx.moveTo(32, -32 + bob);
    ctx.lineTo(42, -28 + bob);
    ctx.lineTo(32, -25 + bob);
    ctx.closePath();
    ctx.fill();
    // Wattle.
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(30, -22 + bob, 3, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();
    // Eye.
    ctx.fillStyle = '#1c1c1c';
    circle(ctx, 27, -33 + bob, 2.2);
    ctx.fillStyle = '#ffffff';
    circle(ctx, 28, -34 + bob, 0.9);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- the farmer

export function drawFarmer(ctx, x, y, scale, runPhase, searching) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  const legSwing = Math.sin(runPhase) * 9;
  const armSwing = Math.sin(runPhase) * 6;

  // Legs (overalls).
  ctx.strokeStyle = '#2f5d8a';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-3, 10);
  ctx.lineTo(-3 + legSwing, 34);
  ctx.moveTo(5, 10);
  ctx.lineTo(5 - legSwing, 34);
  ctx.stroke();
  // Boots.
  ctx.fillStyle = '#4a2f18';
  ellipse(ctx, -3 + legSwing, 35, 7, 4);
  ellipse(ctx, 5 - legSwing, 35, 7, 4);

  // Body: red plaid shirt under blue overalls.
  ctx.fillStyle = '#b03a2e';
  ellipse(ctx, 0, -6, 17, 20);
  ctx.fillStyle = '#2f5d8a';
  ctx.fillRect(-13, -4, 26, 18);
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-4, -4, 3, 18);
  ctx.fillRect(2, -4, 3, 18);

  // Arms reaching forward, one holding a pitchfork.
  ctx.strokeStyle = '#b03a2e';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(10, -14);
  ctx.lineTo(24, -6 + armSwing);
  ctx.moveTo(-10, -14);
  ctx.lineTo(-20, -4 - armSwing);
  ctx.stroke();
  // Pitchfork.
  ctx.strokeStyle = '#8a6d3b';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(24, -22 + armSwing);
  ctx.lineTo(30, 6 + armSwing);
  ctx.stroke();
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 2;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(24 + i * 4, -22 + armSwing);
    ctx.lineTo(26 + i * 4, -30 + armSwing);
    ctx.stroke();
  }

  // Head with straw hat.
  ctx.fillStyle = '#e8b88a';
  circle(ctx, 2, -32, 11);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(2, -40, 17, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath();
  ctx.ellipse(2, -44, 10, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  // Angry eyes and moustache.
  ctx.strokeStyle = '#1c1c1c';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-3, -34);
  ctx.lineTo(1, -32);
  ctx.moveTo(9, -34);
  ctx.lineTo(5, -32);
  ctx.stroke();
  ctx.fillStyle = '#7a4a21';
  ctx.beginPath();
  ctx.ellipse(4, -26, 6, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  if (searching) {
    // A "?" of confusion while the turkey hides.
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 20px Georgia, serif';
    ctx.fillText('?', 16, -52);
  }
  ctx.restore();
}

// ---------------------------------------------------------------- hazards & pickups

export function drawFence(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8a6d3b';
  ctx.fillRect(-26, -34, 6, 34);
  ctx.fillRect(20, -34, 6, 34);
  ctx.fillRect(-30, -30, 60, 6);
  ctx.fillRect(-30, -14, 60, 6);
  ctx.fillStyle = '#a8844a';
  ctx.fillRect(-30, -30, 60, 2);
  ctx.restore();
}

export function drawPumpkin(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d35400';
  ellipse(ctx, 0, -12, 24, 16);
  ctx.fillStyle = '#e67e22';
  ellipse(ctx, -10, -12, 8, 15);
  ellipse(ctx, 10, -12, 8, 15);
  ctx.fillStyle = '#27ae60';
  ctx.fillRect(-2, -32, 5, 8);
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath();
  ctx.moveTo(-12, -16);
  ctx.lineTo(-6, -10);
  ctx.lineTo(-12, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -16);
  ctx.lineTo(6, -10);
  ctx.lineTo(12, -6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawOven(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  // Body.
  ctx.fillStyle = '#5b5b66';
  ctx.fillRect(-44, -64, 88, 64);
  ctx.fillStyle = '#3d3d46';
  ctx.fillRect(-44, -64, 88, 10);
  // Glowing door.
  const glow = 0.55 + Math.sin(t * 6) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(90 + glow * 80)}, 20, ${0.55 + glow * 0.35})`;
  ctx.fillRect(-30, -48, 60, 34);
  ctx.fillStyle = '#2b2b31';
  ctx.fillRect(-30, -48, 60, 5);
  // Door handle + knobs.
  ctx.fillStyle = '#c0c0c0';
  ctx.fillRect(-30, -56, 60, 4);
  circle(ctx, -34, -58, 3);
  circle(ctx, 34, -58, 3);
  // Heat shimmer: rising wavy lines.
  ctx.strokeStyle = 'rgba(255, 160, 60, 0.7)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const ox = -24 + i * 24;
    ctx.beginPath();
    for (let yy = 0; yy <= 26; yy += 4) {
      const xx = ox + Math.sin((yy + t * 90 + i * 20) * 0.25) * 4;
      if (yy === 0) ctx.moveTo(xx, -70 - yy);
      else ctx.lineTo(xx, -70 - yy);
    }
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKnife(ctx, x, y, scale, angle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.scale(scale, scale);
  // Handle.
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(-8, 0, 16, 26);
  ctx.fillStyle = '#2f1d0e';
  circle(ctx, 0, 6, 2);
  circle(ctx, 0, 18, 2);
  // Blade.
  ctx.fillStyle = '#dfe3e8';
  ctx.beginPath();
  ctx.moveTo(-9, -2);
  ctx.lineTo(9, -2);
  ctx.lineTo(6, -52);
  ctx.quadraticCurveTo(0, -62, -9, -52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#b9bfc7';
  ctx.beginPath();
  ctx.moveTo(-9, -2);
  ctx.lineTo(-2, -2);
  ctx.lineTo(-4, -52);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawHayBale(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#d9a441';
  ellipse(ctx, 0, -18, 30, 20);
  ctx.strokeStyle = '#b8862e';
  ctx.lineWidth = 2;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, -18, 30, 20, 0, -0.9 + i * 0.45, -0.5 + i * 0.45);
    ctx.stroke();
  }
  ctx.fillStyle = '#f2c14e';
  ellipse(ctx, 0, -20, 26, 15);
  ctx.restore();
}

export function drawCorn(ctx, x, y, scale, bob) {
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 9, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8a33d';
  for (let r = -1; r <= 1; r++) {
    for (let c = -1; c <= 1; c++) {
      circle(ctx, c * 5, r * 7, 1.6);
    }
  }
  ctx.fillStyle = '#27ae60';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-14, 18);
  ctx.lineTo(-2, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawFeather(ctx, x, y, scale, t) {
  ctx.save();
  ctx.translate(x, y + Math.sin(t * 3) * 5);
  ctx.rotate(Math.sin(t * 2) * 0.2);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#f2c14e';
  ctx.beginPath();
  ctx.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d97b2b';
  ctx.beginPath();
  ctx.ellipse(0, -4, 4, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a3b12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 14);
  ctx.lineTo(0, -16);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------- backdrops

function drawCloud(ctx, x, y, scale, color) {
  ctx.fillStyle = color;
  circle(ctx, x, y, 18 * scale);
  circle(ctx, x + 20 * scale, y + 4 * scale, 14 * scale);
  circle(ctx, x - 20 * scale, y + 5 * scale, 13 * scale);
}

function drawHills(ctx, scrollX, baseY, color, amp, speed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, baseY);
  for (let x = 0; x <= VIEW_WIDTH; x += 8) {
    const wx = x + scrollX * speed;
    ctx.lineTo(x, baseY - 30 - Math.sin(wx * 0.004) * amp - Math.sin(wx * 0.011) * amp * 0.4);
  }
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT);
  ctx.lineTo(0, VIEW_HEIGHT);
  ctx.closePath();
  ctx.fill();
}

function drawFarmhouse(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#a93226';
  ctx.fillRect(-46, -40, 92, 40);
  ctx.fillStyle = '#7b241c';
  ctx.beginPath();
  ctx.moveTo(-54, -40);
  ctx.lineTo(0, -72);
  ctx.lineTo(54, -40);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-10, -18, 20, 18);
  ctx.fillStyle = '#5b2d0e';
  ctx.fillRect(-12, -18, 4, 18);
  ctx.fillRect(8, -18, 4, 18);
  ctx.fillStyle = '#fdf2d5';
  ctx.fillRect(-38, -30, 14, 14);
  ctx.fillRect(24, -30, 14, 14);
  ctx.restore();
}

function drawBarn(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#8e2f22';
  ctx.beginPath();
  ctx.moveTo(-60, 0);
  ctx.lineTo(-60, -50);
  ctx.lineTo(0, -84);
  ctx.lineTo(60, -50);
  ctx.lineTo(60, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#fdf2d5';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-60, -50);
  ctx.lineTo(0, -84);
  ctx.lineTo(60, -50);
  ctx.stroke();
  ctx.fillStyle = '#5b1d14';
  ctx.fillRect(-22, -34, 44, 34);
  ctx.strokeStyle = '#fdf2d5';
  ctx.beginPath();
  ctx.moveTo(-22, -34);
  ctx.lineTo(22, 0);
  ctx.moveTo(22, -34);
  ctx.lineTo(-22, 0);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-8, -66, 16, 12);
  ctx.restore();
}

function drawTree(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(-5, -30, 10, 30);
  ctx.fillStyle = color;
  circle(ctx, 0, -44, 22);
  circle(ctx, -16, -32, 15);
  circle(ctx, 16, -32, 15);
  ctx.restore();
}

export function drawBackground(ctx, stageIndex, scrollX, t) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  if (stageIndex === 2) {
    // Kitchen interior: warm walls, checkered floor, window with autumn light.
    sky.addColorStop(0, '#e8b04b');
    sky.addColorStop(0.6, '#d98a3d');
    sky.addColorStop(1, '#b8642a');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    ctx.fillStyle = '#fdf2d5';
    ctx.fillRect(60, 60, 170, 150);
    ctx.fillStyle = '#f2c14e';
    ctx.fillRect(145, 60, 6, 150);
    ctx.fillRect(60, 130, 170, 6);
    ctx.fillStyle = '#7a4a21';
    ctx.fillRect(52, 52, 186, 8);
    ctx.fillRect(52, 202, 186, 8);
    ctx.fillRect(52, 52, 8, 158);
    ctx.fillRect(230, 52, 8, 158);
    // Hanging pots and a shelf.
    ctx.fillStyle = '#5b5b66';
    ctx.fillRect(560, 70, 300, 10);
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = '#3d3d46';
      ctx.beginPath();
      ctx.arc(600 + i * 70, 96, 16, 0, Math.PI, false);
      ctx.fill();
    }
    ctx.fillStyle = '#8a6d3b';
    ctx.fillRect(700, 210, 180, 10);
    ctx.fillStyle = '#c0392b';
    circle(ctx, 730, 196, 10);
    ctx.fillStyle = '#e67e22';
    circle(ctx, 770, 198, 9);
    ctx.fillStyle = '#27ae60';
    circle(ctx, 810, 196, 10);
  } else {
    // Outdoor sky.
    if (stageIndex === 0) {
      sky.addColorStop(0, '#7ec8e3');
      sky.addColorStop(0.55, '#cfeef7');
      sky.addColorStop(1, '#f7e3b0');
    } else {
      sky.addColorStop(0, '#e8a34c');
      sky.addColorStop(0.55, '#f2c98a');
      sky.addColorStop(1, '#e8b04b');
    }
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
    // Sun and clouds.
    ctx.fillStyle = '#f7d774';
    circle(ctx, 830, 80, 34);
    ctx.fillStyle = 'rgba(255, 240, 180, 0.5)';
    circle(ctx, 830, 80, 48);
    drawCloud(ctx, 150 - (scrollX * 0.05) % 1200, 70, 1, 'rgba(255,255,255,0.85)');
    drawCloud(ctx, 480 - (scrollX * 0.05) % 1200, 110, 0.8, 'rgba(255,255,255,0.7)');
    drawCloud(ctx, 760 - (scrollX * 0.05) % 1200, 55, 1.1, 'rgba(255,255,255,0.8)');
    drawHills(ctx, scrollX, GROUND_Y + 6, stageIndex === 0 ? '#8fbf6a' : '#c98a4b', 26, 0.3);
    drawHills(ctx, scrollX, GROUND_Y + 6, stageIndex === 0 ? '#6da34f' : '#a8642f', 18, 0.55);
    // Buildings and trees drifting past.
    const spacing = 520;
    const offset = -(scrollX * 0.55) % spacing;
    for (let i = -1; i < 4; i++) {
      const bx = offset + i * spacing + 260;
      if (stageIndex === 0) drawFarmhouse(ctx, bx, GROUND_Y + 4, 1);
      else drawBarn(ctx, bx, GROUND_Y + 4, 1.1);
      drawTree(ctx, bx + 150, GROUND_Y + 4, 1, stageIndex === 0 ? '#c96a1e' : '#a8430f');
    }
  }

  // Ground.
  if (stageIndex === 2) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
    ctx.fillStyle = '#a8743a';
    for (let x = 0; x < VIEW_WIDTH; x += 64) {
      ctx.fillRect(x, GROUND_Y, 32, VIEW_HEIGHT - GROUND_Y);
    }
  } else {
    ctx.fillStyle = stageIndex === 0 ? '#7a9e4d' : '#b98a4a';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, VIEW_HEIGHT - GROUND_Y);
    ctx.fillStyle = stageIndex === 0 ? '#6b8f42' : '#a87a3e';
    ctx.fillRect(0, GROUND_Y, VIEW_WIDTH, 6);
    // Tufts of grass / straw.
    ctx.strokeStyle = stageIndex === 0 ? '#5d7f38' : '#8a6d3b';
    ctx.lineWidth = 2;
    for (let x = 0; x < VIEW_WIDTH; x += 46) {
      const wx = x - (scrollX % 46);
      ctx.beginPath();
      ctx.moveTo(wx, GROUND_Y + 26);
      ctx.lineTo(wx - 4, GROUND_Y + 16);
      ctx.moveTo(wx + 6, GROUND_Y + 26);
      ctx.lineTo(wx + 10, GROUND_Y + 17);
      ctx.stroke();
    }
  }
}

export function drawForestGate(ctx, x, t) {
  ctx.save();
  ctx.translate(x, GROUND_Y);
  // Two tall pines and a "FREEDOM!" banner arch.
  drawTree(ctx, -40, 0, 2.2, '#2e7d32');
  drawTree(ctx, 40, 0, 2.2, '#388e3c');
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-40, -120);
  ctx.lineTo(40, -120);
  ctx.stroke();
  ctx.fillStyle = '#f2c14e';
  ctx.fillRect(-70, -148, 140, 30);
  ctx.fillStyle = '#7b241c';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('FREEDOM!', 0, -126);
  ctx.restore();
}

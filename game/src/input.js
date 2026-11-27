// Keyboard + mouse input for Gobble Dash. The game reads this once per frame:
// held keys, pressed-this-frame edges, and mouse clicks (with canvas coordinates).
// Space / ArrowUp / W jump, ArrowDown / S duck or hide, Enter / R start and restart,
// P pauses, M mutes. Clicking the canvas also jumps; on-screen buttons are hit-tested
// by the caller through the click list.

export function createInput(canvas) {
  const keys = new Set();
  const pressed = new Set();
  const clicks = [];
  let mouseX = 0;
  let mouseY = 0;

  function canvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / rect.width) * canvas.width,
      y: ((clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  window.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.code)) {
      event.preventDefault();
    }
    if (!event.repeat) pressed.add(event.code);
    keys.add(event.code);
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('pointerdown', (event) => {
    const p = canvasPoint(event.clientX, event.clientY);
    mouseX = p.x;
    mouseY = p.y;
    clicks.push({ x: p.x, y: p.y, at: performance.now() });
  });
  canvas.addEventListener('pointermove', (event) => {
    const p = canvasPoint(event.clientX, event.clientY);
    mouseX = p.x;
    mouseY = p.y;
  });

  return {
    get mouse() {
      return { x: mouseX, y: mouseY };
    },
    held(code) {
      return keys.has(code);
    },
    get jumpHeld() {
      return keys.has('Space') || keys.has('ArrowUp') || keys.has('KeyW');
    },
    get duckHeld() {
      return keys.has('ArrowDown') || keys.has('KeyS');
    },
    wasPressed(...codes) {
      return codes.some((c) => pressed.has(c));
    },
    takeClicks() {
      const out = clicks.splice(0, clicks.length);
      return out;
    },
    endFrame() {
      pressed.clear();
    },
  };
}

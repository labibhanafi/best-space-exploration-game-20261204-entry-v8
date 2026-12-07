// input.js — keyboard and mouse for the Folio: held keys for the helm,
// one-shot key presses for the verbs, and click points the renderer
// hit-tests against the buttons it drew (choices, verbs, dock services,
// save slots).

export function createInput(canvas) {
  const held = new Set();
  const pressed = [];
  const clicks = [];
  let pointer = null;

  const keyName = (event) => {
    if (event.key === ' ') return 'space';
    return event.key.length === 1 ? event.key.toLowerCase() : event.key;
  };

  window.addEventListener('keydown', (event) => {
    const name = keyName(event);
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    if (!event.repeat) pressed.push(name);
    held.add(name);
  });
  window.addEventListener('keyup', (event) => held.delete(keyName(event)));

  canvas.addEventListener('pointermove', (event) => {
    const rect = canvas.getBoundingClientRect();
    pointer = {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  });
  canvas.addEventListener('pointerdown', (event) => {
    const rect = canvas.getBoundingClientRect();
    clicks.push({
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    });
  });

  return {
    held,
    pointer: () => pointer,
    takePressed() {
      const out = pressed.slice();
      pressed.length = 0;
      return out;
    },
    takeClicks() {
      const out = clicks.slice();
      clicks.length = 0;
      return out;
    },
  };
}

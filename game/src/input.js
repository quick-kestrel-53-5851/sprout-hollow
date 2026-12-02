// Sprout Hollow — mouse and keyboard input. Turns screen positions into game actions.

export function createInput(canvas, handlers) {
  const input = {
    mouse: { x: 0, y: 0, inside: false },
    hoverPlot: -1,
    hoverButton: null,
  };

  function pos(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = pos(event);
    input.mouse.x = p.x;
    input.mouse.y = p.y;
    input.mouse.inside = true;
    handlers.onMove(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => { input.mouse.inside = false; });
  canvas.addEventListener('click', (event) => {
    const p = pos(event);
    handlers.onClick(p.x, p.y);
  });
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === '1' || key === '2' || key === '3' || key === '4') handlers.onSeed(key);
    else if (key === 'h') handlers.onTool('hand');
    else if (key === 'w') handlers.onTool('can');
    else if (key === 's') handlers.onTool('shovel');
    else if (key === ' ' || key === 'enter') { event.preventDefault(); handlers.onEndDay(); }
    else if (key === 'arrowleft' || key === 'arrowright' || key === 'arrowup' || key === 'arrowdown') {
      event.preventDefault();
      handlers.onArrow(key);
    }
  });
  return input;
}

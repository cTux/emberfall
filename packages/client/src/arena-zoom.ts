// Start at the original framing and allow 25% in either direction, in five
// wheel steps per side so a single notch makes a small adjustment.
const ARENA_ZOOM = { neutral: 100, min: 75, max: 125, step: 5 };

export function bindArenaZoom(element: HTMLCanvasElement, canZoom: () => boolean) {
  let percent = ARENA_ZOOM.neutral;
  const wheel = (event: WheelEvent) => {
    if (!canZoom() || event.deltaY === 0) {
      return;
    }

    event.preventDefault();
    percent = Math.min(
      ARENA_ZOOM.max,
      Math.max(ARENA_ZOOM.min, percent - Math.sign(event.deltaY) * ARENA_ZOOM.step),
    );
  };

  element.addEventListener('wheel', wheel, { passive: false });

  return {
    get scale() {
      return percent / ARENA_ZOOM.neutral;
    },
    dispose() {
      element.removeEventListener('wheel', wheel);
    },
  };
}

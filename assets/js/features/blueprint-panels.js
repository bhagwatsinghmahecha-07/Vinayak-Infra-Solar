// "Blueprint" panels (.bp): a spotlight that follows the pointer, or drifts on its own.
// The drift only runs while the panel is on screen, and panel sizes are cached
// (ResizeObserver) so the animation never forces the browser to re-measure the layout.
import { $$ } from '../core/dom.js';
import { prefersReducedMotion } from '../core/env.js';

export function initBlueprintPanels() {
  $$('.bp').forEach((panel) => {
    let hovering = false;
    let visible = false;
    let running = false;
    let phase = 0;
    let width = 0;
    let height = 0;

    const setSpot = (x, y) => {
      panel.style.setProperty('--mx', x + 'px');
      panel.style.setProperty('--my', y + 'px');
    };
    const follow = (event) => {
      const box = panel.getBoundingClientRect();
      hovering = true;
      setSpot(event.clientX - box.left, event.clientY - box.top);
    };

    panel.addEventListener('pointermove', follow);
    panel.addEventListener('pointerdown', follow);
    panel.addEventListener('pointerleave', () => { hovering = false; });

    function drift() {
      if (!visible) { running = false; return; }
      if (!hovering && width) {
        phase += 0.012;
        setSpot(width * (0.66 + 0.26 * Math.sin(phase)), height * (0.5 + 0.3 * Math.cos(phase * 1.3)));
      }
      requestAnimationFrame(drift);
    }

    function start() {
      if (prefersReducedMotion || running || !visible) return;
      running = true;
      requestAnimationFrame(drift);
    }

    if (!('ResizeObserver' in window) || !('IntersectionObserver' in window)) {
      const box = panel.getBoundingClientRect();
      setSpot(box.width * 0.72, box.height * 0.5);
      return;
    }

    new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      if (!phase) setSpot(width * 0.72, height * 0.5);
    }).observe(panel);

    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    }).observe(panel);
  });
}

// Decorative pointer effects: 3D tilt on cards, magnetic buttons.
import { $$ } from '../core/dom.js';
import { allowPointerEffects } from '../core/env.js';

function relativePosition(event, element) {
  const box = element.getBoundingClientRect();
  return { box, x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
}

export function initPointerEffects() {
  if (!allowPointerEffects) return;

  $$('.svc,.proj').forEach((card) => {
    card.addEventListener('pointermove', (event) => {
      const { x, y } = relativePosition(event, card);
      card.style.transform =
        `perspective(900px) rotateX(${(0.5 - y) * 7}deg) rotateY(${(x - 0.5) * 9}deg) translateY(-4px)`;
      card.style.setProperty('--gx', x * 100 + '%');
      card.style.setProperty('--gy', y * 100 + '%');
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  $$('.btn').forEach((button) => {
    button.addEventListener('pointermove', (event) => {
      const { box } = relativePosition(event, button);
      const dx = (event.clientX - box.left - box.width / 2) * 0.2;
      const dy = (event.clientY - box.top - box.height / 2) * 0.3;
      button.style.transform = `translate(${dx}px,${dy}px)`;
    });
    button.addEventListener('pointerleave', () => { button.style.transform = ''; });
  });
}

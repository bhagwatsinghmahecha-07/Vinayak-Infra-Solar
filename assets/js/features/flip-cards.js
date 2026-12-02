// Mission / vision / commitment cards: click (or tap) to flip.
import { $$ } from '../core/dom.js';

export function initFlipCards() {
  $$('.mvc').forEach((card) => {
    card.addEventListener('click', () => card.classList.toggle('on'));
  });
}

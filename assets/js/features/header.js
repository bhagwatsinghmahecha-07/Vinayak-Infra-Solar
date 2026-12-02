// Header behaviour: mobile menu toggle, hide-on-scroll-down, scroll progress bar.
import { byId, create, $ } from '../core/dom.js';

export function initHeader() {
  const header = $('header');
  const nav = byId('nav');
  const menuButton = $('.menu');
  if (!header || !nav || !menuButton) return;

  function setMenu(open) {
    nav.classList.toggle('open', open);
    document.body.classList.toggle('menu-open', open);
    menuButton.setAttribute('aria-expanded', open);
    menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menuButton.innerHTML = open ? '&#10005;' : '&#9776;';
  }
  menuButton.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  addEventListener('keydown', (event) => { if (event.key === 'Escape') setMenu(false); });
  // Leaving the phone/tablet layout (rotation, resize) must not leave the page scroll-locked.
  matchMedia('(min-width:961px)').addEventListener('change', (event) => { if (event.matches) setMenu(false); });

  const progress = create('div', 'prog');
  document.body.appendChild(progress);

  let lastY = 0;
  addEventListener(
    'scroll',
    () => {
      const y = scrollY;
      const max = document.documentElement.scrollHeight - innerHeight;
      progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
      header.classList.toggle('hide', y > lastY && y > 220 && !nav.classList.contains('open'));
      lastY = y;
    },
    { passive: true },
  );
}

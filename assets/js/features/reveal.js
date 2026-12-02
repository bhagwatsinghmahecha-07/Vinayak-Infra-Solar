// Scroll-reveal animations and animated number counters.
import { config } from '../config.js';
import { $$ } from '../core/dom.js';
import { prefersReducedMotion } from '../core/env.js';

// Elements that fade/slide in when scrolled into view.
const REVEAL_SELECTOR = [
  '.head', '.about>*', '.split>*', '.svc', '.proj', '.blog', '.award', '.stats>div',
  '.life li', '.pic', '.team', '.duo>*', '.mvc', '.contact>*', '.cpic', '.fgrid>*',
  '.bp', '.ocard', '.omap',
].join(',');

function animateCount(element) {
  const target = Number(element.dataset.count);
  const suffix = element.dataset.suffix || '';
  if (prefersReducedMotion) {
    element.textContent = target + suffix;
    return;
  }
  let start = null;
  function frame(timestamp) {
    start = start || timestamp;
    const t = Math.min((timestamp - start) / config.timing.counterDuration, 1);
    element.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix;
    if (t < 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

export function initReveal() {
  const items = $$(REVEAL_SELECTOR);
  const counters = $$('[data-count]');

  // Read every position first, then write, so the browser lays out only once.
  const viewportHeight = innerHeight;
  const aboveTheFold = items.map((element) => element.getBoundingClientRect().top < viewportHeight * 0.9);
  items.forEach((element, index) => {
    if (aboveTheFold[index]) return; // already visible on load: leave it alone
    element.setAttribute('data-r', '');
    const position = Array.prototype.indexOf.call(element.parentNode.children, element);
    element.style.transitionDelay = (position % 6) * 40 + 'ms';
  });

  if (!('IntersectionObserver' in window)) {
    items.forEach((element) => element.classList.add('in'));
    counters.forEach(animateCount);
    return;
  }

  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const element = entry.target;
        element.classList.add('in');
        revealObserver.unobserve(element);
        setTimeout(() => { element.style.transitionDelay = ''; }, config.timing.revealClearDelay);
      });
    },
    { threshold: 0.12 },
  );
  items.forEach((element, index) => { if (!aboveTheFold[index]) revealObserver.observe(element); });

  const counterObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      animateCount(entry.target);
      counterObserver.unobserve(entry.target);
    });
  });
  counters.forEach((element) => counterObserver.observe(element));
}

// Home page hero: animated headline words and auto-advancing slides with dots.
import { config } from '../config.js';
import { $$, byId, create } from '../core/dom.js';
import { prefersReducedMotion } from '../core/env.js';

/** Wrap each word of a headline in spans so CSS can animate them in. */
function splitHeadlineWords(heading) {
  const words = heading.textContent.split(' ');
  heading.textContent = '';
  words.forEach((word, index) => {
    const outer = create('span', 'w');
    const inner = create('span');
    inner.style.setProperty('--i', index);
    inner.textContent = word;
    outer.appendChild(inner);
    heading.appendChild(outer);
    if (index < words.length - 1) heading.appendChild(document.createTextNode(' '));
  });
}

export function initHeroSlider() {
  $$('.slide h1,.slide h2').forEach(splitHeadlineWords);

  const slides = $$('.slide');
  const dots = byId('dots');
  if (!slides.length || !dots) return;

  let current = 0;
  let timer;

  function show(index) {
    current = index;
    slides.forEach((slide, i) => {
      slide.classList.toggle('on', i === index);
      dots.children[i].classList.toggle('on', i === index);
    });
  }

  function restartTimer() {
    clearInterval(timer);
    if (!prefersReducedMotion) {
      timer = setInterval(() => show((current + 1) % slides.length), config.timing.slideInterval);
    }
  }

  slides.forEach((_, index) => {
    const dot = create('button');
    dot.setAttribute('aria-label', `Show slide ${index + 1}`);
    dot.addEventListener('click', () => {
      show(index);
      restartTimer();
    });
    dots.appendChild(dot);
  });

  show(0);
  restartTimer();

  // Slides after the first are lazy images in hidden slides. Once the page is idle, fetch them
  // so the next slide never appears empty.
  const warm = () => slides.forEach((slide) => {
    const image = slide.querySelector('.bgimg');
    if (image) image.loading = 'eager';
  });
  addEventListener('load', () => (window.requestIdleCallback ? requestIdleCallback(warm) : setTimeout(warm, 2000)));
}

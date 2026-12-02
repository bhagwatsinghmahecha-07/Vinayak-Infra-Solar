// Card/section background photos are listed in a data-bg attribute and only start downloading
// when the element is about to scroll into view. This keeps the first screen's bandwidth for the
// hero image and text instead of fetching a dozen pictures nobody can see yet.
import { $$ } from '../core/dom.js';

export function initLazyBackgrounds() {
  const items = $$('[data-bg]');
  if (!items.length) return;

  const load = (element) => {
    // Resolve against the page so the photo loads whether the CSS is inlined or in assets/dist/.
    element.style.setProperty('--img', 'url("' + new URL(element.dataset.bg, document.baseURI).href + '")');
    element.removeAttribute('data-bg');
  };

  if (!('IntersectionObserver' in window)) {
    items.forEach(load);
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        load(entry.target);
      });
    },
    { rootMargin: '500px 0px' },
  );
  items.forEach((element) => observer.observe(element));
}

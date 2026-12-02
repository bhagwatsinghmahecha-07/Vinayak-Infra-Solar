// Makes internal links feel instant. There is no fade-out and no blank screen between pages:
// the browser keeps showing the old page until the new one is ready (see @view-transition in
// style.css), and the next page is fetched ahead of time, when the pointer or a finger gets
// near a link and, a moment after load, for the main menu links.
import { $$ } from '../core/dom.js';

const requested = new Set();

function slowConnection() {
  const c = navigator.connection;
  return !!c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || ''));
}

function targetOf(link) {
  const href = link.getAttribute('href');
  if (!href || href.charAt(0) === '#' || link.target || link.hasAttribute('download')) return null;
  let url;
  try { url = new URL(href, location.href); } catch (_) { return null; }
  if (url.origin !== location.origin || !/\.html?$|\/$/.test(url.pathname)) return null;
  url.hash = '';
  return url.href === location.href.split('#')[0] ? null : url.href;
}

function prefetch(url) {
  if (requested.has(url) || slowConnection()) return;
  requested.add(url);
  const hint = document.createElement('link');
  hint.rel = 'prefetch';
  hint.as = 'document';
  hint.href = url;
  document.head.appendChild(hint);
}

export function initPageTransitions() {
  const links = $$('a[href]');
  links.forEach((link) => {
    const warm = () => { const url = targetOf(link); if (url) prefetch(url); };
    link.addEventListener('pointerenter', warm, { passive: true });
    link.addEventListener('touchstart', warm, { passive: true });
    link.addEventListener('focus', warm);
  });

  // After the page has loaded and the browser is idle, fetch the main menu pages.
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 1));
  addEventListener('load', () => {
    setTimeout(() => idle(() => {
      $$('nav a[href]').forEach((link) => { const url = targetOf(link); if (url) prefetch(url); });
    }), 1500);
  });
}

// Plays the muted site videos only while they are on screen, so a page of clips stays light.
import { $$ } from '../core/dom.js';

export function initReels() {
  const videos = $$('video[data-reel]');
  if (!videos.length) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) {
    videos.forEach((v) => { v.controls = true; v.preload = 'metadata'; });
    return;
  }
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const v = entry.target;
        if (entry.isIntersecting) {
          v.preload = 'auto';
          const p = v.play();
          if (p && p.catch) p.catch(() => { v.controls = true; });
        } else {
          v.pause();
        }
      });
    },
    { threshold: 0.5 },
  );
  videos.forEach((v) => observer.observe(v));
  // Save battery and bandwidth: pause everything while the tab is hidden; the observer resumes on return.
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { videos.forEach((v) => v.pause()); return; }
    videos.forEach((v) => { observer.unobserve(v); observer.observe(v); });
  });
}

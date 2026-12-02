// Plays the muted site videos only while they are on screen, so a page of clips stays light.
// Each video also gets its own soft instrumental loop (assets/audio/work-NN.mp3), named after
// its poster. The music starts and stops with the video, fades in and out, and can be switched
// off with the small "Sound" button. Browsers only allow sound after a tap, click or key press,
// so the music begins on the visitor's first interaction.
import { $$ } from '../core/dom.js';

const KEY = 'reel-sound';
const VOLUME = 0.35;
const FADE_MS = 700;

function readPref() {
  try { return localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; }
}
function savePref(on) {
  try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
}

function trackFor(video) {
  const m = /work-(\d+)/.exec(video.getAttribute('poster') || '');
  return m ? `assets/audio/work-${m[1]}.mp3` : '';
}

function fade(audio, to, done) {
  clearInterval(audio._fade);
  const from = audio.volume;
  const steps = 14;
  let i = 0;
  audio._fade = setInterval(() => {
    i += 1;
    audio.volume = Math.max(0, Math.min(1, from + ((to - from) * i) / steps));
    if (i >= steps) { clearInterval(audio._fade); if (done) done(); }
  }, FADE_MS / steps);
}

function initSound(videos) {
  let on = readPref();
  let unlocked = false;
  const tracks = new Map();

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'soundbtn';
  const paint = () => {
    btn.setAttribute('aria-pressed', String(on));
    btn.textContent = on ? 'Sound on' : 'Sound off';
    btn.setAttribute('aria-label', on ? 'Turn video music off' : 'Turn video music on');
  };
  paint();
  document.body.appendChild(btn);

  const audioFor = (v) => {
    if (tracks.has(v)) return tracks.get(v);
    const src = trackFor(v);
    if (!src) return null;
    const a = new Audio(src);
    a.loop = true;
    a.preload = 'auto';
    a.volume = 0;
    tracks.set(v, a);
    return a;
  };

  const start = (v) => {
    if (!on || !unlocked || v.paused) return;
    const a = audioFor(v);
    if (!a) return;
    const p = a.play();
    if (p && p.catch) p.catch(() => {});
    fade(a, VOLUME);
  };
  const stop = (v) => {
    const a = tracks.get(v);
    if (a) fade(a, 0, () => a.pause());
  };
  const stopAll = () => videos.forEach(stop);
  const startAll = () => videos.forEach(start);

  videos.forEach((v) => {
    v.addEventListener('play', () => start(v));
    v.addEventListener('pause', () => stop(v));
  });

  const unlock = () => {
    if (unlocked) return;
    unlocked = true;
    ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.removeEventListener(e, unlock, true));
    startAll();
  };
  ['pointerdown', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, unlock, true));

  btn.addEventListener('click', () => {
    on = !on;
    savePref(on);
    paint();
    if (on) { unlocked = true; startAll(); } else stopAll();
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopAll(); else startAll();
  });
}

export function initReels() {
  const videos = $$('video[data-reel]');
  if (!videos.length) return;
  initSound(videos);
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
}

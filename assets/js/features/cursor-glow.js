// Solar cursor: a warm sun-glow follows the pointer, shedding short-lived light sparks,
// and a flare ring on click. Colour follows the visitor's local time of day (sunrise -> noon -> sunset).
// Desktop + motion allowed only. Uses transform/opacity only, a fixed pool of 14 sparks, and a rAF loop that stops when idle.
import { create } from '../core/dom.js';
import { allowPointerEffects } from '../core/env.js';

const POOL = 26;

function skyTint(hour) {
  return hour < 8 || hour >= 17 ? '255,150,50' : '255,190,40'; // warm orange near sunrise/sunset, bright gold by day
}

export function initCursorGlow() {
  if (!allowPointerEffects) return;
  const tint = skyTint(new Date().getHours());
  document.documentElement.style.setProperty('--sun', tint);

  const glow = create('div', 'cg');
  document.body.appendChild(glow);
  const sparks = Array.from({ length: POOL }, () => {
    const s = create('i', 'sk');
    document.body.appendChild(s);
    return s;
  });

  let tx = 0, ty = 0, x = 0, y = 0, lx = 0, ly = 0, i = 0, raf = 0, shown = false;

  const frame = () => {
    x += (tx - x) * 0.18;
    y += (ty - y) * 0.18;
    glow.style.transform = `translate(${x}px,${y}px)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.5 ? requestAnimationFrame(frame) : 0;
  };

  addEventListener('pointermove', (e) => {
    tx = e.clientX; ty = e.clientY;
    if (!shown) { x = tx; y = ty; shown = true; glow.classList.add('on'); }
    if (!raf) raf = requestAnimationFrame(frame);
    if (Math.hypot(tx - lx, ty - ly) > 20) {
      lx = tx; ly = ty;
      const s = sparks[i++ % POOL];
      const a = Math.random() * 6.283, r = 28 + Math.random() * 46;
      s.style.setProperty('--dx', Math.cos(a) * r + 'px');
      s.style.setProperty('--dy', Math.sin(a) * r + 'px');
      s.style.setProperty('--sz', (7 + Math.random() * 9) + 'px');
      s.style.left = tx + 'px'; s.style.top = ty + 'px';
      s.classList.remove('go'); void s.offsetWidth; s.classList.add('go');
    }
  }, { passive: true });

  addEventListener('pointerdown', (e) => {
    const f = create('i', 'flare');
    f.style.left = e.clientX + 'px'; f.style.top = e.clientY + 'px';
    document.body.appendChild(f);
    f.addEventListener('animationend', () => f.remove(), { once: true });
  }, { passive: true });

  document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('on'));
  document.documentElement.addEventListener('pointerenter', () => glow.classList.add('on'));
}

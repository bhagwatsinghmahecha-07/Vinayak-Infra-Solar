// Solar touches: (1) page warms from pale to gold as you scroll (every page),
// (2) on the home page, an energy-flow diagram that animates only while visible,
//     with a live clock and a labelled ESTIMATE of energy generated today by an illustrative 10 MW plant.
import { $ } from '../core/dom.js';
import { prefersReducedMotion } from '../core/env.js';

const CAPACITY_MW = 10;
const PEAK_SUN_HOURS = 5.5; // illustrative daily yield: MWh = MW x hours

function share(hour) { // fraction of the day's energy produced so far (sunrise 6:00 -> sunset 18:00)
  if (hour <= 6) return 0;
  if (hour >= 18) return 1;
  return (1 - Math.cos(Math.PI * (hour - 6) / 12)) / 2;
}

function initSunrise() {
  const root = document.documentElement;
  let queued = false;
  const update = () => {
    queued = false;
    const max = root.scrollHeight - innerHeight;
    root.style.setProperty('--sr', max > 0 ? Math.min(scrollY / max, 1).toFixed(3) : '0');
  };
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
  update();
}

function initEnergy() {
  const box = $('#energy');
  if (!box) return;
  const clock = $('#en-clock', box), mwh = $('#en-mwh', box), pct = $('#en-pct', box);
  let timer = 0;
  const tick = () => {
    const d = new Date();
    const h = d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600;
    clock.textContent = d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const f = share(h);
    mwh.textContent = (CAPACITY_MW * PEAK_SUN_HOURS * f).toFixed(1);
    pct.textContent = Math.round(f * 100);
    box.classList.toggle('night', f === 0 || f === 1);
  };
  tick();
  new IntersectionObserver(([entry]) => {
    box.classList.toggle('live', entry.isIntersecting && !prefersReducedMotion);
    clearInterval(timer);
    if (entry.isIntersecting) { tick(); timer = setInterval(tick, 1000); }
  }).observe(box);
}

export function initSolarLive() {
  initSunrise();
  initEnergy();
}

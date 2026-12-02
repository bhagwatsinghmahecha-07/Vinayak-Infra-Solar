// Gallery: filter chips, mouse "sunlight" on tiles, full-screen lightbox (arrows, swipe, Esc), plant hotspots.
import { $, $$, create } from '../core/dom.js';

function initLightbox(root) {
  let box, img, cap, list = [], i = 0, opener = null, x0 = 0;
  const build = () => {
    box = create('div', 'lb'); box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.hidden = true;
    box.innerHTML = '<button type="button" class="lc" aria-label="Close">×</button><button type="button" class="lp" aria-label="Previous">‹</button><img alt=""><button type="button" class="ln" aria-label="Next">›</button><p></p>';
    document.body.appendChild(box); img = $('img', box); cap = $('p', box);
    box.addEventListener('click', (e) => { if (e.target === box || e.target.classList.contains('lc')) close(); });
    $('.lp', box).addEventListener('click', () => show(i - 1));
    $('.ln', box).addEventListener('click', () => show(i + 1));
    box.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', (e) => { const d = e.changedTouches[0].clientX - x0; if (Math.abs(d) > 50) show(i + (d < 0 ? 1 : -1)); }, { passive: true });
  };
  const show = (n) => {
    i = (n + list.length) % list.length;
    const b = list[i];
    img.src = b.dataset.full; img.alt = $('img', b).alt;
    cap.textContent = $('figcaption', b.parentElement).textContent.replace(/([a-z])([A-Z0-9])/, '$1 · $2');
    const nx = new Image(); nx.src = list[(i + 1) % list.length].dataset.full;
  };
  const close = () => { box.hidden = true; document.body.style.overflow = ''; if (opener) opener.focus(); };
  root.addEventListener('click', (e) => {
    const b = e.target.closest('.gb'); if (!b) return;
    if (!box) build();
    list = $$('.gt:not([hidden]) .gb', root); opener = b;
    box.hidden = false; document.body.style.overflow = 'hidden';
    show(list.indexOf(b)); $('.lc', box).focus();
  });
  addEventListener('keydown', (e) => {
    if (!box || box.hidden) return;
    if (e.key === 'Escape') close();
    else if (e.key === 'ArrowRight') show(i + 1);
    else if (e.key === 'ArrowLeft') show(i - 1);
  });
}

function initHotspots() {
  const spots = $$('.hs');
  spots.forEach((s) => s.addEventListener('click', () => {
    const open = !s.classList.contains('open');
    spots.forEach((o) => o.classList.remove('open'));
    s.classList.toggle('open', open);
  }));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') spots.forEach((o) => o.classList.remove('open')); });
}

export function initGallery() {
  initHotspots();
  const root = $('#gallery');
  if (!root) return;
  const chips = $$('.chips button', root), tiles = $$('.gt', root);
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((o) => o.classList.toggle('on', o === c));
    tiles.forEach((t) => { t.hidden = !(c.dataset.f === 'all' || t.dataset.c === c.dataset.f); });
  }));
  root.addEventListener('pointermove', (e) => {
    const t = e.target.closest('.gt'); if (!t) return;
    const r = t.getBoundingClientRect();
    t.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
    t.style.setProperty('--gy', ((e.clientY - r.top) / r.height * 100) + '%');
  }, { passive: true });
  initLightbox(root);
}

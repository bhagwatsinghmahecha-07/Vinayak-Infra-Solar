// About page: "our journey" timeline. Data comes from the `data-j` JSON attribute
// on #journey (edit the milestones in about.html).
import { byId, $, $$ } from '../core/dom.js';

export function initJourney() {
  const root = byId('journey');
  if (!root) return;

  const milestones = JSON.parse(root.dataset.j);
  let index = milestones.length - 1;

  function draw() {
    const m = milestones[index];
    root.innerHTML =
      `<div class="jimg ph" style="--img:url(${m.i});--ov:rgba(10,16,24,.15)"></div>` +
      `<div><div class="jy">${m.y}</div><div class="jt">${m.t}</div><div class="js">${m.s}</div></div>` +
      '<div class="jnav"><button class="ar" aria-label="Previous year">&#8249;</button><div class="jtrack">' +
      milestones.map((x, n) => `<button data-n="${n}" class="${n === index ? 'on' : ''}">${x.y}</button>`).join('') +
      '</div><button class="ar" aria-label="Next year">&#8250;</button></div>';

    $$('[data-n]', root).forEach((button) => {
      button.addEventListener('click', () => { index = Number(button.dataset.n); draw(); });
    });
    const [previous, next] = $$('.ar', root);
    previous.addEventListener('click', () => { index = (index + milestones.length - 1) % milestones.length; draw(); });
    next.addEventListener('click', () => { index = (index + 1) % milestones.length; draw(); });
  }
  draw();
}

// Contact page: live "Open now / Closed now" label. Logic lives in services/office-hours.js.
import { config } from '../config.js';
import { $$, create } from '../core/dom.js';
import { getLocalTime, getOfficeStatus } from '../services/office-hours.js';

export function initOfficeStatus() {
  const { hours } = config.office;
  $$('.ostat').forEach((element) => {
    const status = getOfficeStatus(hours, getLocalTime(hours.timeZone));
    const dot = create('span', 'st' + (status.open ? '' : ' off'));
    element.textContent = '';
    element.appendChild(dot);
    element.appendChild(document.createTextNode(status.label));
  });
}

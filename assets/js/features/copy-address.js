// Contact page: "Copy address" button and mobile-friendly directions label.
import { config } from '../config.js';
import { byId } from '../core/dom.js';
import { showToast } from './toast.js';

export function initCopyAddress() {
  const button = byId('copyaddr');
  if (!button) return;
  const address = config.office.fullAddress;

  button.addEventListener('click', () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(address).then(
        () => showToast('Address copied'),
        () => showToast(address),
      );
    } else {
      showToast(address);
    }
  });

  const directions = byId('dirnow');
  if (directions && /Android|iPhone|iPad/i.test(navigator.userAgent)) {
    directions.textContent = 'Start navigation';
  }
}

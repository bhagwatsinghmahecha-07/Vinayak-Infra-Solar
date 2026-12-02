// Small status message shown at the bottom of the page (#toast).
import { config } from '../config.js';
import { byId } from '../core/dom.js';

export function showToast(message) {
  const toast = byId('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('on');
  setTimeout(() => toast.classList.remove('on'), config.timing.toastVisible);
}

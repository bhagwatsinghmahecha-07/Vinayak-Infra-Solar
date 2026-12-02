// Wires conversion events (see services/analytics.js) to the page.
import { config } from '../config.js';
import { $ } from '../core/dom.js';
import { eventForLink, initAnalytics, track } from '../services/analytics.js';

export function initConversionTracking() {
  initAnalytics(config.analytics);

  // One delegated listener covers every tel:, wa.me and mailto: link on the page.
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    const name = link && eventForLink(link.getAttribute('href'));
    if (name) track(name, { link_url: link.getAttribute('href') });
    if (event.target.closest('#sendwa')) track('whatsapp_click', { source: 'form' });
  });

  const form = $('form[name="contact"]');
  if (form) form.addEventListener('submit', () => track('form_submit', { form: 'contact' }));

  // The thank-you page is only reached after a successful enquiry.
  if (document.body.dataset.conversion === 'lead') track('generate_lead');
}

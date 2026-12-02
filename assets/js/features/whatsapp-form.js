// Contact page: "Send on WhatsApp" button. The email path is a plain Netlify form
// handled by the browser and Netlify, so it needs no JavaScript.
import { config } from '../config.js';
import { byId } from '../core/dom.js';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../services/whatsapp.js';

const REQUIRED_FIELDS = ['name', 'phone', 'message'];

export function initWhatsAppForm() {
  const button = byId('sendwa');
  if (!button) return;
  const form = button.form;

  button.addEventListener('click', () => {
    for (const name of REQUIRED_FIELDS) {
      const field = form.elements[name];
      if (!field.checkValidity()) {
        field.reportValidity();
        return;
      }
    }
    const value = (name) => form.elements[name].value.trim();
    const message = buildWhatsAppMessage(
      { name: value('name'), phone: value('phone'), email: value('email'), service: value('service'), message: value('message') },
      config.integrations.whatsapp.greeting,
    );
    window.open(buildWhatsAppUrl(config.integrations.whatsapp, message), '_blank', 'noopener');
  });
}

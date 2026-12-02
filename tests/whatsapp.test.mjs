import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../assets/js/config.js';
import { buildWhatsAppMessage, buildWhatsAppUrl } from '../assets/js/services/whatsapp.js';

const base = { name: 'Asha', phone: '+91 98765 43210', email: '', service: 'BESS Solutions', message: 'Need a quote' };
const greeting = config.integrations.whatsapp.greeting;

test('message omits the email line when empty', () => {
  assert.equal(
    buildWhatsAppMessage(base, greeting),
    'Hello Vinayak Infra Solar,\n\nName: Asha\nPhone: +91 98765 43210\nService: BESS Solutions\n\nNeed a quote',
  );
});

test('message includes the email line when given', () => {
  assert.match(buildWhatsAppMessage({ ...base, email: 'a@b.in' }, greeting), /\nEmail: a@b\.in\nService:/);
});

test('url targets the configured number and encodes the text', () => {
  const url = buildWhatsAppUrl(config.integrations.whatsapp, 'a b\n&');
  assert.equal(url, 'https://wa.me/919179954621?text=a%20b%0A%26');
});

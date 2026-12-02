import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventForLink } from '../assets/js/services/analytics.js';

test('maps conversion links to event names', () => {
  assert.equal(eventForLink('tel:+919179954621'), 'call_click');
  assert.equal(eventForLink('mailto:a@b.in'), 'email_click');
  assert.equal(eventForLink('https://wa.me/919179954621?text=hi'), 'whatsapp_click');
});

test('ignores ordinary links', () => {
  assert.equal(eventForLink('contact.html'), null);
  assert.equal(eventForLink('https://example.com'), null);
  assert.equal(eventForLink(null), null);
});

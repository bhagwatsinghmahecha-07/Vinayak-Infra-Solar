import { test } from 'node:test';
import assert from 'node:assert/strict';
import { config } from '../assets/js/config.js';
import { getLocalTime, getOfficeStatus } from '../assets/js/services/office-hours.js';

const hours = config.office.hours;
const at = (day, h, m = 0) => getOfficeStatus(hours, { day, minutes: h * 60 + m });

test('open during Mon-Sat business hours', () => {
  assert.deepEqual(at(1, 9, 30), { open: true, label: 'Open now, until 6:30 pm' });
  assert.equal(at(6, 18, 29).open, true);
});

test('closed from 6:30 pm', () => assert.equal(at(3, 18, 30).open, false));

test('before opening on a working day -> opens today', () => {
  assert.equal(at(2, 8).label, 'Closed now, opens today 9:30 am');
});

test('weekday evening -> opens tomorrow', () => {
  assert.equal(at(4, 20).label, 'Closed now, opens tomorrow 9:30 am');
});

test('Saturday evening and Sunday -> opens Monday', () => {
  assert.equal(at(6, 19).label, 'Closed now, opens Monday 9:30 am');
  assert.equal(at(0, 11).label, 'Closed now, opens Monday 9:30 am');
});

test('getLocalTime converts to the office time zone', () => {
  // 2026-11-28 04:00 UTC is 09:30 in India (a Saturday).
  const t = getLocalTime('Asia/Kolkata', new Date('2026-11-28T04:00:00Z'));
  assert.deepEqual(t, { day: 6, minutes: 570 });
});

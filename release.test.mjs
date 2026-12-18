import test from 'node:test';
import assert from 'node:assert/strict';
import { availability } from './scripts/release.js';

test('automatic release changes both the label and link at UK midnight', () => {
  const game = { status: 'auto', release: '2027-06-01' };
  const before = availability(game, new Date('2027-05-31T22:59:59Z'));
  const after = availability(game, new Date('2027-05-31T23:00:00Z'));
  assert.equal(before.label, '1 June 2027');
  assert.equal(before.action, 'Wishlist on PlayStation');
  assert.equal(after.label, 'Available now');
  assert.equal(after.action, 'View on PlayStation Store');
});

test('manual overrides cover announcements, delayed and early releases', () => {
  const now = new Date('2026-12-26T12:00:00Z');
  const delayed = availability({ status: 'upcoming', release: '2026-12-25' }, now);
  assert.equal(delayed.label, 'Coming soon');
  assert.equal(delayed.date, null);
  assert.equal(delayed.action, 'Wishlist on PlayStation');
  assert.equal(availability({ status: 'announced' }, now).label, 'Announced');
  assert.equal(availability({ status: 'released', release: '2027-01-30' }, now).action, 'View on PlayStation Store');
});

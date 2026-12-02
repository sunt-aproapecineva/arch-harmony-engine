import assert from 'node:assert/strict';
import { test } from 'node:test';
import { curatorContacts, showsCuratorUpgrade } from './curatorUpgrade';

test('curator contacts use the supplied Telegram, email and direct WhatsApp destinations', () => {
  assert.equal(curatorContacts.telegram, 'https://t.me/d1ana13');
  assert.equal(curatorContacts.email, 'mailto:founder@morarvictor.com');
  assert.equal(curatorContacts.whatsapp, 'https://wa.me/37378194163');
});

test('upgrade is offered for locked START module 8 without replacing existing access', () => {
  assert.equal(showsCuratorUpgrade('start', 'st-m-8', true), true);
  assert.equal(showsCuratorUpgrade('start', 'st-m-8', false), false);
  assert.equal(showsCuratorUpgrade('business', 'm-8', true), false);
  assert.equal(showsCuratorUpgrade('start', 'st-m-7', true), false);
});
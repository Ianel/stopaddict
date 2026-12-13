import assert from 'node:assert/strict';
import { test } from 'node:test';

import { contactUrl } from './contact.ts';

test('téléphone', () => {
  assert.equal(contactUrl('phone', '06 12 34 56 78'), 'tel:0612345678');
  assert.equal(contactUrl('phone', '+261 34 12 345 67'), 'tel:+261341234567');
  assert.equal(contactUrl('phone', ''), null);
  assert.equal(contactUrl('phone', 'Marie'), null);
});

test('WhatsApp : numéro international ou lien', () => {
  assert.equal(contactUrl('whatsapp', '+261 34 12 345 67'), 'https://wa.me/261341234567');
  assert.equal(contactUrl('whatsapp', '0033 6 12 34 56 78'), 'https://wa.me/33612345678');
  assert.equal(contactUrl('whatsapp', 'wa.me/33612345678'), 'https://wa.me/33612345678');
  assert.equal(contactUrl('whatsapp', 'https://wa.me/33612345678'), 'https://wa.me/33612345678');
  // sans indicatif : refusé (wa.me ne saurait pas quel pays)
  assert.equal(contactUrl('whatsapp', '06 12 34 56 78'), null);
});

test('Messenger : lien ou nom d’utilisateur', () => {
  assert.equal(contactUrl('messenger', 'm.me/marie.dupont'), 'https://m.me/marie.dupont');
  assert.equal(contactUrl('messenger', 'https://www.messenger.com/t/123456'), 'https://www.messenger.com/t/123456');
  assert.equal(contactUrl('messenger', '@marie.dupont'), 'https://m.me/marie.dupont');
  assert.equal(contactUrl('messenger', 'Marie Dupont'), null);
});

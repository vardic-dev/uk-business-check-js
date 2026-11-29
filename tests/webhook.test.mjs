import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verifyWebhook } from '../index.js';
import { sign } from './helpers.mjs';

const secret = 'whsec_test_secret';
const body = JSON.stringify({ type: 'example.event', data: { id: 'evt_1' } });

test('accepts a correctly signed webhook', async () => {
  assert.equal(await verifyWebhook(body, sign(body, secret), secret), true);
});

test('rejects a wrong secret', async () => {
  assert.equal(await verifyWebhook(body, sign(body, 'other_secret'), secret), false);
});

test('rejects a body that was changed after signing', async () => {
  assert.equal(await verifyWebhook(body + ' ', sign(body, secret), secret), false);
});

test('rejects a tampered signature', async () => {
  const header = sign(body, secret).replace(/.$/, (c) => (c === '0' ? '1' : '0'));
  assert.equal(await verifyWebhook(body, header, secret), false);
});

test('rejects a signature of the wrong length', async () => {
  const t = Math.floor(Date.now() / 1000);
  assert.equal(await verifyWebhook(body, `t=${t},v1=abcd`, secret), false);
});

test('rejects a timestamp outside the tolerance, accepts it with a wider one', async () => {
  const old = Math.floor(Date.now() / 1000) - 3600;
  const header = sign(body, secret, old);
  assert.equal(await verifyWebhook(body, header, secret), false);
  assert.equal(await verifyWebhook(body, header, secret, 7200), true);
});

test('rejects a missing or malformed header', async () => {
  assert.equal(await verifyWebhook(body, '', secret), false);
  assert.equal(await verifyWebhook(body, 'garbage', secret), false);
  assert.equal(await verifyWebhook(body, undefined, secret), false);
  assert.equal(await verifyWebhook(body, 't=123', secret), false);
});

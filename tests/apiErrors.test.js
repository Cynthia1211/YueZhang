import test from 'node:test';
import assert from 'node:assert/strict';
import { chatHttpError, rateLimitMessage } from '../src/lib/apiErrors.js';

test('maps chat HTTP errors to useful messages', async () => {
  for (const [status, expected] of [[422, /check your message/], [404, /expired/], [409, /current response/], [503, /temporarily unavailable/], [500, /chat service/]]) {
    assert.match(await chatHttpError({ status }), expected);
  }
});

test('uses the server rate limit detail and handles invalid bodies', async () => {
  assert.equal(await chatHttpError({ status: 429, json: async () => ({ detail: 'Try again tomorrow.' }) }), 'Try again tomorrow.');
  assert.match(await chatHttpError({ status: 429, json: async () => { throw new Error('invalid JSON'); } }), /Too many requests/);
  assert.equal(await rateLimitMessage({ json: async () => ({ detail: [] }) }, 'fallback'), 'fallback');
});

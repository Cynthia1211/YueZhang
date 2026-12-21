import test from 'node:test';
import assert from 'node:assert/strict';
import { submitContact, validateContact } from '../src/lib/contact.js';

const fields = { name: ' Alex ', contactInfo: ' alex@example.com ', message: ' Hello Cynthia! ' };

test('identifies all invalid fields independently', () => {
  const errors = validateContact({ name: ' ', contactInfo: 'x'.repeat(201), message: ' ' });
  assert.deepEqual(Object.keys(errors), ['name', 'contactInfo', 'message']);
  assert.deepEqual(validateContact(fields), {});
});

test('sends only the trimmed contact fields and accepts 201', async () => {
  let request;
  await submitContact('/api/contact', fields, async (url, options) => {
    request = { url, ...options };
    return { status: 201 };
  });
  assert.equal(request.url, '/api/contact');
  assert.equal(request.method, 'POST');
  assert.deepEqual(JSON.parse(request.body), { name: 'Alex', contact_info: 'alex@example.com', message: 'Hello Cynthia!', website: '' });
});

test('allows empty contact information', async () => {
  let body;
  await submitContact('/api/contact', { ...fields, contactInfo: ' ' }, async (url, options) => {
    body = JSON.parse(options.body);
    return { status: 201 };
  });
  assert.equal(body.contact_info, '');
});

test('rejects invalid fields before making a request', async () => {
  let calls = 0;
  const fetchRequest = async () => { calls += 1; };
  for (const [changes, expected] of [
    [{ name: '   ' }, /name/], [{ name: 'x'.repeat(101) }, /name/], [{ name: 'a\nb' }, /name/],
    [{ contactInfo: 'x'.repeat(201) }, /contact information/], [{ contactInfo: 'a\nb' }, /contact information/],
    [{ message: '   ' }, /message/], [{ message: 'x'.repeat(2001) }, /message/],
  ]) {
    await assert.rejects(submitContact('/api/contact', { ...fields, ...changes }, fetchRequest), expected);
  }
  assert.equal(calls, 0);
});

test('reports service errors and does not retry an interrupted request', async () => {
  for (const [status, expected] of [[422, /check your name/], [429, /Too many/], [503, /could not be saved/], [500, /could not be submitted/]]) {
    await assert.rejects(submitContact('/api/contact', fields, async () => ({ status })), expected);
  }
  let calls = 0;
  await assert.rejects(submitContact('/api/contact', fields, async () => { calls += 1; throw new TypeError('network'); }), /may have been received/);
  assert.equal(calls, 1);
});

test('shows the server rate limit detail for contact submissions', async () => {
  await assert.rejects(submitContact('/api/contact', fields, async () => ({
    status: 429, json: async () => ({ detail: 'Daily message limit reached. Please try again tomorrow.' }),
  })), /Daily message limit reached/);
});

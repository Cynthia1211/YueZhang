import test from 'node:test';
import assert from 'node:assert/strict';
import { readChatStream } from '../src/lib/chatStream.js';

function chunkedStream(text, size) {
  const bytes = new TextEncoder().encode(text);
  let offset = 0;
  return new ReadableStream({
    pull(controller) {
      if (offset >= bytes.length) return controller.close();
      controller.enqueue(bytes.slice(offset, offset + size));
      offset += size;
    },
  });
}

test('parses fragmented UTF-8, CRLF, comments, and multiple SSE events', async () => {
  const events = [];
  const text = ': keep alive\r\nevent: session\r\ndata: {"session_id":"abc"}\r\n\r\nevent: answer\r\ndata: {"text":"你好"}\r\n\r\nevent: done\r\ndata: {"session_id":"abc"}\r\n\r\n';
  await readChatStream(chunkedStream(text, 1), (type, data) => events.push([type, data]));
  assert.deepEqual(events, [['session', { session_id: 'abc' }], ['answer', { text: '你好' }], ['done', { session_id: 'abc' }]]);
});

test('handles multiline data and ignores an unfinished event', async () => {
  const events = [];
  await readChatStream(chunkedStream('event: answer\ndata: {"text":\ndata: "hello"}\n\nevent: done\ndata: {}', 100), (type, data) => events.push([type, data]));
  assert.deepEqual(events, [['answer', { text: 'hello' }]]);
});

test('delivers contact action events alongside answer events', async () => {
  const events = [];
  const stream = 'event: action\ndata: {"type":"open_contact_form"}\n\nevent: answer\ndata: {"text":"Please leave a message."}\n\n';
  await readChatStream(chunkedStream(stream, 7), (type, data) => events.push([type, data]));
  assert.deepEqual(events, [['action', { type: 'open_contact_form' }], ['answer', { text: 'Please leave a message.' }]]);
});

test('delivers multiple action events in one answer', async () => {
  const actions = [];
  const stream = 'event: action\ndata: {"type":"open_contact_form"}\n\nevent: action\ndata: {"type":"download_resume"}\n\nevent: answer\ndata: {"text":"Here you go."}\n\n';
  await readChatStream(chunkedStream(stream, 5), (type, data) => { if (type === 'action') actions.push(data.type); });
  assert.deepEqual(actions, ['open_contact_form', 'download_resume']);
});

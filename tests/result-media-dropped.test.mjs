import { test } from 'node:test';
import assert from 'node:assert/strict';
import { droppedMediaCount, sendableResponse } from '../src/guard/result-shape.mjs';

const BIG = 'iVBORw0KGgo' + 'A'.repeat(5 * 1024 * 1024);

test('a result small enough to send whole reports no dropped pictures', () => {
  const response = { content: [{ type: 'text', text: 'hello' }, { type: 'image', mimeType: 'image/png', data: 'iVBORw0KGgo' + 'A'.repeat(4000) }] };
  const sent = sendableResponse(response);
  assert.equal(sent, response);
  assert.equal(droppedMediaCount(response, sent), 0);
});

test('a picture too large to send is counted, never silently dropped', () => {
  const response = { content: [{ type: 'text', text: 'screenshot attached' }, { type: 'image', mimeType: 'image/png', data: BIG }] };
  const sent = sendableResponse(response);
  assert.notEqual(sent, response);
  assert.equal(typeof sent, 'string');
  assert.ok(!sent.includes('AAAAAAAAAAAAAAAA'));
  assert.equal(droppedMediaCount(response, sent), 1);
});

test('every picture in an oversized result is counted', () => {
  const response = { content: [{ type: 'image', mimeType: 'image/png', data: BIG }, { type: 'image', mimeType: 'image/jpeg', data: '/9j/' + 'B'.repeat(2048) }, { type: 'text', text: 'two pictures' }] };
  assert.equal(droppedMediaCount(response, sendableResponse(response)), 2);
});

test('text past the size limit is not a picture', () => {
  const response = { content: [{ type: 'text', text: 'x'.repeat(5 * 1024 * 1024) }] };
  assert.equal(droppedMediaCount(response, sendableResponse(response)), 0);
});

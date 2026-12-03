const test = require('node:test');
const assert = require('node:assert');
const request = require('supertest');
const { createApp } = require('../src/app');

test('GET /health trả về ok', async () => {
  const res = await request(createApp()).get('/health');
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(res.body, { status: 'ok', version: 'v5' });
});

test('POST /notes thiếu text thì trả 400', async () => {
  const res = await request(createApp()).post('/notes').send({});
  assert.strictEqual(res.status, 400);
});

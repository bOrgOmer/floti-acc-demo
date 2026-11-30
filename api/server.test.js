// Demo: e2e test for the coupon API, spawns the real server process (no dependencies).
const { test, before, after } = require('node:test');
const assert = require('node:assert');
const { spawn } = require('node:child_process');
const path = require('node:path');

const PORT = 4799;
const BASE = `http://127.0.0.1:${PORT}`;
let child;

before(async () => {
  child = spawn(process.execPath, [path.join(__dirname, 'server.js')], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'pipe',
  });
  await new Promise((resolve, reject) => {
    child.stdout.on('data', (chunk) => { if (chunk.toString().includes('coupon api on')) resolve(); });
    child.once('error', reject);
    setTimeout(() => reject(new Error('server did not start in time')), 5000);
  });
});

after(() => {
  child.kill();
});

test('POST /coupons stores createdAt as an ISO-8601 timestamp', async () => {
  const res = await fetch(`${BASE}/coupons`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code: 'TEST10', discount: 10 }),
  });
  assert.strictEqual(res.status, 201);
  const created = await res.json();
  assert.match(created.createdAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);

  const getRes = await fetch(`${BASE}/coupons/${created.id}`);
  assert.strictEqual(getRes.status, 200);
  const fetched = await getRes.json();
  assert.strictEqual(fetched.createdAt, created.createdAt);

  const listRes = await fetch(`${BASE}/coupons`);
  assert.strictEqual(listRes.status, 200);
  const list = await listRes.json();
  const inList = list.find((c) => c.id === created.id);
  assert.ok(inList, 'created coupon is present in the list');
  assert.strictEqual(inList.createdAt, created.createdAt);
});

test('POST /coupons without a code is rejected with 400', async () => {
  const res = await fetch(`${BASE}/coupons`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ discount: 5 }),
  });
  assert.strictEqual(res.status, 400);
});

test('GET /coupons/:id for an unknown id returns 404', async () => {
  const res = await fetch(`${BASE}/coupons/999999`);
  assert.strictEqual(res.status, 404);
});

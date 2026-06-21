// Integration tests — boot the real app against an in-memory replica set,
// seed demo data, and assert core invariants (auth, RBAC, transactions).
// Run with `npm test` (uses Node's built-in test runner, no extra deps).
import test from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';

let server;
let base;

async function login(email, password) {
  const r = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  const d = await r.json();
  return d?.data?.accessToken;
}

const authGet = (path, token) =>
  fetch(`${base}${path}`, { headers: { Authorization: `Bearer ${token}` } });

test.before(async () => {
  process.env.USE_MEMORY_DB = 'true';
  const { startMemoryMongo } = await import('../src/config/devMongo.js');
  await startMemoryMongo();
  const { connectDB } = await import('../src/config/db.js');
  await connectDB();
  const { seedDatabase } = await import('../src/seed.js');
  await seedDatabase();
  const { createApp } = await import('../src/app.js');
  server = createApp().listen(0);
  await new Promise((res) => server.once('listening', res));
  base = `http://localhost:${server.address().port}`;
});

test.after(async () => {
  await new Promise((r) => server.close(r));
  await mongoose.disconnect();
  const { stopMemoryMongo } = await import('../src/config/devMongo.js');
  await stopMemoryMongo();
});

test('health is ok and transactions are enabled', async () => {
  const d = await fetch(`${base}/api/health`).then((r) => r.json());
  assert.equal(d.data.status, 'ok');
  assert.equal(d.data.transactions, true);
});

test('admin and employee can log in', async () => {
  assert.ok(await login('admin@madinatraders.com', 'Admin@123'), 'admin token');
  assert.ok(await login('employee@madinatraders.com', 'User@123'), 'employee token');
});

test('bad credentials are rejected (401)', async () => {
  const r = await fetch(`${base}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@madinatraders.com', password: 'wrong' }),
  });
  assert.equal(r.status, 401);
});

test('requests without a token are rejected (401)', async () => {
  const r = await fetch(`${base}/api/categories`);
  assert.equal(r.status, 401);
});

test('employee is blocked from admin-only routes (403)', async () => {
  const token = await login('employee@madinatraders.com', 'User@123');
  for (const path of ['/api/settings', '/api/audit-logs', '/api/approvals', '/api/reports/dashboard']) {
    const r = await authGet(path, token);
    assert.equal(r.status, 403, `${path} should be 403 for employee`);
  }
});

test('admin can read settings and the public business info is open to staff', async () => {
  const admin = await login('admin@madinatraders.com', 'Admin@123');
  assert.equal((await authGet('/api/settings', admin)).status, 200);
  const emp = await login('employee@madinatraders.com', 'User@123');
  assert.equal((await authGet('/api/settings/public', emp)).status, 200);
});

test('party statement reconciles structurally', async () => {
  const admin = await login('admin@madinatraders.com', 'Admin@123');
  const custs = await authGet('/api/customers?limit=1', admin).then((r) => r.json());
  const id = custs.data?.[0]?._id;
  assert.ok(id, 'a customer exists');
  const stmt = await authGet(`/api/reports/statement?party=${id}&model=Customer`, admin).then((r) => r.json());
  assert.ok(stmt.success);
  assert.ok('opening' in stmt.data && Array.isArray(stmt.data.rows));
});

test('returns endpoint is admin-only (employee 403)', async () => {
  const emp = await login('employee@madinatraders.com', 'User@123');
  const r = await fetch(`${base}/api/returns`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${emp}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  assert.equal(r.status, 403);
});

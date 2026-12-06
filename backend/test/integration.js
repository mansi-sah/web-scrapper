// Requires a running backend connected to MongoDB and internet access.
const assert = require('node:assert/strict');
const base = process.env.API_BASE || 'http://localhost:5000/api';
async function call(path, method = 'GET', body, token) {
  const res = await fetch(base + path, { method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined });
  return { status: res.status, data: await res.json() };
}
async function main() {
  assert.equal((await call('/health')).status, 200);
  const user = { name: 'Integration Test', email: `test-${Date.now()}@example.com`, password: 'ExamplePass123!' };
  assert.equal((await call('/auth/register', 'POST', user)).status, 201);
  const login = await call('/auth/login', 'POST', user);
  assert.equal(login.status, 200);
  const token = login.data.token;
  assert.equal((await call('/scrapes')).status, 401);
  const saved = await call('/scrapes', 'POST', { url: 'https://example.com/' }, token);
  assert.equal(saved.status, 201, JSON.stringify(saved.data));
  const id = saved.data._id;
  const list = await call('/scrapes', 'GET', null, token);
  assert.ok(list.data.some(item => item._id === id));
  assert.equal((await call('/scrapes/' + id, 'DELETE', null, token)).status, 200);
  assert.ok(!(await call('/scrapes', 'GET', null, token)).data.some(item => item._id === id));
  console.log('PASS: database connection, registration, login, authorization, insertion, retrieval, deletion');
}
main().catch(err => { console.error(err); process.exitCode = 1; });

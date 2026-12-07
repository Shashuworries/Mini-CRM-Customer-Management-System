const test = require('node:test');
const assert = require('node:assert/strict');
const os = require('os'), path = require('path'), fs = require('fs');
process.env.DB_PATH = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'crm-')), 'test.db'); // isolated throw-away DB
const app = require('../backend/server');

let server, base;
const call = async (p, { method = 'GET', body, token } = {}) => {
  const r = await fetch(base + p, { method, body: body && JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) } });
  const ct = r.headers.get('content-type') || '';
  return { status: r.status, data: ct.includes('json') ? await r.json() : await r.text() };
};
const signup = async email => (await call('/auth/register', { method: 'POST', body: { name: 'Tester', email, password: 'secret123' } })).data.token;

test.before(() => new Promise(ok => { server = app.listen(0, () => { base = 'http://127.0.0.1:' + server.address().port + '/api'; ok(); }); }));
test.after(() => { server.closeAllConnections?.(); server.close(); });

test('AUTH  ✔ register returns a token', async () => {
  const r = await call('/auth/register', { method: 'POST', body: { name: 'Ann', email: 'ann@test.com', password: 'secret123' } });
  assert.equal(r.status, 201); assert.ok(r.data.token);
});
test('AUTH  ✘ register rejects invalid email (400)', async () => {
  assert.equal((await call('/auth/register', { method: 'POST', body: { name: 'X', email: 'nope', password: 'secret123' } })).status, 400);
});
test('AUTH  ✘ register rejects short password (400)', async () => {
  assert.equal((await call('/auth/register', { method: 'POST', body: { name: 'X', email: 'x@test.com', password: '123' } })).status, 400);
});
test('AUTH  ✘ register rejects duplicate email (409)', async () => {
  assert.equal((await call('/auth/register', { method: 'POST', body: { name: 'Ann', email: 'ann@test.com', password: 'secret123' } })).status, 409);
});
test('AUTH  ✔ login works with correct password', async () => {
  const r = await call('/auth/login', { method: 'POST', body: { email: 'ANN@test.com', password: 'secret123' } });
  assert.equal(r.status, 200); assert.ok(r.data.token);
});
test('AUTH  ✘ login rejects wrong password (401)', async () => {
  assert.equal((await call('/auth/login', { method: 'POST', body: { email: 'ann@test.com', password: 'wrong' } })).status, 401);
});
test('AUTH  ✘ protected route rejects missing token (401)', async () => {
  assert.equal((await call('/customers')).status, 401);
});
test('AUTH  ✘ protected route rejects tampered token (401)', async () => {
  assert.equal((await call('/customers', { token: 'abc.def.ghi' })).status, 401);
});

test('CUSTOMERS ✔ full create → read → update → delete cycle', async () => {
  const token = await signup('crud@test.com');
  const c = await call('/customers', { method: 'POST', token, body: { name: 'Maya', email: 'm@x.com' } });
  assert.equal(c.status, 201);
  assert.equal((await call('/customers/' + c.data.id, { token })).data.name, 'Maya');
  assert.equal((await call('/customers/' + c.data.id, { method: 'PUT', token, body: { name: 'Maya P', email: 'm@x.com' } })).data.name, 'Maya P');
  assert.equal((await call('/customers/' + c.data.id, { method: 'DELETE', token })).status, 200);
  assert.equal((await call('/customers/' + c.data.id, { token })).status, 404);
});
test('CUSTOMERS ✘ rejects a blank name (400)', async () => {
  const token = await signup('blank@test.com');
  assert.equal((await call('/customers', { method: 'POST', token, body: { name: '  ' } })).status, 400);
});
test('CUSTOMERS ✔ search finds by company', async () => {
  const token = await signup('search@test.com');
  await call('/customers', { method: 'POST', token, body: { name: 'A', company: 'Northwind' } });
  await call('/customers', { method: 'POST', token, body: { name: 'B', company: 'Contoso' } });
  const r = await call('/customers?q=north', { token });
  assert.equal(r.data.length, 1); assert.equal(r.data[0].name, 'A');
});
test('SECURITY ✘ SQL injection in search is harmless', async () => {
  const token = await signup('sqli@test.com');
  const r = await call("/customers?q=" + encodeURIComponent("' OR 1=1 --"), { token });
  assert.equal(r.status, 200); assert.deepEqual(r.data, []);
});
test("SECURITY ✘ users cannot see, edit or delete each other's data (404)", async () => {
  const a = await signup('owner@test.com'), b = await signup('intruder@test.com');
  const c = (await call('/customers', { method: 'POST', token: a, body: { name: 'Private' } })).data;
  assert.equal((await call('/customers/' + c.id, { token: b })).status, 404);
  assert.equal((await call('/customers/' + c.id, { method: 'PUT', token: b, body: { name: 'Hacked' } })).status, 404);
  assert.equal((await call('/customers/' + c.id, { method: 'DELETE', token: b })).status, 404);
  assert.equal((await call('/customers', { token: b })).data.length, 0);
});
test('CUSTOMERS ✔ CSV export has header and escapes quotes', async () => {
  const token = await signup('csv@test.com');
  await call('/customers', { method: 'POST', token, body: { name: 'Say "hi"' } });
  const r = await call('/customers/export', { token });
  assert.match(r.data, /^name,email,phone/); assert.match(r.data, /"Say ""hi"""/);
});

test('LEADS ✔ create defaults and filter by status', async () => {
  const token = await signup('leads@test.com');
  await call('/leads', { method: 'POST', token, body: { name: 'L1', status: 'New' } });
  await call('/leads', { method: 'POST', token, body: { name: 'L2', status: 'Won', value: 10 } });
  const r = await call('/leads?status=Won', { token });
  assert.equal(r.data.length, 1); assert.equal(r.data[0].name, 'L2');
});
test('LEADS ✘ rejects an invalid stage (400)', async () => {
  const token = await signup('stage@test.com');
  assert.equal((await call('/leads', { method: 'POST', token, body: { name: 'X', status: 'Maybe' } })).status, 400);
});
test('LEADS ✘ rejects a non-numeric deal value (400)', async () => {
  const token = await signup('value@test.com');
  assert.equal((await call('/leads', { method: 'POST', token, body: { name: 'X', status: 'New', value: 'lots' } })).status, 400);
});
test('LEADS ✘ rejects a priority outside 0-3 (400)', async () => {
  const token = await signup('prio@test.com');
  assert.equal((await call('/leads', { method: 'POST', token, body: { name: 'X', status: 'New', priority: 9 } })).status, 400);
});
test('LEADS ✘ rejects a malformed follow-up date (400)', async () => {
  const token = await signup('date@test.com');
  assert.equal((await call('/leads', { method: 'POST', token, body: { name: 'X', status: 'New', follow_up: 'tomorrow' } })).status, 400);
});
test('DASHBOARD ✔ follow-ups list only open leads with a date, soonest first', async () => {
  const token = await signup('followups@test.com');
  for (const [name, status, follow_up] of [['late', 'New', '2030-01-02'], ['soon', 'New', '2030-01-01'], ['done', 'Won', '2030-01-01'], ['none', 'New', '']])
    await call('/leads', { method: 'POST', token, body: { name, status, follow_up } });
  const f = (await call('/dashboard', { token })).data.followUps;
  assert.deepEqual(f.map(x => x.name), ['soon', 'late']);
});
test('DASHBOARD ✔ totals, win rate and trend are calculated correctly', async () => {
  const token = await signup('stats@test.com');
  for (const [name, status, value] of [['a', 'Won', 1000], ['b', 'Lost', 300], ['c', 'New', 500]])
    await call('/leads', { method: 'POST', token, body: { name, status, value } });
  const d = (await call('/dashboard', { token })).data;
  assert.equal(d.leads, 3); assert.equal(d.wonValue, 1000); assert.equal(d.openPipeline, 500);
  assert.equal(d.winRate, 50); assert.equal(d.trend.length, 6); assert.equal(d.trend[5].leads, 3);
});
test('API   ✘ unknown endpoint returns JSON 404', async () => {
  const r = await call('/nothing-here'); assert.equal(r.status, 404); assert.ok(r.data.error);
});

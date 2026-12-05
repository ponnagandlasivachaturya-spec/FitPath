import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';

if (!process.env.DATABASE_URL) throw new Error('Set DATABASE_URL to a test database before running the tests.');
process.env.JWT_SECRET ||= 'test-secret';
const { default: app } = await import('../src/app.js');
const { default: pool } = await import('../src/db.js');

const created = [];
const api = () => request(app);
async function signup(name = 'Test User') {
  const email = `t${Date.now()}${Math.random().toString(36).slice(2, 8)}@test.com`;
  const res = await api().post('/api/auth/register').send({ name, email, password: 'secret1' });
  assert.equal(res.status, 201);
  created.push(email);
  return { email, token: res.body.token, auth: { Authorization: `Bearer ${res.body.token}` } };
}

after(async () => {
  if (created.length) await pool.query('DELETE FROM users WHERE email = ANY($1)', [created]);
  await pool.end();
});

let alice, bob;
before(async () => { alice = await signup('Alice'); bob = await signup('Bob'); });

test('health check responds', async () => {
  const res = await api().get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.ok, true);
});

test('register returns a token and never exposes the password hash', async () => {
  const email = `reg${Date.now()}@test.com`;
  const res = await api().post('/api/auth/register').send({ name: 'Reg', email, password: 'secret1' });
  created.push(email);
  assert.equal(res.status, 201);
  assert.ok(res.body.token);
  assert.equal(res.body.user.email, email);
  assert.equal(res.body.user.password_hash, undefined);
});

test('passwords are stored as bcrypt hashes, not plain text', async () => {
  const { rows } = await pool.query('SELECT password_hash FROM users WHERE email=$1', [alice.email]);
  assert.match(rows[0].password_hash, /^\$2[aby]\$/);
  assert.notEqual(rows[0].password_hash, 'secret1');
});

test('register rejects duplicate emails (case-insensitive)', async () => {
  const res = await api().post('/api/auth/register').send({ name: 'Dup', email: alice.email.toUpperCase(), password: 'secret1' });
  assert.equal(res.status, 409);
});

test('register validates name, email and password', async () => {
  const bad = [
    { name: '', email: 'a@b.com', password: 'secret1' },
    { name: 'X', email: 'not-an-email', password: 'secret1' },
    { name: 'X', email: 'x@b.com', password: '123' },
    {}
  ];
  for (const b of bad) assert.equal((await api().post('/api/auth/register').send(b)).status, 400);
});

test('login works with the right password and fails with the wrong one', async () => {
  const ok = await api().post('/api/auth/login').send({ email: alice.email, password: 'secret1' });
  assert.equal(ok.status, 200);
  assert.ok(ok.body.token);
  const wrong = await api().post('/api/auth/login').send({ email: alice.email, password: 'wrong' });
  const unknown = await api().post('/api/auth/login').send({ email: 'nobody@test.com', password: 'secret1' });
  assert.equal(wrong.status, 401);
  assert.equal(unknown.status, 401);
  assert.equal(wrong.body.error, unknown.body.error);
});

test('protected routes reject missing, invalid and tampered tokens', async () => {
  for (const path of ['/api/me', '/api/goals', '/api/workouts', '/api/meals', '/api/water', '/api/sleep', '/api/dashboard']) {
    assert.equal((await api().get(path)).status, 401, path);
  }
  assert.equal((await api().get('/api/me').set('Authorization', 'Bearer garbage')).status, 401);
  const tampered = alice.token.slice(0, -3) + 'abc';
  assert.equal((await api().get('/api/me').set('Authorization', `Bearer ${tampered}`)).status, 401);
});

test('profile can be read and updated', async () => {
  const me = await api().get('/api/me').set(alice.auth);
  assert.equal(me.body.name, 'Alice');
  const put = await api().put('/api/me').set(alice.auth).send({ name: 'Alice B', bio: 'Hello', age: 30, height_cm: 168.5, weight_kg: 60 });
  assert.equal(put.status, 200);
  const after = await api().get('/api/me').set(alice.auth);
  assert.deepEqual([after.body.name, after.body.bio, after.body.age, after.body.height_cm, after.body.weight_kg], ['Alice B', 'Hello', 30, 168.5, 60]);
});

test('profile rejects impossible values', async () => {
  assert.equal((await api().put('/api/me').set(alice.auth).send({ age: 500 })).status, 400);
  assert.equal((await api().put('/api/me').set(alice.auth).send({ height_cm: 99999 })).status, 400);
});

test('goals start with defaults and can be changed', async () => {
  const g = await api().get('/api/goals').set(bob.auth);
  assert.deepEqual([g.body.calories, g.body.water_ml, g.body.sleep_hours, g.body.weekly_active_min], [2200, 2500, 8, 240]);
  const put = await api().put('/api/goals').set(bob.auth).send({ calories: 1800, water_ml: 3000 });
  assert.equal(put.status, 200);
  assert.equal(put.body.calories, 1800);
  assert.equal(put.body.sleep_hours, 8);
});

test('goals reject zero or negative numbers', async () => {
  assert.equal((await api().put('/api/goals').set(alice.auth).send({ calories: -5 })).status, 400);
  assert.equal((await api().put('/api/goals').set(alice.auth).send({ water_ml: 0 })).status, 400);
});

test('workouts: add, list, validate and delete', async () => {
  const add = await api().post('/api/workouts').set(alice.auth).send({ activity: 'Running', minutes: 30, calories: 250 });
  assert.equal(add.status, 201);
  const list = await api().get('/api/workouts?days=7').set(alice.auth);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0].activity, 'Running');
  assert.match(list.body[0].logged_on, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal((await api().post('/api/workouts').set(alice.auth).send({ activity: 'Running', minutes: 0 })).status, 400);
  assert.equal((await api().post('/api/workouts').set(alice.auth).send({ minutes: 20 })).status, 400);
  assert.equal((await api().delete(`/api/workouts/${add.body.id}`).set(alice.auth)).status, 204);
  assert.equal((await api().delete(`/api/workouts/${add.body.id}`).set(alice.auth)).status, 404);
});

test('meals: add with macros, validate and delete', async () => {
  const add = await api().post('/api/meals').set(alice.auth).send({ name: 'Rice bowl', calories: 600, protein_g: 40, carbs_g: 70, fat_g: 15 });
  assert.equal(add.status, 201);
  assert.equal(add.body.protein_g, 40);
  assert.equal((await api().post('/api/meals').set(alice.auth).send({ name: '', calories: 100 })).status, 400);
  assert.equal((await api().post('/api/meals').set(alice.auth).send({ name: 'X', calories: -1 })).status, 400);
  assert.equal((await api().delete(`/api/meals/${add.body.id}`).set(alice.auth)).status, 204);
});

test('water: add entries and reject zero', async () => {
  assert.equal((await api().post('/api/water').set(alice.auth).send({ amount_ml: 250 })).status, 201);
  assert.equal((await api().post('/api/water').set(alice.auth).send({ amount_ml: 500 })).status, 201);
  assert.equal((await api().post('/api/water').set(alice.auth).send({ amount_ml: 0 })).status, 400);
  const list = await api().get('/api/water').set(alice.auth);
  assert.equal(list.body.length, 2);
});

test('sleep: one entry per day, saving again replaces it', async () => {
  await api().put('/api/sleep').set(alice.auth).send({ hours: 6 });
  const second = await api().put('/api/sleep').set(alice.auth).send({ hours: 7.5 });
  assert.equal(second.status, 200);
  const list = await api().get('/api/sleep').set(alice.auth);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0].hours, 7.5);
  assert.equal((await api().put('/api/sleep').set(alice.auth).send({ hours: 25 })).status, 400);
  assert.equal((await api().put('/api/sleep').set(alice.auth).send({ hours: 'abc' })).status, 400);
});

test('dashboard totals match the logged entries', async () => {
  await api().post('/api/meals').set(alice.auth).send({ name: 'Snack', calories: 200 });
  await api().post('/api/workouts').set(alice.auth).send({ activity: 'Yoga', minutes: 45, calories: 100 });
  const d = await api().get('/api/dashboard').set(alice.auth);
  assert.equal(d.body.calories_today, 200);
  assert.equal(d.body.water_ml_today, 750);
  assert.equal(d.body.sleep_hours_today, 7.5);
  assert.equal(d.body.active_min_week, 45);
});

test('users cannot see or delete each other\'s data', async () => {
  const bobList = await api().get('/api/workouts').set(bob.auth);
  assert.equal(bobList.body.length, 0);
  const aliceWorkout = (await api().get('/api/workouts').set(alice.auth)).body[0];
  assert.equal((await api().delete(`/api/workouts/${aliceWorkout.id}`).set(bob.auth)).status, 404);
  assert.equal((await api().get('/api/workouts').set(alice.auth)).body.length, 1);
  const bobDash = await api().get('/api/dashboard').set(bob.auth);
  assert.deepEqual(bobDash.body, { calories_today: 0, water_ml_today: 0, sleep_hours_today: 0, active_min_week: 0 });
});

test('bad requests get clear JSON errors', async () => {
  const bad = await api().post('/api/auth/login').set('Content-Type', 'application/json').send('{not json');
  assert.equal(bad.status, 400);
  assert.equal(bad.body.error, 'Invalid JSON body');
  assert.equal((await api().get('/api/nope')).status, 404);
  assert.equal((await api().delete('/api/meals/abc').set(alice.auth)).status, 400);
});

test('uses the date the client sends, not the database clock', async () => {
  const u = await signup('Dates');
  const day = '2031-03-09';
  const add = await api().post('/api/workouts').set(u.auth).send({ activity: 'Run', minutes: 10, date: day });
  assert.equal(add.status, 201);
  assert.equal(add.body.logged_on, day);
  // visible when the client says today is that day, hidden when it says today is weeks later
  assert.equal((await api().get(`/api/workouts?today=${day}`).set(u.auth)).body.length, 1);
  assert.equal((await api().get('/api/workouts?today=2031-04-20').set(u.auth)).body.length, 0);
});

test('meals, water and sleep also follow the client date', async () => {
  const u = await signup('Dates2');
  const day = '2032-06-01';
  assert.equal((await api().post('/api/meals').set(u.auth).send({ name: 'Lunch', calories: 300, date: day })).body.logged_on, day);
  assert.equal((await api().post('/api/water').set(u.auth).send({ amount_ml: 400, date: day })).body.logged_on, day);
  const sleep = await api().put('/api/sleep').set(u.auth).send({ hours: 7, date: day });
  assert.equal(sleep.body.logged_on, day);
  await api().put('/api/sleep').set(u.auth).send({ hours: 8, date: day });
  const list = await api().get(`/api/sleep?today=${day}`).set(u.auth);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0].hours, 8);
  const dash = await api().get(`/api/dashboard?today=${day}`).set(u.auth);
  assert.deepEqual(dash.body, { calories_today: 300, water_ml_today: 400, sleep_hours_today: 8, active_min_week: 0 });
});

test('invalid dates are rejected', async () => {
  for (const date of ['tomorrow', '2026-13-01', '2026-02-31', '12/25/2026']) {
    assert.equal((await api().post('/api/water').set(alice.auth).send({ amount_ml: 100, date })).status, 400, date);
    assert.equal((await api().get(`/api/meals?today=${date}`).set(alice.auth)).status, 400, date);
  }
  assert.equal((await api().get('/api/dashboard?today=nope').set(alice.auth)).status, 400);
});

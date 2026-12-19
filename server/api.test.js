const os = require('os');
const path = require('path');
process.env.DATA_FILE = path.join(os.tmpdir(), `shishi-test-${process.pid}.json`);

const { test, before, after } = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const app = require('./index');

let server, base;
before(() => new Promise(resolve => {
  server = app.listen(0, '127.0.0.1', () => {
    base = `http://127.0.0.1:${server.address().port}/api`;
    resolve();
  });
}));
after(() => {
  server.close();
  server.closeAllConnections();
  fs.rmSync(process.env.DATA_FILE, { force: true });
});

const send = (url, method, body) => fetch(base + url, {
  method, headers: { 'Content-Type': 'application/json' }, body: body && JSON.stringify(body)
});

test('הוספה, סימון ומחיקה של משימה', async () => {
  const res = await send('/tasks', 'POST', { title: ' לקפל כביסה ', category: 'ניקיון', person: 'שרה', minutes: 20 });
  assert.equal(res.status, 201);
  const task = await res.json();
  assert.equal(task.title, 'לקפל כביסה');
  const patched = await (await send(`/tasks/${task.id}`, 'PATCH', { done: true })).json();
  assert.equal(patched.done, true);
  const onDisk = JSON.parse(fs.readFileSync(process.env.DATA_FILE, 'utf8'));
  assert.ok(onDisk.find(t => t.id === task.id).done);
  assert.equal((await send(`/tasks/${task.id}`, 'DELETE')).status, 204);
  assert.equal((await send(`/tasks/${task.id}`, 'DELETE')).status, 404);
});

test('נתונים לא תקינים נדחים', async () => {
  const ok = { title: 'א', category: 'ניקיון', person: 'ב', minutes: 5 };
  for (const bad of [{ title: '' }, { category: 'אחר' }, { person: ' ' }, { minutes: 0 }, { minutes: 'abc' }]) {
    assert.equal((await send('/tasks', 'POST', { ...ok, ...bad })).status, 400);
  }
});

test('שבוע חדש מחזיר את הרשימה הקבועה', async () => {
  const list = await (await send('/reset', 'POST')).json();
  assert.equal(list.length, 10);
  assert.ok(list.every(t => !t.done));
});

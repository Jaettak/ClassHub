const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const crypto = require('node:crypto');
const { spawn } = require('node:child_process');
const { normalize } = require('../js/agent-plan.js');

assert.deepEqual(normalize({ items: [{ kind: 'note', body: '준비물', date: '2026-12-20' }] }).items[0].body, '준비물');
assert.throws(() => normalize({ items: [{ kind: 'event', title: '시험', date: '2026-02-30', start: '09:00', end: '10:00' }] }), /날짜/);
assert.throws(() => normalize({ items: [{ kind: 'event', title: '시험', date: '2026-12-20', start: '11:00', end: '10:00' }] }), /시각/);

const root = path.join(__dirname, '..');
const sessionFile = path.join(os.tmpdir(), 'classhub-bridge-' + crypto.createHash('sha256').update(path.join(root, 'bridge')).digest('hex').slice(0, 12) + '.json');
const child = spawn(process.execPath, ['bridge/classhub-bridge.cjs', 'start'], { cwd: root, stdio: ['ignore', 'pipe', 'pipe'] });
const ready = new Promise((resolve, reject) => {
  let output = '';
  const timeout = setTimeout(() => reject(new Error('연결 프로그램이 시작되지 않았어요.')), 5000);
  child.stdout.on('data', (chunk) => {
    output += chunk;
    const match = output.match(/연결 번호: (\d{6})/);
    if (match) { clearTimeout(timeout); resolve(match[1]); }
  });
  child.once('exit', (code) => reject(new Error('연결 프로그램이 종료됐어요: ' + code)));
});
const call = async (route, method, body, headers = {}) => {
  const response = await fetch('http://127.0.0.1:41786' + route, {
    method, headers: { 'Content-Type': 'application/json', ...headers },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: response.status, data: await response.json() };
};
(async () => {
  try {
    const code = await ready;
    const secret = JSON.parse(fs.readFileSync(sessionFile, 'utf8')).secret;
    assert.equal((await call('/pair', 'POST', { code: '000000', uid: 'test-user' })).status, 403);
    const pair = await call('/pair', 'POST', { code, uid: 'test-user' });
    assert.equal(pair.status, 200);
    const agent = { 'X-ClassHub-Agent': secret };
    const app = { 'X-ClassHub-App': pair.data.token };
    assert.equal((await call('/stage', 'POST', { items: [{ kind: 'event', title: '잘못됨', date: 'bad', start: '10:00', end: '11:00' }] }, agent)).status, 400);
    const staged = await call('/stage', 'POST', { items: [{ kind: 'event', title: '공부', date: '2026-12-20', start: '10:00', end: '11:00' }] }, agent);
    assert.equal(staged.status, 200);
    const next = await call('/next', 'GET', undefined, app);
    assert.equal(next.data.job.plan.items[0].title, '공부');
    assert.equal((await call('/next', 'GET', undefined, { 'X-ClassHub-App': 'wrong' })).status, 401);
    assert.equal((await call('/ack', 'POST', { id: staged.data.id, status: 'saved' }, app)).status, 200);
    assert.equal((await call('/status', 'POST', { id: staged.data.id }, agent)).data.status, 'saved');
    assert.equal((await call('/next', 'GET', undefined, app)).data.job, null);
    console.log('agent bridge smoke passed');
  } finally {
    child.kill('SIGINT');
    setTimeout(() => { try { fs.unlinkSync(sessionFile); } catch (_) {} }, 500);
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });

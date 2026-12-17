#!/usr/bin/env node
// 사용자 컴퓨터에서만 실행되는 ClassHub 계획 전달 프로그램.
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const os = require('node:os');
const { normalize } = require('../js/agent-plan.js');

const PORT = 41786;
const HOST = '127.0.0.1';
const SESSION_FILE = path.join(os.tmpdir(), 'classhub-bridge-' + crypto.createHash('sha256').update(__dirname).digest('hex').slice(0, 12) + '.json');
const ORIGINS = new Set(['https://jaettak.github.io', 'http://localhost:8765', 'http://127.0.0.1:8765']);
const random = () => crypto.randomBytes(24).toString('hex');
const send = (res, status, data) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' }); res.end(JSON.stringify(data)); };
const read = (req) => new Promise((resolve, reject) => {
  let body = '';
  req.on('data', (chunk) => { body += chunk; if (body.length > 120000) { reject(new Error('요청이 너무 커요.')); req.destroy(); } });
  req.on('end', () => { try { resolve(body ? JSON.parse(body) : {}); } catch (_) { reject(new Error('JSON 형식을 확인해 주세요.')); } });
  req.on('error', reject);
});
const loadSession = () => JSON.parse(fs.readFileSync(SESSION_FILE, 'utf8'));
async function post(route, data) {
  const session = loadSession();
  const response = await fetch(`http://${HOST}:${PORT}${route}`, {
    method: 'POST', headers: { 'Content-Type': 'application/json', 'X-ClassHub-Agent': session.secret }, body: JSON.stringify(data),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || '연결 프로그램이 요청을 처리하지 못했어요.');
  return result;
}
async function main() {
  const command = process.argv[2];
  if (command === 'start') {
    const secret = random(), code = String(crypto.randomInt(100000, 1000000));
    fs.writeFileSync(SESSION_FILE, JSON.stringify({ secret }), { mode: 0o600 });
    let appToken = '', pairedUid = '', jobs = [];
    const server = http.createServer(async (req, res) => {
      const origin = req.headers.origin;
      if (origin) {
        if (!ORIGINS.has(origin)) return send(res, 403, { error: '허용되지 않은 앱 주소예요.' });
        res.setHeader('Access-Control-Allow-Origin', origin);
        res.setHeader('Vary', 'Origin');
        res.setHeader('Access-Control-Allow-Private-Network', 'true');
        res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-ClassHub-App, X-ClassHub-Agent');
        res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      }
      if (req.method === 'OPTIONS') { res.writeHead(204); return res.end(); }
      try {
        const url = new URL(req.url, `http://${HOST}:${PORT}`);
        if (req.method === 'POST' && url.pathname === '/pair') {
          const body = await read(req);
          if (String(body.code) !== code || !/^[\w-]{5,200}$/.test(body.uid || '')) return send(res, 403, { error: '연결 번호나 계정을 확인해 주세요.' });
          if (pairedUid && pairedUid !== body.uid) return send(res, 403, { error: '이미 다른 계정이 연결돼 있어요. 연결 프로그램을 다시 시작해 주세요.' });
          pairedUid = body.uid; appToken = random();
          return send(res, 200, { token: appToken });
        }
        if (req.headers['x-classhub-agent'] === secret && req.method === 'POST' && url.pathname === '/stage') {
          if (!pairedUid) return send(res, 409, { error: 'ClassHub 앱에서 먼저 연결해 주세요.' });
          const plan = normalize(await read(req));
          const job = { id: crypto.randomUUID(), plan, status: 'pending', createdAt: Date.now() };
          jobs.push(job);
          return send(res, 200, { id: job.id, count: plan.items.length });
        }
        if (req.headers['x-classhub-agent'] === secret && req.method === 'POST' && url.pathname === '/status') {
          const { id } = await read(req);
          const job = jobs.find((item) => item.id === id);
          return job ? send(res, 200, { id, status: job.status, error: job.error || '' }) : send(res, 404, { error: '작업을 찾지 못했어요.' });
        }
        if (req.headers['x-classhub-app'] === appToken && appToken && req.method === 'GET' && url.pathname === '/next') {
          return send(res, 200, { job: jobs.find((item) => item.status === 'pending') || null });
        }
        if (req.headers['x-classhub-app'] === appToken && appToken && req.method === 'POST' && url.pathname === '/ack') {
          const { id, status, error } = await read(req);
          const job = jobs.find((item) => item.id === id);
          if (!job || !['saved', 'failed'].includes(status)) return send(res, 400, { error: '결과를 확인해 주세요.' });
          job.status = status; job.error = String(error || '').slice(0, 300);
          jobs = jobs.slice(-100);
          return send(res, 200, { ok: true });
        }
        if (url.pathname === '/next' || url.pathname === '/ack') return send(res, 401, { error: '연결이 만료됐어요.' });
        return send(res, 404, { error: '요청을 찾지 못했어요.' });
      } catch (error) { return send(res, 400, { error: error.message || '요청 오류' }); }
    });
    server.listen(PORT, HOST, () => console.log(`ClassHub 연결 번호: ${code}\n앱 설정에서 이 번호를 입력하세요. 종료: Ctrl+C`));
    const cleanup = () => { try { fs.unlinkSync(SESSION_FILE); } catch (_) {} server.close(); };
    process.once('SIGINT', cleanup); process.once('SIGTERM', cleanup);
    return;
  }
  if (command === 'stage') {
    const file = process.argv[3];
    if (!file) throw new Error('계획 JSON 파일 경로가 필요해요.');
    const plan = normalize(JSON.parse(fs.readFileSync(path.resolve(file), 'utf8')));
    console.log(JSON.stringify(await post('/stage', plan)));
    return;
  }
  if (command === 'status') { console.log(JSON.stringify(await post('/status', { id: process.argv[3] }))); return; }
  console.log('사용법: node bridge/classhub-bridge.cjs start | stage 계획.json | status 작업ID');
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });

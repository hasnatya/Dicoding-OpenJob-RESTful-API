const { test, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { once } = require('node:events');
const { spawn } = require('node:child_process');
const { setTimeout: delay } = require('node:timers/promises');
const { SMTPServer } = require('smtp-server');
const { simpleParser } = require('mailparser');
const amqp = require('amqplib');
const config = require('../src/config');
const pool = require('../src/config/database');
const cache = require('../src/services/cache');
const { publish } = require('../src/services/queue');
const base = `http://127.0.0.1:${config.port}`;
const tag = Date.now();
let owner; let candidate; let outsider; let company; let category; let job; let application;
let mq; let ch; let consumer; let smtp;
const messages = []; let consumerLog = '';

async function request(method, url, body, token) {
  const response = await fetch(`${base}${url}`, { method,
    headers: { ...(body === undefined ? {} : { 'Content-Type': 'application/json' }), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  const json = await response.json();
  return { code: response.status, body: json, source: response.headers.get('X-Data-Source') };
}
async function expectCode(method, url, body, token, code) {
  const response = await request(method, url, body, token);
  assert.equal(response.code, code, `${method} ${url}: ${JSON.stringify(response.body)}`);
  return response;
}
async function register(label) {
  const email = `${label}-${tag}@example.test`;
  const registered = await expectCode('POST', '/users', { name: `Test ${label}`, email, password: 'testPassword123', role: 'user' }, undefined, 201);
  const login = await expectCode('POST', '/authentications', { email, password: 'testPassword123' }, undefined, 200);
  return { id: registered.body.data.id, email, name: `Test ${label}`, token: login.body.data.accessToken };
}
async function waitUntil(predicate, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) { if (await predicate()) return; await delay(100); }
  throw new Error(`Timed out waiting for condition. Consumer log: ${consumerLog}`);
}
async function cacheCycle(url, token) {
  const first = await expectCode('GET', url, undefined, token, 200);
  const second = await expectCode('GET', url, undefined, token, 200);
  assert.equal(first.source, 'database', `Expected invalidated cache: ${url}`);
  assert.equal(second.source, 'cache', `Expected cache hit: ${url}`);
  return second.body;
}
after(async () => {
  if (consumer && consumer.exitCode === null) { consumer.kill('SIGTERM'); await once(consumer, 'exit'); }
  if (smtp) await new Promise((resolve) => smtp.close(resolve));
  if (mq) await mq.close();
  if (cache.client.isOpen) await cache.client.quit();
  await pool.end();
});

test('Advanced integration: PDF, Redis invalidation, RabbitMQ and owner-only email', async (t) => {
  await cache.client.connect();
  mq = await amqp.connect(config.rabbit.connection); ch = await mq.createConfirmChannel();
  const queue = await ch.checkQueue(config.rabbit.queue);
  assert.equal(queue.consumerCount, 0, 'Stop the openjob_consumer process first; this test starts its own consumer with a local SMTP sink.');
  owner = await register('owner'); candidate = await register('candidate'); outsider = await register('outsider');
  company = (await expectCode('POST', '/companies', { name: `QA company ${tag}`, location: 'Surabaya', description: 'QA' }, owner.token, 201)).body.data.id;
  category = (await expectCode('POST', '/categories', { name: `QA ${tag}` }, owner.token, 201)).body.data.id;
  job = (await expectCode('POST', '/jobs', { company_id: company, category_id: category, title: 'QA Backend', description: 'Test vacancy',
    job_type: 'full-time', experience_level: 'junior', location_type: 'remote', status: 'open' }, owner.token, 201)).body.data.id;

  await t.test('PDF MIME, signature, 5 MB cap, stored metadata, viewing, ownership and removal', async () => {
    async function upload(data, type, token = candidate.token) {
      const form = new FormData(); form.append('document', new Blob([data], { type }), 'test.pdf');
      const response = await fetch(`${base}/documents`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form });
      return { code: response.status, body: await response.json() };
    }
    assert.equal((await upload('plain text', 'text/plain')).code, 400);
    assert.equal((await upload('plain text', 'application/pdf')).code, 400);
    const oversized = Buffer.alloc(5 * 1024 * 1024 + 1, 32); oversized.write('%PDF-1.4');
    assert.equal((await upload(oversized, 'application/pdf')).code, 400);
    const exactLimit = await upload(oversized.subarray(0, 5 * 1024 * 1024), 'application/pdf');
    assert.equal(exactLimit.code, 201, 'A PDF of exactly 5 MiB must be accepted');
    await expectCode('DELETE', `/documents/${exactLimit.body.data.documentId}`, undefined, candidate.token, 200);
    const fixture = fs.readFileSync(path.join(__dirname, 'fixtures/sampe-data-karyawan.pdf'));
    const uploaded = await upload(fixture, 'application/pdf'); assert.equal(uploaded.code, 201);
    const document = uploaded.body.data;
    const stored = (await pool.query('SELECT * FROM documents WHERE id=$1', [document.documentId])).rows[0];
    assert.equal(stored.filename, document.filename); assert.equal(stored.size, fixture.length);
    const view = await fetch(`${base}/documents/${document.documentId}`);
    assert.equal(view.status, 200); assert.equal(view.headers.get('Content-Type'), 'application/pdf');
    assert.deepEqual(Buffer.from(await view.arrayBuffer()), fixture);
    await expectCode('DELETE', `/documents/${document.documentId}`, undefined, outsider.token, 403);
    await expectCode('DELETE', `/documents/${document.documentId}`, undefined, candidate.token, 200);
    assert.equal(fs.existsSync(path.join(config.uploadDir, document.filename)), false);
    await expectCode('GET', `/documents/${document.documentId}`, undefined, undefined, 404);
  });

  await t.test('Company and user cache expire in one hour and invalidate after update', async () => {
    await cacheCycle(`/companies/${company}`);
    const ttl = await cache.client.ttl(cache.key(`companies:${company}`)); assert.ok(ttl >= 3590 && ttl <= 3600);
    await expectCode('PUT', `/companies/${company}`, { name: 'Changed company', location: 'Surabaya', description: 'QA updated' }, owner.token, 200);
    assert.equal((await cacheCycle(`/companies/${company}`)).data.name, 'Changed company');
    await cacheCycle(`/users/${candidate.id}`);
    await expectCode('PUT', `/users/${candidate.id}`, { name: 'Updated Candidate' }, candidate.token, 200);
    assert.equal((await cacheCycle(`/users/${candidate.id}`)).data.name, 'Updated Candidate');
    candidate.name = 'Updated Candidate';
  });

  await t.test('Application CREATE/UPDATE invalidate detail and both lists; authorization holds on cache hit', async () => {
    await cacheCycle(`/applications/user/${candidate.id}`, candidate.token);
    await cacheCycle(`/applications/job/${job}`, owner.token);
    application = (await expectCode('POST', '/applications', { user_id: candidate.id, job_id: job, status: 'pending' }, candidate.token, 201)).body.data.id;
    await cacheCycle(`/applications/user/${candidate.id}`, candidate.token);
    await cacheCycle(`/applications/job/${job}`, owner.token);
    await cacheCycle(`/applications/${application}`, candidate.token);
    await expectCode('GET', `/applications/${application}`, undefined, outsider.token, 403);
    await expectCode('PUT', `/applications/${application}`, { status: 'accepted' }, candidate.token, 403);
    await expectCode('PUT', `/applications/${application}`, { status: 'accepted' }, owner.token, 200);
    assert.equal((await cacheCycle(`/applications/${application}`, candidate.token)).data.status, 'accepted');
    await cacheCycle(`/applications/user/${candidate.id}`, candidate.token);
    await cacheCycle(`/applications/job/${job}`, owner.token);
  });

  await t.test('Bookmarks isolate users and invalidate after create/delete', async () => {
    await cacheCycle('/bookmarks', candidate.token);
    await expectCode('POST', `/jobs/${job}/bookmark`, undefined, candidate.token, 201);
    assert.equal((await cacheCycle('/bookmarks', candidate.token)).data.bookmarks.length, 1);
    const other = await request('GET', '/bookmarks', undefined, outsider.token); assert.equal(other.body.data.bookmarks.length, 0);
    await expectCode('DELETE', `/jobs/${job}/bookmark`, undefined, candidate.token, 200);
    assert.equal((await cacheCycle('/bookmarks', candidate.token)).data.bookmarks.length, 0);
  });

  await t.test('Queue contains only application_id; failed/duplicate requests produce no new notification', async () => {
    await waitUntil(async () => (await pool.query('SELECT published_at FROM notification_outbox WHERE application_id=$1', [application])).rows[0].published_at);
    await expectCode('POST', '/applications', { user_id: candidate.id, job_id: job }, candidate.token, 400);
    await expectCode('POST', '/applications', { user_id: candidate.id, job_id: job }, undefined, 401);
    await expectCode('POST', '/applications', { user_id: outsider.id, job_id: job }, candidate.token, 403);
    await expectCode('POST', '/applications', { user_id: candidate.id, job_id: 'missing-job' }, candidate.token, 404);
    const held = []; let message;
    while ((message = await ch.get(config.rabbit.queue, { noAck: false }))) held.push(message);
    let matching = 0;
    for (const item of held) {
      const payload = JSON.parse(item.content.toString()); assert.deepEqual(Object.keys(payload), ['application_id']);
      if (payload.application_id === application) matching += 1;
      ch.nack(item, false, true);
    }
    assert.equal(matching, 1);
    assert.equal((await pool.query('SELECT COUNT(*)::int AS count FROM notification_outbox WHERE application_id=$1', [application])).rows[0].count, 1);
  });

  await t.test('Consumer delivers real SMTP mail only to DB job owner and suppresses redelivery', async () => {
    smtp = new SMTPServer({ authOptional: true, disabledCommands: ['AUTH', 'STARTTLS'],
      onData(stream, session, callback) {
        simpleParser(stream).then((mail) => { messages.push({ mail, recipients: session.envelope.rcptTo.map((item) => item.address) }); callback(); }, callback);
      },
    });
    await new Promise((resolve) => smtp.listen(0, '127.0.0.1', resolve));
    consumer = spawn(process.execPath, [path.join(__dirname, '../../openjob_consumer/src/index.js')], {
      cwd: path.join(__dirname, '../../openjob_consumer'),
      env: { ...process.env, MAIL_HOST: '127.0.0.1', MAIL_PORT: String(smtp.server.address().port), MAIL_USER: '', MAIL_PASSWORD: '', MAIL_SECURE: 'false' },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    consumer.stdout.on('data', (data) => { consumerLog += data; }); consumer.stderr.on('data', (data) => { consumerLog += data; });
    const matching = () => messages.filter((item) => item.mail.text?.includes(application));
    await waitUntil(() => matching().length === 1, 30000);
    assert.deepEqual(matching()[0].recipients, [owner.email]);
    assert.ok(matching()[0].mail.text.includes(candidate.email)); assert.ok(matching()[0].mail.text.includes(candidate.name));
    assert.ok(matching()[0].mail.text.includes('Tanggal lamaran:'));
    await waitUntil(async () => (await pool.query('SELECT notification_sent_at FROM applications WHERE id=$1', [application])).rows[0].notification_sent_at);
    await publish(ch, application);
    await delay(800);
    assert.equal(matching().length, 1);
  });

  await t.test('Deleting application and company removes stale cache entries', async () => {
    await expectCode('DELETE', `/applications/${application}`, undefined, candidate.token, 200);
    await expectCode('GET', `/applications/${application}`, undefined, candidate.token, 404);
    assert.equal((await cacheCycle(`/applications/user/${candidate.id}`, candidate.token)).data.applications.length, 0);
    await expectCode('DELETE', `/jobs/${job}`, undefined, owner.token, 200);
    await request('GET', `/companies/${company}`); await request('GET', `/companies/${company}`);
    await expectCode('DELETE', `/companies/${company}`, undefined, owner.token, 200);
    assert.equal(await cache.client.exists(cache.key(`companies:${company}`)), 0);
    await expectCode('GET', `/companies/${company}`, undefined, undefined, 404);
    await expectCode('DELETE', `/categories/${category}`, undefined, owner.token, 200);
  });
});

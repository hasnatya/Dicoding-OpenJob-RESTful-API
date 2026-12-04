const amqp = require('amqplib');
const config = require('../config');
const pool = require('../config/database');
let connection; let channel; let connecting; let timer; let flushing = false; let stopping = false;
const deadQueue = `${config.rabbit.queue}.dead`;

async function configureChannel(ch) {
  await ch.assertQueue(deadQueue, { durable: true });
  await ch.assertQueue(config.rabbit.queue, { durable: true,
    arguments: { 'x-dead-letter-exchange': '', 'x-dead-letter-routing-key': deadQueue } });
}
async function connect() {
  if (channel) return channel;
  if (connecting) return connecting;
  connecting = (async () => {
    connection = await amqp.connect(config.rabbit.connection, { timeout: 5000 });
    connection.on('error', (error) => console.error('RabbitMQ:', error.message));
    connection.on('close', () => { channel = null; });
    channel = await connection.createConfirmChannel();
    channel.on('error', (error) => console.error('RabbitMQ channel:', error.message));
    channel.on('close', () => { channel = null; });
    await configureChannel(channel);
    return channel;
  })();
  try { return await connecting; } finally { connecting = null; }
}
async function publish(ch, applicationId, options = {}) {
  // Only application_id is put in the message body; personal data stays in PostgreSQL.
  return new Promise((resolve, reject) => ch.sendToQueue(config.rabbit.queue,
    Buffer.from(JSON.stringify({ application_id: applicationId })),
    { persistent: true, contentType: 'application/json', messageId: applicationId, ...options },
    (error) => error ? reject(error) : resolve()));
}
async function flushOutbox() {
  if (flushing || stopping) return;
  flushing = true;
  let db;
  try {
    const ch = await connect();
    db = await pool.connect(); await db.query('BEGIN');
    const { rows } = await db.query(`SELECT application_id FROM notification_outbox WHERE published_at IS NULL
      ORDER BY created_at LIMIT 50 FOR UPDATE SKIP LOCKED`);
    for (const row of rows) {
      await publish(ch, row.application_id);
      await db.query('UPDATE notification_outbox SET published_at=NOW() WHERE application_id=$1', [row.application_id]);
    }
    await db.query('COMMIT');
  } catch (error) {
    if (db) await db.query('ROLLBACK').catch(() => {});
    // The committed outbox row is retained and will be retried.
    console.error('Outbox publish deferred:', error.message);
  } finally { db?.release(); flushing = false; }
}
async function startPublisher() {
  stopping = false;
  await connect();
  timer = setInterval(() => { void flushOutbox(); }, 1000);
  timer.unref();
  await flushOutbox();
}
async function close() {
  stopping = true; clearInterval(timer);
  while (flushing) await new Promise((resolve) => setTimeout(resolve, 20));
  if (connection) await connection.close().catch(() => {});
}
module.exports = { configureChannel, publish, flushOutbox, startPublisher, close };

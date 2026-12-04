const amqp = require('amqplib');
const nodemailer = require('nodemailer');
const { setTimeout: delay } = require('node:timers/promises');
const config = require('./config');
const pool = require('./config/database');
const { configureChannel, publish } = require('./services/queue');
const transporter = nodemailer.createTransport(config.mail);
let connection; let channel; let stopping = false;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));

async function notifyOwner(applicationId) {
  const db = await pool.connect();
  try {
    await db.query('BEGIN');
    const { rows } = await db.query(`SELECT a.id,a.created_at,a.notification_sent_at,
      applicant.name AS applicant_name,applicant.email AS applicant_email,
      owner.email AS owner_email,j.title AS job_title
      FROM applications a JOIN users applicant ON applicant.id=a.user_id
      JOIN jobs j ON j.id=a.job_id JOIN users owner ON owner.id=j.owner_id
      WHERE a.id=$1 FOR UPDATE OF a`, [applicationId]);
    const application = rows[0];
    if (!application) throw new Error('Application not found in database');
    if (!application.notification_sent_at) {
      const date = new Date(application.created_at).toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', dateStyle: 'full', timeStyle: 'short' });
      const text = `Lamaran baru untuk ${application.job_title}\nNama pelamar: ${application.applicant_name}\nEmail pelamar: ${application.applicant_email}\nTanggal lamaran: ${date} WIB\nID lamaran: ${application.id}`;
      await transporter.sendMail({
        from: config.mailFrom, to: application.owner_email,
        subject: `Lamaran baru: ${application.job_title}`,
        messageId: `<${application.id}@openjob.local>`, text,
        html: `<h2>Lamaran baru</h2><p>Lowongan: ${escapeHtml(application.job_title)}</p><p>Nama pelamar: ${escapeHtml(application.applicant_name)}<br>Email pelamar: ${escapeHtml(application.applicant_email)}<br>Tanggal lamaran: ${escapeHtml(date)} WIB</p>`,
      });
      await db.query('UPDATE applications SET notification_sent_at=NOW() WHERE id=$1', [applicationId]);
      console.log(`Notification sent for application ${applicationId}`);
    }
    await db.query('COMMIT');
  } catch (error) { await db.query('ROLLBACK'); throw error; } finally { db.release(); }
}
async function consume(ch, message) {
  if (!message) return;
  let applicationId;
  try {
    const payload = JSON.parse(message.content.toString());
    if (Object.keys(payload).length !== 1 || typeof payload.application_id !== 'string') throw new Error('Invalid message payload');
    applicationId = payload.application_id;
  } catch (error) { console.error(error.message); ch.nack(message, false, false); return; }
  try { await notifyOwner(applicationId); ch.ack(message); }
  catch (error) {
    console.error(`Notification failed for ${applicationId}:`, error.message);
    const attempts = Number(message.properties.headers?.attempts || 0);
    if (attempts >= 3) { ch.nack(message, false, false); return; }
    try {
      await delay(2000 * (attempts + 1));
      await publish(ch, applicationId, { headers: { attempts: attempts + 1 } });
      ch.ack(message);
    } catch { if (connection) await connection.close().catch(() => {}); }
  }
}
async function main() {
  await pool.query('SELECT 1');
  await transporter.verify();
  while (!stopping) {
    try {
      connection = await amqp.connect(config.rabbit.connection, { timeout: 5000 });
      connection.on('error', (error) => console.error('Consumer RabbitMQ:', error.message));
      const closed = new Promise((resolve) => connection.once('close', resolve));
      channel = await connection.createConfirmChannel();
      channel.on('error', (error) => console.error('Consumer channel:', error.message));
      await configureChannel(channel);
      await channel.prefetch(1);
      await channel.consume(config.rabbit.queue, (message) => { void consume(channel, message).catch((error) => console.error(error.message)); });
      console.log(`Consumer ready: ${config.rabbit.queue}`);
      await closed;
    } catch (error) { console.error('Consumer connection failed:', error.message); }
    if (!stopping) await delay(2000);
  }
}
async function stop() {
  stopping = true;
  if (connection) await connection.close().catch(() => {});
  transporter.close(); await pool.end();
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop().then(() => process.exit(0)));
main().catch(async (error) => { console.error('Consumer failed:', error.message); await stop(); process.exit(1); });

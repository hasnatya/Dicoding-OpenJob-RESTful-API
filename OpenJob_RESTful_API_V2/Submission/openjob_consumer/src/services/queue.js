const config = require('../config');
const deadQueue = `${config.rabbit.queue}.dead`;

// Kontrak antrean sama dengan publisher API, tanpa mengimpor source API.
async function configureChannel(ch) {
  await ch.assertQueue(deadQueue, { durable: true });
  await ch.assertQueue(config.rabbit.queue, { durable: true,
    arguments: { 'x-dead-letter-exchange': '', 'x-dead-letter-routing-key': deadQueue } });
}

async function publish(ch, applicationId, options = {}) {
  // Hanya application_id yang dikirim; data pelamar tetap dibaca dari PostgreSQL.
  return new Promise((resolve, reject) => ch.sendToQueue(config.rabbit.queue,
    Buffer.from(JSON.stringify({ application_id: applicationId })),
    { persistent: true, contentType: 'application/json', messageId: applicationId, ...options },
    (error) => error ? reject(error) : resolve()));
}

module.exports = { configureChannel, publish };

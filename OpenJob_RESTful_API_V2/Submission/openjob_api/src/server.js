const config = require('./config');
const pool = require('./config/database');
const cache = require('./services/cache');
const queue = require('./services/queue');
const app = require('./app');
let server;
async function start() {
  config.validate();
  await pool.query('SELECT 1');
  await cache.client.connect();
  await queue.startPublisher();
  server = app.listen(config.port, config.host, () => console.log(`OpenJob API listening on port ${config.port}`));
}
let closing = false;
async function stop() {
  if (closing) return;
  closing = true;
  if (server) await new Promise((resolve) => server.close(resolve));
  await queue.close();
  if (cache.client.isOpen) await cache.client.quit();
  await pool.end();
}
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => stop().then(() => process.exit(0)));
start().catch(async (error) => { console.error('Startup failed:', error.message); await stop(); process.exit(1); });

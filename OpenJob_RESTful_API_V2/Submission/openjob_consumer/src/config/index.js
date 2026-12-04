const path = require('node:path');
require('dotenv').config({ path: process.env.ENV_FILE || path.resolve(__dirname, '../../.env'), quiet: true });

const env = process.env;
const bool = (value, fallback = false) => value === undefined ? fallback : value === 'true';

// Consumer memiliki konfigurasi sendiri; tidak memuat file dari proyek API.
module.exports = {
  database: {
    host: env.PGHOST || 'localhost', port: Number(env.PGPORT || 5432),
    user: env.PGUSER || 'openjob', password: env.PGPASSWORD,
    database: env.PGDATABASE || 'openjob',
    connectionTimeoutMillis: 5000,
    ...(bool(env.PGSSL) ? { ssl: { rejectUnauthorized: true } } : {}),
  },
  rabbit: {
    connection: env.AMQP_URL || { protocol: 'amqp', hostname: env.RABBITMQ_HOST || 'localhost',
      port: Number(env.RABBITMQ_PORT || 5672), username: env.RABBITMQ_USER || 'guest',
      password: env.RABBITMQ_PASSWORD || 'guest', vhost: env.RABBITMQ_VHOST || '/', heartbeat: 30 },
    queue: env.RABBITMQ_QUEUE || 'openjob.applications',
  },
  mail: {
    host: env.MAIL_HOST || 'localhost', port: Number(env.MAIL_PORT || 1025),
    secure: bool(env.MAIL_SECURE),
    ...(env.MAIL_USER ? { auth: { user: env.MAIL_USER, pass: env.MAIL_PASSWORD } } : {}),
    connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000,
  },
  mailFrom: env.MAIL_FROM || env.MAIL_USER || 'OpenJob <no-reply@openjob.test>',
};

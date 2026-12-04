const path = require('node:path');
require('dotenv').config({ path: process.env.ENV_FILE || path.resolve(__dirname, '../../.env'), quiet: true });

const env = process.env;
const bool = (value, fallback = false) => value === undefined ? fallback : value === 'true';
const config = {
  host: env.HOST || '0.0.0.0',
  port: Number(env.PORT || 3000),
  database: {
    host: env.PGHOST || 'localhost', port: Number(env.PGPORT || 5432),
    user: env.PGUSER || 'openjob', password: env.PGPASSWORD,
    database: env.PGDATABASE || 'openjob',
    connectionTimeoutMillis: 5000,
    ...(bool(env.PGSSL) ? { ssl: { rejectUnauthorized: true } } : {}),
  },
  jwt: { access: env.ACCESS_TOKEN_KEY, refresh: env.REFRESH_TOKEN_KEY,
    accessAge: env.ACCESS_TOKEN_AGE || '1h', refreshAge: env.REFRESH_TOKEN_AGE || '7d' },
  redis: {
    socket: { host: env.REDIS_HOST || 'localhost', port: Number(env.REDIS_PORT || 6379),
      connectTimeout: 5000, reconnectStrategy: (retries) => Math.min(1000 * (retries + 1), 5000) },
    ...(env.REDIS_USER ? { username: env.REDIS_USER } : {}),
    ...(env.REDIS_PASSWORD ? { password: env.REDIS_PASSWORD } : {}),
    database: Number(env.REDIS_DB || 0),
  },
  cachePrefix: env.REDIS_PREFIX || 'openjob:',
  cacheTtl: 3600,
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
  uploadDir: path.resolve(__dirname, '../..', env.UPLOAD_DIR || 'uploads'),
  maxUpload: 5 * 1024 * 1024,
};

config.validate = () => {
  for (const [name, value] of Object.entries({ ACCESS_TOKEN_KEY: config.jwt.access, REFRESH_TOKEN_KEY: config.jwt.refresh })) {
    if (!value || value.length < 32 || value.startsWith('GANTI_')) {
      throw new Error(`${name} harus diganti dengan secret acak minimal 32 karakter. Jalankan npm run generate:secrets.`);
    }
  }
  if (config.jwt.access === config.jwt.refresh) throw new Error('Secret access dan refresh harus berbeda.');
};
module.exports = config;

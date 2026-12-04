const { Pool } = require('pg');
const config = require('./index');
const pool = new Pool(config.database);
pool.on('error', (error) => console.error('PostgreSQL connection error:', error.message));
module.exports = pool;

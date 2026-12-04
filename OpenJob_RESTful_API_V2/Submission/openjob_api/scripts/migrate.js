const path = require('node:path');
const config = require('../src/config');

async function main() {
  const { runner } = await import('node-pg-migrate');
  const direction = process.argv[2] || 'up';
  if (!['up', 'down'].includes(direction)) throw new Error('Gunakan npm run migrate -- up atau down');
  await runner({ databaseUrl: config.database,
    dir: path.resolve(__dirname, '../migrations'), migrationsTable: 'pgmigrations',
    direction, count: direction === 'down' ? 1 : Infinity, checkOrder: true,
    verbose: true,
  });
}
main().catch((error) => { console.error(error.message); process.exitCode = 1; });

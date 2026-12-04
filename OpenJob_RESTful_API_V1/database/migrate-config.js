require('dotenv').config();

const { spawnSync } = require('child_process');
const path = require('path');

const databaseUrl =
    `postgresql://${encodeURIComponent(process.env.PGUSER)}:` +
    `${encodeURIComponent(process.env.PGPASSWORD || '')}@` +
    `${process.env.PGHOST}:${process.env.PGPORT}/` +
    `${process.env.PGDATABASE}`;

const migrateCli = path.resolve(
    __dirname,
    '..',
    'node_modules',
    'node-pg-migrate',
    'bin',
    'node-pg-migrate.js'
);

const args = process.argv.slice(2);

const commandArgs = args.length > 0 ? args : ['up'];

const result = spawnSync(
    process.execPath,
    [
        migrateCli,
        ...commandArgs,
        '--migrations-dir',
        'database/migrations'
    ],
    {
        stdio: 'inherit',
        env: {
            ...process.env,
            DATABASE_URL: databaseUrl
        }
    }
);

process.exit(result.status ?? 1);

const fs = require('node:fs');
const path = require('node:path');
const { randomBytes } = require('node:crypto');
const filename = path.resolve(__dirname, '../.env');
if (!fs.existsSync(filename)) fs.copyFileSync(path.resolve(__dirname, '../.env.example'), filename);
let text = fs.readFileSync(filename, 'utf8');
for (const key of ['ACCESS_TOKEN_KEY', 'REFRESH_TOKEN_KEY']) {
  const current = text.match(new RegExp(`^${key}=(.*)$`, 'm'))?.[1]?.trim().replace(/^['"]|['"]$/g, '');
  if (current && !current.startsWith('GANTI_')) continue;
  text = text.replace(new RegExp(`^${key}=.*$`, 'm'), `${key}=${randomBytes(48).toString('hex')}`);
}
fs.writeFileSync(filename, text);
console.log('Placeholder secret JWT diganti di .env. Secret yang sudah ada dipertahankan.');

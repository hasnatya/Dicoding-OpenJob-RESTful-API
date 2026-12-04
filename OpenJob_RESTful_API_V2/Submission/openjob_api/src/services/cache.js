const { createClient } = require('redis');
const config = require('../config');
const client = createClient(config.redis);
client.on('error', (error) => console.error('Redis:', error.message));
const key = (suffix) => `${config.cachePrefix}${suffix}`;

async function read(res, suffix, loader) {
  const cached = await client.get(key(suffix));
  if (cached !== null) {
    res.set('X-Data-Source', 'cache');
    return JSON.parse(cached);
  }
  const data = await loader();
  await client.set(key(suffix), JSON.stringify(data), { EX: config.cacheTtl });
  res.set('X-Data-Source', 'database');
  return data;
}
async function invalidate(...suffixes) {
  if (suffixes.length) await client.del(suffixes.map(key));
}
// Joins depend on company/category/job/user data. Clear only this app's namespace.
async function invalidateAll() {
  for await (const keys of client.scanIterator({ MATCH: `${config.cachePrefix}*`, COUNT: 100 })) {
    if (keys.length) await client.del(keys);
  }
}
async function invalidateApplication(app) {
  await invalidate(`applications:${app.id}`, `applications:user:${app.user_id}`, `applications:job:${app.job_id}`);
}
module.exports = { client, read, invalidate, invalidateAll, invalidateApplication, key };

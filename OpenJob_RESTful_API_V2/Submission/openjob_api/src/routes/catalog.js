const { Router } = require('express');
const pool = require('../config/database');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const cache = require('../services/cache');
const id = require('../utils/id');
const { success, notFound, HttpError } = require('../utils/http');

// Resource metadata is defined in code, never taken from request input.
function catalog(table, singular, columns) {
  const router = Router();
  const fields = `id, ${columns.join(', ')}, created_at, updated_at`;
  const get = async (resourceId) => {
    const { rows } = await pool.query(`SELECT ${fields} FROM ${table} WHERE id=$1 AND deleted_at IS NULL`, [resourceId]);
    if (!rows[0]) throw notFound(singular);
    return rows[0];
  };
  const checkOwner = async (resourceId, userId) => {
    const { rows } = await pool.query(`SELECT owner_id FROM ${table} WHERE id=$1 AND deleted_at IS NULL`, [resourceId]);
    if (!rows[0]) throw notFound(singular);
    if (rows[0].owner_id !== userId) throw new HttpError(403, 'Only the owner may modify this resource');
  };
  router.get('/', async (req, res) => success(res, { [table]: (await pool.query(`SELECT ${fields} FROM ${table} WHERE deleted_at IS NULL ORDER BY created_at,id`)).rows }));
  router.get('/:id', async (req, res) => success(res, table === 'companies'
    ? await cache.read(res, `companies:${req.params.id}`, () => get(req.params.id)) : await get(req.params.id)));
  router.post('/', auth, validate(singular), async (req, res) => {
    const values = [id(singular), ...columns.map((column) => req.body[column]), req.auth.id];
    const { rows } = await pool.query(`INSERT INTO ${table}(id,${columns.join(',')},owner_id) VALUES(${values.map((_, index) => `$${index + 1}`).join(',')}) RETURNING ${fields}`, values);
    await cache.invalidateAll();
    return success(res, rows[0], `${singular} created`, 201);
  });
  router.put('/:id', auth, validate(singular), async (req, res) => {
    await checkOwner(req.params.id, req.auth.id);
    const values = columns.map((column) => req.body[column]); values.push(req.params.id);
    await pool.query(`UPDATE ${table} SET ${columns.map((column, index) => `${column}=$${index + 1}`).join(',')},updated_at=NOW() WHERE id=$${values.length}`, values);
    await cache.invalidateAll();
    return success(res, undefined, `${singular} updated`);
  });
  router.delete('/:id', auth, async (req, res) => {
    await checkOwner(req.params.id, req.auth.id);
    const fk = table === 'companies' ? 'company_id' : 'category_id';
    const activeJobs = await pool.query(`SELECT 1 FROM jobs WHERE ${fk}=$1 AND deleted_at IS NULL LIMIT 1`, [req.params.id]);
    if (activeJobs.rowCount) throw new HttpError(400, 'Delete related jobs first');
    await pool.query(`UPDATE ${table} SET deleted_at=NOW(),updated_at=NOW() WHERE id=$1`, [req.params.id]);
    await cache.invalidateAll();
    return success(res, undefined, `${singular} deleted`);
  });
  return router;
}
module.exports = {
  companies: catalog('companies', 'company', ['name', 'location', 'description']),
  categories: catalog('categories', 'category', ['name']),
};

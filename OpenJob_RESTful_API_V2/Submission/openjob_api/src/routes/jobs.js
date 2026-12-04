const router = require('express').Router();
const pool = require('../config/database');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const cache = require('../services/cache');
const id = require('../utils/id');
const { success, notFound, HttpError } = require('../utils/http');
const columns = ['company_id', 'category_id', 'title', 'description', 'job_type', 'experience_level',
  'location_type', 'location_city', 'salary_min', 'salary_max', 'is_salary_visible', 'status'];
// Collection contract: 13 fields in job summaries, full fields in detail.
const summary = `j.id,j.company_id,j.category_id,j.title,j.job_type,j.experience_level,
  j.location_type,j.location_city,j.salary_min,j.salary_max,j.is_salary_visible,j.status,c.name AS company_name`;
const joins = 'FROM jobs j JOIN companies c ON c.id=j.company_id JOIN categories k ON k.id=j.category_id';
const active = 'j.deleted_at IS NULL AND c.deleted_at IS NULL AND k.deleted_at IS NULL';

async function list(req, res, extra = '', values = []) {
  const clauses = [active];
  if (extra) clauses.push(extra);
  for (const [parameter, column] of [['title', 'j.title'], ['company-name', 'c.name']]) {
    if (req.query[parameter] !== undefined && typeof req.query[parameter] !== 'string') throw new HttpError(400, 'Search parameters must be strings');
    const value = req.query[parameter]?.trim();
    if (value) { values.push(`%${value.replace(/[\\%_]/g, '\\$&')}%`); clauses.push(`${column} ILIKE $${values.length}`); }
  }
  const { rows } = await pool.query(`SELECT ${summary} ${joins} WHERE ${clauses.join(' AND ')} ORDER BY j.created_at,j.id`, values);
  return success(res, { jobs: rows });
}
async function checkReferences(payload, userId) {
  const company = await pool.query('SELECT owner_id FROM companies WHERE id=$1 AND deleted_at IS NULL', [payload.company_id]);
  if (!company.rows[0]) throw notFound('Company');
  if (company.rows[0].owner_id !== userId) throw new HttpError(403, 'Only the company owner may post a job');
  const category = await pool.query('SELECT 1 FROM categories WHERE id=$1 AND deleted_at IS NULL', [payload.category_id]);
  if (!category.rowCount) throw notFound('Category');
}
async function checkOwner(jobId, userId) {
  const { rows } = await pool.query('SELECT owner_id FROM jobs WHERE id=$1 AND deleted_at IS NULL', [jobId]);
  if (!rows[0]) throw notFound('Job');
  if (rows[0].owner_id !== userId) throw new HttpError(403, 'Only the job owner may modify this job');
}
router.get('/', (req, res) => list(req, res));
router.get('/company/:companyId', (req, res) => list(req, res, 'j.company_id=$1', [req.params.companyId]));
router.get('/category/:categoryId', (req, res) => list(req, res, 'j.category_id=$1', [req.params.categoryId]));
router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`SELECT ${summary}, j.description,j.created_at,j.updated_at,k.name AS category_name ${joins} WHERE ${active} AND j.id=$1`, [req.params.id]);
  if (!rows[0]) throw notFound('Job');
  return success(res, rows[0]);
});
router.post('/', auth, validate('job'), async (req, res) => {
  await checkReferences(req.body, req.auth.id);
  const values = [id('job'), ...columns.map((column) => req.body[column]), req.auth.id];
  const { rows } = await pool.query(`INSERT INTO jobs(id,${columns.join(',')},owner_id) VALUES(${values.map((_, index) => `$${index + 1}`).join(',')}) RETURNING id`, values);
  await cache.invalidateAll();
  return success(res, rows[0], 'Job created', 201);
});
router.put('/:id', auth, validate('job'), async (req, res) => {
  await checkOwner(req.params.id, req.auth.id); await checkReferences(req.body, req.auth.id);
  const values = columns.map((column) => req.body[column]); values.push(req.params.id);
  await pool.query(`UPDATE jobs SET ${columns.map((column, index) => `${column}=$${index + 1}`).join(',')}, updated_at=NOW() WHERE id=$${values.length}`, values);
  await cache.invalidateAll();
  return success(res, undefined, 'Job updated');
});
router.delete('/:id', auth, async (req, res) => {
  await checkOwner(req.params.id, req.auth.id);
  await pool.query('UPDATE jobs SET deleted_at=NOW(),updated_at=NOW() WHERE id=$1', [req.params.id]);
  await cache.invalidateAll();
  return success(res, undefined, 'Job deleted');
});
module.exports = router;

const router = require('express').Router();
const pool = require('../config/database');
const auth = require('../middleware/auth');
const cache = require('../services/cache');
const service = require('../services/bookmarks');
const id = require('../utils/id');
const { success, notFound } = require('../utils/http');
router.get('/bookmarks', auth, async (req, res) => {
  const bookmarks = await cache.read(res, `bookmarks:${req.auth.id}`, () => service.list(req.auth.id));
  return success(res, { bookmarks });
});
router.post('/jobs/:jobId/bookmark', auth, async (req, res) => {
  const job = await pool.query('SELECT 1 FROM jobs WHERE id=$1 AND deleted_at IS NULL', [req.params.jobId]);
  if (!job.rowCount) throw notFound('Job');
  const { rows } = await pool.query('INSERT INTO bookmarks(id,user_id,job_id) VALUES($1,$2,$3) RETURNING id',
    [id('bookmark'), req.auth.id, req.params.jobId]);
  await cache.invalidate(`bookmarks:${req.auth.id}`);
  return success(res, rows[0], 'Bookmark created', 201);
});
router.get('/jobs/:jobId/bookmark/:id', auth, async (req, res) => {
  const rows = await service.list(req.auth.id, req.params.id, req.params.jobId);
  if (!rows[0]) throw notFound('Bookmark');
  return success(res, rows[0]);
});
router.delete('/jobs/:jobId/bookmark', auth, async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM bookmarks WHERE user_id=$1 AND job_id=$2', [req.auth.id, req.params.jobId]);
  if (!rowCount) throw notFound('Bookmark');
  await cache.invalidate(`bookmarks:${req.auth.id}`);
  return success(res, undefined, 'Bookmark deleted');
});
module.exports = router;

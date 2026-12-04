const router = require('express').Router();
const pool = require('../config/database');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const cache = require('../services/cache');
const queue = require('../services/queue');
const service = require('../services/applications');
const id = require('../utils/id');
const { success, notFound, HttpError } = require('../utils/http');
router.use(auth);
router.post('/', validate('application'), async (req, res) => {
  if (req.body.user_id !== req.auth.id) throw new HttpError(403, 'You can only apply as yourself');
  const db = await pool.connect(); let application;
  try {
    await db.query('BEGIN');
    const { rows } = await db.query('SELECT id,status FROM jobs WHERE id=$1 AND deleted_at IS NULL FOR SHARE', [req.body.job_id]);
    if (!rows[0]) throw notFound('Job');
    if (rows[0].status !== 'open') throw new HttpError(400, 'This job is closed');
    const created = await db.query(`INSERT INTO applications(id,user_id,job_id,status) VALUES($1,$2,$3,'pending')
      RETURNING id,user_id,job_id,status,created_at,updated_at`, [id('application'), req.auth.id, req.body.job_id]);
    application = created.rows[0];
    await db.query('INSERT INTO notification_outbox(application_id) VALUES($1)', [application.id]);
    await db.query('COMMIT');
  } catch (error) { await db.query('ROLLBACK'); throw error; } finally { db.release(); }
  await cache.invalidateApplication(application);
  // Do not wait for SMTP. The publisher reads only committed outbox records.
  void queue.flushOutbox();
  return success(res, application, 'Application created; owner notification queued', 201);
});
router.get('/', async (req, res) => success(res, { applications: await service.list('a.user_id=$1 OR j.owner_id=$1', [req.auth.id]) }));
router.get('/user/:userId', async (req, res) => {
  if (req.params.userId !== req.auth.id) {
    const user = await pool.query('SELECT 1 FROM users WHERE id=$1', [req.params.userId]);
    if (user.rowCount) throw new HttpError(403, 'You can only view your own application list');
    return success(res, { applications: [] });
  }
  const applications = await cache.read(res, `applications:user:${req.params.userId}`,
    () => service.list('a.user_id=$1', [req.params.userId]));
  return success(res, { applications });
});
router.get('/job/:jobId', async (req, res) => {
  const job = await pool.query('SELECT owner_id FROM jobs WHERE id=$1 AND deleted_at IS NULL', [req.params.jobId]);
  if (!job.rows[0]) return success(res, { applications: [] });
  if (job.rows[0].owner_id !== req.auth.id) throw new HttpError(403, 'Only the job owner may list its applicants');
  const applications = await cache.read(res, `applications:job:${req.params.jobId}`,
    () => service.list('a.job_id=$1', [req.params.jobId]));
  return success(res, { applications });
});
router.get('/:id', async (req, res) => {
  await service.authorize(req.params.id, req.auth.id);
  const application = await cache.read(res, `applications:${req.params.id}`, () => service.detail(req.params.id));
  return success(res, application);
});
router.put('/:id', validate('applicationUpdate'), async (req, res) => {
  const application = await service.authorize(req.params.id, req.auth.id, true);
  await pool.query('UPDATE applications SET status=$1,updated_at=NOW() WHERE id=$2', [req.body.status, req.params.id]);
  await cache.invalidateApplication(application);
  return success(res, undefined, 'Application updated');
});
router.delete('/:id', async (req, res) => {
  const application = await service.authorize(req.params.id, req.auth.id);
  await pool.query('UPDATE applications SET deleted_at=NOW(),updated_at=NOW() WHERE id=$1', [req.params.id]);
  await cache.invalidateApplication(application);
  return success(res, undefined, 'Application deleted');
});
module.exports = router;

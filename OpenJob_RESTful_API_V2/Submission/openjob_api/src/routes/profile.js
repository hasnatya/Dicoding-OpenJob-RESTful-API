const router = require('express').Router();
const pool = require('../config/database');
const auth = require('../middleware/auth');
const cache = require('../services/cache');
const applications = require('../services/applications');
const bookmarks = require('../services/bookmarks');
const { success } = require('../utils/http');
router.use(auth);
router.get('/', async (req, res) => {
  const { rows } = await pool.query('SELECT id,name,email,role,created_at,updated_at FROM users WHERE id=$1', [req.auth.id]);
  return success(res, rows[0]);
});
router.get('/applications', async (req, res) => success(res, { applications: await applications.list('a.user_id=$1', [req.auth.id], true) }));
router.get('/bookmarks', async (req, res) => success(res, {
  bookmarks: await cache.read(res, `bookmarks:${req.auth.id}`, () => bookmarks.list(req.auth.id)),
}));
module.exports = router;

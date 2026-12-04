const router = require('express').Router();
const bcrypt = require('bcryptjs');
const pool = require('../config/database');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const cache = require('../services/cache');
const id = require('../utils/id');
const { success, notFound, HttpError } = require('../utils/http');
const fields = 'id, name, email, role, created_at, updated_at';

router.post('/', validate('user'), async (req, res) => {
  const { name, email, password, role } = req.body;
  const hash = await bcrypt.hash(password, 12);
  const result = await pool.query(`INSERT INTO users(id,name,email,password,role) VALUES($1,$2,$3,$4,$5) RETURNING ${fields}`,
    [id('user'), name, email.toLowerCase(), hash, role]);
  return success(res, result.rows[0], 'User created', 201);
});
router.get('/:id', async (req, res) => {
  const user = await cache.read(res, `users:${req.params.id}`, async () => {
    const result = await pool.query(`SELECT ${fields} FROM users WHERE id=$1`, [req.params.id]);
    if (!result.rows[0]) throw notFound('User');
    return result.rows[0];
  });
  return success(res, user);
});
router.put('/:id', auth, validate('userUpdate'), async (req, res) => {
  if (req.auth.id !== req.params.id) throw new HttpError(403, 'You can only update your own profile');
  const values = []; const columns = [];
  for (const [field, raw] of Object.entries(req.body)) {
    let value = raw;
    if (field === 'password') value = await bcrypt.hash(raw, 12);
    if (field === 'email') value = raw.toLowerCase();
    values.push(value); columns.push(`${field}=$${values.length}`);
  }
  values.push(req.params.id);
  await pool.query(`UPDATE users SET ${columns.join(',')}, updated_at=NOW() WHERE id=$${values.length}`, values);
  await cache.invalidateAll();
  return success(res, undefined, 'User updated');
});
module.exports = router;

const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { createHash, randomUUID } = require('node:crypto');
const pool = require('../config/database');
const config = require('../config');
const validate = require('../middleware/validate');
const { HttpError, success } = require('../utils/http');
const hash = (token) => createHash('sha256').update(token).digest('hex');
const sign = (userId, type) => jwt.sign({ type }, config.jwt[type], {
  subject: userId, algorithm: 'HS256', issuer: 'openjob', audience: 'openjob-api',
  expiresIn: config.jwt[`${type}Age`], jwtid: randomUUID(),
});
router.post('/', validate('login'), async (req, res) => {
  const { rows } = await pool.query('SELECT id,password FROM users WHERE email=$1', [req.body.email.toLowerCase()]);
  if (!rows[0] || !await bcrypt.compare(req.body.password, rows[0].password)) throw new HttpError(401, 'Invalid email or password');
  const accessToken = sign(rows[0].id, 'access'); const refreshToken = sign(rows[0].id, 'refresh');
  await pool.query('INSERT INTO authentications(token_hash,user_id,expires_at) VALUES($1,$2,$3)',
    [hash(refreshToken), rows[0].id, new Date(jwt.decode(refreshToken).exp * 1000)]);
  return success(res, { accessToken, refreshToken }, 'Login successful');
});
router.put('/', validate('refresh'), async (req, res) => {
  const token = req.body.refreshToken;
  let payload;
  try {
    payload = jwt.verify(token, config.jwt.refresh, { algorithms: ['HS256'], issuer: 'openjob', audience: 'openjob-api' });
    if (payload.type !== 'refresh') throw new Error('Wrong token type');
  } catch { throw new HttpError(400, 'Invalid refresh token'); }
  const { rowCount } = await pool.query('SELECT 1 FROM authentications WHERE token_hash=$1 AND expires_at>NOW()', [hash(token)]);
  if (!rowCount) throw new HttpError(400, 'Refresh token was revoked or not found');
  return success(res, { accessToken: sign(payload.sub, 'access') });
});
router.delete('/', validate('refresh'), async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM authentications WHERE token_hash=$1', [hash(req.body.refreshToken)]);
  if (!rowCount) throw new HttpError(400, 'Refresh token not found');
  return success(res, undefined, 'Logged out');
});
module.exports = router;

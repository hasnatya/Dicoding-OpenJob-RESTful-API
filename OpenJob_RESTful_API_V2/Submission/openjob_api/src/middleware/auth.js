const jwt = require('jsonwebtoken');
const config = require('../config');
const pool = require('../config/database');
const { HttpError } = require('../utils/http');

module.exports = async (req, res, next) => {
  try {
    const match = /^Bearer (\S+)$/i.exec(req.headers.authorization || '');
    if (!match) throw new Error('Missing token');
    const token = jwt.verify(match[1], config.jwt.access, { algorithms: ['HS256'], issuer: 'openjob', audience: 'openjob-api' });
    if (token.type !== 'access') throw new Error('Invalid token type');
    const { rows } = await pool.query('SELECT id, role FROM users WHERE id=$1', [token.sub]);
    if (!rows[0]) throw new Error('User not found');
    req.auth = rows[0];
    next();
  } catch (error) {
    if (error.code && !['ERR_JWT_EXPIRED'].includes(error.code)) return next(error);
    next(new HttpError(401, 'Authentication required: invalid or missing access token'));
  }
};

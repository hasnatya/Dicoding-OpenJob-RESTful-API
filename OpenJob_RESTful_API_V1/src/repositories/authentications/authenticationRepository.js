const pool = require('../../config/database');

const saveRefreshToken = async (userId, token) => {
    const result = await pool.query(
        `INSERT INTO refresh_tokens (user_id, token)
         VALUES ($1, $2)
         RETURNING id, user_id, token, created_at`,
        [userId, token]
    );

    return result.rows[0];
};

const findRefreshToken = async (token) => {
    const result = await pool.query(
        `SELECT *
         FROM refresh_tokens
         WHERE token = $1`,
        [token]
    );

    return result.rows[0];
};

const deleteRefreshToken = async (token) => {
    const result = await pool.query(
        `DELETE FROM refresh_tokens
         WHERE token = $1
         RETURNING id`,
        [token]
    );

    return result.rows[0];
};

module.exports = {
    saveRefreshToken,
    findRefreshToken,
    deleteRefreshToken
};
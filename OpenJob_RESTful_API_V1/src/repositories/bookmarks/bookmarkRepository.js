const pool = require('../../config/database');

const createBookmark = async ({ user_id, job_id }) => {
    const result = await pool.query(
        `INSERT INTO bookmarks (user_id, job_id)
         VALUES ($1, $2)
         RETURNING id, user_id, job_id, created_at`,
        [user_id, job_id]
    );

    return result.rows[0];
};

const getBookmarksByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT *
         FROM bookmarks
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
    );

    return result.rows;
};

const findBookmarkById = async (id) => {
    const result = await pool.query(
        `SELECT *
         FROM bookmarks
         WHERE id = $1`,
        [id]
    );

    return result.rows[0];
};

const findBookmarkByUserAndJob = async (
    userId,
    jobId
) => {
    const result = await pool.query(
        `SELECT *
         FROM bookmarks
         WHERE user_id = $1
         AND job_id = $2`,
        [userId, jobId]
    );

    return result.rows[0];
};


const deleteBookmarkById = async (id) => {
    const result = await pool.query(
        `DELETE FROM bookmarks
         WHERE id = $1
         RETURNING id`,
        [id]
    );

    return result.rows[0];
};

const deleteBookmarkByUserAndJob = async (
    userId,
    jobId
) => {
    const result = await pool.query(
        `DELETE FROM bookmarks
         WHERE user_id = $1
         AND job_id = $2
         RETURNING id`,
        [userId, jobId]
    );

    return result.rows[0];
};

module.exports = {
    createBookmark,
    getBookmarksByUserId,
    findBookmarkById,
    findBookmarkByUserAndJob,
    deleteBookmarkByUserAndJob,
    deleteBookmarkById
};
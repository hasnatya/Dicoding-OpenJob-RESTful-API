const pool = require('../../config/database');

const getProfile = async (userId) => {
    const result = await pool.query(
        `SELECT
            id,
            name,
            email,
            role,
            created_at,
            updated_at
         FROM users
         WHERE id = $1`,
        [userId]
    );

    if (!result.rows[0]) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return result.rows[0];
};

const getProfileApplications = async (userId) => {
    const result = await pool.query(
        `SELECT
            applications.id,
            applications.status,
            applications.created_at,
            applications.updated_at,
            jobs.id AS job_id,
            jobs.title AS job_title,
            companies.id AS company_id,
            companies.name AS company_name
         FROM applications
         JOIN jobs
            ON jobs.id = applications.job_id
         JOIN companies
            ON companies.id = jobs.company_id
         WHERE applications.user_id = $1
         ORDER BY applications.created_at DESC`,
        [userId]
    );

    return result.rows;
};

const getProfileBookmarks = async (userId) => {
    const result = await pool.query(
        `SELECT
            bookmarks.id,
            bookmarks.created_at,
            jobs.id AS job_id,
            jobs.title AS job_title,
            companies.id AS company_id,
            companies.name AS company_name
         FROM bookmarks
         JOIN jobs
            ON jobs.id = bookmarks.job_id
         JOIN companies
            ON companies.id = jobs.company_id
         WHERE bookmarks.user_id = $1
         ORDER BY bookmarks.created_at DESC`,
        [userId]
    );

    return result.rows;
};

module.exports = {
    getProfile,
    getProfileApplications,
    getProfileBookmarks
};
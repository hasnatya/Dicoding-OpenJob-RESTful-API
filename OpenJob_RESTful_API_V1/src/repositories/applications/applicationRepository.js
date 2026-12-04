const pool = require('../../config/database');

const createApplication = async ({ user_id, job_id, status }) => {
    const result = await pool.query(
        `INSERT INTO applications (user_id, job_id, status)
         VALUES ($1, $2, $3)
         RETURNING id, user_id, job_id, status, created_at, updated_at`,
        [user_id, job_id, status || 'pending']
    );

    return result.rows[0];
};

const getAllApplications = async () => {
    const result = await pool.query(
        `SELECT *
         FROM applications
         ORDER BY created_at DESC`
    );

    return result.rows;
};

const findApplicationById = async (id) => {
    const result = await pool.query(
        `SELECT *
         FROM applications
         WHERE id = $1`,
        [id]
    );

    return result.rows[0];
};

const getApplicationsByUserId = async (userId) => {
    const result = await pool.query(
        `SELECT *
         FROM applications
         WHERE user_id = $1
         ORDER BY created_at DESC`,
        [userId]
    );

    return result.rows;
};

const getApplicationsByJobId = async (jobId) => {
    const result = await pool.query(
        `SELECT *
         FROM applications
         WHERE job_id = $1
         ORDER BY created_at DESC`,
        [jobId]
    );

    return result.rows;
};

const updateApplicationStatus = async (id, status) => {
    const result = await pool.query(
        `UPDATE applications
         SET status = $1,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $2
         RETURNING id, user_id, job_id, status, created_at, updated_at`,
        [status, id]
    );

    return result.rows[0];
};

const deleteApplication = async (id) => {
    const result = await pool.query(
        `DELETE FROM applications
         WHERE id = $1
         RETURNING id`,
        [id]
    );

    return result.rows[0];
};

module.exports = {
    createApplication,
    getAllApplications,
    findApplicationById,
    getApplicationsByUserId,
    getApplicationsByJobId,
    updateApplicationStatus,
    deleteApplication
};
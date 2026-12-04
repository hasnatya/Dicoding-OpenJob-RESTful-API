const pool = require('../../config/database');

const createJob = async ({
    company_id,
    category_id,
    title,
    description,
    job_type,
    experience_level,
    location_type,
    location_city,
    salary_min,
    salary_max,
    is_salary_visible,
    status
}) => {
    const result = await pool.query(
        `INSERT INTO jobs (
            company_id,
            category_id,
            title,
            description,
            job_type,
            experience_level,
            location_type,
            location_city,
            salary_min,
            salary_max,
            is_salary_visible,
            status
        )
        VALUES (
            $1, $2, $3, $4, $5, $6,
            $7, $8, $9, $10, $11, $12
        )
        RETURNING *`,
        [
            company_id,
            category_id,
            title,
            description,
            job_type,
            experience_level,
            location_type,
            location_city || null,
            salary_min ?? null,
            salary_max ?? null,
            is_salary_visible ?? true,
            status || 'open'
        ]
    );

    return result.rows[0];
};

const getAllJobs = async () => {
    const result = await pool.query(
        `SELECT
            jobs.*,
            companies.name AS company_name,
            categories.name AS category_name
         FROM jobs
         JOIN companies ON companies.id = jobs.company_id
         JOIN categories ON categories.id = jobs.category_id
         ORDER BY jobs.created_at DESC`
    );

    return result.rows;
};

const findJobById = async (id) => {
    const result = await pool.query(
        `SELECT
            jobs.*,
            companies.name AS company_name,
            categories.name AS category_name
         FROM jobs
         JOIN companies ON companies.id = jobs.company_id
         JOIN categories ON categories.id = jobs.category_id
         WHERE jobs.id = $1`,
        [id]
    );

    return result.rows[0];
};

const updateJob = async (
    id,
    {
        company_id,
        category_id,
        title,
        description,
        job_type,
        experience_level,
        location_type,
        location_city,
        salary_min,
        salary_max,
        is_salary_visible,
        status
    }
) => {
    const result = await pool.query(
        `UPDATE jobs
         SET
            company_id = $1,
            category_id = $2,
            title = $3,
            description = $4,
            job_type = $5,
            experience_level = $6,
            location_type = $7,
            location_city = $8,
            salary_min = $9,
            salary_max = $10,
            is_salary_visible = $11,
            status = $12,
            updated_at = CURRENT_TIMESTAMP
         WHERE id = $13
         RETURNING *`,
        [
            company_id,
            category_id,
            title,
            description,
            job_type,
            experience_level,
            location_type,
            location_city || null,
            salary_min ?? null,
            salary_max ?? null,
            is_salary_visible ?? true,
            status || 'open',
            id
        ]
    );

    return result.rows[0];
};

const deleteJob = async (id) => {
    const result = await pool.query(
        `DELETE FROM jobs
         WHERE id = $1
         RETURNING id`,
        [id]
    );

    return result.rows[0];
};

const searchJobs = async ({ title, companyName }) => {
    const conditions = [];
    const values = [];

    if (title) {
        values.push(`%${title}%`);
        conditions.push(
            `jobs.title ILIKE $${values.length}`
        );
    }

    if (companyName) {
        values.push(`%${companyName}%`);
        conditions.push(
            `companies.name ILIKE $${values.length}`
        );
    }

    const whereClause =
        conditions.length > 0
            ? `WHERE ${conditions.join(' AND ')}`
            : '';

    const result = await pool.query(
        `SELECT
            jobs.*,
            companies.name AS company_name,
            categories.name AS category_name
         FROM jobs
         JOIN companies
            ON companies.id = jobs.company_id
         JOIN categories
            ON categories.id = jobs.category_id
         ${whereClause}
         ORDER BY jobs.created_at DESC`,
        values
    );

    return result.rows;
};

const getJobsByCompanyId = async (companyId) => {
    const result = await pool.query(
        `SELECT
            jobs.*,
            companies.name AS company_name,
            categories.name AS category_name
         FROM jobs
         JOIN companies
            ON companies.id = jobs.company_id
         JOIN categories
            ON categories.id = jobs.category_id
         WHERE jobs.company_id = $1
         ORDER BY jobs.created_at DESC`,
        [companyId]
    );

    return result.rows;
};

const getJobsByCategoryId = async (categoryId) => {
    const result = await pool.query(
        `SELECT
            jobs.*,
            companies.name AS company_name,
            categories.name AS category_name
         FROM jobs
         JOIN companies
            ON companies.id = jobs.company_id
         JOIN categories
            ON categories.id = jobs.category_id
         WHERE jobs.category_id = $1
         ORDER BY jobs.created_at DESC`,
        [categoryId]
    );

    return result.rows;
};

module.exports = {
    createJob,
    getAllJobs,
    findJobById,
    updateJob,
    deleteJob,
    searchJobs,
    getJobsByCompanyId,
    getJobsByCategoryId
};
const pool = require('../../config/database');

const createCompany = async ({ name, location, description }) => {
    const result = await pool.query(
        `INSERT INTO companies (name, location, description)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [name, location, description || null]
    );

    return result.rows[0];
};

const getAllCompanies = async () => {
    const result = await pool.query(
        `SELECT *
         FROM companies
         ORDER BY created_at DESC`
    );

    return result.rows;
};

const findCompanyById = async (id) => {
    const result = await pool.query(
        `SELECT *
         FROM companies
         WHERE id = $1`,
        [id]
    );

    return result.rows[0];
};

const updateCompany = async (id, { name, location, description }) => {
    const result = await pool.query(
        `UPDATE companies
         SET name = $1,
             location = $2,
             description = $3,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $4
         RETURNING *`,
        [name, location, description || null, id]
    );

    return result.rows[0];
};

const deleteCompany = async (id) => {
    const result = await pool.query(
        `DELETE FROM companies
         WHERE id = $1
         RETURNING id`,
        [id]
    );

    return result.rows[0];
};

module.exports = {
    createCompany,
    getAllCompanies,
    findCompanyById,
    updateCompany,
    deleteCompany
};
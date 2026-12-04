const pool = require('../config/database');
const { notFound, HttpError } = require('../utils/http');
const fields = `a.id,a.user_id,a.job_id,a.status,a.created_at,a.updated_at,
  u.name AS user_name,u.email AS user_email,j.title AS job_title,j.job_type,j.location_type,
  c.name AS company_name,c.location AS company_location`;
const joins = 'FROM applications a JOIN users u ON u.id=a.user_id JOIN jobs j ON j.id=a.job_id JOIN companies c ON c.id=j.company_id';
async function detail(applicationId) {
  const { rows } = await pool.query(`SELECT ${fields} ${joins} WHERE a.id=$1 AND a.deleted_at IS NULL`, [applicationId]);
  if (!rows[0]) throw notFound('Application');
  return rows[0];
}
async function authorize(applicationId, userId, ownerOnly = false) {
  const { rows } = await pool.query(`SELECT a.id,a.user_id,a.job_id,j.owner_id ${joins}
    WHERE a.id=$1 AND a.deleted_at IS NULL`, [applicationId]);
  if (!rows[0]) throw notFound('Application');
  if (rows[0].owner_id !== userId && (ownerOnly || rows[0].user_id !== userId)) throw new HttpError(403, 'You do not have access to this application');
  return rows[0];
}
async function list(condition, values, profile = false) {
  const { rows } = await pool.query(`SELECT ${fields}${profile ? ',j.company_id,j.category_id' : ''} ${joins}
    WHERE a.deleted_at IS NULL AND (${condition}) ORDER BY a.created_at,a.id`, values);
  return rows;
}
module.exports = { detail, authorize, list };

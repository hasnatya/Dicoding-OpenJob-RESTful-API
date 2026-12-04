const pool = require('../config/database');
// 18 fields required by the supplied collection; SQL aliases prevent collisions.
const fields = `b.id,b.user_id,b.job_id,b.created_at,b.updated_at,j.company_id,j.category_id,
  j.title,j.description,j.job_type,j.experience_level,j.location_type,j.location_city,
  j.salary_min,j.salary_max,j.is_salary_visible,j.status,c.name AS company_name`;
async function list(userId, bookmarkId, jobId) {
  const values = [userId]; let where = 'b.user_id=$1 AND j.deleted_at IS NULL AND c.deleted_at IS NULL';
  if (bookmarkId) { values.push(bookmarkId); where += ` AND b.id=$${values.length}`; }
  if (jobId) { values.push(jobId); where += ` AND b.job_id=$${values.length}`; }
  return (await pool.query(`SELECT ${fields} FROM bookmarks b JOIN jobs j ON j.id=b.job_id
    JOIN companies c ON c.id=j.company_id WHERE ${where} ORDER BY b.created_at,b.id`, values)).rows;
}
module.exports = { list };

const multer = require('multer');
module.exports = (error, req, res, next) => {
  if (res.headersSent) return next(error);
  let status = error.status || 500;
  let message = error.message;
  if (error instanceof multer.MulterError) {
    status = 400;
    message = error.code === 'LIMIT_FILE_SIZE' ? 'Maximum PDF file size is 5 MB' : `Invalid upload: ${error.message}`;
  }
  if (error.code === '23505') { status = 400; message = 'Data already exists (duplicate email, application, or bookmark)'; }
  if (error.code === '23503') { status = 400; message = 'Referenced resource does not exist or is still in use'; }
  if (error.code === '23514') { status = 400; message = 'Data violates a database constraint'; }
  if (error.type === 'entity.parse.failed') { status = 400; message = 'Invalid JSON payload'; }
  if (status >= 500) { console.error(error); message = 'Internal server error'; }
  return res.status(status).json({ status: 'failed', message });
};

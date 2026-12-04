const router = require('express').Router();
const path = require('node:path');
const fs = require('node:fs/promises');
const multer = require('multer');
const config = require('../config');
const pool = require('../config/database');
const auth = require('../middleware/auth');
const id = require('../utils/id');
const { success, notFound, HttpError } = require('../utils/http');

const upload = multer({
  storage: multer.memoryStorage(),
  // Busboy emits limit when it reaches the threshold. Allow one sentinel byte
  // so a file of exactly 5 MiB is accepted; the application still caps at 5 MiB.
  limits: { fileSize: config.maxUpload + 1, files: 1, fields: 5, parts: 6, fieldSize: 1024 },
  fileFilter: (req, file, callback) => {
    if (file.mimetype !== 'application/pdf') return callback(new HttpError(400, 'File is required to be a PDF (application/pdf)'));
    return callback(null, true);
  },
}).single('document');

router.post('/', auth, upload, async (req, res) => {
  if (!req.file) throw new HttpError(400, 'File is required');
  if (req.file.size > config.maxUpload) throw new HttpError(400, 'Maximum PDF file size is 5 MB');
  // Verify signature as well as the client-supplied MIME type.
  if (req.file.buffer.subarray(0, 5).toString('ascii') !== '%PDF-') throw new HttpError(400, 'File is required to contain a valid PDF signature');
  const documentId = id('document'); const filename = `${documentId}.pdf`;
  const originalName = path.basename(req.file.originalname.replace(/\\/g, '/'));
  const filePath = path.join(config.uploadDir, filename);
  await fs.mkdir(config.uploadDir, { recursive: true });
  await fs.writeFile(filePath, req.file.buffer, { flag: 'wx' });
  try {
    await pool.query('INSERT INTO documents(id,user_id,filename,original_name,mime_type,size) VALUES($1,$2,$3,$4,$5,$6)',
      [documentId, req.auth.id, filename, originalName, 'application/pdf', req.file.size]);
  } catch (error) { await fs.unlink(filePath).catch(() => {}); throw error; }
  return success(res, { documentId, filename, originalName, size: req.file.size }, 'Document uploaded', 201);
});
// Public GET routes follow the supplied collection. Writes require authentication.
router.get('/', async (req, res) => {
  const { rows } = await pool.query('SELECT id,filename,original_name AS "originalName",size,created_at FROM documents ORDER BY created_at,id');
  return success(res, { documents: rows });
});
router.get('/:id', async (req, res, next) => {
  const { rows } = await pool.query('SELECT filename FROM documents WHERE id=$1', [req.params.id]);
  if (!rows[0]) throw notFound('Document');
  res.set('Content-Type', 'application/pdf');
  res.set('Content-Disposition', `${req.query.download === 'true' ? 'attachment' : 'inline'}; filename="${rows[0].filename}"`);
  res.set('X-Content-Type-Options', 'nosniff');
  return res.sendFile(rows[0].filename, { root: config.uploadDir, dotfiles: 'deny' }, (error) => {
    if (error) next(error.code === 'ENOENT' ? notFound('Document file') : error);
  });
});
router.delete('/:id', auth, async (req, res) => {
  const { rows } = await pool.query('SELECT user_id,filename FROM documents WHERE id=$1', [req.params.id]);
  if (!rows[0]) throw notFound('Document');
  if (rows[0].user_id !== req.auth.id) throw new HttpError(403, 'Only the uploader may delete this document');
  await fs.unlink(path.join(config.uploadDir, rows[0].filename)).catch((error) => { if (error.code !== 'ENOENT') throw error; });
  await pool.query('DELETE FROM documents WHERE id=$1', [req.params.id]);
  return success(res, undefined, 'Document deleted');
});
module.exports = router;

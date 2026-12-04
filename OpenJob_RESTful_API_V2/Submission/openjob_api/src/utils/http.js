class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const success = (res, data, message = 'Request successful', code = 200) =>
  res.status(code).json({ status: 'success', message, ...(data === undefined ? {} : { data }) });
const notFound = (label) => new HttpError(404, `${label} not found`);
module.exports = { HttpError, success, notFound };

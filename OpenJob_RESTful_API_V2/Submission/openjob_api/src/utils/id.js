const { randomUUID } = require('node:crypto');
module.exports = (prefix) => `${prefix}-${randomUUID()}`;

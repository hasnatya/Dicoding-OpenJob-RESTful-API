const Joi = require('joi');
const { HttpError } = require('../utils/http');
const text = (max = 255) => Joi.string().trim().max(max);
const reference = () => text(80).required();
const schemas = {
  user: Joi.object({ name: text(120).required(), email: text().email({ tlds: { allow: false } }).required(),
    password: Joi.string().min(8).max(72).required(), role: Joi.string().valid('user', 'company').default('user') }),
  userUpdate: Joi.object({ name: text(120), email: text().email({ tlds: { allow: false } }), password: Joi.string().min(8).max(72) }).min(1),
  login: Joi.object({ email: text().email({ tlds: { allow: false } }).required(), password: Joi.string().max(72).required() }),
  refresh: Joi.object({ refreshToken: Joi.string().max(2048).required() }),
  company: Joi.object({ name: text().required(), location: text().required(), description: text(10000).allow('').default('') }),
  category: Joi.object({ name: text().required() }),
  job: Joi.object({ company_id: reference(), category_id: reference(), title: text().required(), description: text(20000).required(),
    job_type: Joi.string().valid('full-time', 'part-time', 'contract', 'internship', 'freelance').required(),
    experience_level: Joi.string().valid('entry', 'junior', 'mid', 'senior', 'lead', 'manager').required(),
    location_type: Joi.string().valid('onsite', 'remote', 'hybrid').required(), location_city: text().allow('').default(''),
    salary_min: Joi.number().integer().min(0).max(2147483647).default(0),
    salary_max: Joi.number().integer().min(Joi.ref('salary_min')).max(2147483647).default(0),
    is_salary_visible: Joi.boolean().default(false), status: Joi.string().valid('open', 'close').default('open') }),
  application: Joi.object({ user_id: reference(), job_id: reference(), status: Joi.string().valid('pending').default('pending') }),
  applicationUpdate: Joi.object({ status: Joi.string().valid('pending', 'reviewed', 'interview', 'accepted', 'rejected').required() }),
};
const validate = (name) => (req, res, next) => {
  const { error, value } = schemas[name].validate(req.body || {}, { abortEarly: false, convert: false });
  if (error) return next(new HttpError(400, error.details.map((detail) => detail.message).join('; ')));
  req.body = value;
  return next();
};
module.exports = validate;

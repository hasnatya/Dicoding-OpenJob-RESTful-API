const Joi = require('joi');

const createUserSchema = Joi.object({
    name: Joi.string().trim().required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('user', 'admin').optional()
});

const loginSchema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
});

const refreshTokenSchema = Joi.object({
    refreshToken: Joi.string().required()
});

const companySchema = Joi.object({
    name: Joi.string().trim().max(150).required(),
    location: Joi.string().trim().max(255).required(),
    description: Joi.string().allow('', null).optional()
});

const categorySchema = Joi.object({
    name: Joi.string().trim().max(100).required()
});

const jobSchema = Joi.object({
    company_id: Joi.string().uuid(),
    companyId: Joi.string().uuid(),
    category_id: Joi.string().uuid(),
    categoryId: Joi.string().uuid(),
    title: Joi.string().trim().max(200).required(),
    description: Joi.string().trim().required(),
    job_type: Joi.string().valid(
        'full-time', 'part-time', 'contract', 'internship'
    ),
    jobType: Joi.string().valid(
        'full-time', 'part-time', 'contract', 'internship'
    ),
    experience_level: Joi.string().valid(
        'junior', 'mid', 'senior'
    ),
    experienceLevel: Joi.string().valid(
        'junior', 'mid', 'senior'
    ),
    location_type: Joi.string().valid(
        'remote', 'onsite', 'hybrid'
    ),
    locationType: Joi.string().valid(
        'remote', 'onsite', 'hybrid'
    ),
    location_city: Joi.string().max(100).allow('', null),
    locationCity: Joi.string().max(100).allow('', null),
    salary_min: Joi.number().min(0).allow(null),
    salaryMin: Joi.number().min(0).allow(null),
    salary_max: Joi.number().min(0).allow(null),
    salaryMax: Joi.number().min(0).allow(null),
    is_salary_visible: Joi.boolean(),
    isSalaryVisible: Joi.boolean(),
    status: Joi.string().valid('open', 'close')
})
    .custom((value, helpers) => {
        if (!value.company_id && !value.companyId) {
            return helpers.error('any.required', {
                label: 'companyId'
            });
        }

        if (!value.category_id && !value.categoryId) {
            return helpers.error('any.required', {
                label: 'categoryId'
            });
        }

        if (!value.job_type && !value.jobType) {
            return helpers.error('any.required', {
                label: 'jobType'
            });
        }

        if (!value.experience_level && !value.experienceLevel) {
            return helpers.error('any.required', {
                label: 'experienceLevel'
            });
        }

        if (!value.location_type && !value.locationType) {
            return helpers.error('any.required', {
                label: 'locationType'
            });
        }

        const min = value.salary_min ?? value.salaryMin;
        const max = value.salary_max ?? value.salaryMax;

        if (min !== undefined && max !== undefined && min !== null && max !== null && min > max) {
            return helpers.error('number.min');
        }

        return value;
    });

const createApplicationSchema = Joi.object({
    user_id: Joi.string().uuid(),
    userId: Joi.string().uuid(),
    job_id: Joi.string().uuid(),
    jobId: Joi.string().uuid(),
    status: Joi.string()
        .valid('pending', 'accepted', 'rejected')
        .optional()
}).custom((value, helpers) => {
    if (!value.user_id && !value.userId) {
        return helpers.error('any.required', { label: 'userId' });
    }

    if (!value.job_id && !value.jobId) {
        return helpers.error('any.required', { label: 'jobId' });
    }

    return value;
});

const updateApplicationStatusSchema = Joi.object({
    status: Joi.string()
        .valid('pending', 'accepted', 'rejected')
        .required()
});

module.exports = {
    createUserSchema,
    loginSchema,
    refreshTokenSchema,
    companySchema,
    categorySchema,
    jobSchema,
    createApplicationSchema,
    updateApplicationStatusSchema
};

const jobRepository = require('../../repositories/jobs/jobRepository');
const { isValidUUID } =
    require('../../utils/validation');

const normalizeJobData = (data) => ({
    company_id: data.company_id ?? data.companyId,
    category_id: data.category_id ?? data.categoryId,
    title: data.title,
    description: data.description,
    job_type: data.job_type ?? data.jobType,
    experience_level: data.experience_level ?? data.experienceLevel,
    location_type: data.location_type ?? data.locationType,
    location_city: data.location_city ?? data.locationCity,
    salary_min: data.salary_min ?? data.salaryMin,
    salary_max: data.salary_max ?? data.salaryMax,
    is_salary_visible: data.is_salary_visible ?? data.isSalaryVisible,
    status: data.status
});

const validateJob = (data) => {
    const {
        company_id,
        category_id,
        title,
        description,
        job_type,
        experience_level,
        location_type
    } = normalizeJobData(data);

    if (
        !company_id ||
        !category_id ||
        !title ||
        !description ||
        !job_type ||
        !experience_level ||
        !location_type
    ) {
        const error = new Error(
            'Company, category, title, description, job type, experience level, and location type are required'
        );
        error.statusCode = 400;
        throw error;
    }

    const validJobTypes = [
        'full-time',
        'part-time',
        'contract',
        'internship'
    ];

    if (!validJobTypes.includes(job_type)) {
        const error = new Error('Invalid job type');
        error.statusCode = 400;
        throw error;
    }

    const validExperienceLevels = [
        'junior',
        'mid',
        'senior'
    ];

    if (!validExperienceLevels.includes(experience_level)) {
        const error = new Error('Invalid experience level');
        error.statusCode = 400;
        throw error;
    }

    const validLocationTypes = [
        'remote',
        'onsite',
        'hybrid'
    ];

    if (!validLocationTypes.includes(location_type)) {
        const error = new Error('Invalid location type');
        error.statusCode = 400;
        throw error;
    }

    if (
        data.salary_min !== undefined &&
        data.salary_min !== null &&
        Number(data.salary_min) < 0
    ) {
        const error = new Error('Salary minimum cannot be negative');
        error.statusCode = 400;
        throw error;
    }

    if (
        data.salary_max !== undefined &&
        data.salary_max !== null &&
        Number(data.salary_max) < 0
    ) {
        const error = new Error('Salary maximum cannot be negative');
        error.statusCode = 400;
        throw error;
    }

    if (
        data.salary_min !== undefined &&
        data.salary_max !== undefined &&
        data.salary_min !== null &&
        data.salary_max !== null &&
        Number(data.salary_min) > Number(data.salary_max)
    ) {
        const error = new Error(
            'Salary minimum cannot be greater than salary maximum'
        );
        error.statusCode = 400;
        throw error;
    }
};

const createJob = async (data) => {
    const normalizedData = normalizeJobData(data);
    validateJob(normalizedData);

    return jobRepository.createJob(normalizedData);
};

const getAllJobs = async () => {
    return jobRepository.getAllJobs();
};

const getJobById = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
    }

    const job = await jobRepository.findJobById(id);

    if (!job) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
    }

    return job;
};

const updateJob = async (id, data) => {
    if (!isValidUUID(id)) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
    }

    const normalizedData = normalizeJobData(data);
    validateJob(normalizedData);

    const existingJob = await jobRepository.findJobById(id);

    if (!existingJob) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
    }

    return jobRepository.updateJob(id, normalizedData);
};

const deleteJob = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
    }

    const existingJob = await jobRepository.findJobById(id);

    if (!existingJob) {
        const error = new Error('Job not found');
        error.statusCode = 404;
        throw error;
    }

    return jobRepository.deleteJob(id);
};

const searchJobs = async ({ title, companyName }) => {
    return jobRepository.searchJobs({
        title,
        companyName
    });
};

const getJobsByCompanyId = async (companyId) => {
    if (!isValidUUID(companyId)) {
        return [];
    }

    return jobRepository.getJobsByCompanyId(companyId);
};

const getJobsByCategoryId = async (categoryId) => {
    if (!isValidUUID(categoryId)) {
        return [];
    }

    return jobRepository.getJobsByCategoryId(categoryId);
};

module.exports = {
    createJob,
    getAllJobs,
    getJobById,
    updateJob,
    deleteJob,
    searchJobs,
    getJobsByCompanyId,
    getJobsByCategoryId
};
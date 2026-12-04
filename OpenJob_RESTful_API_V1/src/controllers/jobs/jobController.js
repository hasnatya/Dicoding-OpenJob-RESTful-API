const jobService = require('../../services/jobs/jobService');

const createJob = async (req, res) => {
    try {
        const job = await jobService.createJob(req.body);

        res.status(201).json({
            status: 'success',
            data: job
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getAllJobs = async (req, res) => {
    try {
        const jobs = await jobService.getAllJobs();

        res.status(200).json({
            status: 'success',
            data: {
                jobs
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getJobById = async (req, res) => {
    try {
        const job = await jobService.getJobById(req.params.id);

        res.status(200).json({
            status: 'success',
            data: job
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const updateJob = async (req, res) => {
    try {
        const job = await jobService.updateJob(
            req.params.id,
            req.body
        );

        res.status(200).json({
            status: 'success',
            data: job
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const deleteJob = async (req, res) => {
    try {
        await jobService.deleteJob(req.params.id);

        res.status(200).json({
            status: 'success',
            message: 'Job deleted successfully'
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const searchJobs = async (req, res) => {
    try {
        const jobs = await jobService.searchJobs({
            title: req.query.title,
            companyName: req.query['company-name']
        });

        return res.status(200).json({
            status: 'success',
            data: {
                jobs
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getJobsByCompanyId = async (req, res) => {
    try {
        const jobs =
            await jobService.getJobsByCompanyId(
                req.params.companyId
            );

        return res.status(200).json({
            status: 'success',
            data: {
                jobs
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getJobsByCategoryId = async (req, res) => {
    try {
        const jobs =
            await jobService.getJobsByCategoryId(
                req.params.categoryId
            );

        return res.status(200).json({
            status: 'success',
            data: {
                jobs
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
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
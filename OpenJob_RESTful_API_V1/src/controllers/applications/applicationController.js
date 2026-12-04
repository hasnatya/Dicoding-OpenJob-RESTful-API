const applicationService =
    require('../../services/applications/applicationService');

const createApplication = async (req, res) => {
    try {
        const application =
            await applicationService.createApplication(req.body, req.user);

        return res.status(201).json({
            status: 'success',
            data: {
                id: application.id
            }
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getAllApplications = async (req, res) => {
    try {
        const applications =
            await applicationService.getAllApplications();

        return res.status(200).json({
            status: 'success',
            data: {
                applications
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getApplicationById = async (req, res) => {
    try {
        const application =
            await applicationService.getApplicationById(
                req.params.id,
                req.user
            );

        return res.status(200).json({
            status: 'success',
            data: application
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getApplicationsByUserId = async (req, res) => {
    try {
        const applications =
            await applicationService.getApplicationsByUserId(
                req.params.userId,
                req.user
            );

        return res.status(200).json({
            status: 'success',
            data: {
                applications
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getApplicationsByJobId = async (req, res) => {
    try {
        const applications =
            await applicationService.getApplicationsByJobId(
                req.params.jobId
            );

        return res.status(200).json({
            status: 'success',
            data: {
                applications
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const updateApplicationStatus = async (req, res) => {
    try {
        const application =
            await applicationService.updateApplicationStatus(
                req.params.id,
                req.body.status,
                req.user
            );

        return res.status(200).json({
            status: 'success',
            data: application
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const deleteApplication = async (req, res) => {
    try {
        await applicationService.deleteApplication(
            req.params.id,
            req.user
        );

        return res.status(200).json({
            status: 'success',
            message: 'Application deleted successfully'
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

module.exports = {
    createApplication,
    getAllApplications,
    getApplicationById,
    getApplicationsByUserId,
    getApplicationsByJobId,
    updateApplicationStatus,
    deleteApplication
};
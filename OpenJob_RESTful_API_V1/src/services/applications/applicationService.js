const applicationRepository =
    require('../../repositories/applications/applicationRepository');
const { isValidUUID } =
    require('../../utils/validation');

const normalizeApplicationData = (data) => ({
    user_id: data.user_id ?? data.userId,
    job_id: data.job_id ?? data.jobId,
    status: data.status
});

const validateCreateApplication = (data) => {
    const { user_id, job_id } = normalizeApplicationData(data);

    if (!user_id || !job_id) {
        const error = new Error(
            'User ID and job ID are required'
        );
        error.statusCode = 400;
        throw error;
    }
};

const validateStatus = (status) => {
    const validStatuses = [
        'pending',
        'accepted',
        'rejected'
    ];

    if (!validStatuses.includes(status)) {
        const error = new Error(
            'Invalid application status'
        );
        error.statusCode = 400;
        throw error;
    }
};

const createApplication = async (data, requester) => {
    const normalizedData = normalizeApplicationData(data);

    validateCreateApplication(normalizedData);

    if (
        requester &&
        requester.role !== 'admin' &&
        normalizedData.user_id !== requester.id
    ) {
        const error = new Error('You are not allowed to create an application for another user');
        error.statusCode = 403;
        throw error;
    }

    validateStatus(normalizedData.status || 'pending');

    return applicationRepository.createApplication(normalizedData);
};

const getAllApplications = async () => {
    return applicationRepository.getAllApplications();
};

const getApplicationById = async (id, requester) => {
    if (!isValidUUID(id)) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    const application =
        await applicationRepository.findApplicationById(id);

    if (!application) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    if (
        requester &&
        requester.role !== 'admin' &&
        application.user_id !== requester.id
    ) {
        const error = new Error('You are not allowed to access this application');
        error.statusCode = 403;
        throw error;
    }

    return application;
};

const getApplicationsByUserId = async (userId, requester) => {
    if (!isValidUUID(userId)) {
        return [];
    }

    if (
        requester &&
        requester.role !== 'admin' &&
        userId !== requester.id
    ) {
        const error = new Error('You are not allowed to access another user applications');
        error.statusCode = 403;
        throw error;
    }

    return applicationRepository.getApplicationsByUserId(
        userId
    );
};

const getApplicationsByJobId = async (jobId) => {
    if (!isValidUUID(jobId)) {
        return [];
    }

    return applicationRepository.getApplicationsByJobId(
        jobId
    );
};

const updateApplicationStatus = async (id, status, requester) => {
    if (!isValidUUID(id)) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    validateStatus(status);

    const application =
        await applicationRepository.findApplicationById(id);

    if (!application) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    if (
        requester &&
        requester.role !== 'admin' &&
        application.user_id !== requester.id
    ) {
        const error = new Error('You are not allowed to modify this application');
        error.statusCode = 403;
        throw error;
    }

    return applicationRepository.updateApplicationStatus(
        id,
        status
    );
};

const deleteApplication = async (id, requester) => {
    if (!isValidUUID(id)) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    const application =
        await applicationRepository.findApplicationById(id);

    if (!application) {
        const error = new Error('Application not found');
        error.statusCode = 404;
        throw error;
    }

    if (
        requester &&
        requester.role !== 'admin' &&
        application.user_id !== requester.id
    ) {
        const error = new Error('You are not allowed to delete this application');
        error.statusCode = 403;
        throw error;
    }

    return applicationRepository.deleteApplication(id);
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
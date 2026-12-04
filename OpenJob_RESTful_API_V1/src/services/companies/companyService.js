const companyRepository = require('../../repositories/companies/companyRepository');
const { isValidUUID } = require('../../utils/validation');

const createCompany = async ({ name, location, description }) => {
    if (!name || typeof name !== 'string' || !name.trim()) {
        const error = new Error('Name is required');
        error.statusCode = 400;
        throw error;
    }

    if (!location || typeof location !== 'string' || !location.trim()) {
        const error = new Error('Location is required');
        error.statusCode = 400;
        throw error;
    }

    return companyRepository.createCompany({
        name: name.trim(),
        location: location.trim(),
        description: description || null
    });
};

const getAllCompanies = async () => {
    return companyRepository.getAllCompanies();
};

const getCompanyById = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Company not found');
        error.statusCode = 404;
        throw error;
    }

    const company = await companyRepository.findCompanyById(id);

    if (!company) {
        const error = new Error('Company not found');
        error.statusCode = 404;
        throw error;
    }

    return company;
};

const updateCompany = async (id, { name, location, description }) => {
    if (!isValidUUID(id)) {
        const error = new Error('Company not found');
        error.statusCode = 404;
        throw error;
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
        const error = new Error('Name is required');
        error.statusCode = 400;
        throw error;
    }

    if (!location || typeof location !== 'string' || !location.trim()) {
        const error = new Error('Location is required');
        error.statusCode = 400;
        throw error;
    }

    const existingCompany = await companyRepository.findCompanyById(id);

    if (!existingCompany) {
        const error = new Error('Company not found');
        error.statusCode = 404;
        throw error;
    }

    return companyRepository.updateCompany(id, {
        name: name.trim(),
        location: location.trim(),
        description: description || null
    });
};

const deleteCompany = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Company not found');
        error.statusCode = 404;
        throw error;
    }

    const existingCompany = await companyRepository.findCompanyById(id);

    if (!existingCompany) {
        const error = new Error('Company not found');
        error.statusCode = 404;
        throw error;
    }

    return companyRepository.deleteCompany(id);
};

module.exports = {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany
};
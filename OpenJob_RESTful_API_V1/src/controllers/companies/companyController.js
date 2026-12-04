const companyService = require('../../services/companies/companyService');

const createCompany = async (req, res) => {
    try {
        const company = await companyService.createCompany(req.body);

        res.status(201).json({
            status: 'success',
            data: company
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getAllCompanies = async (req, res) => {
    try {
        const companies = await companyService.getAllCompanies();

        res.status(200).json({
            status: 'success',
            data: {
                companies
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getCompanyById = async (req, res) => {
    try {
        const company = await companyService.getCompanyById(req.params.id);

        res.status(200).json({
            status: 'success',
            data: company
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const updateCompany = async (req, res) => {
    try {
        const company = await companyService.updateCompany(
            req.params.id,
            req.body
        );

        res.status(200).json({
            status: 'success',
            message: 'Company updated successfully',
            data: company
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const deleteCompany = async (req, res) => {
    try {
        await companyService.deleteCompany(req.params.id);

        res.status(200).json({
            status: 'success',
            message: 'Company deleted successfully'
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

module.exports = {
    createCompany,
    getAllCompanies,
    getCompanyById,
    updateCompany,
    deleteCompany
};
const express = require('express');

const companyController =
    require('../controllers/companies/companyController');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const validate =
    require('../middlewares/validationMiddleware');

const {
    companySchema
} = require('../validations/schemas');

const router = express.Router();

router.post(
    '/companies',
    authenticationMiddleware,
    validate(companySchema),
    companyController.createCompany
);

router.get(
    '/companies',
    companyController.getAllCompanies
);

router.get(
    '/companies/:id',
    companyController.getCompanyById
);

router.put(
    '/companies/:id',
    authenticationMiddleware,
    validate(companySchema),
    companyController.updateCompany
);

router.delete(
    '/companies/:id',
    authenticationMiddleware,
    companyController.deleteCompany
);

module.exports = router;
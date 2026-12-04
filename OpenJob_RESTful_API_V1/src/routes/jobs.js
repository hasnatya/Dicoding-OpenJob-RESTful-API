const express = require('express');

const jobController =
    require('../controllers/jobs/jobController');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const validate =
    require('../middlewares/validationMiddleware');

const {
    jobSchema
} = require('../validations/schemas');

const router = express.Router();

router.post(
    '/jobs',
    authenticationMiddleware,
    validate(jobSchema),
    jobController.createJob
);

router.get(
    '/jobs/company/:companyId',
    jobController.getJobsByCompanyId
);

router.get(
    '/jobs/category/:categoryId',
    jobController.getJobsByCategoryId
);

router.get(
    '/jobs',
    jobController.searchJobs
);

router.get(
    '/jobs/:id',
    jobController.getJobById
);

router.put(
    '/jobs/:id',
    authenticationMiddleware,
    validate(jobSchema),
    jobController.updateJob
);

router.delete(
    '/jobs/:id',
    authenticationMiddleware,
    jobController.deleteJob
);

module.exports = router;
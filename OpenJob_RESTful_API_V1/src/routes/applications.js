const express = require('express');

const applicationController =
    require('../controllers/applications/applicationController');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const validate =
    require('../middlewares/validationMiddleware');

const {
    createApplicationSchema,
    updateApplicationStatusSchema
} = require('../validations/schemas');

const router = express.Router();

router.post(
    '/applications',
    authenticationMiddleware,
    validate(createApplicationSchema),
    applicationController.createApplication
);

router.get(
    '/applications',
    authenticationMiddleware,
    applicationController.getAllApplications
);

router.get(
    '/applications/user/:userId',
    authenticationMiddleware,
    applicationController.getApplicationsByUserId
);

router.get(
    '/applications/job/:jobId',
    authenticationMiddleware,
    applicationController.getApplicationsByJobId
);

router.get(
    '/applications/:id',
    authenticationMiddleware,
    applicationController.getApplicationById
);

router.put(
    '/applications/:id',
    authenticationMiddleware,
    validate(updateApplicationStatusSchema),
    applicationController.updateApplicationStatus
);

router.delete(
    '/applications/:id',
    authenticationMiddleware,
    applicationController.deleteApplication
);

module.exports = router;
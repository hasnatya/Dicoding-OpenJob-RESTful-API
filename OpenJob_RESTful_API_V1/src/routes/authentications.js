const express = require('express');

const authenticationController =
    require('../controllers/authentications/authenticationController');

const validate =
    require('../middlewares/validationMiddleware');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const {
    loginSchema,
    refreshTokenSchema
} = require('../validations/schemas');

const router = express.Router();

router.post(
    '/authentications',
    validate(loginSchema),
    authenticationController.postAuthentication
);

router.put(
    '/authentications',
    validate(refreshTokenSchema),
    authenticationController.putAuthentication
);

router.delete(
    '/authentications',
    authenticationMiddleware,
    validate(refreshTokenSchema),
    authenticationController.deleteAuthentication
);

module.exports = router;
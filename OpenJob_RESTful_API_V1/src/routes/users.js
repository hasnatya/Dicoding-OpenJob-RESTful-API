const express = require('express');

const userController =
    require('../controllers/users/userController');

const validate =
    require('../middlewares/validationMiddleware');

const {
    createUserSchema
} = require('../validations/schemas');

const router = express.Router();

router.post(
    '/users',
    validate(createUserSchema),
    userController.addUser
);

router.get(
    '/users/:id',
    userController.getUserById
);

module.exports = router;
const express = require('express');

const categoryController =
    require('../controllers/categories/categoryController');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const validate =
    require('../middlewares/validationMiddleware');

const {
    categorySchema
} = require('../validations/schemas');

const router = express.Router();

router.post(
    '/categories',
    authenticationMiddleware,
    validate(categorySchema),
    categoryController.createCategory
);

router.get(
    '/categories',
    categoryController.getAllCategories
);

router.get(
    '/categories/:id',
    categoryController.getCategoryById
);

router.put(
    '/categories/:id',
    authenticationMiddleware,
    validate(categorySchema),
    categoryController.updateCategory
);

router.delete(
    '/categories/:id',
    authenticationMiddleware,
    categoryController.deleteCategory
);

module.exports = router;
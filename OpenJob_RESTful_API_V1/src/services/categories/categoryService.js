const categoryRepository = require('../../repositories/categories/categoryRepository');
const { isValidUUID } = require('../../utils/validation');

const createCategory = async ({ name }) => {
    if (!name || typeof name !== 'string' || !name.trim()) {
        const error = new Error('Name is required');
        error.statusCode = 400;
        throw error;
    }

    return categoryRepository.createCategory({
        name: name.trim()
    });
};

const getAllCategories = async () => {
    return categoryRepository.getAllCategories();
};

const getCategoryById = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    const category = await categoryRepository.findCategoryById(id);

    if (!category) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    return category;
};

const updateCategory = async (id, { name }) => {
    if (!isValidUUID(id)) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    if (!name || typeof name !== 'string' || !name.trim()) {
        const error = new Error('Name is required');
        error.statusCode = 400;
        throw error;
    }

    const existingCategory = await categoryRepository.findCategoryById(id);

    if (!existingCategory) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    return categoryRepository.updateCategory(id, {
        name: name.trim()
    });
};

const deleteCategory = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    const existingCategory = await categoryRepository.findCategoryById(id);

    if (!existingCategory) {
        const error = new Error('Category not found');
        error.statusCode = 404;
        throw error;
    }

    return categoryRepository.deleteCategory(id);
};

module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
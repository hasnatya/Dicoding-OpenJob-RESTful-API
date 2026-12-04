const categoryService =
    require('../../services/categories/categoryService');

const createCategory = async (req, res) => {
    try {
        const category =
            await categoryService.createCategory(req.body);

        res.status(201).json({
            status: 'success',
            data: category
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getAllCategories = async (req, res) => {
    try {
        const categories =
            await categoryService.getAllCategories();

        res.status(200).json({
            status: 'success',
            data: {
                categories
            }
        });
    } catch (error) {
        res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getCategoryById = async (req, res) => {
    try {
        const category =
            await categoryService.getCategoryById(req.params.id);

        res.status(200).json({
            status: 'success',
            data: category
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const updateCategory = async (req, res) => {
    try {
        const category =
            await categoryService.updateCategory(
                req.params.id,
                req.body
            );

        res.status(200).json({
            status: 'success',
            data: category
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const deleteCategory = async (req, res) => {
    try {
        await categoryService.deleteCategory(req.params.id);

        res.status(200).json({
            status: 'success',
            message: 'Category deleted successfully'
        });
    } catch (error) {
        res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

module.exports = {
    createCategory,
    getAllCategories,
    getCategoryById,
    updateCategory,
    deleteCategory
};
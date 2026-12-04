const userService = require('../../services/users/userService');

const addUser = async (req, res) => {
    try {
        const user = await userService.createUser(req.body);

        return res.status(201).json({
            status: 'success',
            data: {
                id: user.id
            }
        });
    } catch (error) {
        console.error(error);

        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message || 'Internal server error'
        });
    }
};

const getUserById = async (req, res) => {
    try {
        const user = await userService.getUserById(req.params.id);

        return res.status(200).json({
            status: 'success',
            data: user
        });
    } catch (error) {
        console.error(error);

        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message || 'Internal server error'
        });
    }
};

module.exports = {
    addUser,
    getUserById
};
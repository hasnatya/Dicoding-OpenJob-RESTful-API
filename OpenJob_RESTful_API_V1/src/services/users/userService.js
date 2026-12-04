const bcrypt = require('bcrypt');
const userRepository = require('../../repositories/users/userRepository');
const { isValidUUID } = require('../../utils/validation');

const createUser = async ({ name, email, password, role }) => {
    if (!name || typeof name !== 'string' || !name.trim()) {
        const error = new Error('Name is required');
        error.statusCode = 400;
        throw error;
    }

    if (!email || typeof email !== 'string' || !email.trim()) {
        const error = new Error('Email is required');
        error.statusCode = 400;
        throw error;
    }

    if (!password || typeof password !== 'string' || password.length < 6) {
        const error = new Error('Password must be at least 6 characters');
        error.statusCode = 400;
        throw error;
    }

    const existingUser = await userRepository.findUserByEmail(
        email.trim().toLowerCase()
    );

    if (existingUser) {
        const error = new Error('Email already exists');
        error.statusCode = 400;
        throw error;
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    return userRepository.createUser({
        name: name.trim(),
        email: email.trim().toLowerCase(),
        password: hashedPassword,
        role: role || 'user'
    });
};

const getUserById = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    const user = await userRepository.findUserById(id);

    if (!user) {
        const error = new Error('User not found');
        error.statusCode = 404;
        throw error;
    }

    return user;
};

const getUserByEmail = async (email) => {
    return userRepository.findUserByEmail(
        email.trim().toLowerCase()
    );
};

module.exports = {
    createUser,
    getUserById,
    getUserByEmail
};
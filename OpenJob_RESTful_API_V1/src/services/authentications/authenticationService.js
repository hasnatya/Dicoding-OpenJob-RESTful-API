const bcrypt = require('bcrypt');

const userRepository =
    require('../../repositories/users/userRepository');

const authenticationRepository =
    require('../../repositories/authentications/authenticationRepository');

const {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} = require('../../utils/jwt');

const login = async ({ email, password }) => {
    if (!email || !password) {
        const error = new Error(
            'Email and password are required'
        );
        error.statusCode = 400;
        throw error;
    }

    const user =
        await userRepository.findUserByEmail(email);

    if (!user) {
        const error = new Error(
            'Invalid email or password'
        );
        error.statusCode = 401;
        throw error;
    }

    const passwordMatch = await bcrypt.compare(
        password,
        user.password
    );

    if (!passwordMatch) {
        const error = new Error(
            'Invalid email or password'
        );
        error.statusCode = 401;
        throw error;
    }

    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    await authenticationRepository.saveRefreshToken(
        user.id,
        refreshToken
    );

    return {
        accessToken,
        refreshToken
    };
};

const refreshAccessToken = async (refreshToken) => {
    if (!refreshToken) {
        const error = new Error(
            'Refresh token is required'
        );
        error.statusCode = 400;
        throw error;
    }

    let payload;

    try {
        payload = verifyRefreshToken(refreshToken);
    } catch (error) {
        const customError = new Error(
            'Invalid refresh token'
        );
        customError.statusCode = 400;
        throw customError;
    }

    const storedToken =
        await authenticationRepository.findRefreshToken(
            refreshToken
        );

    if (!storedToken || storedToken.user_id !== payload.id) {
        const error = new Error(
            'Invalid refresh token'
        );
        error.statusCode = 400;
        throw error;
    }

    const user =
        await userRepository.findUserById(payload.id);

    if (!user) {
        const error = new Error(
            'User not found'
        );
        error.statusCode = 404;
        throw error;
    }

    const accessToken = generateAccessToken(user);

    return {
        accessToken
    };
};

const logout = async (refreshToken) => {
    if (!refreshToken) {
        const error = new Error(
            'Refresh token is required'
        );
        error.statusCode = 400;
        throw error;
    }

    const storedToken =
        await authenticationRepository.findRefreshToken(
            refreshToken
        );

    if (!storedToken) {
        const error = new Error(
            'Invalid refresh token'
        );
        error.statusCode = 400;
        throw error;
    }

    await authenticationRepository.deleteRefreshToken(
        refreshToken
    );
};

module.exports = {
    login,
    refreshAccessToken,
    logout
};
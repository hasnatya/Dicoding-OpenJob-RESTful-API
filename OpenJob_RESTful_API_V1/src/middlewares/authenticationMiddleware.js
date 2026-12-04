const { verifyAccessToken } = require('../utils/jwt');

const authenticationMiddleware = (req, res, next) => {
    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            status: 'failed',
            message: 'Missing authentication'
        });
    }

    const parts = authorization.split(' ');

    if (
        parts.length !== 2 ||
        parts[0] !== 'Bearer' ||
        !parts[1]
    ) {
        return res.status(401).json({
            status: 'failed',
            message: 'Invalid authentication'
        });
    }

    try {
        const payload = verifyAccessToken(parts[1]);

        req.user = payload;

        next();
    } catch (error) {
        return res.status(401).json({
            status: 'failed',
            message: 'Invalid access token'
        });
    }
};

module.exports = authenticationMiddleware;
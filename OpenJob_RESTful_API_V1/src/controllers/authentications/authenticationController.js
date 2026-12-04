const authenticationService =
    require('../../services/authentications/authenticationService');

const postAuthentication = async (req, res) => {
    try {
        const result =
            await authenticationService.login(req.body);

        return res.status(200).json({
            status: 'success',
            data: result
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const putAuthentication = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        const result =
            await authenticationService.refreshAccessToken(
                refreshToken
            );

        return res.status(200).json({
            status: 'success',
            data: result
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const deleteAuthentication = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        await authenticationService.logout(refreshToken);

        return res.status(200).json({
            status: 'success',
            message: 'Authentication deleted successfully'
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

module.exports = {
    postAuthentication,
    putAuthentication,
    deleteAuthentication
};
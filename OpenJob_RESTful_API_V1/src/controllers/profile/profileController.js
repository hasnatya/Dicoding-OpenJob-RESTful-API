const profileService =
    require('../../services/profile/profileService');

const getProfile = async (req, res) => {
    try {
        const profile =
            await profileService.getProfile(req.user.id);

        return res.status(200).json({
            status: 'success',
            data: profile
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getProfileApplications = async (req, res) => {
    try {
        const applications =
            await profileService.getProfileApplications(
                req.user.id
            );

        return res.status(200).json({
            status: 'success',
            data: {
                applications
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getProfileBookmarks = async (req, res) => {
    try {
        const bookmarks =
            await profileService.getProfileBookmarks(
                req.user.id
            );

        return res.status(200).json({
            status: 'success',
            data: {
                bookmarks
            }
        });
    } catch (error) {
        return res.status(500).json({
            status: 'failed',
            message: error.message
        });
    }
};

module.exports = {
    getProfile,
    getProfileApplications,
    getProfileBookmarks
};
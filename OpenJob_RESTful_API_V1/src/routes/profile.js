const express = require('express');

const profileController =
    require('../controllers/profile/profileController');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const router = express.Router();

router.get(
    '/profile',
    authenticationMiddleware,
    profileController.getProfile
);

router.get(
    '/profile/applications',
    authenticationMiddleware,
    profileController.getProfileApplications
);

router.get(
    '/profile/bookmarks',
    authenticationMiddleware,
    profileController.getProfileBookmarks
);

module.exports = router;
const express = require('express');

const bookmarkController =
    require('../controllers/bookmarks/bookmarkController');

const authenticationMiddleware =
    require('../middlewares/authenticationMiddleware');

const router = express.Router();

router.post(
    '/jobs/:jobId/bookmark',
    authenticationMiddleware,
    bookmarkController.createBookmark
);

router.get(
    '/bookmarks',
    authenticationMiddleware,
    bookmarkController.getAllBookmarks
);

router.get(
    '/jobs/:jobId/bookmark/:bookmarkId',
    authenticationMiddleware,
    bookmarkController.getBookmarkById
);

router.delete(
    '/jobs/:jobId/bookmark',
    authenticationMiddleware,
    bookmarkController.deleteBookmark
);

router.delete(
    '/jobs/:jobId/bookmark/:bookmarkId',
    authenticationMiddleware,
    bookmarkController.deleteBookmark
);

module.exports = router;
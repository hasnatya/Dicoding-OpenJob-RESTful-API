const bookmarkService =
    require('../../services/bookmarks/bookmarkService');

const createBookmark = async (req, res) => {
    try {
        const bookmark =
            await bookmarkService.createBookmark(
                req.user.id,
                req.params.jobId
            );

        return res.status(201).json({
            status: 'success',
            data: {
                id: bookmark.id
            }
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const getAllBookmarks = async (req, res) => {
    try {
        const bookmarks =
            await bookmarkService.getBookmarksByUserId(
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

const getBookmarkById = async (req, res) => {
    try {
        const bookmark =
            await bookmarkService.getBookmarkById(
                req.params.bookmarkId
            );

        return res.status(200).json({
            status: 'success',
            data: bookmark
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

const deleteBookmark = async (req, res) => {
    try {
        await bookmarkService.deleteBookmark(
            req.user.id,
            req.params.jobId,
            req.params.bookmarkId
        );

        return res.status(200).json({
            status: 'success',
            message: 'Bookmark deleted successfully'
        });
    } catch (error) {
        return res.status(error.statusCode || 500).json({
            status: 'failed',
            message: error.message
        });
    }
};

module.exports = {
    createBookmark,
    getAllBookmarks,
    getBookmarkById,
    deleteBookmark
};
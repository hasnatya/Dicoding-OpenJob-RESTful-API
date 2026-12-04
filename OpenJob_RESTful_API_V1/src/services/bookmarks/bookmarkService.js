const bookmarkRepository =
    require('../../repositories/bookmarks/bookmarkRepository');
const { isValidUUID } = 
    require('../../utils/validation');

const createBookmark = async (userId, jobId) => {
    if (!userId || !jobId) {
        const error = new Error(
            'User ID and job ID are required'
        );
        error.statusCode = 400;
        throw error;
    }

    const existing =
        await bookmarkRepository.findBookmarkByUserAndJob(
            userId,
            jobId
        );

    if (existing) {
        const error = new Error(
            'Job already bookmarked'
        );
        error.statusCode = 400;
        throw error;
    }

    return bookmarkRepository.createBookmark({
        user_id: userId,
        job_id: jobId
    });
};

const getBookmarksByUserId = async (userId) => {
    return bookmarkRepository.getBookmarksByUserId(userId);
};

const getBookmarkById = async (id) => {
    if (!isValidUUID(id)) {
        const error = new Error('Bookmark not found');
        error.statusCode = 404;
        throw error;
    }

    const bookmark = await bookmarkRepository.findBookmarkById(id);

    if (!bookmark) {
        const error = new Error('Bookmark not found');
        error.statusCode = 404;
        throw error;
    }

    return bookmark;
};

const deleteBookmark = async (
    userId,
    jobId,
    bookmarkId
) => {
    let bookmark;

    if (bookmarkId) {
        if (!isValidUUID(bookmarkId)) {
            const error = new Error('Bookmark not found');
            error.statusCode = 404;
            throw error;
        }

        bookmark = await bookmarkRepository.findBookmarkById(bookmarkId);

        if (!bookmark || bookmark.user_id !== userId || bookmark.job_id !== jobId) {
            const error = new Error('Bookmark not found');
            error.statusCode = 404;
            throw error;
        }

        return bookmarkRepository.deleteBookmarkById(bookmarkId);
    }

    bookmark =
        await bookmarkRepository.findBookmarkByUserAndJob(
            userId,
            jobId
        );

    if (!bookmark) {
        const error = new Error('Bookmark not found');
        error.statusCode = 404;
        throw error;
    }

    return bookmarkRepository.deleteBookmarkByUserAndJob(
        userId,
        jobId
    );
};

module.exports = {
    createBookmark,
    getBookmarksByUserId,
    getBookmarkById,
    deleteBookmark
};
// backend/routes/commentRoutes.js (Add Delete Route)

const express = require('express');
const { getComments, addComment, deleteComment } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/')
    .post(protect, addComment);

router.route('/:postId')
    .get(getComments);

// NEW ROUTE: DELETE /api/comments/:commentId
router.route('/:commentId') // Use :commentId to identify the specific comment
    .delete(protect, deleteComment); // <-- Protected Delete Route

module.exports = router;
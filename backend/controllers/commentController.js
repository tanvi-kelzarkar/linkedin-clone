// backend/controllers/commentController.js
const Comment = require('../models/Comment');
const Post = require('../models/Post');

// @desc    Get comments for a post
// @route   GET /api/comments/:postId
// @access  Public
const getComments = async (req, res) => {
    try {
        const comments = await Comment.find({ post: req.params.postId })
            .populate('user', 'name')
            .sort({ createdAt: 1 });
        res.json(comments);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Add a comment to a post
// @route   POST /api/comments
// @access  Private
const addComment = async (req, res) => {
    const { postId, content } = req.body;
    if (!content || !postId) {
        return res.status(400).json({ message: 'Post ID and content are required' });
    }

    try {
        const newComment = await Comment.create({
            post: postId,
            user: req.user.id,
            content,
        });

        // Populate user name before sending back
        await newComment.populate('user', 'name'); 

        res.status(201).json(newComment);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

const deleteComment = async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.commentId);

        if (!comment) {
            return res.status(404).json({ message: 'Comment not found' });
        }

        // CRITICAL CHECK: Ensure the authenticated user (req.user.id) owns the comment
        if (comment.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized to delete this comment' });
        }

        // Delete the comment
        await Comment.findByIdAndDelete(req.params.commentId);
        
        // You might want to update the post's comment count here, 
        // but for simplicity, we'll rely on the frontend forcing a feed refresh.
        
        res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { getComments, addComment, deleteComment };
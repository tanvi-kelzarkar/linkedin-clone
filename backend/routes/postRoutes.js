// backend/routes/postRoutes.js (Updated for Edit/Delete)
const express = require('express');
const { createPost, getPosts, deletePost, likePost, updatePost } = require('../controllers/postController'); // <-- Import updatePost
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.route('/')
  .get(getPosts)
 .post(protect, upload.single('image'), createPost);

// Routes for specific posts (Edit and Delete)
router.route('/:id')
  .put(protect, updatePost) // <-- NEW: Edit Post
  .delete(protect, deletePost);

// Route for liking
router.route('/:id/like')
  .put(protect, likePost); 

module.exports = router;
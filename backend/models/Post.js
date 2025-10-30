// backend/models/Post.js (Final Model with Likes and Image URL)

const mongoose = require('mongoose');

const PostSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: 'User',
  },
  content: {
    type: String,
    required: [true, 'Post cannot be empty'],
    trim: true,
  },
  // Bonus Feature: Likes array
  likes: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  // Bonus Feature: Image upload URL
  imageUrl: {
    type: String,
    required: false, // Image is optional
  },
}, { 
  timestamps: true 
});

const Post = mongoose.model('Post', PostSchema);
module.exports = Post;
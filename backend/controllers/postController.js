// backend/controllers/postController.js (Final code with Image Upload, Aggregation, and Bonus Features)

const Post = require('../models/Post');
// NOTE: We rely on the 'comments' collection name in the aggregation pipeline for counting.

// @desc    Get all posts (The Feed)
// @route   GET /api/posts
// @access  Public
const getPosts = async (req, res) => {
  try {
    // 1. Aggregation Pipeline to count comments and structure data
    const posts = await Post.aggregate([
      {
        $lookup: {
          from: 'comments', // Assumes MongoDB named the collection 'comments'
          localField: '_id',
          foreignField: 'post',
          as: 'comments',
        },
      },
      {
        $addFields: {
          commentsCount: { $size: '$comments' },
        },
      },
      {
        $sort: { createdAt: -1 },
      },
      {
        // Exclude the bulky temporary 'comments' array before sending
        $project: {
          comments: 0,
        }
      }
    ]);

    // 2. Manually populate user names and likes names after aggregation
    await Post.populate(posts, { path: 'user', select: 'name' });
    await Post.populate(posts, { path: 'likes', select: 'name' }); 

    res.status(200).json(posts);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private (Requires login)
const createPost = async (req, res) => {
  const { content } = req.body;
  
  // === IMAGE UPLOAD LOGIC ===
  // Get the file path if a file was uploaded by Multer
  const imageUrl = req.file ? `/uploads/${req.file.filename}` : null; 

  if (!content && !imageUrl) { 
    return res.status(400).json({ message: 'Post requires content or an image' });
  }
  
  try {
    const post = await Post.create({
      user: req.user._id,
      content,
      imageUrl, // <-- ADDED imageUrl field
    });

    const populatedPost = await post.populate('user', 'name'); 
    
    // Structure the response to include the initial comment count for instant display
    const postWithCount = { 
        ...populatedPost.toObject(), 
        commentsCount: 0 
    };

    res.status(201).json(postWithCount);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a post
// @route   DELETE /api/posts/:id
// @access  Private (Owner only)
const deletePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized to delete this post' });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.json({ message: 'Post removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update a post (Edit)
// @route   PUT /api/posts/:id
// @access  Private (Owner only)
const updatePost = async (req, res) => {
  const { content } = req.body;
  if (!content) {
    return res.status(400).json({ message: 'Post content is required' });
  }

  try {
    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }

    if (post.user.toString() !== req.user.id) {
      return res.status(401).json({ message: 'User not authorized to update this post' });
    }

    post.content = content;
    await post.save();

    // Return the updated post with user name
    const updatedPost = await Post.findById(req.params.id).populate('user', 'name');

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// @desc    Like or Unlike a post (Optimized to return single post)
// @route   PUT /api/posts/:id/like
// @access  Private
const likePost = async (req, res) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    const post = await Post.findById(postId);
    if (!post) { return res.status(404).json({ message: 'Post not found' }); }

    const isLiked = post.likes.includes(userId);
    let updateOperation;

    if (isLiked) {
      updateOperation = { $pull: { likes: userId } };
    } else {
      updateOperation = { $addToSet: { likes: userId } };
    }

    // Perform the update and return the new document, populating user/likes for the frontend update
    const updatedPost = await Post.findByIdAndUpdate(
      postId,
      updateOperation,
      { new: true }
    ).populate('user', 'name').populate('likes', 'name'); 

    res.json(updatedPost); 

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


// Export all functions
module.exports = { createPost, getPosts, deletePost, likePost, updatePost };
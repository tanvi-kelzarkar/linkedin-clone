// backend/controllers/userController.js (Complete with Public Profile View)

const User = require('../models/User');
const Post = require('../models/Post'); // <-- CRITICAL: Imported for fetching user's posts
const path = require('path');

// @desc    Get user profile (current user)
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res) => {
  // req.user is populated by the 'protect' middleware
  // We exclude the password implicitly by what the protect middleware loaded.
  res.json(req.user);
};

// @desc    Update user profile (name and/or photo)
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res) => {
  const user = req.user; // Current user object loaded from JWT
  const { name } = req.body;

  // Get the file path if a photo was uploaded
  const profilePicture = req.file ? `/uploads/${req.file.filename}` : undefined;

  // Update name if provided
  if (name) {
    user.name = name;
  }

  // Update profile picture if provided
  if (profilePicture) {
    user.profilePicture = profilePicture;
  }

  try {
    const updatedUser = await user.save();

    // Respond with updated user data (excluding sensitive fields like password)
    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      profilePicture: updatedUser.profilePicture,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get any user's profile by ID
// @route   GET /api/users/:userId
// @access  Private (Requires login)
const getAnyUserProfile = async (req, res) => {
  try {
    // Find the user profile, excluding the password field
    const userProfile = await User.findById(req.params.userId).select('-password');
    
    if (!userProfile) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Fetch all posts made by this user, ordered newest first
    const userPosts = await Post.find({ user: req.params.userId })
      .populate('user', 'name') // Populate the user name on the posts
      .populate('likes', 'name') // Show who liked the post
      .sort({ createdAt: -1 });

    res.json({
      profile: userProfile,
      posts: userPosts,
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


const searchUsers = async (req, res) => {
  const keyword = req.query.search
    ? {
        name: {
          $regex: req.query.search, // Use regex for partial, case-insensitive match
          $options: 'i',
        },
      }
    : {}; // If no keyword, return empty set (or all users, depending on preference)

  try {
    // Find users matching the keyword, excluding the password
    const users = await User.find(keyword).select('-password').limit(10); // Limit results for performance
    
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Search failed' });
  }
};

module.exports = { getUserProfile, updateProfile, getAnyUserProfile, searchUsers };
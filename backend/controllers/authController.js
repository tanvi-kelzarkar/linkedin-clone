// backend/controllers/authController.js (Final Secure Version)

const User = require('../models/User');
const bcrypt = require('bcryptjs'); // For secure password hashing
const generateToken = require('../utils/generateToken'); // For JWT creation

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  const { name, email, password } = req.body;

  try {
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash the password securely
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create the user in the database
    const user = await User.create({
      name,
      email,
      password: hashedPassword, // Store the hashed password
    });

    // Respond with user data and JWT token
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: generateToken(user._id),
    });
  } catch (error) {
    // Catch any crash during hashing, creation, or token generation
    console.error("REGISTER CRASH:", error); 
    res.status(500).json({ message: "Registration failed due to a server error." });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find user by email and explicitly select the stored password hash
    const user = await User.findOne({ email }).select('+password');

    // Check if user exists AND if the provided password matches the stored hash
    if (user && (await bcrypt.compare(password, user.password))) {
      // Password matches
      res.json({
        _id: user._id,
        name: user.name,
        email: user.email,
        token: generateToken(user._id),
      });
    } else {
      // User not found OR password mismatch
      res.status(401).json({ message: 'Invalid credentials' });
    }
  } catch (error) {
    // Catch any crash during database lookup, password comparison, or token generation
    console.error("LOGIN CRASH:", error);
    res.status(500).json({ message: "Login failed due to a server error." });
  }
};

module.exports = { registerUser, loginUser };
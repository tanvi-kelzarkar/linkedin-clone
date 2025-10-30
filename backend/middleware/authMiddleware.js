// backend/middleware/authMiddleware.js

const jwt = require('jsonwebtoken');
const User = require('../models/User');

const protect = async (req, res, next) => {
  let token;

  // 1. Check if token exists in the 'Authorization' header
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    try {
      // Get token from header (Format is 'Bearer TOKEN')
      token = req.headers.authorization.split(' ')[1];

      // 2. Verify token using the secret key
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // 3. Attach user ID to the request object (excluding the password)
      req.user = await User.findById(decoded.id).select('-password');

      // 4. Move to the next middleware or controller function
      next();

    } catch (error) {
      console.error(error);
      res.status(401).json({ message: 'Not authorized, token failed' });
    }
  }

  if (!token) {
    res.status(401).json({ message: 'Not authorized, no token' });
  }
};

module.exports = { protect };
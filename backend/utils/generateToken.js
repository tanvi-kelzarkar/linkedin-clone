// backend/utils/generateToken.js

const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  // Ensure JWT_SECRET is accessed correctly
  return jwt.sign({ id }, process.env.JWT_SECRET, { 
    expiresIn: '30d',
  });
};

module.exports = generateToken;
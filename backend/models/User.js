// backend/models/User.js (Complete and Correct Code)

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a name'],
  },
  email: {
    type: String,
    required: [true, 'Please add an email'],
    unique: true, 
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please fill a valid email address',
    ],
  },
  password: {
    type: String,
    required: [true, 'Please add a password'],
    minlength: 6, 
    select: false, 
  },
  profilePicture: { // Profile Photo field
    type: String,
    default: null, 
  },
}, { timestamps: true }); 

// --------------------------------------------------------
// CRITICAL FIX: Create the model and export it
// --------------------------------------------------------
const User = mongoose.model('User', UserSchema); // Create the Model

module.exports = User; // Export the Model for controllers to use
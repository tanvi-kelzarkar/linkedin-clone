// backend/routes/userRoutes.js (Add Search Route)
const express = require('express');
const { getUserProfile, updateProfile, getAnyUserProfile, searchUsers } = require('../controllers/userController'); // <-- Import searchUsers
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware'); 

const router = express.Router();

// Search route must come before the dynamic ID route (':userId')
router.route('/')
  .get(protect, searchUsers); // GET /api/users?search=...

router.route('/profile')
  .get(protect, getUserProfile)
  .put(protect, upload.single('profilePhoto'), updateProfile); 

router.route('/:userId')
  .get(protect, getAnyUserProfile);

module.exports = router;
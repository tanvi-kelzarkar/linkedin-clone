// backend/middleware/uploadMiddleware.js

const multer = require('multer');
const path = require('path');

// Define storage settings: where the file goes and its name
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Files will be saved in the 'uploads' folder
    cb(null, path.join(__dirname, '..', 'uploads')); 
  },
  filename: (req, file, cb) => {
    // Use the original name + timestamp to avoid overwrites
    cb(null, Date.now() + '-' + file.originalname);
  },
});

// Create the upload instance, limiting file size and type (optional, but good practice)
const upload = multer({
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: (req, file, cb) => {
    // Only accept JPEG, JPG, and PNG files
    const filetypes = /jpeg|jpg|png/;
    const mimetype = filetypes.test(file.mimetype);
    const extname = filetypes.test(path.extname(file.originalname).toLowerCase());

    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Only images (jpeg, jpg, png) are allowed'));
  },
});

// We export the single function middleware
module.exports = { upload };
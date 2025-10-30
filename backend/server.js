// server.js (Final Backend Configuration with All Routes and File Serving)

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path'); // For serving static files

// 1. Import DB Connection Function
const connectDB = require('./config/db'); 

// 2. Import Auth Routes
const authRoutes = require('./routes/authRoutes'); 

// 3. Import Post Routes
const postRoutes = require('./routes/postRoutes'); 

// 4. Import Comment Routes
const commentRoutes = require('./routes/commentRoutes'); 

// 5. Import User Routes for Profile Management
const userRoutes = require('./routes/userRoutes'); // <-- NEW IMPORT

// Load environment variables from .env file (MUST be done first)
dotenv.config();

// Connect to Database
connectDB(); 

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors()); 
app.use(express.json()); // Body parser for JSON requests

// Serve the 'uploads' folder statically (making images/profile photos accessible via URL)
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // CRITICAL FOR IMAGES

// Route Middleware: Connect all modules
// All routes defined in authRoutes.js will start with /api/auth
app.use('/api/auth', authRoutes); 

// All routes defined in postRoutes.js will start with /api/posts
app.use('/api/posts', postRoutes); 

// All routes defined in commentRoutes.js will start with /api/comments
app.use('/api/comments', commentRoutes); 

// All routes defined in userRoutes.js will start with /api/users
app.use('/api/users', userRoutes); // <-- USER PROFILE ROUTE REGISTRATION

// Basic Test Route
app.get('/', (req, res) => {
  res.send('LinkedIn Clone Backend is running!');
});

// Start the server
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
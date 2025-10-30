# 🚀 Full Stack Internship Assignment: Simple LinkedIn Clone

## Project Overview
This project is a simplified clone of LinkedIn's core feed functionality, built to demonstrate full-stack proficiency, including user authentication, CRUD operations, and media handling.

---

## ✨ Features Implemented

The application includes all core requirements and several advanced bonus features:

### Core Functionality:
* ✅ **User Authentication:** Secure Signup (password hashing via Bcrypt) and Login (JWT token management).
* ✅ **Post Creation:** Users can write text posts and attach an optional image.
* ✅ **Public Feed:** All posts are visible to every logged-in user, sorted by newest first.

### Advanced Bonus Features:
* ✅ **Edit/Delete Posts:** Users can edit and delete only their own posts.
* ✅ **Like/Unlike:** Users can like/unlike posts, with the like count updating instantly.
* ✅ **Commenting System:** Users can post and delete their own comments, with automatic counter updates.
* ✅ **User Search:** Users can search for other registered profiles by name.
* ✅ **Profile Viewing:** Users can view and update their own profile (name, photo), and click on any user's name in the feed to see their dedicated public profile page and all their posts.

---

## 🛠️ Tech Stack

| Component | Technologies Used |
| :--- | :--- |
| **Frontend** | React.js (Vite), Axios, React Router DOM, Clean Inline CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB (via Mongoose ORM) |
| **Security** | JSON Web Tokens (JWT), Bcrypt (Password Hashing) |
| **File Handling** | Multer (Local Image Processing) |

---

## 🌐 Project Status and Links

| Item | Status | Link |
| :--- | :--- | :--- |
| **Live Project Link** | Deployed | **[https://melodic-druid-99ff39.netlify.app](https://melodic-druid-99ff39.netlify.app)** |
| **GitHub Repository (Frontend)** | Complete | [**[YOUR FRONTEND REPO URL HERE]** ](https://github.com/tanvi-kelzarkar/linkedin-clone/tree/main/frontend)|
| **GitHub Repository (Backend)** | Complete | [**[YOUR BACKEND REPO URL HERE]**](https://github.com/tanvi-kelzarkar/linkedin-clone/tree/main/backend) |

---

## ⚙️ Local Setup Instructions

To run this project locally, follow these steps:

### 1. Prerequisites

You must have **Node.js (v18+)**, **npm**, and a **MongoDB Atlas** database setup.

### 2. Backend Setup

1.  Navigate to the `backend` directory.
    ```bash
    cd backend
    ```
2.  Install dependencies.
    ```bash
    npm install
    ```
3.  Create a file named **`.env`** and add your configuration details:
    ```
    MONGO_URI="[YOUR MONGO ATLAS CONNECTION STRING]"
    JWT_SECRET="YOUR_LONG_SECRET_KEY"
    NODE_ENV=development
    ```
4.  Start the backend server.
    ```bash
    npm run dev
    ```

### 3. Frontend Setup

1.  Navigate to the `frontend` directory.
    ```bash
    cd ../frontend
    ```
2.  Install dependencies.
    ```bash
    npm install
    ```
3.  Create a file named **`.env`** and set the backend URL:
    ```
    VITE_BACKEND_URL=http://localhost:5000/api
    ```
4.  Start the frontend application.
    ```bash
    npm run dev
    ```

The application will open on `http://localhost:5173/`.

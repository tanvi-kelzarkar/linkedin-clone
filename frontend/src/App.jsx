// frontend/src/App.jsx (Final Corrected Code)

import React from 'react';
// FIX: Use the standard imports for components that live inside the Router (which is now in main.jsx)
import { Routes, Route, Navigate } from 'react-router-dom'; 
import { useAuth } from './context/AuthContext';
import LoginPage from './pages/LoginPage';
import FeedPage from './pages/FeedPage';
import SignupPage from './pages/SignupPage'; 
import Navbar from './components/Navbar';
import ProfilePage from './pages/ProfilePage'; // NEW IMPORT
import PublicProfilePage from './pages/PublicProfilePage';

function App() {
  const { user, loading } = useAuth();
  
  if (loading) {
    return <div style={{ textAlign: 'center', paddingTop: '60px' }}>Loading application state...</div>; 
  }

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: '60px' }}> 
        <Routes>
          {/* Auth Routes */}
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
          <Route path="/signup" element={user ? <Navigate to="/" replace /> : <SignupPage />} />
          
          {/* User's OWN Profile Route */}
          <Route path="/profile" element={user ? <ProfilePage /> : <Navigate to="/login" replace />} /> 
          
          {/* NEW ROUTE: Public/Cross-User Profile Route */}
          <Route path="/profile/:userId" element={user ? <PublicProfilePage /> : <Navigate to="/login" replace />} /> 
          
          {/* Main Feed (Home) */}
          <Route path="/" element={user ? <FeedPage /> : <Navigate to="/login" replace />} />
          
          <Route path="*" element={<Navigate to={user ? "/" : "/login"} replace />} />
        </Routes>
      </main>
    </>
  );
}

export default App;
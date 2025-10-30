// frontend/src/pages/PublicProfilePage.jsx

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

const PublicProfilePage = () => {
  const { userId } = useParams(); // Get user ID from URL
  const { user } = useAuth(); // Current logged-in user
  const [profileData, setProfileData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user || !user.token) {
        setError('Authentication required.');
        setLoading(false);
        return;
      }

      try {
        const config = { headers: { Authorization: `Bearer ${user.token}` } };
        
        // Use the new endpoint to fetch profile data and their posts
        const { data } = await axios.get(`${API_BASE_URL}/users/${userId}`, config);
        
        setProfileData(data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId, user]); 

  if (loading) return <div style={{ textAlign: 'center', marginTop: '80px' }}>Loading profile...</div>;
  if (error) return <div style={{ textAlign: 'center', marginTop: '80px', color: 'red' }}>Error: {error}</div>;
  if (!profileData || !profileData.profile) return <div style={{ textAlign: 'center', marginTop: '80px' }}>Profile not found.</div>;

  const profile = profileData.profile;
  const posts = profileData.posts || [];
  
  const profileImage = profile.profilePicture 
    ? `${API_BASE_URL.replace('/api', '')}${profile.profilePicture}`
    : `https://via.placeholder.com/100/cccccc?text=${profile.name[0]}`;

  return (
    <div style={{ maxWidth: '800px', margin: '80px auto', padding: '20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      
      {/* Profile Header */}
      <div style={{ padding: '20px', borderBottom: '1px solid #eee', display: 'flex', alignItems: 'center', gap: '20px' }}>
        <img src={profileImage} alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover' }} />
        <div>
          <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#0077b5' }}>{profile.name}</h2>
          <p style={{ color: '#666', fontSize: '16px' }}>{profile.email}</p>
          <p style={{ color: '#333', fontSize: '14px', marginTop: '5px' }}>Bio: Student at Vishwakarma Institute of Technology, Pune</p>
        </div>
      </div>

      {/* Posts Section */}
      <h3 style={{ fontSize: '20px', fontWeight: 'bold', marginTop: '30px', marginBottom: '15px', borderBottom: '1px solid #ddd', paddingBottom: '10px' }}>
        {profile.name}'s Posts ({posts.length})
      </h3>

      {posts.length === 0 ? (
        <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>No posts found for this user.</p>
      ) : (
        posts.map((post) => (
          <div key={post._id} style={{ border: '1px solid #eee', padding: '15px', borderRadius: '8px', backgroundColor: '#fff', marginBottom: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
            <p style={{ color: '#333', fontSize: '16px', marginBottom: '10px' }}>{post.content}</p>
            {post.imageUrl && (
              <img src={`${API_BASE_URL.replace('/api', '')}${post.imageUrl}`} alt="Post Image" style={{ maxWidth: '100%', borderRadius: '4px', marginBottom: '10px' }} />
            )}
            <small style={{ color: '#666', fontSize: '12px' }}>
              Posted: {new Date(post.createdAt).toLocaleString()} | Likes: {post.likes.length}
            </small>
            {/* Note: Edit/Delete/Comment buttons are hidden here as this is a read-only public view. */}
          </div>
        ))
      )}
    </div>
  );
};

export default PublicProfilePage;
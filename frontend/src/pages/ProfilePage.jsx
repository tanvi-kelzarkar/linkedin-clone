// frontend/src/pages/ProfilePage.jsx (Final Version)

import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;
const inputStyle = { width: '100%', padding: '10px', border: '1px solid #ccc', borderRadius: '4px', marginBottom: '10px' };
const buttonStyleBase = { backgroundColor: '#0077b5', color: 'white', border: 'none', padding: '10px 20px', borderRadius: '4px', cursor: 'pointer' };

const ProfilePage = () => {
  const { user, login } = useAuth(); // login function is used here to update global state
  const [name, setName] = useState(user.name);
  const [photoFile, setPhotoFile] = useState(null);
  const [status, setStatus] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // Construct current profile image URL
  const profileImage = user.profilePicture 
    ? `${API_BASE_URL.replace('/api', '')}${user.profilePicture}`
    : `https://via.placeholder.com/100/cccccc?text=${user.name[0]}`; 

  const handleFileChange = (e) => {
    setPhotoFile(e.target.files[0]);
    setStatus("New photo selected. Click Save to upload.");
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setStatus('');
    
    try {
      const formData = new FormData();
      formData.append('name', name);
      if (photoFile) {
        formData.append('profilePhoto', photoFile); // 'profilePhoto' matches Multer field name
      }

      const config = { 
        headers: { 
          Authorization: `Bearer ${user.token}`,
          'Content-Type': 'multipart/form-data',
        } 
      };
      
      const { data } = await axios.put(`${API_BASE_URL}/users/profile`, formData, config);
      
      // CRITICAL: Update the user context and local storage with new data
      const updatedUserInfo = { ...user, ...data };
      localStorage.setItem('userInfo', JSON.stringify(updatedUserInfo));
      // NOTE: Using window.location.reload() or manually calling login/a setter from AuthContext is required 
      // to fully refresh the global state and Navbar/Post feeds with the new photo/name.
      window.location.reload(); 
      
    } catch (error) {
      setStatus('Error updating profile: ' + (error.response?.data?.message || 'Server error.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '80px auto', padding: '20px', backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
      <h2 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>Your Profile</h2>
      
      <form onSubmit={handleSave}>
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <img src={profileImage} alt="Profile" style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', marginBottom: '10px' }} />
          
          <input type="file" id="photo-upload" accept="image/png, image/jpeg, image/jpg" onChange={handleFileChange} style={{ display: 'none' }} />
          <label htmlFor="photo-upload" style={{ ...buttonStyleBase, backgroundColor: '#f0f0f0', color: '#333', padding: '5px 10px', borderRadius: '20px' }}>
            Change Photo
          </label>
        </div>
        
        <div style={{ marginBottom: '15px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Full Name:</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required style={inputStyle} />
        </div>
        
        <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', marginBottom: '5px' }}>Email (Read Only):</label>
            <input type="email" value={user.email} readOnly style={{...inputStyle, backgroundColor: '#eee', cursor: 'not-allowed'}} />
        </div>

        {status && <p style={{ color: status.startsWith('Error') ? 'red' : 'green', marginBottom: '15px' }}>{status}</p>}

        <button type="submit" disabled={isSaving || (name === user.name && !photoFile)} style={buttonStyleBase}>
          {isSaving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
};

export default ProfilePage;
// frontend/src/pages/SignupPage.jsx (Clean Style Version)

import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const SignupPage = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { signup, loading } = useAuth();

  const containerStyle = {
    maxWidth: '400px',
    margin: '40px auto 0',
    padding: '30px',
    border: '1px solid #ddd',
    borderRadius: '8px',
    boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
    backgroundColor: 'white'
  };

  const inputStyle = {
    width: '100%',
    padding: '12px',
    border: '1px solid #ccc',
    borderRadius: '4px',
    fontSize: '16px',
    transition: 'border-color 0.2s'
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    borderRadius: '25px',
    fontWeight: 'bold',
    fontSize: '18px',
    color: 'white',
    border: 'none',
    backgroundColor: loading ? '#0077b580' : '#0077b5',
    cursor: loading ? 'not-allowed' : 'pointer',
    transition: 'background-color 0.2s'
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); 
    try {
      await signup(name, email, password);
      navigate('/'); 
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Check server connection.');
    }
  };

  return (
    <div style={containerStyle}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', color: '#333', marginBottom: '8px' }}>Make the most of your professional life</h1>
      <p style={{ color: '#666', marginBottom: '25px', fontSize: '14px' }}>Join LinkedIn to connect with professionals.</p>
      
      {error && (
        <p style={{ color: '#a00', backgroundColor: '#fdd', padding: '10px', borderRadius: '4px', border: '1px solid #f005', marginBottom: '15px', fontSize: '0.9em' }}>
          {error}
        </p>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: '15px' }}>
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} required placeholder="First and last name" style={inputStyle} />
        </div>
        <div style={{ marginBottom: '15px' }}>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required placeholder="Email" style={inputStyle} />
        </div>
        <div style={{ marginBottom: '20px' }}>
          <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Password (6+ characters)" style={inputStyle} />
        </div>
        
        <button type="submit" disabled={loading} style={buttonStyle}>
          {loading ? 'Joining...' : 'Agree & Join'}
        </button>
      </form>
      
      <p style={{ textAlign: 'center', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #eee' }}>
        Already a member?{' '}
        <Link to="/login" style={{ color: '#0077b5', textDecoration: 'none', fontWeight: '600' }}>Sign In</Link>
      </p>
    </div>
  );
};

export default SignupPage;
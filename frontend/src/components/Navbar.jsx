// frontend/src/components/Navbar.jsx (Final Code with Logo Fix and Search Logic)

import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';

// --- CRITICAL FIX: Define API_BASE_URL here ---
const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;
// ---------------------------------------------

// --- Style Definitions ---
const navStyle = {
    position: 'fixed', top: 0, width: '100%', backgroundColor: 'white',
    borderBottom: '1px solid #e0e0e0', padding: '0 20px', display: 'flex',
    justifyContent: 'center', alignItems: 'center', boxShadow: '0 2px 4px rgba(0,0,0,0.05)',
    height: '56px', zIndex: 1000
};
const navLinkStyleBase = {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '0 20px', color: '#666', textDecoration: 'none', fontSize: '12px',
    transition: 'color 0.2s', fontWeight: '500', height: '100%', justifyContent: 'center'
};
const buttonStyleBase = { backgroundColor: 'transparent', color: '#0077b5', border: 'none', padding: '8px 15px', borderRadius: '20px', cursor: 'pointer', fontWeight: '600' };
const profileImageStyle = { width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover', marginBottom: '2px' };

// Search State and Logic Component
const SearchBar = ({ user }) => {
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (searchQuery.length < 2) {
            setSearchResults([]);
            setIsSearching(false);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            if (!user || !user.token) return;

            setIsSearching(true);
            try {
                const config = { headers: { Authorization: `Bearer ${user.token}` } };
                const { data } = await axios.get(`${API_BASE_URL}/users?search=${searchQuery}`, config);
                setSearchResults(data);
            } catch (error) {
                console.error("Search failed:", error);
                setSearchResults([{ _id: 'error', name: 'Search failed or not logged in' }]);
            } finally {
                setIsSearching(false);
            }
        }, 300); 

        return () => clearTimeout(delayDebounceFn);
    }, [searchQuery, user]);

    const handleResultClick = (userId) => {
        setSearchQuery('');
        setSearchResults([]);
        if (userId !== 'error') {
            navigate(`/profile/${userId}`);
        }
    };

    return (
        <div style={{ position: 'relative', width: '100%' }}>
            <input 
                type="text" 
                placeholder="Search" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ padding: '8px 15px', border: '1px solid #ddd', borderRadius: '4px', backgroundColor: '#eef3f8', width: '100%', outline: 'none' }}
                disabled={!user}
            />
            
            {/* Search Dropdown Results */}
            {searchQuery.length >= 2 && (isSearching || searchResults.length > 0) && (
                <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 100, backgroundColor: 'white', border: '1px solid #ddd', borderRadius: '4px', marginTop: '5px', maxHeight: '300px', overflowY: 'auto', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                    {isSearching && <div style={{ padding: '10px', color: '#0077b5' }}>Searching...</div>}
                    {!isSearching && searchResults.map((result) => (
                        <div 
                            key={result._id} 
                            onClick={() => handleResultClick(result._id)}
                            style={{ padding: '10px', borderBottom: '1px solid #eee', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '10px', fontWeight: result._id === 'error' ? 'normal' : 'bold' }}
                        >
                            <img 
                                src={result.profilePicture 
                                    ? `${API_BASE_URL.replace('/api', '')}${result.profilePicture}`
                                    : `https://via.placeholder.com/24/cccccc?text=${result.name[0]}`} 
                                alt={result.name} 
                                style={profileImageStyle} 
                            />
                            {result.name}
                        </div>
                    ))}
                    {!isSearching && searchResults.length === 0 && <div style={{ padding: '10px', color: '#666' }}>No results found.</div>}
                </div>
            )}
        </div>
    );
};


const Navbar = () => {
    const { user, logout } = useAuth();
    
    const profileImage = user?.profilePicture 
        ? `${API_BASE_URL.replace('/api', '')}${user.profilePicture}`
        : `https://via.placeholder.com/30/cccccc?text=${user?.name ? user.name[0] : 'U'}`;

    return (
        <nav style={navStyle}>
            <div style={{ maxWidth: '1300px', width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                
                {/* Left Section: Logo & Search */}
                <div style={{ display: 'flex', alignItems: 'center', flex: 1, maxWidth: '350px' }}>
                    
                    {/* LOGO FIX: Adding background and padding to create the LinkedIn look */}
                    <Link to="/" style={{ textDecoration: 'none', marginRight: '8px', lineHeight: '1' }}>
                        <span 
                            style={{ 
                                backgroundColor: '#0077b5', // LinkedIn Blue background
                                color: 'white', 
                                fontWeight: 'bold', 
                                fontSize: '24px', 
                                padding: '0 4px', // Small padding inside the box
                                borderRadius: '4px',
                                display: 'inline-block',
                                height: '32px' // Ensures consistent height
                            }}
                        >
                            in
                        </span>
                    </Link>
                    
                    {/* Search Bar Component */}
                    <SearchBar user={user} />
                </div>

                {/* Center Section: Main Nav Links */}
                {user && (
                    <div style={{ display: 'flex', alignItems: 'center', height: '100%', flex: 1, justifyContent: 'center' }}>
                        <Link to="/" style={{ ...navLinkStyleBase, color: '#0077b5', borderBottom: '2px solid #0077b5' }}>
                            🏠 Home
                        </Link>
                        <Link to="#" style={navLinkStyleBase}>
                            👥 My Network
                        </Link>
                        <Link to="#" style={navLinkStyleBase}>
                            🔔 Notifications
                        </Link>
                        <Link to="/profile" style={navLinkStyleBase}>
                            <img src={profileImage} alt="Profile" style={profileImageStyle} />
                            Me ▼
                        </Link>
                    </div>
                )}
                
                {/* Right Section: Auth Links (if not logged in) */}
                {!user && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1, justifyContent: 'flex-end' }}>
                        <Link to="/signup" style={{ color: '#0077b5', textDecoration: 'none', fontWeight: '600' }}>Join now</Link>
                        <Link to="/login" style={{ border: '1px solid #0077b5', padding: '8px 15px', borderRadius: '20px', color: '#0077b5', textDecoration: 'none', fontWeight: '600' }}>Sign in</Link>
                    </div>
                )}
                
                {/* Logout Button */}
                {user && (
                    <div style={{ display: 'flex', alignItems: 'center', height: '100%', paddingLeft: '15px', borderLeft: '1px solid #eee' }}>
                        <button onClick={logout} style={{ ...buttonStyleBase, color: '#0077b5', border: 'none', padding: '0', background: 'none' }}>
                            <span role="img" aria-label="Logout" style={{ display: 'block', textAlign: 'center', fontSize: '16px' }}>🚪</span>
                            <span style={{ fontSize: '12px', fontWeight: '500' }}>Logout</span>
                        </button>
                    </div>
                )}
            </div>
        </nav>
    );
};

export default Navbar;
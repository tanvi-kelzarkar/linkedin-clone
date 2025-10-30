// frontend/src/pages/FeedPage.jsx (Final Code with All Features and Fixes)

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Link } from 'react-router-dom'; // Ensure Link is imported

const API_BASE_URL = import.meta.env.VITE_BACKEND_URL;

// --- Utility Styles ---
const buttonStyleBase = {
    border: 'none', background: 'none', cursor: 'pointer', padding: '5px 10px',
    borderRadius: '4px', fontSize: '14px', transition: 'color 0.2s',
};
const postCardStyleBase = {
    border: '1px solid #ddd', padding: '15px', borderRadius: '8px',
    backgroundColor: 'white', marginBottom: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    position: 'relative'
};
const inputStyleBase = { width: '100%', padding: '12px', border: '1px solid #ccc', borderRadius: '4px', fontSize: '16px' };


// ===================================================================
// 1. CreatePostForm Component (FINALIZED with Image Upload)
// ===================================================================
const CreatePostForm = ({ onPostCreated, user }) => {
    const [content, setContent] = useState('');
    const [image, setImage] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setImage(file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim() && !image) {
            setError('Post requires content or an image.');
            return;
        }
        if (!user || !user.token) { setError('You must be logged in to post.'); return; }

        setIsLoading(true);
        setError('');

        const formData = new FormData();
        formData.append('content', content);
        if (image) {
            formData.append('image', image); 
        }

        try {
            const config = { 
                headers: { 
                    Authorization: `Bearer ${user.token}`,
                    'Content-Type': 'multipart/form-data', 
                } 
            };
            
            await axios.post(`${API_BASE_URL}/posts`, formData, config);
            
            setContent('');
            setImage(null);
            setImagePreview(null);
            onPostCreated(); 

        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create post.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div style={postCardStyleBase}>
            <h3 style={{ fontSize: '18px', fontWeight: '600', color: '#333', marginBottom: '10px' }}>Start a post</h3>
            <form onSubmit={handleSubmit}>
                <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder={`What's on your mind, ${user.name}?`}
                    rows="2"
                    style={{ ...inputStyleBase, padding: '10px', resize: 'vertical', marginBottom: '10px' }}
                />
                {imagePreview && (
                    <div style={{ marginBottom: '10px', padding: '10px', border: '1px solid #ddd', borderRadius: '4px', position: 'relative' }}>
                        <img src={imagePreview} alt="Preview" style={{ maxWidth: '100%', maxHeight: '200px', display: 'block', margin: '0 auto' }} />
                        <button 
                            type="button"
                            onClick={() => { setImage(null); setImagePreview(null); }}
                            style={{ position: 'absolute', top: '5px', right: '5px', background: 'rgba(255,255,255,0.8)', border: 'none', borderRadius: '50%', padding: '5px', cursor: 'pointer' }}
                        >
                            X
                        </button>
                    </div>
                )}
                {error && <p style={{ color: 'red', marginBottom: '10px', fontSize: '0.9em' }}>{error}</p>}
                
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '5px' }}>
                    <input type="file" id="image-upload" accept="image/png, image/jpeg, image/jpg" onChange={handleImageChange} style={{ display: 'none' }} />
                    <label htmlFor="image-upload" style={{ ...buttonStyleBase, color: '#0077b5', border: '1px solid #0077b5', padding: '8px 15px', borderRadius: '20px', fontWeight: 'bold' }}>
                        🖼️ Add Photo
                    </label>
                    <button 
                        type="submit" 
                        disabled={isLoading || (!content.trim() && !image)}
                        style={{ 
                            backgroundColor: '#0077b5', color: 'white', border: 'none', 
                            padding: '10px 20px', borderRadius: '20px', cursor: 'pointer', 
                            fontWeight: 'bold', opacity: (isLoading || (!content.trim() && !image)) ? 0.6 : 1 
                        }}
                    >
                        {isLoading ? 'Posting...' : 'Post'}
                    </button>
                </div>
            </form>
        </div>
    );
};

// ===================================================================
// 2. CommentSection Component
// ===================================================================
const CommentSection = ({ postId, fetchPost, commentsCount, showComments, setShowComments }) => {
    const [comments, setComments] = useState([]);
    const [content, setContent] = useState('');
    const { user } = useAuth();
    const commentInputRef = useRef(null); 

    const fetchComments = async () => {
        try {
            const { data } = await axios.get(`${API_BASE_URL}/comments/${postId}`);
            setComments(data);
        } catch (error) {
            console.error("Failed to fetch comments:", error);
        }
    };

    const handleCommentSubmit = async (e) => {
        e.preventDefault();
        if (!content.trim()) return;
        if (!user || !user.token) { alert('You must be logged in to comment.'); return; }

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.post(`${API_BASE_URL}/comments`, { postId, content }, config);
            
            setComments(prev => [...prev, data]); 
            setContent('');
            
            fetchPost(); // Triggers full feed refresh to update comment counter reliably
            
        } catch (error) {
            alert("Error posting comment: " + (error.response?.data?.message || "Server error."));
        }
    };

    useEffect(() => {
        if (showComments) {
            fetchComments();
            if (commentInputRef.current) {
                commentInputRef.current.focus();
            }
        }
    }, [showComments]);

    const handleDeleteComment = async (commentId) => {
        if (!window.confirm("Are you sure you want to delete this comment?")) return;
        if (!user || !user.token) { alert('You must be logged in.'); return; }

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`${API_BASE_URL}/comments/${commentId}`, config);
            
            setComments(prev => prev.filter(c => c._id !== commentId)); 
            fetchPost(); // Refresh feed to update count
            
        } catch (error) {
            alert("Error deleting comment: " + (error.response?.data?.message || "Server error."));
        }
    };

    return (
        <div style={{ marginTop: '15px', borderTop: '1px solid #eee', paddingTop: '10px' }}>
            <button
                onClick={() => setShowComments(!showComments)}
                style={{ ...buttonStyleBase, color: '#0077b5', fontWeight: 'bold' }}
            >
                {showComments ? `Hide Comments (${commentsCount})` : `View Comments (${commentsCount})`}
            </button>
            
            {showComments && (
                <div style={{ marginTop: '10px', paddingLeft: '10px', borderLeft: '2px solid #ddd' }}>
                    
                    <form onSubmit={handleCommentSubmit} style={{ marginBottom: '15px', display: 'flex', gap: '5px' }}>
                        <input
                            ref={commentInputRef} 
                            type="text"
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="Add a comment..."
                            style={{ flexGrow: 1, padding: '8px', border: '1px solid #ddd', borderRadius: '20px', fontSize: '14px' }}
                        />
                        <button type="submit" disabled={!content.trim()} style={{ ...buttonStyleBase, backgroundColor: '#0077b5', color: 'white', borderRadius: '20px', opacity: content.trim() ? 1 : 0.6 }}>
                            Post
                        </button>
                    </form>
                    
                    {comments.length === 0 ? (
                        <p style={{ color: '#999', fontSize: '14px' }}>No comments yet.</p>
                    ) : (
                        comments.map(comment => (
                            <div key={comment._id} style={{ marginBottom: '10px', padding: '8px', backgroundColor: '#f9f9f9', borderRadius: '4px', position: 'relative' }}>
                                <p style={{ fontWeight: 'bold', fontSize: '14px', color: '#333' }}>{comment.user.name}</p>
                                <p style={{ fontSize: '14px', color: '#555' }}>{comment.content}</p>
                                
                                {/* Display Delete Button if current user is the author */}
                                {comment.user._id === user._id && (
                                    <button
                                        onClick={() => handleDeleteComment(comment._id)}
                                        style={{ position: 'absolute', top: '5px', right: '5px', background: 'none', border: 'none', color: '#a00', fontSize: '10px', cursor: 'pointer' }}
                                    >
                                        &times; Delete
                                    </button>
                                )}

                                <small style={{ color: '#999', fontSize: '10px' }}>{new Date(comment.createdAt).toLocaleTimeString()}</small>
                            </div>
                        ))
                    )}
                </div>
            )}
        </div>
    );
};

// ===================================================================
// 3. PostCard Component
// ===================================================================
const PostCard = ({ initialPost, user, updatePostInFeed, fetchPost }) => {
    const [post, setPost] = useState(initialPost);
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(post.content);
    const [showLikes, setShowLikes] = useState(false);
    const [showComments, setShowComments] = useState(false); 

    useEffect(() => {
        setPost(initialPost);
    }, [initialPost]);

    const isOwner = post.user && post.user._id === user._id;
    const hasLiked = post.likes.some(like => like._id && like._id === user._id); 

    const handleDelete = async () => { 
        if (!window.confirm("Are you sure you want to delete this post?")) return;
        if (!user || !user.token) { alert('You must be logged in.'); return; }

        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            await axios.delete(`${API_BASE_URL}/posts/${post._id}`, config);
            fetchPost(); 
        } catch (error) {
            alert("Error deleting post: " + (error.response?.data?.message || "Server error."));
        }
    };

    const handleLike = async () => { 
        if (!user || !user.token) { 
            alert("You must be logged in to like posts."); 
            return;
        }
        
        try {
            const config = { headers: { Authorization: `Bearer ${user.token}` } };
            const { data } = await axios.put(`${API_BASE_URL}/posts/${post._id}/like`, {}, config);
            
            setPost(data); 
            updatePostInFeed(data); 
            
        } catch (error) {
            alert("Error liking post: " + (error.response?.data?.message || "Server error. Check backend console."));
        }
    };

    const handleEditSave = async () => { 
        if (!editContent.trim()) {
            alert("Post content cannot be empty.");
            return;
        }
        if (!user || !user.token) {
            alert("You must be logged in to edit posts.");
            return;
        }

        try {
            const config = { 
                headers: { 
                    Authorization: `Bearer ${user.token}` 
                } 
            };
            
            const { data } = await axios.put(
                `${API_BASE_URL}/posts/${post._id}`, 
                { content: editContent }, 
                config
            );
            
            setPost(data);
            updatePostInFeed(data);
            setIsEditing(false);

        } catch (error) {
            alert("Error updating post: " + (error.response?.data?.message || "Check network/backend ownership logic."));
        }
    };


    return (
        <div style={postCardStyleBase}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <Link 
                    to={post.user ? `/profile/${post.user._id}` : '#'} 
                    style={{ fontWeight: 'bold', color: '#0077b5', fontSize: '16px', textDecoration: 'none' }}
                >
                    {post.user ? post.user.name : 'Unknown User'}
                </Link>
                {isOwner && !isEditing && (
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <button onClick={() => setIsEditing(true)} style={{ ...buttonStyleBase, color: '#0077b5' }}>Edit</button>
                        <button onClick={handleDelete} style={{ ...buttonStyleBase, color: '#a00' }}>Delete</button>
                    </div>
                )}
            </div>
            
            {/* Post Content / Edit Area */}
            {isEditing ? (
                <div>
                    <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} rows="3" style={{ width: '100%', padding: '8px', border: '1px solid #0077b5', borderRadius: '4px', resize: 'vertical' }}/>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button onClick={() => setIsEditing(false)} style={{ ...buttonStyleBase, color: '#666' }}>Cancel</button>
                        <button onClick={handleEditSave} style={{ ...buttonStyleBase, backgroundColor: '#0077b5', color: 'white', borderRadius: '4px' }}>Save</button>
                    </div>
                </div>
            ) : (
                <> {/* Use Fragment to group content and image */}
                    <p style={{ marginBottom: post.imageUrl ? '10px' : '0', color: '#333', fontSize: '16px' }}>{post.content}</p>
                    
                    {/* NEW: Image Display */}
                    {post.imageUrl && (
                        <img 
                            src={`${API_BASE_URL.replace('/api', '')}${post.imageUrl}`} // Construct full local URL
                            alt="Post Image" 
                            style={{ 
                                maxWidth: '100%', 
                                borderRadius: '4px', 
                                marginBottom: '10px', 
                                display: 'block' 
                            }}
                        />
                    )}
                </>
            )}

            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', color: '#666', paddingBottom: '5px' }}>
                <span onClick={() => post.likes.length > 0 && setShowLikes(!showLikes)} style={{ color: '#0077b5', cursor: post.likes.length > 0 ? 'pointer' : 'default', fontWeight: 'bold' }}>
                    {post.likes.length} {post.likes.length === 1 ? 'Like' : 'Likes'}
                </span>
                
                <span>{post.commentsCount || 0} Comments</span> 

                {showLikes && post.likes.length > 0 && (
                    <div style={{ position: 'absolute', background: 'white', border: '1px solid #ddd', padding: '10px', borderRadius: '8px', zIndex: 20, right: '10px', top: '100%', boxShadow: '0 4px 8px rgba(0,0,0,0.15)' }}>
                        <h4 style={{ fontWeight: 'bold', marginBottom: '5px', borderBottom: '1px solid #eee' }}>People who liked this:</h4>
                        {post.likes.map(user => (
                            <p key={user._id} style={{ fontSize: '14px', margin: '2px 0' }}>{user.name}</p>
                        ))}
                    </div>
                )}
            </div>
            
            <div style={{ borderTop: '1px solid #eee', paddingTop: '5px', display: 'flex', justifyContent: 'space-around', gap: '10px' }}>
                <button onClick={handleLike} style={{ ...buttonStyleBase, color: hasLiked ? '#0077b5' : '#666', fontWeight: hasLiked ? 'bold' : 'normal', flexGrow: 1 }}>
                    {hasLiked ? '👍 Liked' : '👍 Like'}
                </button>
                <button
                    onClick={() => setShowComments(!showComments)} 
                    style={{ ...buttonStyleBase, color: '#666', flexGrow: 1 }}
                >
                    💬 Comment
                </button>
            </div>
            
            <CommentSection 
                postId={post._id} 
                fetchPost={fetchPost} 
                commentsCount={post.commentsCount || 0}
                showComments={showComments} 
                setShowComments={setShowComments} 
            />
        </div>
    );
};

// ===================================================================
// 4. FeedPage Component (The Main Export)
// ===================================================================
const FeedPage = () => {
    const { user } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loadingFeed, setLoadingFeed] = useState(false);

    const updatePostInFeed = useCallback((updatedPost) => {
        setPosts(prevPosts => 
            prevPosts.map(p => 
                p._id === updatedPost._id ? updatedPost : p
            )
        );
    }, []);

    const fetchPosts = useCallback(async () => {
        setLoadingFeed(true);
        try {
            const { data } = await axios.get(`${API_BASE_URL}/posts`);
            setPosts(data);
        } catch (err) {
            console.error("Error fetching feed:", err);
        } finally {
            setLoadingFeed(false);
        }
    }, [updatePostInFeed]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const feedContainerStyle = {
        maxWidth: '1100px', // Wider container
        margin: '20px auto',
        padding: '0 20px',
        display: 'flex', // Enable Flexbox for columns
        gap: '20px' // Space between columns
    };

    const createPostUser = { 
        name: user?.name, 
        token: user?.token, 
        _id: user?._id 
    };

    return (
        <div style={feedContainerStyle}>
            
            {/* LEFT COLUMN: Profile Summary (Placeholder) */}
            <div style={{ flex: 1, minWidth: '220px', maxWidth: '280px', marginTop: '20px' }}>
                <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: 'white', marginBottom: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    
                    <img 
                        src={user.profilePicture 
                            ? `${API_BASE_URL.replace('/api', '')}${user.profilePicture}`
                            : `https://via.placeholder.com/60/cccccc?text=${user.name[0]}`
                        } 
                        alt="Profile" 
                        style={{ width: '60px', height: '60px', borderRadius: '50%', objectFit: 'cover', marginBottom: '10px' }} 
                    />
                    <h3 style={{ fontWeight: 'bold', color: '#0077b5' }}>{user.name}</h3>
                    <p style={{ fontSize: '12px', color: '#666' }}>Student at Vishwakarma Institute</p>
                    <div style={{ height: '1px', background: '#eee', margin: '10px 0' }}></div>
                    <p style={{ fontSize: '12px', color: '#0077b5', fontWeight: 'bold', cursor: 'pointer' }}>Profile views: 48</p>
                </div>
                {/* Saved Items/Groups Placeholder */}
                 <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: 'white', marginBottom: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <p style={{ fontWeight: 'bold', marginBottom: '10px' }}>Saved Items</p>
                    <p style={{ fontSize: '12px', color: '#0077b5', cursor: 'pointer' }}>Try for 7D 🚀</p>
                </div>
            </div>

            {/* CENTER COLUMN: Feed & Post Form */}
            <div style={{ flex: 2, minWidth: '400px', maxWidth: '600px' }}>
                <CreatePostForm onPostCreated={fetchPosts} user={createPostUser} /> 

                <h2 style={{ fontSize: '20px', fontWeight: 'bold', borderBottom: '1px solid #ddd', paddingBottom: '10px', marginBottom: '15px', color: '#333' }}>
                    Global Feed
                </h2>

                {loadingFeed ? (
                    <p style={{ textAlign: 'center', color: '#666' }}>Loading feed...</p>
                ) : posts.length === 0 ? (
                    <p style={{ textAlign: 'center', padding: '20px', border: '1px dashed #ccc', borderRadius: '8px', color: '#666', backgroundColor: 'white' }}>
                        No posts yet! Be the first to post.
                    </p>
                ) : (
                    posts.map((post) => (
                        <PostCard 
                            key={post._id} 
                            initialPost={post} 
                            user={user} 
                            updatePostInFeed={updatePostInFeed} 
                            fetchPost={fetchPosts}
                        />
                    ))
                )}
            </div>

            {/* RIGHT COLUMN: LinkedIn News (Placeholder) */}
            <div style={{ flex: 1, minWidth: '250px', maxWidth: '300px', marginTop: '20px' }}>
                <div style={{ border: '1px solid #ddd', padding: '15px', borderRadius: '8px', backgroundColor: 'white', marginBottom: '15px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
                    <h4 style={{ fontWeight: 'bold', marginBottom: '10px' }}>LinkedIn News</h4>
                    <p style={{ fontSize: '13px', color: '#0077b5', marginBottom: '5px', cursor: 'pointer' }}>Top startups in Indian cities</p>
                    <p style={{ fontSize: '13px', color: '#0077b5', marginBottom: '10px', cursor: 'pointer' }}>US, South Korea announce new trade...</p>
                    <p style={{ fontSize: '12px', color: '#666', cursor: 'pointer' }}>Show more</p>
                </div>
            </div>
        </div>
    );
};

export default FeedPage;
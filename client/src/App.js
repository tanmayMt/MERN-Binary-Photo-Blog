// client/src/App.js
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const res = await axios.get('http://localhost:5000/getPosts');
      if (res.data.success) {
        setPosts(res.data.posts);
      }
    } catch (err) {
      console.log(err);
    }
  };

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // We must use FormData because the backend uses express-formidable
    const formData = new FormData();
    formData.append('title', title);
    formData.append('description', description);
    formData.append('photo', file); // 'photo' matches backend req.files.photo

    try {
      const res = await axios.post('http://localhost:5000/createPost', formData);
      
      if(res.data.success){
        // Clear form
        setTitle('');
        setDescription('');
        setFile(null);
        document.getElementById('fileInput').value = ""; 
        fetchPosts();
      }
    } catch (err) {
      console.log(err);
      alert("Error uploading. Check file size (max 10MB).");
    }
  };

  return (
    <div className="App">
      <h1>📸 MERN Binary Photo Blog</h1>

      <div className="form-container">
        <h2>Create New Post</h2>
        <form onSubmit={handleSubmit}>
          <input 
            type="text" 
            placeholder="Title" 
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
          />
          <textarea 
            placeholder="Description" 
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
          ></textarea>
          <input 
            type="file" 
            id="fileInput"
            accept="image/*"
            onChange={handleFileChange}
            required
          />
          <button type="submit">Upload Post</button>
        </form>
      </div>

      <div className="posts-container">
        {posts.map((post) => (
          <div key={post._id} className="post-card">
            <h3>{post.title}</h3>
            <p>{post.description}</p>
            
            {/* 
               HERE IS THE MAGIC: 
               We fetch the image directly from the backend route using the ID 
            */}
            <img 
              src={`http://localhost:5000/post-photo/${post._id}`} 
              alt={post.title}
              onError={(e) => { e.target.onerror = null; e.target.src="https://via.placeholder.com/200?text=No+Image"; }} 
            />
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
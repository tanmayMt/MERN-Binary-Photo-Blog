// server/index.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const formidable = require('express-formidable'); // Helper for req.files
const fs = require('fs'); // File system

const app = express();
const PORT = 5000;

app.use(cors());

// MongoDB Connection
mongoose.connect('mongodb+srv://bendaDB:BendaInfotech900@bendaproject.ke1x1.mongodb.net/blogn')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

// Schema - Matching your requirement
const PostSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  photo: {
    data: Buffer, // Binary data
    contentType: String // e.g. "image/png"
  }
}, { timestamps: true });

const PostModel = mongoose.model('posts', PostSchema);

// Routes

// 1. Create Post (Using formidable to handle FormData)
app.post('/createPost', formidable({ maxFileSize: 10 * 1024 * 1024 }), async (req, res) => {
  try {
    const { title, description } = req.fields; // Text fields
    const { photo } = req.files; // File fields

    // Validation
    if (!title || !description) {
      return res.status(500).send({ error: "Title and Description required" });
    }

    if (photo && photo.size > 10000000) { // 
      return res.status(500).send({ error: "Image should be less than 1MB" });
    }

    const post = new PostModel({ title, description });

    // Handle Photo Processing
    if (photo) {
      post.photo.data = fs.readFileSync(photo.path); // Read file from temp path
      post.photo.contentType = photo.type; // Save mimetype
    }

    await post.save();
    res.status(201).send({
      success: true,
      message: "Post Created Successfully",
      post,
    });

  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      error,
      message: "Error in creating post",
    });
  }
});

// 2. Get All Posts (Exclude photo data for performance)
app.get('/getPosts', async (req, res) => {
  try {
    // .select("-photo") means "do NOT send the binary photo data in this list"
    const posts = await PostModel.find({})
      .select("-photo") 
      .limit(12)
      .sort({ createdAt: -1 });

    res.status(200).send({
      success: true,
      countTotal: posts.length,
      message: "All Posts",
      posts,
    });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error in getting posts",
      error: error.message,
    });
  }
});

// 3. Get Photo (Separate route to load image)
app.get('/post-photo/:pid', async (req, res) => {
  try {
    const post = await PostModel.findById(req.params.pid).select("photo");
    if (post.photo.data) {
      res.set("Content-type", post.photo.contentType);
      return res.status(200).send(post.photo.data);
    }
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error while getting photo",
      error,
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
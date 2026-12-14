
const mongoose = require('mongoose');

const Post = require('../models/Post');
const { canAccess } = require('../middleware/auth');

// Get all posts for a site
exports.getPosts = async (req, res) => {
  try {
    const { site } = req.query;

    if (!mongoose.Types.ObjectId.isValid(site)) {
      return res.status(400).json({
        error: 'Valid site ID is required',
      });
    }

    if (!canAccess(req.user, site)) {
      return res.status(403).json({
        error: 'Forbidden',
      });
    }

    const posts = await Post.find({ site })
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Get single post
exports.getPostById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid post ID',
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
      });
    }

    if (!canAccess(req.user, post.site)) {
      return res.status(403).json({
        error: 'Forbidden',
      });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create post
exports.createPost = async (req, res) => {
  try {
    const { site, title, slug } = req.body;

    if (!site || !mongoose.Types.ObjectId.isValid(site)) {
      return res.status(400).json({
        error: 'Valid site ID is required',
      });
    }

    if (!canAccess(req.user, site)) {
      return res.status(403).json({
        error: 'Forbidden',
      });
    }

    if (!title || !slug) {
      return res.status(400).json({
        error: 'Title and slug are required',
      });
    }

    const post = await Post.create({
      ...req.body,
      site,
    });

    res.status(201).json({
      message: 'Post created successfully',
      post,
    });
  } catch (error) {
    res.status(400).json({
      error:
        error.code === 11000
          ? 'Slug already used on this site'
          : error.message,
    });
  }
};

// Update post
exports.updatePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid post ID',
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
      });
    }

    if (!canAccess(req.user, post.site)) {
      return res.status(403).json({
        error: 'Forbidden',
      });
    }

    // Prevent changing the post's site
    const {
      site,
      _id,
      createdAt,
      updatedAt,
      ...data
    } = req.body;

    const allowedFields = [
      'title',
      'slug',
      'excerpt',
      'content',
      'image',
      'published',
    ];

    allowedFields.forEach((field) => {
      if (data[field] !== undefined) {
        post[field] = data[field];
      }
    });

    const updatedPost = await post.save();

    res.json({
      message: 'Post updated successfully',
      post: updatedPost,
    });
  } catch (error) {
    res.status(400).json({
      error:
        error.code === 11000
          ? 'Slug already used on this site'
          : error.message,
    });
  }
};

// Delete post
exports.deletePost = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid post ID',
      });
    }

    const post = await Post.findById(id);

    if (!post) {
      return res.status(404).json({
        error: 'Post not found',
      });
    }

    if (!canAccess(req.user, post.site)) {
      return res.status(403).json({
        error: 'Forbidden',
      });
    }

    await post.deleteOne();

    res.json({
      message: 'Post deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

const Post = require("../models/Post");
const Page = require('../models/Page');

// Get public site details
exports.getSite = async (req, res) => {
  try {
    const site = req.site;

    res.json({
      _id: site._id,
      name: site.name,
      slug: site.slug,
      domain: site.domain,
      settings: site.settings,
    });
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch site details" });
  }
};

// Get all published posts
exports.getPosts = async (req, res) => {
  try {
    const posts = await Post.find({
      site: req.site._id,
      published: true,
    })
      .select("-content")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch posts" });
  }
};

// Get published post by slug
exports.getPostBySlug = async (req, res) => {
  try {
    const post = await Post.findOne({
      site: req.site._id,
      slug: req.params.slug,
      published: true,
    });

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch post" });
  }
};


// Get all published pages
exports.getPages = async (req, res) => {
  try {
    const pages = await Page.find({
      site: req.site._id,
      published: true,
    })
      .select('title slug seo updatedAt')
      .sort({ createdAt: -1 });

    res.json(pages);
  } catch (error) {
    console.error('Get public pages error:', error);
    res.status(500).json({ error: 'Failed to fetch pages' });
  }
};

// Get published page by slug
exports.getPageBySlug = async (req, res) => {
  try {
    const page = await Page.findOne({
      site: req.site._id,
      slug: req.params.slug,
      published: true,
    });

    if (!page) {
      return res.status(404).json({ error: 'Page not found' });
    }

    res.json(page);
  } catch (error) {
    console.error('Get public page error:', error);
    res.status(500).json({ error: 'Failed to fetch page' });
  }
};


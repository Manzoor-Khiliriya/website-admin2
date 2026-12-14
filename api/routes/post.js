
const router = require('express').Router();

const { auth } = require('../middleware/auth');

const {
  getPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
} = require('../controllers/postController');

router.use(auth);

// Get all posts for a site
router.get('/', getPosts);

// Get one post
router.get('/:id', getPostById);

// Create post
router.post('/', createPost);

// Update post
router.put('/:id', updatePost);

// Delete post
router.delete('/:id', deletePost);

module.exports = router;

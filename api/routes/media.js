
const router = require('express').Router();
const multer = require('multer');

const { auth } = require('../middleware/auth');

const {
  getMedia,
  uploadMedia,
  deleteMedia,
} = require('../controllers/mediaController');

// Multer configuration
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'image/webp',
      'image/gif',
      'video/mp4',
      'video/webm',
      'video/quicktime',
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file type'));
    }
  },
});

router.use(auth);

// Get media for a site
router.get('/', getMedia);

// Upload image or video
router.post('/upload', upload.single('file'), uploadMedia);

// Delete media
router.delete('/:id', deleteMedia);

module.exports = router;

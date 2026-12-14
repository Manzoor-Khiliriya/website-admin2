
const router = require('express').Router();

const { auth, superOnly } = require('../middleware/auth');

const {
  getSites,
  createSite,
  updateSite,
} = require('../controllers/siteController');

router.use(auth);

router.get('/', getSites);
router.post('/', superOnly, createSite);
router.put('/:id', updateSite);

module.exports = router;

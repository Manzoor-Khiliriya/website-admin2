
const router = require('express').Router();

const { auth, superOnly } = require('../middleware/auth');

const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
  resetPassword,
  deleteUser,
} = require('../controllers/userController');

// All user management endpoints require superadmin access
router.use(auth, superOnly);

router.get('/', getUsers);
router.get('/:id', getUserById);

router.post('/', createUser);
router.put('/:id', updateUser);
router.patch('/:id/password', resetPassword);
router.delete('/:id', deleteUser);

module.exports = router;

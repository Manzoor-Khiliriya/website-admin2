
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('../models/User');
const Site = require('../models/Site');

// Helper: validate and verify assigned websites
const validateSites = async (siteIds, role) => {
  if (!Array.isArray(siteIds)) {
    throw new Error('Sites must be an array');
  }

  const uniqueIds = [...new Set(siteIds.map(String))];

  for (const id of uniqueIds) {
    if (!mongoose.isValidObjectId(id)) {
      throw new Error(`Invalid site ID: ${id}`);
    }
  }

  if (role === 'editor' && uniqueIds.length === 0) {
    throw new Error('An editor must be assigned at least one website');
  }

  const sites = await Site.find({
    _id: { $in: uniqueIds },
  }).select('_id');

  if (sites.length !== uniqueIds.length) {
    throw new Error('One or more assigned websites do not exist');
  }

  return uniqueIds;
};

// GET all users
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find()
      .select('-password')
      .populate('sites', 'name slug domain')
      .sort({ createdAt: -1 });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// GET user by ID
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(id)
      .select('-password')
      .populate('sites', 'name slug domain');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

// CREATE user
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role = 'editor', sites = [] } = req.body;

    if (!name?.trim() || !email?.trim() || !password) {
      return res.status(400).json({
        error: 'Name, email and password are required',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        error: 'Password must contain at least 8 characters',
      });
    }

    if (!['superadmin', 'editor'].includes(role)) {
      return res.status(400).json({ error: 'Invalid user role' });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        error: 'Email is already registered',
      });
    }

    const assignedSites = await validateSites(sites, role);

    const hashedPassword = await bcrypt.hash(password, 12);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role,
      sites: assignedSites,
    });

    const result = await User.findById(user._id)
      .select('-password')
      .populate('sites', 'name slug domain');

    res.status(201).json({
      message: 'User created successfully',
      user: result,
    });
  } catch (error) {
    console.error('Create user error:', error);

    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    res.status(400).json({ error: error.message });
  }
};

// UPDATE user details
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, sites } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (name !== undefined) {
      if (!name.trim()) {
        return res.status(400).json({ error: 'Name cannot be empty' });
      }
      user.name = name.trim();
    }

    if (email !== undefined) {
      if (!email.trim()) {
        return res.status(400).json({ error: 'Email cannot be empty' });
      }

      user.email = email.trim().toLowerCase();
    }

    if (role !== undefined) {
      if (!['superadmin', 'editor'].includes(role)) {
        return res.status(400).json({ error: 'Invalid user role' });
      }

      // Prevent changing your own superadmin role
      if (
        String(user._id) === String(req.user._id) &&
        role !== 'superadmin'
      ) {
        return res.status(403).json({
          error: 'You cannot change your own superadmin role',
        });
      }

      user.role = role;
    }

    if (sites !== undefined) {
      user.sites = await validateSites(
        sites,
        role || user.role
      );
    } else if (role === 'editor' && user.sites.length === 0) {
      return res.status(400).json({
        error: 'An editor must have at least one assigned website',
      });
    }

    await user.save();

    const result = await User.findById(user._id)
      .select('-password')
      .populate('sites', 'name slug domain');

    res.json({
      message: 'User updated successfully',
      user: result,
    });
  } catch (error) {
    console.error('Update user error:', error);

    if (error.code === 11000) {
      return res.status(409).json({ error: 'Email already exists' });
    }

    res.status(400).json({ error: error.message });
  }
};

// RESET user password
exports.resetPassword = async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        error: 'Password must contain at least 8 characters',
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    user.password = await bcrypt.hash(password, 12);
    await user.save();

    res.json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to reset password' });
  }
};

// DELETE user
exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid user ID' });
    }

    if (String(id) === String(req.user._id)) {
      return res.status(403).json({
        error: 'You cannot delete your own account',
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.deleteOne();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
};


const mongoose = require('mongoose');
const Site = require('../models/Site');
const { canAccess } = require('../middleware/auth');

// Get all accessible sites
exports.getSites = async (req, res) => {
  try {
    const filter =
      req.user.role === 'superadmin'
        ? {}
        : { _id: { $in: req.user.sites } };

    const sites = await Site.find(filter).sort({ name: 1 });

    res.json(sites);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Create site
exports.createSite = async (req, res) => {
  try {
    if (req.user.role !== 'superadmin') {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const site = await Site.create(req.body);

    res.status(201).json(site);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

// Update site
exports.updateSite = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ error: 'Invalid site ID' });
    }

    if (!canAccess(req.user, id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Only allow editable site fields
    const allowedFields = [
      'name',
      'domain',
      'settings',
    ];

    const data = {};

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        data[field] = req.body[field];
      }
    });

    const site = await Site.findByIdAndUpdate(
      id,
      { $set: data },
      { new: true, runValidators: true }
    );

    if (!site) {
      return res.status(404).json({ error: 'Site not found' });
    }

    res.json(site);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


const mongoose = require('mongoose');
const { Readable } = require('stream');

const Media = require('../models/Media');
const Site = require('../models/Site');
const cloudinary = require('../config/cloudinary');
const { canAccess } = require('../middleware/auth');

// Get media by site
exports.getMedia = async (req, res) => {
  try {
    const { site } = req.query;

    if (!mongoose.Types.ObjectId.isValid(site)) {
      return res.status(400).json({
        error: 'Valid site ID is required',
      });
    }

    if (!canAccess(req.user, site)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const media = await Media.find({ site })
      .sort({ createdAt: -1 });

    res.json(media);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// Upload image or video
exports.uploadMedia = async (req, res) => {
  let uploadedFile;

  try {
    const { site } = req.body;

    if (!req.file) {
      return res.status(400).json({
        error: 'Please select a file',
      });
    }

    if (!site) {
      return res.status(400).json({
        error: 'Site is required',
      });
    }

    // Upload request uses the site slug
    const siteDoc = await Site.findOne({ slug: site });

    if (!siteDoc) {
      return res.status(404).json({
        error: 'Site not found',
      });
    }

    if (!canAccess(req.user, siteDoc._id)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const isVideo = req.file.mimetype.startsWith('video/');
    const resourceType = isVideo ? 'video' : 'image';
    const folder = `uploads/${siteDoc.slug}`;

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        {
          folder,
          resource_type: resourceType,
        },
        (error, result) => {
          if (error) return reject(error);
          resolve(result);
        }
      ).end(req.file.buffer);
    });

    uploadedFile = result;

    // Save uploaded file information in MongoDB
    const media = await Media.create({
      site: siteDoc._id,
      name: req.file.originalname,
      url: result.secure_url,
      publicId: result.public_id,
      resourceType,
      format: result.format,
      size: result.bytes,
      folder,
      uploadedBy: req.user._id,
    });

    res.status(201).json({
      message: 'Media uploaded successfully',
      media,
    });
  } catch (error) {
    // Clean up Cloudinary if MongoDB saving fails
    if (uploadedFile?.public_id) {
      await cloudinary.uploader.destroy(
        uploadedFile.public_id,
        {
          resource_type: uploadedFile.resource_type,
        }
      ).catch(() => {});
    }

    res.status(500).json({ error: error.message });
  }
};

// Delete media
exports.deleteMedia = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        error: 'Invalid media ID',
      });
    }

    const media = await Media.findById(id);

    if (!media) {
      return res.status(404).json({
        error: 'Media not found',
      });
    }

    if (!canAccess(req.user, media.site)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    // Delete from Cloudinary
    const result = await cloudinary.uploader.destroy(
      media.publicId,
      {
        resource_type: media.resourceType,
      }
    );

    if (!['ok', 'not found'].includes(result.result)) {
      return res.status(502).json({
        error: 'Cloudinary deletion failed',
      });
    }

    // Delete MongoDB record
    await media.deleteOne();

    res.json({
      message: 'Media deleted successfully',
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

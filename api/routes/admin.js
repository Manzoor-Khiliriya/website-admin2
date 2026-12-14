const router = require("express").Router();
const multer = require("multer");
const mongoose = require("mongoose");

const cloudinary = require("../config/cloudinary");

const { auth, superOnly, canAccess } = require("../middleware/auth");

const Site = require("../models/Site");
const Post = require("../models/Post");
const Media = require("../models/Media");

// ---------- Multer Configuration ----------

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/webm",
      "video/quicktime",
    ];

    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Unsupported file type"));
    }
  },
});

router.use(auth);

// ---------- Sites ----------

// Get all sites
router.get("/sites", async (req, res) => {
  try {
    const filter =
      req.user.role === "superadmin" ? {} : { _id: { $in: req.user.sites } };

    const sites = await Site.find(filter).sort("name");

    res.json(sites);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create site (Superadmin only)
router.post("/sites", superOnly, async (req, res) => {
  try {
    const site = await Site.create(req.body);

    res.status(201).json(site);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// Update site
router.put("/sites/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid site ID" });
    }

    if (!canAccess(req.user, req.params.id)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const site = await Site.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!site) {
      return res.status(404).json({ error: "Site not found" });
    }

    res.json(site);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ---------- Posts ----------

// Get posts by site
router.get("/posts", async (req, res) => {
  try {
    const { site } = req.query;

    if (!mongoose.Types.ObjectId.isValid(site)) {
      return res.status(400).json({ error: "Valid site ID required" });
    }

    if (!canAccess(req.user, site)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const posts = await Post.find({ site }).sort({
      createdAt: -1,
    });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create post
router.post("/posts", async (req, res) => {
  try {
    if (!canAccess(req.user, req.body.site)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const post = await Post.create(req.body);

    res.status(201).json(post);
  } catch (error) {
    res.status(400).json({
      error:
        error.code === 11000 ? "Slug already used on this site" : error.message,
    });
  }
});

// Update post
router.put("/posts/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (!canAccess(req.user, post.site)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { site, ...data } = req.body;

    // Prevent moving post to another site
    Object.assign(post, data);

    const updatedPost = await post.save();

    res.json(updatedPost);
  } catch (error) {
    res.status(400).json({
      error:
        error.code === 11000 ? "Slug already used on this site" : error.message,
    });
  }
});

// Delete post
router.delete("/posts/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid post ID" });
    }

    const post = await Post.findById(req.params.id);

    if (!post) {
      return res.status(404).json({ error: "Post not found" });
    }

    if (!canAccess(req.user, post.site)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    await post.deleteOne();

    res.json({ message: "Post deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// ---------- Media ----------

// Get media by site
router.get("/media", async (req, res) => {
  try {
    const { site } = req.query;

    if (!mongoose.Types.ObjectId.isValid(site)) {
      return res.status(400).json({ error: "Valid site ID required" });
    }

    if (!canAccess(req.user, site)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const media = await Media.find({ site }).sort({
      createdAt: -1,
    });

    res.json(media);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload image or video
router.post("/upload", upload.single("file"), async (req, res) => {
  let uploadedFile;

  try {
    const { site } = req.body;

    if (!req.file) {
      return res.status(400).json({
        error: "Please select a file",
      });
    }

    if (!site) {
      return res.status(400).json({
        error: "Site is required",
      });
    }

    // Site is the website slug
    const siteDoc = await Site.findOne({ slug: site });

    if (!siteDoc || !canAccess(req.user, siteDoc._id)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const isVideo = req.file.mimetype.startsWith("video/");
    const resourceType = isVideo ? "video" : "image";

    const folder = `uploads/${siteDoc.slug}`;

    // Upload to Cloudinary
    const result = await new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          {
            folder,
            resource_type: resourceType,
          },
          (error, result) => {
            if (error) reject(error);
            else resolve(result);
          },
        )
        .end(req.file.buffer);
    });

    uploadedFile = result;

    // Save media information in MongoDB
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
      message: "Media uploaded successfully",
      media,
    });
  } catch (error) {
    // Remove Cloudinary file if MongoDB saving fails
    if (uploadedFile?.public_id) {
      await cloudinary.uploader
        .destroy(uploadedFile.public_id, {
          resource_type: uploadedFile.resource_type,
        })
        .catch(() => {});
    }

    res.status(500).json({ error: error.message });
  }
});

router.delete("/media/:id", async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ error: "Invalid media ID" });
    }

    const media = await Media.findById(req.params.id);

    if (!media) {
      return res.status(404).json({
        error: "Media not found",
      });
    }

    if (!canAccess(req.user, media.site)) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const result = await cloudinary.uploader.destroy(media.publicId, {
      resource_type: media.resourceType,
    });

    if (!["ok", "not found"].includes(result.result)) {
      return res.status(502).json({
        error: "Cloudinary deletion failed",
      });
    }

    await media.deleteOne();

    res.json({
      message: "Media deleted successfully",
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

const mongoose = require('mongoose');

const postSchema = new mongoose.Schema({
  site: { type: mongoose.Schema.Types.ObjectId, ref: 'Site', required: true, index: true },
  title: { type: String, required: true },
  slug: { type: String, required: true },
  excerpt: String,
  content: String,
  image: String,
  published: { type: Boolean, default: false },
}, { timestamps: true });

// A slug only has to be unique inside one site
postSchema.index({ site: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model('Post', postSchema);

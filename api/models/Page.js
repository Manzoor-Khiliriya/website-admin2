
const mongoose = require("mongoose");

const pageSchema = new mongoose.Schema(
  {
    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      trim: true,
    },

    content: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    seo: {
      title: String,
      description: String,
      keywords: [String],
      ogImage: String,
    },

    published: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

pageSchema.index({ site: 1, slug: 1 }, { unique: true });

module.exports = mongoose.model("Page", pageSchema);

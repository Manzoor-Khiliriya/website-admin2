const mongoose = require("mongoose");

const siteSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true }, // "site-a"
    domain: String, // "site-a.com"
    settings: {
      logo: String,
      favicon: String,
      primaryColor: {
        type: String,
        default: "#2563eb",
      },
      secondaryColor: String,
      contactEmail: String,
      contactPhone: String,
      address: String,
      tagline: String,
      socialLinks: {
        facebook: String,
        instagram: String,
        linkedin: String,
        youtube: String,
      },
      seo: {
        title: String,
        description: String,
        keywords: [String],
      },
    },
  },
  { timestamps: true },
);

module.exports = mongoose.model("Site", siteSchema);

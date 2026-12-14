
const Page = require("../models/Page");

// Get all pages for a website
exports.getPages = async (req, res) => {
  const { site } = req.query;

  if (!site || !req.user.sites.some(s => String(s) === String(site)) &&
      req.user.role !== "superadmin") {
    return res.status(403).json({ error: "Forbidden" });
  }

  const pages = await Page.find({ site })
    .sort({ createdAt: -1 });

  res.json(pages);
};

// Create page
exports.createPage = async (req, res) => {
  try {
    const { site, title, slug, content, seo, published } = req.body;

    if (!site || !title || !slug) {
      return res.status(400).json({
        error: "Site, title and slug are required"
      });
    }

    const hasAccess =
      req.user.role === "superadmin" ||
      req.user.sites.some(s => String(s) === String(site));

    if (!hasAccess) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const page = await Page.create({
      site,
      title,
      slug,
      content,
      seo,
      published
    });

    res.status(201).json(page);
  } catch (error) {
    res.status(400).json({
      error: error.code === 11000
        ? "This page slug already exists"
        : error.message
    });
  }
};

// Update page
exports.updatePage = async (req, res) => {
  try {
    const page = await Page.findById(req.params.id);

    if (!page) {
      return res.status(404).json({ error: "Page not found" });
    }

    const hasAccess =
      req.user.role === "superadmin" ||
      req.user.sites.some(s => String(s) === String(page.site));

    if (!hasAccess) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const { site, ...updates } = req.body;

    const allowedFields = ["title", "slug", "content", "seo", "published"];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        page[field] = updates[field];
      }
    });

    await page.save();

    res.json(page);
  } catch (error) {
    res.status(400).json({
      error: error.code === 11000
        ? "This page slug already exists"
        : error.message
    });
  }
};

// Delete page
exports.deletePage = async (req, res) => {
  const page = await Page.findById(req.params.id);

  if (!page) {
    return res.status(404).json({ error: "Page not found" });
  }

  const hasAccess =
    req.user.role === "superadmin" ||
    req.user.sites.some(s => String(s) === String(page.site));

  if (!hasAccess) {
    return res.status(403).json({ error: "Forbidden" });
  }

  await page.deleteOne();

  res.json({ ok: true, message: "Page deleted successfully" });
};

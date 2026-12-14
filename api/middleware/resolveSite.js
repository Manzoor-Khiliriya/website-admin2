const Site = require('../models/Site');

// Public sites send header: x-site: site-a
module.exports = async (req, res, next) => {
  try {
    const slug = req.headers['x-site'];
    if (!slug) return res.status(400).json({ error: 'x-site header missing' });
    const site = await Site.findOne({ slug });
    if (!site) return res.status(404).json({ error: 'Unknown site' });
    req.site = site;
    next();
  } catch (e) { next(e); }
};

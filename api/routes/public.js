const router = require("express").Router();

const resolveSite = require("../middleware/resolveSite");

const {
  getSite,
  getPosts,
  getPostBySlug,
  getPages,
  getPageBySlug,
} = require("../controllers/publicController");

router.use(resolveSite);

// Website settings
router.get("/site", getSite);

// Published pages
router.get("/pages", getPages);
router.get("/pages/:slug", getPageBySlug);

// Published posts
router.get("/posts", getPosts);
router.get("/posts/:slug", getPostBySlug);

module.exports = router;

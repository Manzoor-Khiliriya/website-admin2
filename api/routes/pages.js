
const router = require("express").Router();

const { auth } = require("../middleware/auth");

const {
  getPages,
  createPage,
  updatePage,
  deletePage
} = require("../controllers/pageController");

router.use(auth);

router.get("/", getPages);
router.post("/", createPage);
router.put("/:id", updatePage);
router.delete("/:id", deletePage);

module.exports = router;

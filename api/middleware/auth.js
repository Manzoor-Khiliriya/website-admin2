const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.auth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ error: "Authentication required" });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is not configured");
    }

    const token = authHeader.split(" ")[1];

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ error: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

exports.superOnly = (req, res, next) => {
  if (req.user?.role !== "superadmin") {
    return res.status(403).json({ error: "Superadmin only" });
  }

  next();
};

// Check whether user can manage a particular site
exports.canAccess = (user, siteId) => {
  return (
    user.role === "superadmin" ||
    user.sites.some((site) => String(site) === String(siteId))
  );
};

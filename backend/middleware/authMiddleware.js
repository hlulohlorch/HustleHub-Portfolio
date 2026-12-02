// JWT tokenization
// Hexagon Digital Services (2026)
// Rudman, G (2026) - Token validation

const jwt = require("jsonwebtoken");
const User = require("../models/userModel.js");
require("dotenv").config();

const protect = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  const tokenMatch =
    typeof authHeader === "string"
      ? authHeader.match(/^Bearer\s+(\S+)$/i)
      : null;

  if (!tokenMatch) {
    return res.status(401).json({
      message: "A valid Bearer token is required.",
    });
  }

  if (!process.env.JWT_SECRET) {
    return res.status(500).json({
      message: "Authentication is not configured correctly.",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(
      tokenMatch[1],
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] }
    );
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token. Access denied.",
    });
  }

  if (
    !decoded ||
    typeof decoded !== "object" ||
    !decoded.id ||
    !decoded.role ||
    typeof decoded.tv !== "number"
  ) {
    return res.status(401).json({
      message: "Invalid token payload. Access denied.",
    });
  }

  try {
    const user = await User.findById(decoded.id).select("+tokenVersion");

    if (!user || user.tokenVersion !== decoded.tv) {
      return res.status(401).json({
        message: "Session is no longer valid. Please log in again.",
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(503).json({
      message: "Authentication service is temporarily unavailable.",
    });
  }
};

// Check that the user has the required role.
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
};

module.exports = { protect, authorize };
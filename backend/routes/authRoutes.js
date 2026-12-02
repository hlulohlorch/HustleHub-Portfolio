
const express = require("express");
const { body, validationResult } = require("express-validator");

const {
  register,
  login,
  getMe,
  logout,
} = require("../controllers/authController.js");

const { protect } = require("../middleware/authMiddleware.js");

const router = express.Router();

// Return safe, consistent validation errors.
const checkValidation = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: "Please check your input.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

// POST /api/auth/register
router.post(
  "/register",
  [
    body("fullName")
      .isString()
      .withMessage("Full name must be text.")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Full name is required.")
      .isLength({ min: 2, max: 100 })
      .withMessage("Full name must be between 2 and 100 characters.")
      .matches(/^[\p{L}\p{M}\s'-]+$/u)
      .withMessage("Full name contains invalid characters."),

    body("email")
      .isString()
      .withMessage("Email must be text.")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Email is required.")
      .isEmail()
      .withMessage("Please provide a valid email address.")
      .normalizeEmail(),

    body("password")
      .isString()
      .withMessage("Password must be text.")
      .bail()
      .notEmpty()
      .withMessage("Password is required.")
      .isLength({ min: 6, max: 128 })
      .withMessage("Password must be between 6 and 128 characters.")
      .matches(/\d/)
      .withMessage("Password must contain at least one number."),

    body("role")
      .optional()
      .isIn(["Client", "Freelancer"])
      .withMessage("Role must be Client or Freelancer."),
  ],
  checkValidation,
  register
);

// POST /api/auth/login
router.post(
  "/login",
  [
    body("email")
      .isString()
      .withMessage("Email must be text.")
      .bail()
      .trim()
      .notEmpty()
      .withMessage("Email is required.")
      .isEmail()
      .withMessage("Please provide a valid email address.")
      .normalizeEmail(),

    body("password")
      .isString()
      .withMessage("Password must be text.")
      .bail()
      .notEmpty()
      .withMessage("Password is required.")
      .isLength({ max: 128 })
      .withMessage("Password is too long."),
  ],
  checkValidation,
  login
);

// GET /api/auth/me
router.get("/me", protect, getMe);

// POST /api/auth/logout - revoke the current session
router.post("/logout", protect, logout);

module.exports = router;

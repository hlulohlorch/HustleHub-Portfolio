
const express = require("express");
const { body, validationResult } = require("express-validator");

const {
  createListing,
  getListing,
  getMyListings,
  getListingById,
  updateListing,
  deleteListing,
} = require("../controllers/listingController");

const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const CATEGORIES = [
  "Design",
  "Tutoring",
  "Photography",
  "Beauty",
  "Repairs",
  "Catering",
  "Other",
];

const validateRequest = (req, res, next) => {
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

const titleValidation = body("title")
  .isString()
  .withMessage("Title must be text.")
  .bail()
  .trim()
  .isLength({ min: 3, max: 100 })
  .withMessage("Title must be 3 to 100 characters.");

const descriptionValidation = body("description")
  .isString()
  .withMessage("Description must be text.")
  .bail()
  .trim()
  .isLength({ min: 3, max: 1000 })
  .withMessage("Description must be 3 to 1000 characters.");

const categoryValidation = body("category")
  .isString()
  .withMessage("Category must be text.")
  .bail()
  .isIn(CATEGORIES)
  .withMessage("Invalid category.");

const priceValidation = body("price")
  .isFloat({ min: 0 })
  .withMessage("Price must be a non-negative number.")
  .toFloat();

const createListingValidation = [
  titleValidation,
  descriptionValidation,
  categoryValidation,
  priceValidation,
];

// Create a listing: freelancers only.
router.post(
  "/",
  protect,
  authorize("Freelancer"),
  createListingValidation,
  validateRequest,
  createListing
);

// Browse active listings publicly.
router.get("/", getListing);

// View the logged-in freelancer's listings.
router.get("/mine", protect, authorize("Freelancer"), getMyListings);

// Update a listing: owner check is performed in the controller.
router.put(
  "/:id",
  protect,
  authorize("Freelancer"),
  [
    body("title")
      .optional()
      .isString()
      .withMessage("Title must be text.")
      .bail()
      .trim()
      .isLength({ min: 3, max: 100 })
      .withMessage("Title must be 3 to 100 characters."),

    body("description")
      .optional()
      .isString()
      .withMessage("Description must be text.")
      .bail()
      .trim()
      .isLength({ min: 3, max: 1000 })
      .withMessage("Description must be 3 to 1000 characters."),

    body("category")
      .optional()
      .isString()
      .withMessage("Category must be text.")
      .bail()
      .isIn(CATEGORIES)
      .withMessage("Invalid category."),

    body("price")
      .optional()
      .isFloat({ min: 0 })
      .withMessage("Price must be a non-negative number.")
      .toFloat(),

    body("isActive")
      .optional()
      .isBoolean()
      .withMessage("isActive must be true or false.")
      .toBoolean(),
  ],
  validateRequest,
  updateListing
);

// Delete a listing: owner check is performed in the controller.
router.delete(
  "/:id",
  protect,
  authorize("Freelancer"),
  deleteListing
);

// Get one listing. Keep this after /mine.
router.get("/:id", getListingById);

module.exports = router;

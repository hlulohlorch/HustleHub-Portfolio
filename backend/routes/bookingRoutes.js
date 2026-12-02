const express = require("express");
const { body, validationResult } = require("express-validator");
const rateLimit = require("express-rate-limit");
const {
  createBooking,
  getMyBookings,
  getBookingById,
  updateBookingStatus,
} = require("../controllers/bookingController");
const { protect, authorize } = require("../middleware/authMiddleware");

const router = express.Router();

const bookingLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    message: "Too many booking attempts. Please try again later.",
  },
  standardHeaders: true,
  legacyHeaders: false,
});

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

// POST /api/bookings - Client creates a booking
router.post(
  "/",
  protect,
  bookingLimiter,
  authorize("Client"),
  [
    body("listingId")
      .notEmpty()
      .withMessage("Listing ID is required."),
    body("bookingDate")
      .notEmpty()
      .withMessage("Booking date is required.")
      .isISO8601()
      .withMessage("Booking date must be a valid date."),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes cannot exceed 500 characters."),
  ],
  validateRequest,
  createBooking
);

// GET /api/bookings - Get my bookings (Client or Freelancer)
router.get("/", protect, getMyBookings);

// GET /api/bookings/:id - Get one booking
router.get("/:id", protect, getBookingById);

// PATCH /api/bookings/:id/:action - Update booking status
router.patch("/:id/:action", protect, updateBookingStatus);

module.exports = router;
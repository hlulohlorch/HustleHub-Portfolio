
const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Listing = require("../models/listingModel");

const ALLOWED_FIELDS = ["title", "description", "category", "price", "isActive"];

const CATEGORIES = [
  "Design",
  "Tutoring",
  "Photography",
  "Beauty",
  "Repairs",
  "Catering",
  "Other",
];

const checkValidation = (req, res) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    res.status(400).json({
      message: "Please check your input.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
    return false;
  }

  return true;
};

// Create a listing for the logged-in freelancer.
const createListing = async (req, res) => {
  try {
    if (!checkValidation(req, res)) return;

    const { title, description, category, price } = req.body;

    const listing = await Listing.create({
      freelancer: req.user.id,
      title,
      description,
      category,
      price: Number(price),
    });

    return res.status(201).json(listing);
  } catch (error) {
    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

// Publicly view active listings.
const getListing = async (req, res) => {
  try {
    const listings = await Listing.find({ isActive: true })
      .populate("freelancer", "fullName")
      .sort({ createdAt: -1 });

    return res.status(200).json(listings);
  } catch (error) {
    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

// View the logged-in freelancer's own listings.
const getMyListings = async (req, res) => {
  try {
    const listings = await Listing.find({
      freelancer: req.user.id,
    }).sort({ createdAt: -1 });

    return res.status(200).json(listings);
  } catch (error) {
    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

// Publicly view one active listing.
const getListingById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Listing not found." });
    }

    const listing = await Listing.findOne({
      _id: id,
      isActive: true,
    }).populate("freelancer", "fullName");

    if (!listing) {
      return res.status(404).json({ message: "Listing not found." });
    }

    return res.status(200).json(listing);
  } catch (error) {
    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

// Update a listing only if the logged-in freelancer owns it.
const updateListing = async (req, res) => {
  try {
    if (!checkValidation(req, res)) return;

    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Listing not found." });
    }

    const submittedFields = Object.keys(req.body || {});

    if (
      submittedFields.length === 0 ||
      submittedFields.some((field) => !ALLOWED_FIELDS.includes(field))
    ) {
      return res.status(400).json({
        message: "Request contains no updates or unsupported fields.",
      });
    }

    const updates = {};

    for (const field of submittedFields) {
      updates[field] = req.body[field];
    }

    if (updates.price !== undefined) {
      updates.price = Number(updates.price);
    }

    if (updates.isActive !== undefined) {
      if (typeof updates.isActive === "string") {
        if (!["true", "false"].includes(updates.isActive)) {
          return res.status(400).json({
            message: "isActive must be true or false.",
          });
        }

        updates.isActive = updates.isActive === "true";
      } else if (typeof updates.isActive !== "boolean") {
        return res.status(400).json({
          message: "isActive must be true or false.",
        });
      }
    }

    const listing = await Listing.findOneAndUpdate(
      {
        _id: id,
        freelancer: req.user.id,
      },
      { $set: updates },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!listing) {
      return res.status(404).json({
        message: "Listing not found or you do not own this listing.",
      });
    }

    return res.status(200).json({
      message: "Listing updated successfully.",
      listing,
    });
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({
        message: "Please provide valid listing details.",
      });
    }

    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

// Delete a listing only if the logged-in freelancer owns it.
const deleteListing = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(404).json({ message: "Listing not found." });
    }

    const listing = await Listing.findOneAndDelete({
      _id: id,
      freelancer: req.user.id,
    });

    if (!listing) {
      return res.status(404).json({
        message: "Listing not found or you do not own this listing.",
      });
    }

    return res.status(200).json({
      message: "Listing deleted successfully.",
    });
  } catch (error) {
    return res.status(500).json({
      message: "An unexpected error occurred.",
    });
  }
};

module.exports = {
  createListing,
  getListing,
  getMyListings,
  getListingById,
  updateListing,
  deleteListing,
};

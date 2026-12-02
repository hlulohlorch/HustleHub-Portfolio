const { ObjectId } = require("mongodb");
const mongoose = require("mongoose");

const listingSchema = new mongoose.Schema(
    {
        //the person who owns the listing. set from the token
        freelancer:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
        },
        title:{
            type: String,
            required: true,
            trim: true,
        },
        description: {
            type: String,
            required: true,
            trim: true,

        },
        category:{
            type: String,
            required: true,
            enum: ["Design", "Tutoring", "Photography", "Beauty", "Repairs", "Catering", "Other"],

        },
        price: {
            type: Number,
            required: true,
            min: 0,
        },
        isActive: {
            type: Boolean,
            default: true,

        },
    },
    {timestamps: true}
);

const Listing  = mongoose.model("Listing", listingSchema);

module.exports = Listing;
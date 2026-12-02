const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
    {
         listing:{
            type: mongoose.Schema.Types.ObjectId,
            ref: "Listing",
            required: true,
         },
         
         client: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
         },

         freelancer: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
         },

         priceAtBooking:{
            type: Number,
            required: true,
            min: 0,
         },

         bookingDate:{
            type: Date,
            required: true,
         },
         notes:{
            type: String,
            trim: true,
            maxlength: 500,
            default: "",
         },

         status:{
            type: String,
            enum:  ["requested", "accepted", "declined", "delivered", "completed", "cancelled"],
             default: "requested",
         },
    },
    {timestamps: true}
);

const Booking = mongoose.model("Booking", bookingSchema);

module.exports = Booking;
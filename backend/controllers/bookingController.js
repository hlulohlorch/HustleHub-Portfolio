const mongoose = require("mongoose");
const { validationResult } = require("express-validator");
const Booking = require("../models/bookingModel");
const Listing = require("../models/listingModel");
const { createTransactionForBooking } = require("../services/ledgerService");


//STATE MANAGEMENT
const TRANSITIONS = {
 
accept: { from: "requested", to: "accepted", role: "Freelancer" },
 decline: { from: "requested", to: "declined", role: "Freelancer" },
 deliver: { from: "accepted", to: "delivered", role: "Freelancer" },
 confirm: { from: "delivered", to: "completed", role: "Client" },
 cancel: { from: "requested", to: "cancelled", role: "Client" },

}

const isParticipant = (booking, userId) =>
    booking.client.toString() == userId || booking.freelancer.toString() == userId;

//Create a booking (client only)
const createBooking = async (req, res) =>{
    try{
        const errors = validationResult(req);
        if(!errors.isEmpty()){
            return res.status(400).json({ errors: errors.array()});
        }

        const {listingId, bookingDate, notes} = req.body;

        const listing = await Listing.findOne ({_id: listingId, isActive: true});
        if (!listing) {
            return res.status(400).json({message: "Listing not found."});
        }

        const booking = await Booking.create({
            listing: listing._id,
            client: req.user.id,  // from token
            freelancer: listing.freelancer, // from listing database
            priceAtBooking: listing.price, // from the database
            bookingDate,
            notes,
        });

        return res.status(201).json(booking);
    }catch (error){
        return res.status(500).json({messsage: "An unexpected error occured"});
    }
};


//GET my bookings (client will see theeir onwn bookings, freelnacers will see bookings on their listings)
const getMyBookings = async (req, res) =>{
    try {
        const filter = 
        req.user.role === "Client"
        ? {client: req.user.id} : {freelancer: req.user.id};

        const bookings = await Booking.find(filter)
        .populate("listing", "title category")
        .populate("client", "fullName")
        .populate("freelancer", "fullName")
        .sort({createdAt: -1});

        return res.status(200).json(bookings);
    }catch (error){
        return res.status(500).json({messsage: "An unexpected error occured"});
    }
};

//GET ONE BOOKING
const getBookingById = async (req, res) =>{
    try{
        const {id} = req.params;
        if(!mongoose.isValidObjectId(id)){
            return res.status(404).json({messege: "Booking not found."});

        }

        const booking = await Booking.findById(id)
            .populate("listing", "title category")
            .populate("client", "fullName")
            .populate("freelancer", "fullName");

        //OWNERSHIP CHECK
        if(
            !booking || (booking.client._id.toString() !== req.user.id && booking.freelancer._id.toString() !== req.user.id)
        ){
            return res.status(404).json({message: "Booking not found."});
        }
        return res.status(200).json(booking);
    }catch (error){
        return res.status(500).json({message: "An unexpected error occurred."});
    }
};


// UPDATE STATUS
const updateBookingStatus = async (req, res) => {
 try {
 const { id, action } = req.params;

 const rule = TRANSITIONS[action];
 if (!rule) {
 return res.status(400).json({ message: "Invalid action." });
 }

 if (!mongoose.isValidObjectId(id)) {
 return res.status(404).json({ message: "Booking not found." });
 }

 const booking = await Booking.findById(id);

 // 1. OWNERSHIP: must be the client or freelancer on this booking
 if (!booking || !isParticipant(booking, req.user.id)) {
 return res.status(404).json({ message: "Booking not found." });
 }

 // 2. ROLE: a participant, but not the right side for this action
 if (req.user.role !== rule.role) {
 return res.status(403).json({
 message: "You do not have permission to perform this action.",
 });
 }

 // 3. STATE: the booking must be in the right status
 if (booking.status !== rule.from) {
 return res.status(400).json({
 message: `Cannot ${action} a booking that is ${booking.status}.`,
 });
 }

 // the status is included in the filter so two requests at once can't both succeed
 const updated = await Booking.findOneAndUpdate(
 { _id: id, status: rule.from },
 { status: rule.to },
 { new: true }
 );

 if (!updated) {
 return res.status(400).json({ message: "Booking status has already changed." });
 }

 // when a booking is completed, record it in the ledger
 if (rule.to === "completed") {
 try {
 await createTransactionForBooking(updated);
 } catch (error) {
 // undo the status change so a booking is never completed without a ledger entry
 await Booking.findByIdAndUpdate(id, { status: rule.from });
 throw error;
 }
 }

 return res.status(200).json(updated);
 } catch (error) {
 console.error("updateBookingStatus error:", error);
 return res.status(500).json({ message: "An unexpected error occurred." });
 }
};

module.exports = {
 createBooking,
 getMyBookings,
 getBookingById,
 updateBookingStatus,
};
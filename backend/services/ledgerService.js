const crypto = require("crypto");
const Transaction = require("../models/transactionModel");

const GENESIS_HASH = "0".replace(64);


//builds hash from transactions fields

const computeHash = (t) =>{
    const data = [
        t.sequence,
        t.booking,
        t.freelancer,
        t.client,
        Number(t.amount).toFixed(2),
        t.previousHash,
       new Date(t.recordedAt).toISOString(),
    ].join("|");

    return crypto.createHash("sha256").update(data).digest("hex");
};

    // called when a booking becomes "complete"
 const createTransactionForBooking = async (booking) => {
 // retry a few times in case two transactions for the same freelancer collide
 for (let attempt = 0; attempt < 3; attempt++) {
 const last = await Transaction.findOne({ freelancer: booking.freelancer }).sort({ sequence: -1 });

        const data = {
        booking: booking._id,
        freelancer: booking.freelancer,
        client: booking.client,
        amount: booking.priceAtBooking,
        description: "Completed booking",
        sequence: last ? last.sequence + 1 : 1,
        previousHash: last ? last.hash : GENESIS_HASH,
        recordedAt: new Date(),
        };
 data.hash = computeHash(data);

    try {
    return await Transaction.create(data);
    } catch (error) {
    if (error.code === 11000) {
    // this booking already has a transaction, so nothing more to do
    if (error.keyPattern && error.keyPattern.booking) {
    return await Transaction.findOne({ booking: booking._id });
    }
    // sequence collision: loop round and try again
    if (attempt < 2) continue;
    }
    throw error;
 }
 }
};
module.exports = { createTransactionForBooking, computeHash, GENESIS_HASH};
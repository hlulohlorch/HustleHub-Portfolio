const mongoose = require("mongoose");

const transactionSchema = new mongoose.Schema(
  {
    booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
        booking: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Booking",
      required: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      default: "",
    },
     // position in this freelancer's ledger (1, 2, 3...)
    sequence: {
    type: Number,
    required: true,
    },
 // hash of the freelancer's previous transaction (all zeros for the first one)
    previousHash: {
    type: String,
    required: true,
    },
    // hash of this transaction's own data plus previousHash
    hash: {
    type: String,
    required: true,
    },
    recordedAt: {
    type: Date,
    required: true,
    },
    },
    { timestamps: false } // transactions are never updated, so no updatedAt
    );

    //no 2 transactions can share the same position
    transactionSchema.index({freelancer: 1, sequence: 1}, {unique: true});

const blockChanges = function () {
 throw new Error("Transactions are append-only and cannot be changed.");
};

[
    "updateOne",
    "updateMany",
    "findOneAndUpdate",
    "findOneAndReplace",
    "findOneAndDelete",
    "replaceOne",
    "deleteOne",
    "deleteMany",
].forEach((operation) => transactionSchema.pre(operation, blockChanges));

transactionSchema.pre("save", function (next) {
 if (!this.isNew) {
 return next(new Error("Transactions are append-only and cannot be changed."));
 }
 next();
});

const Transaction = mongoose.model("Transaction", transactionSchema);

module.exports = Transaction;

const Transaction = require("../models/transactionModel");
const { computeHash, GENESIS_HASH } = require("../services/ledgerService");
const logger = require("../utils/logger");
const round2 = (n) => Math.round(n * 100) / 100;

// My transactions: freelancers see earnings, clients see payments
const getMyTransactions = async (req, res) => {
 try {
       const filter =
       req.user.role === "Client" ? { client: req.user.id } : { freelancer: req.user.id };

       const transactions = await Transaction.find(filter)
       .populate("client", "fullName")
       .populate("freelancer", "fullName")
       .sort({ recordedAt: -1 });

       return res.status(200).json(transactions);
       } catch (error) {
       logger.error(`${req.method} ${req.originalUrl} failed`, "TRANSACTION", error);
 return res.status(500).json({ message: "An unexpected error occurred." });
 }
};

// Check the freelancer's hash chain for tampering (Freelancer only)
const verifyChain = async (req, res) => {
 try {
       const transactions = await Transaction.find({ freelancer: req.user.id }).sort({
       sequence: 1,
       });

              let previousHash = GENESIS_HASH;

              for (let i = 0; i < transactions.length; i++) {
                     const t = transactions[i];

                     const intact =
                     t.sequence === i + 1 && t.previousHash === previousHash && t.hash === computeHash(t);

              if (!intact) {
              logger.error("Ledger tampering detected", "LEDGER", {
              userId: req.user.id,
              brokenAtSequence: t.sequence,
       });
       return res.status(200).json({
       valid: false,
       checked: i + 1,
       brokenAtSequence: t.sequence,
 });
 }

 previousHash = t.hash;
 }

 logger.info("Ledger verified", "LEDGER", {
 userId: req.user.id,
 checked: transactions.length,
 });
 return res.status(200).json({ valid: true, checked: transactions.length });
 } catch (error) {
 logger.error(`${req.method} ${req.originalUrl} failed`, "TRANSACTION", error);
 return res.status(500).json({ message: "An unexpected error occurred." });
 }
};

module.exports = { getMyTransactions, verifyChain };
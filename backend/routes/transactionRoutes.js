const express = require("express");

const {
    getMyTransactions,
    verifyChain,
} = require("../controllers/transactionController");


const {protect, authorize} = require("../middleware/authMiddleware");

const router = express.Router();

//all routes are GET transactions cant be messed with trhough API

router.get("/", protect, authorize("Client", "Freelancer"), getMyTransactions);
router.get("/verify", protect, authorize("Freelancer"), verifyChain);

module.exports = router;


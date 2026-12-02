const Transaction = require("../models/transactionModel");
const logger = require("../utils/logger.js");
const { TAX_YEAR, PRIMARY_REBATE, TAX_THRESHOLD, getTaxYearRange, estimatedTax, taxBreakdown, } = require("../utils/taxEstimates");

const round2 = (n) => Math.round(n * 100) / 100;

// GET /api/income - Freelancer sees income and estimated tax for the current tax year
const getMyIncome = async (req, res) => {
 try {
 const { start, end } = getTaxYearRange();

 const transactions = await Transaction.find({
 freelancer: req.user.id,
 recordedAt: { $gte: start, $lt: end },
 })
 .populate("booking", "bookingDate")
 .populate("client", "fullName")
 .sort({ recordedAt: -1 });

 const totalIncome = round2(transactions.reduce((sum, t) => sum + t.amount, 0));
 const taxEstimate = estimatedTax(totalIncome);

 // totals per month, e.g. { "2026-10": 1500 }
 const monthly = {};
 transactions.forEach((t) => {
 const key = t.recordedAt.toISOString().slice(0, 7);
 monthly[key] = round2((monthly[key] || 0) + t.amount);
 });

 return res.status(200).json({
 taxYear: `${TAX_YEAR - 1}/03/01 to ${TAX_YEAR}/02/28`,
 totalIncome,
 estimatedTax: taxEstimate,
 incomeAfterTax: round2(totalIncome - taxEstimate),
 taxThreshold: TAX_THRESHOLD,
 primaryRebate: PRIMARY_REBATE,
 taxBreakdown: taxBreakdown(totalIncome).filter((band) => band.amountInBand > 0),
 monthly,
 disclaimer:
 "Estimate only. Assumes this is your only income, you are under 65 and have no deductions. Confirm your actual liability with SARS.",
 transactions,
 });
 } catch (error) {
 logger.error(`${req.method} ${req.originalUrl} failed`, "INCOME", error);
 return res.status(500).json({ message: "An unexpected error occurred." });
 }
};

module.exports = { getMyIncome };

// Reference: Rudman, G. (2026). insy7314-library [source code].
// Available at: https://github.com/rudderz243/insy7314-library
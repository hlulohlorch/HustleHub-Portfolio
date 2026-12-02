require("dotenv").config();

const express = require("express");
const https = require("https");
const fs = require("fs");
const database = require("./middleware/dbMiddleware.js");
const setupSecurity = require("./middleware/securityMiddleware.js");
const requestLogger = require("./middleware/requestLogger.js");
const authRoutes = require("./routes/authRoutes.js");
const logger = require("./utils/logger.js");

const app = express();

app.set("trust proxy", Number(process.env.TRUST_PROXY || 0));

// log every request first, so rate-limited and blocked requests are recorded too
app.use(requestLogger);

// helmet, cors, rate limits, JSON parsing and NoSQL sanitising
setupSecurity(app);

app.get("/api/health", (req, res) => {
 return res.status(200).json({ message: "HustleHub API is running." });
});

app.use("/api/auth", authRoutes);
app.use("/api/listings", require("./routes/listingRoutes.js"));
app.use("/api/bookings", require("./routes/bookingRoutes.js"));
app.use("/api/income", require("./routes/incomeRoutes.js"));
app.use("/api/transactions", require("./routes/transactionRoutes.js"));

app.use((req, res) => {
 return res.status(404).json({ message: "Route not found." });
});

// central error handler: logs the detail, returns a generic message
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
 logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, "EXPRESS", err);
 const status = err.status && err.status < 500 ? err.status : 500;
 res.status(status).json({
 message: status < 500 ? "Invalid request." : "An unexpected error occurred.",
 });
});

// the server only starts when this file is run directly, so tests can import `app`
if (require.main === module) {
 const PORT = process.env.PORT || 3000;

 const httpsOptions = {
 key: fs.readFileSync(process.env.SSL_KEY_PATH || "./cert/cert.key"),
 cert: fs.readFileSync(process.env.SSL_CERT_PATH || "./cert/cert.crt"),
 };

 process.on("unhandledRejection", (reason) => {
 logger.error(
 "Unhandled promise rejection",
 "PROCESS",
 reason instanceof Error ? reason : String(reason)
 );
 });

 process.on("uncaughtException", (error) => {
 logger.error("Uncaught exception, shutting down", "PROCESS", error);
 logger.flush().finally(() => process.exit(1));
 });

 // docker stop sends SIGTERM: send any buffered cloud logs before exiting
 process.on("SIGTERM", () => {
 logger.info("Shutdown signal received", "PROCESS");
 logger.flush().finally(() => process.exit(0));
 });

 database.start().then(() => {
 https.createServer(httpsOptions, app).listen(PORT, () => {
 logger.info(`HustleHub API listening on https://localhost:${PORT}`, "SERVER");
 });
 });
}

module.exports = app;
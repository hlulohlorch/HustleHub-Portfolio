//Never log passwords or tokesn only the fields

const logger = require("../utils/logger.js");

const requestLogger = (req, res, next) => {
 // docker health checks are not worth logging
 if (req.originalUrl === "/api/health") return next();

 const start = Date.now();

 res.on("finish", () => {
 // a logging problem must never take the API down
 try {
 const path = req.originalUrl.split("?")[0]; // query strings left out on purpose
 const message = `${req.method} ${path} ${res.statusCode} ${Date.now() - start}ms`;
 const meta = {
 ip: req.ip,
 userId: req.user ? req.user.id : null,
 role: req.user ? req.user.role : null,
 userAgent: req.get("user-agent"),
 };

 if (res.statusCode >= 500) logger.error(message, "HTTP", meta);
 else if (res.statusCode >= 400) logger.warn(message, "HTTP", meta);
 else logger.info(message, "HTTP", meta);
 } catch (error) {
 console.error("[requestLogger] failed to log request:", error.message);
 }
 });

 next();
};

module.exports = requestLogger;
// fs + path: filesystem access and file locations
const fs = require("fs");
const path = require("path");

// logs live in /logs next to the utils folder (in Docker this is /app/logs, which compose mounts)
const LOGS_DIR = path.join(__dirname, "..", "logs");

if (!fs.existsSync(LOGS_DIR)) {
 fs.mkdirSync(LOGS_DIR, { recursive: true });
}

// cloud log ingestion only switched on when a source token is provided
let cloud = null;
if (process.env.BETTER_STACK_SOURCE_TOKEN) {
 const { Logtail } = require("@logtail/node");
 const options = process.env.BETTER_STACK_INGESTING_HOST
 ? { endpoint: `https://${process.env.BETTER_STACK_INGESTING_HOST}` }
 : {};
 cloud = new Logtail(process.env.BETTER_STACK_SOURCE_TOKEN, options);
}

// ANSI colours for terminal output
const colours = {
 reset: "\x1b[0m",
 green: "\x1b[32m",
 yellow: "\x1b[33m",
 red: "\x1b[31m",
 cyan: "\x1b[36m",
 gray: "\x1b[90m",
};

// yyyy-mm-dd, used in the log file names
const getDateString = () => {
 const now = new Date();
 const year = now.getFullYear();
 const month = String(now.getMonth() + 1).padStart(2, "0");
 const day = String(now.getDate()).padStart(2, "0");
 return `${year}-${month}-${day}`;
};

// yyyy-mm-dd hh:mm:ss, used inside the log lines
const getTimestamp = () => {
 const now = new Date();
 const hours = String(now.getHours()).padStart(2, "0");
 const mins = String(now.getMinutes()).padStart(2, "0");
 const seconds = String(now.getSeconds()).padStart(2, "0");
 return `${getDateString()} ${hours}:${mins}:${seconds}`;
};

// add to the end of a log file (rather than overwriting)
const appendToFile = (fileName, logEntry) => {
 const filePath = path.join(LOGS_DIR, fileName);
 fs.appendFile(filePath, logEntry, (err) => {
 if (err) {
 console.error(`[LOGGER ERROR] Failed to write to ${fileName}`, err.message);
 }
 });
};

// turns the meta argument into text for the file/console and an object for the cloud
const formatMeta = (meta) => {
 if (!meta) return { text: "", data: {} };

 if (meta instanceof Error) {
 return {
 text: `\n${meta.stack || meta.message}`,
 data: { error: meta.message, stack: meta.stack },
 };
 }

 if (typeof meta === "object") {
 try {
 return { text: ` ${JSON.stringify(meta)}`, data: meta };
 } catch (e) {
 return { text: " [Unextractable Error]", data: {} };
 }
 }

 return { text: ` ${meta}`, data: { meta: String(meta) } };
};

// level -> how severe (INFO, WARN, ERROR)
// message -> what happened
// context -> where it came from
// meta -> extra detail (an Error, or an object of useful fields)
const log = (level, message, context = "APP", meta = null) => {
 // keep automated test runs quiet and stop them writing log files
 if (process.env.NODE_ENV === "test") return;

 const timestamp = getTimestamp();
 const dateStr = getDateString();
 const { text: metaStr, data } = formatMeta(meta);

 // 1. file
 const fileEntry = `[${timestamp}] [${level}] [${context}]: ${message}${metaStr}\n`;
 appendToFile(`${dateStr}-combined.log`, fileEntry);
 if (level === "ERROR") {
 appendToFile(`${dateStr}-error.log`, fileEntry);
 }

 // 2. console
 let colour = colours.reset;
 if (level === "INFO") colour = colours.green;
 if (level === "WARN") colour = colours.yellow;
 if (level === "ERROR") colour = colours.red;

 console.log(
 `${colours.gray}[${timestamp}]${colours.reset} ${colour}[${level}]${colours.reset} ` +
 `${colours.cyan}[${context}]${colours.reset}: ${message}${metaStr}`
 );

 // 3. cloud.  a failed upload must never break the app
 if (cloud) {
 const method = level === "ERROR" ? "error" : level === "WARN" ? "warn" : "info";
 Promise.resolve(cloud[method](message, { context, ...data })).catch(() => {});
 }
};

const logger = {
 info: (message, context = "APP", meta = null) => log("INFO", message, context, meta),
 warn: (message, context = "APP", meta = null) => log("WARN", message, context, meta),
 error: (message, context = "APP", meta = null) => log("ERROR", message, context, meta),
 // sends any buffered cloud logs, used before the process exits
 flush: async () => {
 if (cloud) await cloud.flush();
 },
};

module.exports = logger;
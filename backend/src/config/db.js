import "dotenv/config";
import mysql from "mysql2/promise";

// Connection timeout in milliseconds. Fails fast instead of hanging
// indefinitely so Railway doesn't kill the container with SIGTERM after
// its default startup timeout.
const CONNECT_TIMEOUT_MS = parseInt(process.env.DB_CONNECT_TIMEOUT_MS || "10000", 10);
const CONNECTION_LIMIT = parseInt(process.env.DB_CONNECTION_LIMIT || "10", 10);

let pool;

console.log("==================================================");
console.log("[db] Database pool configuration:");
console.log(`[db]   Using DATABASE_URL: ${process.env.DATABASE_URL ? "yes" : "no"}`);
console.log(`[db]   DB_HOST=${process.env.DB_HOST || "localhost"}`);
console.log(`[db]   DB_PORT=${process.env.DB_PORT || "3306"}`);
console.log(`[db]   DB_USER=${process.env.DB_USER || "root"}`);
console.log(`[db]   DB_NAME=${process.env.DB_NAME}`);
console.log(`[db]   Connection timeout: ${CONNECT_TIMEOUT_MS}ms`);
console.log(`[db]   Connection limit: ${CONNECTION_LIMIT}`);
console.log("==================================================");

if (process.env.DATABASE_URL) {
  // For Railway
  pool = mysql.createPool({
    uri: process.env.DATABASE_URL,
    waitForConnections: true,
    connectionLimit: CONNECTION_LIMIT,
    queueLimit: 0,
    connectTimeout: CONNECT_TIMEOUT_MS,
  });
} else {
  // local database
  pool = mysql.createPool({
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306", 10),
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: CONNECTION_LIMIT,
    queueLimit: 0,
    connectTimeout: CONNECT_TIMEOUT_MS,
  });
}

pool
  .getConnection()
  .then((connection) => {
    console.log("[db] ✅ Successfully established a test connection to MySQL.");
    connection.release();
  })
  .catch((error) => {
    console.error("==================================================");
    console.error("[db] ❌ Failed to establish a test connection to MySQL.");
    console.error(`[db] Target host: ${process.env.DB_HOST || "localhost"}`);
    console.error(`[db] Target port: ${process.env.DB_PORT || "3306"}`);
    console.error(`[db] Error code: ${error.code || "N/A"}`);
    console.error(`[db] Error message: ${error.message}`);
    console.error("[db] Full error:", error);
    console.error("==================================================");
  });

export default pool;

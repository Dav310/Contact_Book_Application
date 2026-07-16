import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env relative to project root
dotenv.config({ path: path.join(__dirname, '../../.env') });

// Connection timeout in milliseconds. Fails fast instead of hanging
// indefinitely so Railway doesn't kill the container with SIGTERM after
// its default startup timeout.
const CONNECT_TIMEOUT_MS = parseInt(process.env.DB_CONNECT_TIMEOUT_MS || '10000', 10);

const dbConfig = {
  host: process.env.DB_HOST,
  port: parseInt(process.env.DB_PORT || '3306', 10),
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  connectTimeout: CONNECT_TIMEOUT_MS,
};

const dbName = process.env.DB_NAME;

console.log('==================================================');
console.log('[initDb] Database environment configuration:');
console.log(`[initDb]   DB_HOST=${process.env.DB_HOST}`);
console.log(`[initDb]   DB_PORT=${process.env.DB_PORT}`);
console.log(`[initDb]   DB_USER=${process.env.DB_USER}`);
console.log(`[initDb]   DB_NAME=${process.env.DB_NAME}`);
console.log(`[initDb]   Connection timeout: ${CONNECT_TIMEOUT_MS}ms`);
console.log('==================================================');

if (!dbConfig.host) {
  console.error('[initDb] ❌ DB_HOST is not set. Reference variables may not be resolving.');
}

function withTimeout(promise, ms, label) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`[initDb] Timed out after ${ms}ms while ${label}`));
    }, ms);

    promise
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

async function initDb() {
  let connection;
  try {
    console.log(
      `[initDb] Connecting to MySQL server at host="${dbConfig.host}" port=${dbConfig.port} user="${dbConfig.user}" (timeout ${CONNECT_TIMEOUT_MS}ms)...`
    );

    connection = await withTimeout(
      mysql.createConnection(dbConfig),
      CONNECT_TIMEOUT_MS,
      `connecting to MySQL at ${dbConfig.host}:${dbConfig.port}`
    );

    console.log(`[initDb] ✅ Connected to MySQL at ${dbConfig.host}:${dbConfig.port}`);

    console.log(`Creating database "${dbName}" if it does not exist...`);
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
    await connection.query(`USE \`${dbName}\``);

    console.log('Creating "contacts" table if it does not exist...');
    await connection.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) NOT NULL UNIQUE,
        phone VARCHAR(50) NOT NULL UNIQUE,
        is_locked TINYINT(1) DEFAULT 0,
        locked_by VARCHAR(255) DEFAULT NULL,
        locked_at DATETIME DEFAULT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    console.log('✅ Database initialization complete.');
  } catch (error) {
    console.error('==================================================');
    console.error('[initDb] ❌ Database initialization failed');
    console.error(`[initDb] Target host: ${dbConfig.host}`);
    console.error(`[initDb] Target port: ${dbConfig.port}`);
    console.error(`[initDb] Target user: ${dbConfig.user}`);
    console.error(`[initDb] Target database: ${dbName}`);
    console.error(`[initDb] Error code: ${error.code || 'N/A'}`);
    console.error(`[initDb] Error message: ${error.message}`);
    console.error('[initDb] Full error:', error);
    console.error('==================================================');
    throw error;
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

export default initDb;

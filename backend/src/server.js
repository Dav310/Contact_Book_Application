import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";
import initDb from "./config/initDb.js";

const PORT = process.env.PORT || 5000;
const HOST = "0.0.0.0";

async function startServer() {
  try {
    // 1. Initialize database and schemas
    await initDb();

    // 2. Verify pool connection
    const connection = await pool.getConnection();
    console.log("✅ Database Connected successfully to connection pool.");
    connection.release();
  } catch (error) {
    console.error("⚠️ Database Connection/Initialization Failed:", error.message);
    console.warn("Please verify that MySQL is running and environmental variables are correct.");
  }

  // 3. Start Express server listener
  app.listen(PORT, HOST, () => {
    console.log(`🚀 Server Running on port ${PORT}`);
  });
}

startServer();

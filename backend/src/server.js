import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";
import initDb from "./config/initDb.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await initDb();
  } catch (error) {
    console.error("❌ Database initialization failed. Server will not start.");
    process.exit(1);
  }

  try {
    const connection = await pool.getConnection();
    console.log("✅ Database Connected");
    connection.release();
  } catch (error) {
    console.error("⚠️ Database Connection Failed:", error.message);
  }

  app.listen(PORT, () => {
    console.log(`🚀 Server Running on http://localhost:${PORT}`);
  });
}

startServer();
import "dotenv/config";
import app from "./app.js";
import pool from "./config/db.js";

const PORT = process.env.PORT || 5000;

async function startServer() {
  app.listen(PORT, () => {
    console.log(`🚀 Server Running on http://localhost:${PORT}`);
  }); 

  try {
    const connection = await pool.getConnection();
    console.log("✅ Database Connected");
    connection.release();
  } catch (error) {
    console.error("⚠️ Database Connection Failed:", error.message);
  }
}

startServer();
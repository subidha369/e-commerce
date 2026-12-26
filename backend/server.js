
import "dotenv/config"; // Load .env before importing app/controllers

import app from "./app.js";
import { connectDB } from "./config/db.js";

console.log("Environment check:", {
  khalti: Boolean(process.env.KHALTI_SECRET_KEY),
  esewaProduct: Boolean(process.env.ESEWA_PRODUCT_CODE),
  esewaSecret: Boolean(process.env.ESEWA_SECRET_KEY),
  esewaForm: Boolean(process.env.ESEWA_FORM_URL),
  esewaStatus: Boolean(process.env.ESEWA_STATUS_URL)
});

const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();
    console.log("✅ Database connected successfully");

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
};

startServer();

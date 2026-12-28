import fs from "fs";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";

import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import contactRoutes from "./routes/contactRoutes.js";
import paymentRoutes from "./routes/payment.routes.js";
import orderRoutes from "./routes/order.routes.js";
import categoryRoutes from "./routes/category.routes.js";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Middleware
app.use(cors({
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "Cookie"],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Debug middleware
app.use((req, res, next) => {
  console.log(`\n🔍 ${req.method} ${req.path}`);
  console.log("📋 Content-Type:", req.headers["content-type"]);
  console.log("📦 Body:", req.body);
  next();
});

// Serve uploaded images
const uploadsPath = path.join(__dirname, "uploads");

console.log("📁 Upload folder:", uploadsPath);
console.log("📂 Folder exists:", fs.existsSync(uploadsPath));

const testImage = "d0f4a0df-bca4-4c25-bb2d-4019625a3aaa.png";

console.log(
  "🖼️ Requested image exists:",
  fs.existsSync(path.join(uploadsPath, testImage))
);

if (fs.existsSync(uploadsPath)) {
  console.log("📄 Files inside uploads:", fs.readdirSync(uploadsPath));
}

app.use("/uploads", express.static(uploadsPath));

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api", contactRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/categories", categoryRoutes);

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "OK",
    message: "Server is running",
    timestamp: new Date().toISOString(),
  });
});

// 404 handler - keep last
app.use((req, res) => {
  console.log(`❌ Route not found: ${req.method} ${req.path}`);

  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} not found`,
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error("❌ Error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
    error: process.env.NODE_ENV === "development"
      ? err.message
      : undefined,
  });
});

export default app;

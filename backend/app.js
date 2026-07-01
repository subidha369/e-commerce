import express from "express";
import cors from "cors";
import authRoutes from "./routes/auth.routes.js";
import productRoutes from "./routes/product.routes.js";
import cartRoutes from "./routes/cart.routes.js";
import contactRoutes from "./routes/contactRoutes.js";
import cookieParser from "cookie-parser";
import paymentRoutes from "./routes/payment.routes.js";

export const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());
app.use(cookieParser());
app.use(express.urlencoded({ extended: true }));

// ✅ ADD THIS DEBUG MIDDLEWARE
app.use((req, res, next) => {
    console.log(`\n🔍 ${req.method} ${req.path}`);
    console.log('📋 Content-Type:', req.headers['content-type']);
    console.log('📦 Body:', req.body);
    console.log('🔑 Authorization:', req.headers.authorization ? 'Present' : 'Missing');
    next();
});

app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api", contactRoutes);
app.use('/api/payment', paymentRoutes);
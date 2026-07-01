import dotenv from "dotenv";
import { app } from "./app.js";
import { connect } from "mongoose";
import { connectDB } from "./config/db.js";
import paymentRoutes from "./routes/payment.routes.js";

dotenv.config();
connectDB();

app.listen(process.env.PORT, () => {
  console.log(`Server running on http://localhost:${process.env.PORT}`);
});

app.use('/api/payment', paymentRoutes);
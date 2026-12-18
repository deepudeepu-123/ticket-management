
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import cookieParser from "cookie-parser";
import userRoutes from "./routes/userRoutes.js"; // Import user routes
import ticketRoutes from "./routes/ticketRoutes.js"; // Import ticket routes
import commentRoutes from "./routes/commentRoutes.js"; // Import comment routes
import dashboardRoutes from "./routes/dashboardRoutes.js"; // Import dashboard routes

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());  
// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes); // Add this line to include user routes
app.use("/api/tickets", ticketRoutes); // Add this line to include ticket routes
app.use("/api/comments", commentRoutes);
app.use("/api/dashboard", dashboardRoutes);

const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
};

startServer();

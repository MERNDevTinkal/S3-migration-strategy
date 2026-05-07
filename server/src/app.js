import cors from "cors";
import express from "express";
import authRoutes from "./routes/authRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/error.js";

const app = express();

// CORS configuration - cross-origin requests allow karna frontend se
app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    credentials: true
  })
);

// Middleware - JSON aur URL-encoded data ko parse karna
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// NOTE: S3 use kar rahe hain files store karne ke liye, toh local uploads folder serve karna zaroori nahi hai
// Files ka URL direct S3 se aayega (https://bucket.s3.region.amazonaws.com/uploads/...)
// app.use("/uploads", express.static(path.join(__dirname, "..", "uploads")));

// Health check endpoint - server running hai ya nahi check karne ke liye
app.get("/api/health", (_req, res) => {
  res.json({ success: true, message: "Server is running" });
});

// Routes - Auth aur Posts ke liye
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);

// Error handling middleware
app.use(notFoundHandler);
app.use(errorHandler);

export default app;

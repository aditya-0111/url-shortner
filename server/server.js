import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import { fileURLToPath } from "url";

import connectDB from "./config/db.js";
import { apiRouter, redirectRouter } from "./routes/urlRoutes.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Connect to MongoDB
connectDB();

// Security middleware
app.use(helmet({ contentSecurityPolicy: false }));
app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
  })
);
app.use(express.json());

// Rate limiting for the URL creation endpoint (prevents abuse)
const shortenLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 50, // limit each IP to 50 requests per window
  message: {
    success: false,
    message: "Too many requests, please try again later.",
  },
});
app.use("/api/shorten", shortenLimiter);

// Health check (useful for deployment platforms)
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

// API routes (must resolve before the catch-all short-code redirect below)
app.use("/api", apiRouter);

// Serve React frontend in production (single-deploy setup)
if (process.env.NODE_ENV === "production") {
  const clientBuildPath = path.join(__dirname, "../client/dist");
  app.use(express.static(clientBuildPath));
}

// Short-code redirect (e.g. yourdomain.com/abc123)
// Placed after static files & API routes so it only catches actual short codes
app.use("/", redirectRouter);

// In production, any remaining unmatched route falls back to the React app
// so client-side routing (e.g. React Router) works on refresh
if (process.env.NODE_ENV === "production") {
  const clientBuildPath = path.join(__dirname, "../client/dist");
  app.get("*", (req, res) => {
    res.sendFile(path.join(clientBuildPath, "index.html"));
  });
}

app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode`);
});

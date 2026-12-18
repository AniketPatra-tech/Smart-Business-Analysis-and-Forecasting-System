
import express from "express";
import cors from "cors";

import config from "./config/config.js";
import uploadRoutes from "./routes/upload.routes.js";

const app = express();

// Middleware
app.use(cors({
  origin: config.CLIENT_URL,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/upload", uploadRoutes);

// Default route
app.get("/", (req, res) => {
  res.send("Stratify Backend is running");
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.message);

  res.status(err.status || 500).json({
    success: false,
    message: err.message || "Internal Server Error",
  });
});

export default app;

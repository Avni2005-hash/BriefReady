import "dotenv/config";
import express from "express";
import cors from "cors";
import {rateLimit} from "express-rate-limit";
import analyzeRouter from "./routes/analyze.js";

const app = express();
const PORT = process.env.PORT || 5000;

// Allow one or more frontend origins, comma separated in .env
const allowedOrigins = (process.env.CLIENT_ORIGIN || "http://localhost:5173")
  .split(",")
  .map((o) => o.trim().replace(/\/+$/, ""));

// Needed on hosts like Render, which put a proxy in front of your app
app.set("trust proxy", 1);

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: "100kb" }));

// Health check (before the rate limiter so uptime checks are never blocked)
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: new Date().toISOString() });
});

// Limit how often one visitor can call the API
app.use(
  "/api",
  rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    limit: 120, // 30 requests per visitor per window
    standardHeaders: "draft-7",
    legacyHeaders: false,
    message: { error: "Too many requests. Please wait a few minutes and try again." },
  })
);

app.use("/api", analyzeRouter);

// Unknown URL
app.use((req, res) => {
  res.status(404).json({ error: "Not found" });
});

// Central error handler (must have 4 arguments)
app.use((err, req, res, next) => {
  const status = err.status || 500;
  if (status >= 500 && !err.expose) console.error(err);
  res.status(status).json({
    error:
      status >= 500 && !err.expose
        ? "Something went wrong on the server."
        : err.message || "Bad request",
  });
});

app.listen(PORT, () => {
  console.log(`BriefReady API running on http://localhost:${PORT}`);
});
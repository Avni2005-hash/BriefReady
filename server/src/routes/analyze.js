import { Router } from "express";
import {rateLimit} from "express-rate-limit";
import { analyzeRequest } from "../services/ai.js";
import { verifyAnalysis } from "../services/verify.js";
import { createHash } from "node:crypto";

const router = Router();

const MIN_LENGTH = 10;
const MAX_LENGTH = 5000;

// Stricter limit for the endpoint that costs money
const analyzeLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 40,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { error: "You have reached the analysis limit. Please wait a few minutes and try again." },
  });
// Remember results for identical requests, so the same text always gives the same answer
const cache = new Map();
const CACHE_MAX = 200;
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

function cacheKey(text) {
  return createHash("sha256")
    .update(`${process.env.AI_MODEL}|${text}`)
    .digest("hex");
}
router.post("/analyze", analyzeLimiter, async (req, res, next) => {
  try {
    const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";

    if (text.length < MIN_LENGTH) {
      return res.status(400).json({ error: "Please paste a project request (at least 10 characters)." });
    }
    if (text.length > MAX_LENGTH) {
      return res.status(400).json({ error: `That request is too long. Please keep it under ${MAX_LENGTH} characters.` });
    }

        const key = cacheKey(text);
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL) {
      return res.json({ original: text, analysis: hit.analysis, cached: true });
    }

    const raw = await analyzeRequest(text);
    const analysis = verifyAnalysis(text, raw);

    cache.set(key, { analysis, at: Date.now() });
    if (cache.size > CACHE_MAX) cache.delete(cache.keys().next().value);

    res.json({ original: text, analysis });
  } catch (err) {
    next(err);
  }
});

export default router;
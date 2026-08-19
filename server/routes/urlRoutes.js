import express from "express";
import {
  createShortUrl,
  redirectToUrl,
  getUrlStats,
} from "../controllers/urlController.js";

// API routes — mounted at /api in server.js
const apiRouter = express.Router();
apiRouter.post("/shorten", createShortUrl);
apiRouter.get("/stats/:shortCode", getUrlStats);

// Redirect route — mounted at / in server.js, AFTER static files & API routes
const redirectRouter = express.Router();
redirectRouter.get("/:shortCode", redirectToUrl);

export { apiRouter, redirectRouter };

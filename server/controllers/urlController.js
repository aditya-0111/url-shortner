import { nanoid } from "nanoid";
import validUrl from "valid-url";
import Url from "../models/Url.js";

const BASE_URL = process.env.BASE_URL || "http://localhost:5000";

/**
 * @desc    Create a short URL
 * @route   POST /api/shorten
 * @access  Public
 */
export const createShortUrl = async (req, res, next) => {
  try {
    const { originalUrl, customCode, expiresInDays } = req.body;

    // Validate the URL
    if (!originalUrl || !validUrl.isWebUri(originalUrl)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid URL (must include http:// or https://)",
      });
    }

    // If a custom code was requested, check it isn't taken
    if (customCode) {
      const existingCustom = await Url.findOne({ shortCode: customCode });
      if (existingCustom) {
        return res.status(409).json({
          success: false,
          message: "That custom code is already in use. Try another.",
        });
      }
    }

    // Avoid duplicate entries for the same long URL (only when no custom code given)
    if (!customCode) {
      const existing = await Url.findOne({ originalUrl });
      if (existing) {
        return res.status(200).json({
          success: true,
          data: {
            originalUrl: existing.originalUrl,
            shortCode: existing.shortCode,
            shortUrl: `${BASE_URL}/${existing.shortCode}`,
            clicks: existing.clicks,
          },
        });
      }
    }

    const shortCode = customCode || nanoid(7);

    let expiresAt = null;
    if (expiresInDays) {
      expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + Number(expiresInDays));
    }

    const url = await Url.create({
      originalUrl,
      shortCode,
      expiresAt,
    });

    res.status(201).json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `${BASE_URL}/${url.shortCode}`,
        clicks: url.clicks,
        expiresAt: url.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Redirect to the original URL
 * @route   GET /:shortCode
 * @access  Public
 */
export const redirectToUrl = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    // Check expiration (backup check in addition to TTL index)
    if (url.expiresAt && url.expiresAt < new Date()) {
      return res.status(410).json({
        success: false,
        message: "This short URL has expired",
      });
    }

    url.clicks += 1;
    await url.save();

    return res.redirect(url.originalUrl);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get stats for a short URL
 * @route   GET /api/stats/:shortCode
 * @access  Public
 */
export const getUrlStats = async (req, res, next) => {
  try {
    const { shortCode } = req.params;

    const url = await Url.findOne({ shortCode });

    if (!url) {
      return res.status(404).json({
        success: false,
        message: "Short URL not found",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `${BASE_URL}/${url.shortCode}`,
        clicks: url.clicks,
        createdAt: url.createdAt,
        expiresAt: url.expiresAt,
      },
    });
  } catch (error) {
    next(error);
  }
};

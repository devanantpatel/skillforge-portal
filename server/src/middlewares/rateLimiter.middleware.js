const rateLimit = require('express-rate-limit');

// General API Limiter: 15 min mein max 100 requests per IP
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Too many requests, please try again after 15 minutes' }
});

// Strict Auth Limiter: Login/Register par brute-force rokne ke liye (15 min mein max 10 attempts)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { success: false, message: 'Too many login attempts. Account protected for 15 minutes.' }
});

module.exports = { apiLimiter, authLimiter };


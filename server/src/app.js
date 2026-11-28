const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const app = express();

// 1. Security & Logging Middlewares
app.use(helmet()); // Security headers add karta hai
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(morgan('dev')); // Terminal mein API logs dikhata hai
app.use(express.json({ limit: '10kb' })); // Body parser + payload limit (DDoS protection)

// 2. Health Check Route (Deployment ke waqt server zinda hai ya nahi check karne ke liye)
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    status: 'success',
    message: 'SkillForge API is running smoothly',
    timestamp: new Date().toISOString()
  });
});

module.exports = app;

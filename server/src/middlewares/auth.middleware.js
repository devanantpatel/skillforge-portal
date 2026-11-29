const jwt = require('jsonwebtoken');
const prisma = require('../config/db');

// 1. Authentication Check (Kya user valid hai?)
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Unauthorized: No token provided' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // DB se fresh status check (Agar Admin ne user ko block kiya ho toh turant ruk jaye)
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: { id: true, name: true, email: true, role: true, isBlocked: true }
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'User no longer exists' });
    }

    if (user.isBlocked) {
      return res.status(403).json({ success: false, message: 'Account suspended by Admin' });
    }

    req.user = user; // Aage ke controllers ke liye user attach kar diya
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

// 2. Authorization Check (Role-Based Access Control - RBAC)
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Role '${req.user?.role}' cannot access this resource`
      });
    }
    next();
  };
};

module.exports = { protect, authorize };


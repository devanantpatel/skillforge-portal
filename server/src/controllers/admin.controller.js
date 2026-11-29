const prisma = require('../config/db');

// 1. Platform Live Analytics Dashboard
exports.getSystemStats = async (req, res, next) => {
  try {
    const [totalUsers, totalCourses, totalEnrollments, blockedUsers] = await Promise.all([
      prisma.user.count(),
      prisma.course.count(),
      prisma.enrollment.count(),
      prisma.user.count({ where: { isBlocked: true } })
    ]);

    res.status(200).json({
      success: true,
      stats: { totalUsers, totalCourses, totalEnrollments, blockedUsers }
    });
  } catch (error) {
    next(error);
  }
};

// 2. Get All Users List (Control Table ke liye)
exports.getAllUsers = async (req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isBlocked: true,
        createdAt: true,
        _count: { select: { enrollments: true, courses: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.status(200).json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// 3. Block / Unblock User + Force Logout
exports.toggleBlockUser = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { isBlocked } = req.body;

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: {
        isBlocked,
        refreshToken: isBlocked ? null : undefined // Block hote hi refresh token destroy!
      },
      select: { id: true, name: true, email: true, isBlocked: true }
    });

    res.status(200).json({
      success: true,
      message: `User ${isBlocked ? 'blocked & logged out' : 'unblocked'}`,
      data: updatedUser
    });
  } catch (error) {
    next(error);
  }
};


const { z } = require('zod');
const prisma = require('../config/db');
const cache = require('../utils/cache');

const courseSchema = z.object({
  title: z.string().min(3, 'Title too short'),
  description: z.string().min(10, 'Description too short'),
  price: z.number().min(0).default(0),
  isPublished: z.boolean().optional()
});

// 1. GET ALL COURSES (With Pagination + Caching for High Traffic)
exports.getAllCourses = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const cacheKey = `courses_page_${page}_limit_${limit}`;
    const cachedData = cache.get(cacheKey);

    // Agar RAM mein data hai toh DB ko hit mat karo
    if (cachedData) {
      return res.status(200).json({ ...cachedData, source: 'CACHE_HIT' });
    }

    // Parallel DB queries (Data + Total Count ek saath)
    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where: { isPublished: true },
        skip,
        take: limit,
        include: { instructor: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' }
      }),
      prisma.course.count({ where: { isPublished: true } })
    ]);

    const responsePayload = {
      success: true,
      data: courses,
      pagination: { total, page, pages: Math.ceil(total / limit) }
    };

    cache.set(cacheKey, responsePayload); // Cache mein save karein
    res.status(200).json({ ...responsePayload, source: 'DATABASE' });
  } catch (error) {
    next(error);
  }
};

// 2. CREATE COURSE (Sirf INSTRUCTOR ya ADMIN)
exports.createCourse = async (req, res, next) => {
  try {
    const validated = courseSchema.parse(req.body);

    const course = await prisma.course.create({
      data: {
        ...validated,
        isPublished: validated.isPublished ?? true,
        instructorId: req.user.id
      }
    });

    // Purana course list cache invalidate karein
    cache.flushAll();

    res.status(201).json({ success: true, data: course });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: error.errors[0].message });
    }
    next(error);
  }
};

// 3. ENROLL IN COURSE (Student Action)
exports.enrollCourse = async (req, res, next) => {
  try {
    const { courseId } = req.params;

    const enrollment = await prisma.enrollment.create({
      data: {
        userId: req.user.id,
        courseId
      }
    });

    res.status(201).json({ success: true, message: 'Enrolled successfully', data: enrollment });
  } catch (error) {
    // Prisma P2002 error code = Unique constraint failed (Already enrolled)
    if (error.code === 'P2002') {
      return res.status(409).json({ success: false, message: 'You are already enrolled in this course' });
    }
    next(error);
  }
};


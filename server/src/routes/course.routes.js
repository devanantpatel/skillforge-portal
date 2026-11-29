const express = require('express');
const router = express.Router();
const courseController = require('../controllers/course.controller');
const { protect, authorize } = require('../middlewares/auth.middleware');

router.get('/', courseController.getAllCourses); // Public route (Cached)
router.post('/', protect, authorize('INSTRUCTOR', 'ADMIN'), courseController.createCourse);
router.post('/:courseId/enroll', protect, authorize('STUDENT', 'ADMIN'), courseController.enrollCourse);

module.exports = router;


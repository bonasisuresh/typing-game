const express = require('express');
const router = express.Router();
const profileController = require('../controllers/profileController');
const { protect } = require('../middleware/authMiddleware');

router.get('/me', protect, profileController.getProfile);
router.put('/me', protect, profileController.updateProfile);
router.get('/:userId', profileController.getProfile);

module.exports = router;

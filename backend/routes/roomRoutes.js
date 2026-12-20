const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');

router.get('/:roomCode', protect, roomController.validateRoom);

module.exports = router;

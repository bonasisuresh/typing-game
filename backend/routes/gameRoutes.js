const express = require('express');
const router = express.Router();
const gameController = require('../controllers/gameController');
const { protect } = require('../middleware/authMiddleware');

router.get('/paragraph', gameController.getParagraph);
router.post('/solo', protect, gameController.submitSoloGame);

module.exports = router;

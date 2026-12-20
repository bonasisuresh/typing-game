const express = require('express');
const router = express.Router();
const friendsController = require('../controllers/friendsController');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.get('/', friendsController.getFriends);
router.get('/search', friendsController.searchUsers);
router.post('/add', friendsController.addFriend);
router.get('/invitations', friendsController.getInvitations);
router.post('/invitations', friendsController.sendInvitation);
router.patch('/invitations/:invitationId', friendsController.respondInvitation);

module.exports = router;

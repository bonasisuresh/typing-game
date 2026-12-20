const friendsModel = require('../models/friendsModel');
const userModel = require('../models/userModel');

async function getFriends(req, res, next) {
  try {
    const friends = await friendsModel.getFriends(req.user.id);
    res.json({ friends });
  } catch (err) {
    next(err);
  }
}

async function searchUsers(req, res, next) {
  try {
    const { q = '' } = req.query;
    if (!q.trim()) {
      return res.json({ users: [] });
    }
    const users = await userModel.searchUsers(q, req.user.id);
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

async function addFriend(req, res, next) {
  try {
    const { friendId } = req.body;
    if (!friendId || friendId === req.user.id) {
      return res.status(400).json({ message: 'Invalid friend ID.' });
    }

    const target = await userModel.findById(friendId);
    if (!target) {
      return res.status(404).json({ message: 'User not found.' });
    }

    await friendsModel.addFriend(req.user.id, friendId);
    const friends = await friendsModel.getFriends(req.user.id);
    res.status(201).json({ friends });
  } catch (err) {
    next(err);
  }
}

async function getInvitations(req, res, next) {
  try {
    const invitations = await friendsModel.getIncomingInvitations(req.user.id);
    res.json({ invitations });
  } catch (err) {
    next(err);
  }
}

async function sendInvitation(req, res, next) {
  try {
    const { receiverId, roomCode } = req.body;
    if (!receiverId || !roomCode) {
      return res.status(400).json({ message: 'Receiver ID and room code are required.' });
    }

    const invitation = await friendsModel.createInvitation({
      senderId: req.user.id,
      receiverId,
      roomCode,
    });

    // Notify receiver in real time if they are connected via Socket.IO
    const io = req.app.get('io');
    if (io) {
      io.to(`user:${receiverId}`).emit('invitation:received', invitation);
    }

    res.status(201).json({ invitation });
  } catch (err) {
    next(err);
  }
}

async function respondInvitation(req, res, next) {
  try {
    const { invitationId } = req.params;
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be accepted or rejected.' });
    }

    const updated = await friendsModel.respondToInvitation(invitationId, req.user.id, status);
    res.json({ invitation: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getFriends,
  searchUsers,
  addFriend,
  getInvitations,
  sendInvitation,
  respondInvitation,
};

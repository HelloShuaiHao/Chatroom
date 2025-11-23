import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import { getMessagesByRoom, getDirectMessages, getRoomMembers } from '../models/Chat.js';

const router = express.Router();

// Get room message history
router.get('/rooms/:roomId/messages', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const { limit = 50, before } = req.query;

    const messages = await getMessagesByRoom(roomId, parseInt(limit), before);

    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      senderId: msg.sender_id,
      senderName: msg.sender_name,
      senderAvatar: msg.sender_avatar,
      content: msg.content,
      timestamp: new Date(msg.sent_at).getTime(),
      type: msg.message_type
    }));

    res.json({
      messages: formattedMessages,
      hasMore: messages.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Get messages error:', error);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

// Get direct messages
router.get('/dm/:userId/messages', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;
    const { limit = 50, before } = req.query;

    const messages = await getDirectMessages(req.user.id, userId, parseInt(limit), before);

    const formattedMessages = messages.map(msg => ({
      id: msg.id,
      senderId: msg.sender_id,
      senderName: msg.sender_name,
      senderAvatar: msg.sender_avatar,
      content: msg.content,
      timestamp: new Date(msg.sent_at).getTime(),
      type: msg.message_type
    }));

    res.json({
      messages: formattedMessages,
      hasMore: messages.length === parseInt(limit)
    });
  } catch (error) {
    console.error('Get DM error:', error);
    res.status(500).json({ error: 'Failed to get direct messages' });
  }
});

// Get room members
router.get('/rooms/:roomId/members', authMiddleware, async (req, res) => {
  try {
    const { roomId } = req.params;
    const members = await getRoomMembers(roomId);

    res.json({
      members: members.map(m => ({
        id: m.id,
        nickname: m.nickname,
        avatar: m.avatar_url,
        studentId: m.student_id
      }))
    });
  } catch (error) {
    console.error('Get members error:', error);
    res.status(500).json({ error: 'Failed to get room members' });
  }
});

export default router;

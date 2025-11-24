import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  getFriends,
  getPendingRequests,
  getSentRequests,
  searchUsers,
  getFriendshipStatus
} from '../models/Friend.js';

const router = express.Router();

// Get all friends
router.get('/', authMiddleware, async (req, res) => {
  try {
    const friends = await getFriends(req.user.id);
    res.json({ friends });
  } catch (error) {
    console.error('Get friends error:', error);
    res.status(500).json({ error: 'Failed to get friends' });
  }
});

// Get pending friend requests (received)
router.get('/requests/pending', authMiddleware, async (req, res) => {
  try {
    const requests = await getPendingRequests(req.user.id);
    res.json({ requests });
  } catch (error) {
    console.error('Get pending requests error:', error);
    res.status(500).json({ error: 'Failed to get pending requests' });
  }
});

// Get sent friend requests
router.get('/requests/sent', authMiddleware, async (req, res) => {
  try {
    const requests = await getSentRequests(req.user.id);
    res.json({ requests });
  } catch (error) {
    console.error('Get sent requests error:', error);
    res.status(500).json({ error: 'Failed to get sent requests' });
  }
});

// Search users
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length === 0) {
      return res.status(400).json({ error: 'Search query required' });
    }

    const users = await searchUsers(req.user.id, q.trim());
    res.json({ users });
  } catch (error) {
    console.error('Search users error:', error);
    res.status(500).json({ error: 'Failed to search users' });
  }
});

// Check friendship status with a user
router.get('/status/:userId', authMiddleware, async (req, res) => {
  try {
    const { userId } = req.params;

    if (!userId) {
      return res.status(400).json({ error: 'User ID required' });
    }

    const status = await getFriendshipStatus(req.user.id, userId);
    res.json({ status });
  } catch (error) {
    console.error('Get friendship status error:', error);
    res.status(500).json({ error: 'Failed to get friendship status' });
  }
});

// Send a friend request
router.post('/request', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.body;

    if (!friendId) {
      return res.status(400).json({ error: 'Friend ID required' });
    }

    if (friendId === req.user.id) {
      return res.status(400).json({ error: 'Cannot add yourself as friend' });
    }

    const result = await sendFriendRequest(req.user.id, friendId);
    res.json(result);
  } catch (error) {
    console.error('Send friend request error:', error);
    if (error.message === 'Already friends' || error.message === 'Friend request already pending') {
      return res.status(409).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to send friend request' });
  }
});

// Accept a friend request
router.post('/accept', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.body;

    if (!friendId) {
      return res.status(400).json({ error: 'Friend ID required' });
    }

    const result = await acceptFriendRequest(req.user.id, friendId);
    res.json(result);
  } catch (error) {
    console.error('Accept friend request error:', error);
    if (error.message === 'Friend request not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to accept friend request' });
  }
});

// Reject a friend request
router.post('/reject', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.body;

    if (!friendId) {
      return res.status(400).json({ error: 'Friend ID required' });
    }

    const result = await rejectFriendRequest(req.user.id, friendId);
    res.json(result);
  } catch (error) {
    console.error('Reject friend request error:', error);
    if (error.message === 'Friend request not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to reject friend request' });
  }
});

// Remove a friend
router.delete('/:friendId', authMiddleware, async (req, res) => {
  try {
    const { friendId } = req.params;

    if (!friendId) {
      return res.status(400).json({ error: 'Friend ID required' });
    }

    const result = await removeFriend(req.user.id, friendId);
    res.json(result);
  } catch (error) {
    console.error('Remove friend error:', error);
    if (error.message === 'Friendship not found') {
      return res.status(404).json({ error: error.message });
    }
    res.status(500).json({ error: 'Failed to remove friend' });
  }
});

export default router;

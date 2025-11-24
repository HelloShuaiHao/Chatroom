import express from 'express';
import { authMiddleware } from '../middleware/auth.js';
import {
  getAllClubs,
  getClubById,
  getClubPosts,
  getClubMembers,
  joinClub,
  leaveClub,
  createClubPost,
  createClub
} from '../models/Club.js';

const router = express.Router();

// Get all clubs
router.get('/', async (req, res) => {
  try {
    const clubs = await getAllClubs();

    const formattedClubs = clubs.map(club => ({
      id: club.id,
      name: club.name,
      description: club.description,
      category: club.category,
      image: club.image_url,
      members: club.actual_member_count || club.member_count,
      postCount: club.post_count || 0,
      tags: club.category ? [club.category] : []
    }));

    res.json({ clubs: formattedClubs });
  } catch (error) {
    console.error('Get clubs error:', error);
    res.status(500).json({ error: 'Failed to get clubs' });
  }
});

// Get club by ID
router.get('/:clubId', authMiddleware, async (req, res) => {
  try {
    const { clubId } = req.params;
    const club = await getClubById(clubId);

    if (!club) {
      return res.status(404).json({ error: 'Club not found' });
    }

    res.json({
      id: club.id,
      name: club.name,
      description: club.description,
      category: club.category,
      image: club.image_url,
      members: club.actual_member_count || club.member_count,
      tags: club.category ? [club.category] : []
    });
  } catch (error) {
    console.error('Get club error:', error);
    res.status(500).json({ error: 'Failed to get club' });
  }
});

// Get club posts
router.get('/:clubId/posts', authMiddleware, async (req, res) => {
  try {
    const { clubId } = req.params;
    const { limit = 50 } = req.query;

    const posts = await getClubPosts(clubId, limit);

    const formattedPosts = posts.map(post => ({
      id: post.id,
      authorId: post.author_id,
      authorName: post.author_name,
      authorAvatar: post.author_avatar,
      title: post.title,
      content: post.content,
      type: post.post_type,
      image: post.image_url,
      likes: post.likes,
      isPinned: post.is_pinned,
      timestamp: new Date(post.created_at).getTime(),
      comments: []
    }));

    res.json({ posts: formattedPosts });
  } catch (error) {
    console.error('Get club posts error:', error);
    res.status(500).json({ error: 'Failed to get club posts' });
  }
});

// Get club members
router.get('/:clubId/members', authMiddleware, async (req, res) => {
  try {
    const { clubId } = req.params;
    const members = await getClubMembers(clubId);

    const formattedMembers = members.map(member => ({
      id: member.id,
      nickname: member.nickname,
      avatar: member.avatar_url,
      studentId: member.student_id,
      role: member.role,
      joinedAt: new Date(member.joined_at).getTime()
    }));

    res.json({ members: formattedMembers });
  } catch (error) {
    console.error('Get club members error:', error);
    res.status(500).json({ error: 'Failed to get club members' });
  }
});

// Join a club
router.post('/:clubId/join', authMiddleware, async (req, res) => {
  try {
    const { clubId } = req.params;
    const userId = req.user.id;

    await joinClub(clubId, userId, 'member');

    res.json({ success: true, message: 'Successfully joined the club' });
  } catch (error) {
    console.error('Join club error:', error);
    res.status(500).json({ error: 'Failed to join club' });
  }
});

// Leave a club
router.post('/:clubId/leave', authMiddleware, async (req, res) => {
  try {
    const { clubId } = req.params;
    const userId = req.user.id;

    await leaveClub(clubId, userId);

    res.json({ success: true, message: 'Successfully left the club' });
  } catch (error) {
    console.error('Leave club error:', error);
    res.status(500).json({ error: 'Failed to leave club' });
  }
});

// Create a post in a club
router.post('/:clubId/posts', authMiddleware, async (req, res) => {
  try {
    const { clubId } = req.params;
    const { title, content, type, image } = req.body;

    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const post = await createClubPost({
      clubId,
      authorId: req.user.id,
      title,
      content,
      postType: type || 'discussion',
      imageUrl: image
    });

    res.status(201).json({
      id: post.id,
      message: 'Post created successfully'
    });
  } catch (error) {
    console.error('Create post error:', error);
    res.status(500).json({ error: 'Failed to create post' });
  }
});

// Create a new club
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { name, description, category, image } = req.body;

    if (!name || !description) {
      return res.status(400).json({ error: 'Name and description are required' });
    }

    const club = await createClub({
      name,
      description,
      category,
      imageUrl: image,
      creatorId: req.user.id
    });

    res.status(201).json({
      club: {
        id: club.id,
        name: club.name,
        description: club.description,
        category: club.category,
        image: club.imageUrl
      },
      message: 'Club created successfully'
    });
  } catch (error) {
    console.error('Create club error:', error);
    res.status(500).json({ error: 'Failed to create club' });
  }
});

export default router;

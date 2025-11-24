import express from 'express';
import { OAuth2Client } from 'google-auth-library';
import { config } from '../config/index.js';
import { createUser, findUserByEmail, findUserByStudentId, findUserById, updateUser } from '../models/User.js';
import { hashPassword, comparePassword, generateToken, validateEmail, validateStudentId } from '../utils/auth.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();
const googleClient = new OAuth2Client(config.google.clientId);

// Register endpoint
router.post('/register', async (req, res) => {
  try {
    const { studentId, email, password, nickname } = req.body;

    // Validate required fields
    if (!studentId || !email || !password || !nickname) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // Validate student ID format
    if (!validateStudentId(studentId)) {
      return res.status(400).json({ error: 'Invalid student ID format' });
    }

    // Validate email domain
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Campus email required' });
    }

    // Check if user already exists
    const existingUserByEmail = await findUserByEmail(email);
    if (existingUserByEmail) {
      return res.status(409).json({ error: 'Email already registered' });
    }

    const existingUserByStudentId = await findUserByStudentId(studentId);
    if (existingUserByStudentId) {
      return res.status(409).json({ error: 'Student ID already registered' });
    }

    // Hash password
    const passwordHash = await hashPassword(password);

    // Create user
    const avatarUrl = `https://api.dicebear.com/7.x/avataaars/svg?seed=${nickname}`;
    const user = await createUser({
      studentId,
      email,
      passwordHash,
      nickname,
      avatarUrl,
      interests: []
    });

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      studentId: user.studentId
    });

    // Return user data (excluding password hash)
    res.status(201).json({
      token,
      user: {
        id: user.id,
        studentId: user.studentId,
        email: user.email,
        nickname: user.nickname,
        avatar: avatarUrl,
        isOnline: true
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
router.post('/login', async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/Student ID and password required' });
    }

    // Find user by email or student ID
    let user;
    if (identifier.includes('@')) {
      user = await findUserByEmail(identifier);
    } else {
      user = await findUserByStudentId(identifier);
    }

    if (!user || !user.password_hash) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const isValid = await comparePassword(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken({
      id: user.id,
      email: user.email,
      studentId: user.student_id
    });

    res.json({
      token,
      user: {
        id: user.id,
        studentId: user.student_id,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar_url,
        handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`,
        isOnline: true
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Google OAuth login
router.post('/oauth/google', async (req, res) => {
  try {
    const { token: googleToken } = req.body;

    if (!googleToken) {
      return res.status(400).json({ error: 'Google token required' });
    }

    // Verify Google token
    const ticket = await googleClient.verifyIdToken({
      idToken: googleToken,
      audience: config.google.clientId
    });

    const payload = ticket.getPayload();
    const { sub: googleId, email, name, picture } = payload;

    // Find or create user
    let user = await findUserByEmail(email);

    if (!user) {
      // Create new user with OAuth
      user = await createUser({
        studentId: email.split('@')[0], // Use email prefix as student ID
        email,
        nickname: name,
        avatarUrl: picture,
        interests: [],
        oauthProvider: 'google',
        oauthId: googleId
      });
    }

    // Generate JWT token
    const token = generateToken({
      id: user.id,
      email: user.email,
      studentId: user.student_id
    });

    res.json({
      token,
      user: {
        id: user.id,
        studentId: user.student_id,
        email: user.email,
        nickname: user.nickname,
        avatar: user.avatar_url,
        handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`,
        isOnline: true
      }
    });
  } catch (error) {
    console.error('OAuth error:', error);
    res.status(401).json({ error: 'OAuth authentication failed' });
  }
});

// Get current user profile
router.get('/me', authMiddleware, async (req, res) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      studentId: user.student_id,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatar_url,
      interests: user.interests ? (typeof user.interests === 'string' ? JSON.parse(user.interests) : user.interests) : [],
      handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({ error: 'Failed to get profile' });
  }
});

// Update user profile
router.patch('/me', authMiddleware, async (req, res) => {
  try {
    const { nickname, avatar, interests } = req.body;

    const updates = {};
    if (nickname !== undefined) {
      if (nickname.length < 1 || nickname.length > 100) {
        return res.status(400).json({ error: 'Nickname must be 1-100 characters' });
      }
      updates.nickname = nickname;
    }
    if (avatar !== undefined) {
      updates.avatarUrl = avatar;
    }
    if (interests !== undefined) {
      updates.interests = interests;
    }

    const user = await updateUser(req.user.id, updates);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      id: user.id,
      studentId: user.student_id,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatar_url,
      interests: user.interests ? (typeof user.interests === 'string' ? JSON.parse(user.interests) : user.interests) : [],
      handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

export default router;

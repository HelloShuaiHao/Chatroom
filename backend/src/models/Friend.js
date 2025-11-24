import db from '../config/database.js';

// Send a friend request
export const sendFriendRequest = async (userId, friendId) => {
  // Check if friendship already exists
  const [existing] = await db.execute(
    'SELECT * FROM friend WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)',
    [userId, friendId, friendId, userId]
  );

  if (existing.length > 0) {
    const friendship = existing[0];
    if (friendship.status === 'accepted') {
      throw new Error('Already friends');
    } else if (friendship.status === 'pending') {
      throw new Error('Friend request already pending');
    } else if (friendship.status === 'rejected') {
      // If previously rejected, update the status back to pending
      await db.execute(
        'UPDATE friend SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)',
        ['pending', userId, friendId, friendId, userId]
      );
      return { success: true, message: 'Friend request sent', requestId: userId };
    }
  }

  const query = `
    INSERT INTO friend (user_id, friend_id, status)
    VALUES (?, ?, 'pending')
  `;

  const [result] = await db.execute(query, [userId, friendId]);
  return { success: true, message: 'Friend request sent', requestId: userId };
};

// Accept a friend request
export const acceptFriendRequest = async (userId, friendId) => {
  const query = `
    UPDATE friend
    SET status = 'accepted', updated_at = CURRENT_TIMESTAMP
    WHERE user_id = ? AND friend_id = ? AND status = 'pending'
  `;

  const [result] = await db.execute(query, [friendId, userId]);

  if (result.affectedRows === 0) {
    throw new Error('Friend request not found');
  }

  return { success: true, message: 'Friend request accepted' };
};

// Reject a friend request
export const rejectFriendRequest = async (userId, friendId) => {
  const query = `
    UPDATE friend
    SET status = 'rejected', updated_at = CURRENT_TIMESTAMP
    WHERE user_id = ? AND friend_id = ? AND status = 'pending'
  `;

  const [result] = await db.execute(query, [friendId, userId]);

  if (result.affectedRows === 0) {
    throw new Error('Friend request not found');
  }

  return { success: true, message: 'Friend request rejected' };
};

// Remove a friend
export const removeFriend = async (userId, friendId) => {
  const query = `
    DELETE FROM friend
    WHERE ((user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?))
    AND status = 'accepted'
  `;

  const [result] = await db.execute(query, [userId, friendId, friendId, userId]);

  if (result.affectedRows === 0) {
    throw new Error('Friendship not found');
  }

  return { success: true, message: 'Friend removed' };
};

// Get all friends of a user
export const getFriends = async (userId) => {
  const query = `
    SELECT u.id, u.student_id, u.email, u.nickname, u.avatar_url, u.interests
    FROM user u
    INNER JOIN friend f ON (
      (f.user_id = ? AND f.friend_id = u.id) OR
      (f.friend_id = ? AND f.user_id = u.id)
    )
    WHERE f.status = 'accepted' AND u.id != ?
  `;

  const [rows] = await db.execute(query, [userId, userId, userId]);
  return rows.map(user => ({
    id: user.id,
    studentId: user.student_id,
    email: user.email,
    nickname: user.nickname,
    avatar: user.avatar_url,
    interests: user.interests ? (typeof user.interests === 'string' ? JSON.parse(user.interests) : user.interests) : [],
    handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`,
    isOnline: false // TODO: implement online status tracking
  }));
};

// Get pending friend requests (received)
export const getPendingRequests = async (userId) => {
  const query = `
    SELECT u.id, u.student_id, u.email, u.nickname, u.avatar_url, f.created_at
    FROM user u
    INNER JOIN friend f ON f.user_id = u.id
    WHERE f.friend_id = ? AND f.status = 'pending'
    ORDER BY f.created_at DESC
  `;

  const [rows] = await db.execute(query, [userId]);
  return rows.map(user => ({
    id: user.id,
    studentId: user.student_id,
    email: user.email,
    nickname: user.nickname,
    avatar: user.avatar_url,
    handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`,
    requestedAt: user.created_at
  }));
};

// Get sent friend requests
export const getSentRequests = async (userId) => {
  const query = `
    SELECT u.id, u.student_id, u.email, u.nickname, u.avatar_url, f.created_at
    FROM user u
    INNER JOIN friend f ON f.friend_id = u.id
    WHERE f.user_id = ? AND f.status = 'pending'
    ORDER BY f.created_at DESC
  `;

  const [rows] = await db.execute(query, [userId]);
  return rows.map(user => ({
    id: user.id,
    studentId: user.student_id,
    email: user.email,
    nickname: user.nickname,
    avatar: user.avatar_url,
    handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`,
    sentAt: user.created_at
  }));
};

// Search users to add as friends
export const searchUsers = async (userId, searchQuery) => {
  const query = `
    SELECT
      u.id,
      u.student_id,
      u.email,
      u.nickname,
      u.avatar_url,
      f.status as friendship_status,
      f.user_id as request_sender_id
    FROM user u
    LEFT JOIN friend f ON (
      (f.user_id = ? AND f.friend_id = u.id) OR
      (f.friend_id = ? AND f.user_id = u.id)
    )
    WHERE u.id != ?
    AND (u.nickname LIKE ? OR u.email LIKE ? OR u.student_id LIKE ?)
    LIMIT 20
  `;

  const searchPattern = `%${searchQuery}%`;
  console.log('🔍 Searching users:', { userId, searchQuery });
  const [rows] = await db.execute(query, [userId, userId, userId, searchPattern, searchPattern, searchPattern]);
  console.log('🔍 Found', rows.length, 'users');

  return rows.map(user => {
    let friendshipStatus = 'none';

    if (user.friendship_status === 'accepted') {
      friendshipStatus = 'friends';
    } else if (user.friendship_status === 'pending') {
      // Check if current user sent the request or received it
      if (user.request_sender_id === userId) {
        friendshipStatus = 'request_sent';
      } else {
        friendshipStatus = 'request_received';
      }
    } else if (user.friendship_status === 'rejected') {
      friendshipStatus = 'rejected';
    }

    return {
      id: user.id,
      studentId: user.student_id,
      email: user.email,
      nickname: user.nickname,
      avatar: user.avatar_url,
      handle: `@${user.nickname.toLowerCase().replace(/\s+/g, '')}`,
      friendshipStatus
    };
  });
};

// Check friendship status between two users
export const getFriendshipStatus = async (userId, friendId) => {
  const [rows] = await db.execute(
    `SELECT * FROM friend
     WHERE (user_id = ? AND friend_id = ?) OR (user_id = ? AND friend_id = ?)`,
    [userId, friendId, friendId, userId]
  );

  if (rows.length === 0) {
    return 'none';
  }

  const friendship = rows[0];
  if (friendship.status === 'accepted') {
    return 'friends';
  } else if (friendship.status === 'pending') {
    if (friendship.user_id === userId) {
      return 'request_sent';
    } else {
      return 'request_received';
    }
  }

  return 'none';
};

import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const saveMessage = async (messageData) => {
  const { senderId, receiverId, roomId, messageType, content } = messageData;

  const id = uuidv4();
  const query = `
    INSERT INTO chat (id, sender_id, receiver_id, room_id, message_type, content)
    VALUES (?, ?, ?, ?, ?, ?)
  `;

  await db.execute(query, [
    id,
    senderId,
    receiverId || null,
    roomId || null,
    messageType,
    content
  ]);

  const [rows] = await db.execute('SELECT * FROM chat WHERE id = ?', [id]);
  return rows[0];
};

export const getMessagesByRoom = async (roomId, limit = 50, before = null) => {
  // Ensure limit is a number
  const numLimit = parseInt(limit) || 50;

  let query = `
    SELECT c.*, u.nickname as sender_name, u.avatar_url as sender_avatar
    FROM chat c
    JOIN user u ON c.sender_id = u.id
    WHERE c.room_id = ?
  `;

  const params = [roomId];

  if (before) {
    query += ' AND c.sent_at < (SELECT sent_at FROM chat WHERE id = ?)';
    params.push(before);
  }

  // Use string interpolation for LIMIT as it doesn't work well with prepared statements in some MySQL2 versions
  query += ` ORDER BY c.sent_at DESC LIMIT ${numLimit}`;

  const [rows] = await db.execute(query, params);
  return rows.reverse(); // Return oldest first
};

export const getDirectMessages = async (userId1, userId2, limit = 50, before = null) => {
  // Ensure limit is a number
  const numLimit = parseInt(limit) || 50;

  let query = `
    SELECT c.*, u.nickname as sender_name, u.avatar_url as sender_avatar
    FROM chat c
    JOIN user u ON c.sender_id = u.id
    WHERE ((c.sender_id = ? AND c.receiver_id = ?) OR (c.sender_id = ? AND c.receiver_id = ?))
  `;

  const params = [userId1, userId2, userId2, userId1];

  if (before) {
    query += ' AND c.sent_at < (SELECT sent_at FROM chat WHERE id = ?)';
    params.push(before);
  }

  // Use string interpolation for LIMIT
  query += ` ORDER BY c.sent_at DESC LIMIT ${numLimit}`;

  const [rows] = await db.execute(query, params);
  return rows.reverse();
};

export const joinRoom = async (roomId, userId) => {
  try {
    const query = `
      INSERT INTO group_member (room_id, user_id)
      VALUES (?, ?)
      ON DUPLICATE KEY UPDATE joined_at = CURRENT_TIMESTAMP
    `;
    await db.execute(query, [roomId, userId]);
    return true;
  } catch (error) {
    console.error('Join room error:', error);
    return false;
  }
};

export const leaveRoom = async (roomId, userId) => {
  const query = 'DELETE FROM group_member WHERE room_id = ? AND user_id = ?';
  await db.execute(query, [roomId, userId]);
};

export const getRoomMembers = async (roomId) => {
  const query = `
    SELECT u.id, u.nickname, u.avatar_url, u.student_id
    FROM group_member gm
    JOIN user u ON gm.user_id = u.id
    WHERE gm.room_id = ?
    ORDER BY gm.joined_at DESC
  `;
  const [rows] = await db.execute(query, [roomId]);
  return rows;
};

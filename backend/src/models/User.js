import db from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const createUser = async (userData) => {
  const { studentId, email, passwordHash, nickname, avatarUrl, interests, oauthProvider, oauthId } = userData;

  const id = uuidv4();
  const query = `
    INSERT INTO user (id, student_id, email, password_hash, nickname, avatar_url, interests, oauth_provider, oauth_id)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `;

  const [result] = await db.execute(query, [
    id,
    studentId,
    email,
    passwordHash || null,
    nickname,
    avatarUrl || null,
    JSON.stringify(interests || []),
    oauthProvider || null,
    oauthId || null
  ]);

  return { id, ...userData };
};

export const findUserByEmail = async (email) => {
  const [rows] = await db.execute('SELECT * FROM user WHERE email = ?', [email]);
  return rows[0];
};

export const findUserByStudentId = async (studentId) => {
  const [rows] = await db.execute('SELECT * FROM user WHERE student_id = ?', [studentId]);
  return rows[0];
};

export const findUserById = async (id) => {
  const [rows] = await db.execute('SELECT * FROM user WHERE id = ?', [id]);
  return rows[0];
};

export const updateUser = async (id, updates) => {
  const fields = [];
  const values = [];

  if (updates.nickname !== undefined) {
    fields.push('nickname = ?');
    values.push(updates.nickname);
  }
  if (updates.avatarUrl !== undefined) {
    fields.push('avatar_url = ?');
    values.push(updates.avatarUrl);
  }
  if (updates.interests !== undefined) {
    fields.push('interests = ?');
    values.push(JSON.stringify(updates.interests));
  }

  if (fields.length === 0) return null;

  values.push(id);
  const query = `UPDATE user SET ${fields.join(', ')} WHERE id = ?`;

  await db.execute(query, values);
  return findUserById(id);
};

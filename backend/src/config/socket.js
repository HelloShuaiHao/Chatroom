import jwt from 'jsonwebtoken';
import { config } from '../config/index.js';
import { saveMessage, joinRoom, leaveRoom } from '../models/Chat.js';
import { findUserById } from '../models/User.js';
import { getFriendshipStatus } from '../models/Friend.js';

export const setupSocketIO = (io) => {
  // Socket.io authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, config.jwt.secret);
      socket.userId = decoded.id;
      socket.userEmail = decoded.email;

      // Attach user info to socket
      const user = await findUserById(decoded.id);
      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userData = {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar_url
      };

      next();
    } catch (error) {
      next(new Error('Authentication failed'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`✓ User connected: ${socket.userData.nickname} (${socket.userId})`);

    // Join user's personal room for direct messages
    socket.join(`user-${socket.userId}`);

    socket.emit('connected', {
      message: 'Connected to UniVibe server',
      user: socket.userData
    });

    // Join room
    socket.on('join_room', async (data) => {
      try {
        const { roomId } = data;

        // Join Socket.io room
        socket.join(roomId);

        // Save to database
        await joinRoom(roomId, socket.userId);

        console.log(`User ${socket.userData.nickname} joined room: ${roomId}`);

        // Broadcast to room
        socket.to(roomId).emit('user_joined', {
          user: socket.userData,
          roomId
        });

        socket.emit('join_room_success', { roomId });
      } catch (error) {
        console.error('Join room error:', error);
        socket.emit('error', { message: 'Failed to join room' });
      }
    });

    // Leave room
    socket.on('leave_room', async (data) => {
      try {
        const { roomId } = data;

        socket.leave(roomId);
        await leaveRoom(roomId, socket.userId);

        socket.to(roomId).emit('user_left', {
          user: socket.userData,
          roomId
        });

        console.log(`User ${socket.userData.nickname} left room: ${roomId}`);
      } catch (error) {
        console.error('Leave room error:', error);
      }
    });

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { roomId, content, type = 'text', receiverId: explicitReceiverId } = data;

        // Validate message
        if (!content || content.length === 0) {
          return socket.emit('message_error', { error: 'Message content required' });
        }

        if (type === 'text' && content.length > 2000) {
          return socket.emit('message_error', { error: 'Message too long (max 2000 characters)' });
        }

        // Validate image size if type is image
        if (type === 'image') {
          const base64Size = content.length * 0.75 / 1024 / 1024; // Convert to MB
          if (base64Size > 2) {
            return socket.emit('message_error', { error: 'Image too large (max 2MB)' });
          }

          // Validate image format
          if (!content.startsWith('data:image/')) {
            return socket.emit('message_error', { error: 'Invalid image format' });
          }
        }

        // Determine if this is a DM or room message
        let finalReceiverId = explicitReceiverId;
        let finalRoomId = roomId;

        // Handle DM room format: dm-{userId}
        if (roomId && roomId.startsWith('dm-')) {
          finalReceiverId = roomId.substring(3); // Extract userId from "dm-{userId}"
          finalRoomId = null; // DMs don't use roomId in database

          // Check if users are friends before allowing DM
          const friendshipStatus = await getFriendshipStatus(socket.userId, finalReceiverId);
          if (friendshipStatus !== 'friends') {
            return socket.emit('message_error', {
              error: 'You can only send messages to friends',
              code: 'NOT_FRIENDS'
            });
          }
        }

        // Save message to database
        const message = await saveMessage({
          senderId: socket.userId,
          receiverId: finalReceiverId || null,
          roomId: finalRoomId || null,
          messageType: type,
          content
        });

        const messageData = {
          id: message.id,
          senderId: socket.userId,
          senderName: socket.userData.nickname,
          senderAvatar: socket.userData.avatar,
          content: message.content,
          timestamp: new Date(message.sent_at).getTime(),
          type: message.message_type
        };

        // Broadcast to room or send to specific user
        if (finalRoomId) {
          // Room message
          console.log(`📢 Broadcasting to room ${finalRoomId}:`, {
            messageId: message.id,
            type: message.message_type,
            sender: socket.userData.nickname,
            senderId: socket.userId
          });
          io.to(finalRoomId).emit('new_message', messageData);
        } else if (finalReceiverId) {
          // Direct message - send to both sender and receiver
          console.log(`📨 Sending DM:`, {
            messageId: message.id,
            type: message.message_type,
            from: socket.userData.nickname,
            fromId: socket.userId,
            toId: finalReceiverId
          });
          io.to(`user-${finalReceiverId}`).emit('new_message', messageData);
          socket.emit('new_message', messageData);
        }

        socket.emit('message_sent', { messageId: message.id });

        console.log(`✅ Message sent ${finalRoomId ? `in room ${finalRoomId}` : `to user ${finalReceiverId}`}`);
      } catch (error) {
        console.error('Send message error:', error);
        console.error('Error stack:', error.stack);
        console.error('Message data:', { roomId, type, contentLength: content?.length, receiverId: explicitReceiverId });
        socket.emit('message_error', {
          error: 'Failed to send message',
          details: error.message
        });
      }
    });

    // Typing indicator
    socket.on('typing_start', (data) => {
      const { roomId } = data;
      socket.to(roomId).emit('user_typing', {
        user: socket.userData,
        roomId
      });
    });

    socket.on('typing_stop', (data) => {
      const { roomId } = data;
      socket.to(roomId).emit('user_stopped_typing', {
        user: socket.userData,
        roomId
      });
    });

    // Get room members
    socket.on('get_room_members', async (data) => {
      try {
        const { roomId } = data;
        const members = await getRoomMembers(roomId);

        socket.emit('room_members', {
          roomId,
          members: members.map(m => ({
            id: m.id,
            nickname: m.nickname,
            avatar: m.avatar_url
          }))
        });
      } catch (error) {
        console.error('Get room members error:', error);
        socket.emit('error', { message: 'Failed to get room members' });
      }
    });

    // Disconnect
    socket.on('disconnect', () => {
      console.log(`✗ User disconnected: ${socket.userData.nickname}`);
    });
  });

  // Helper function to emit friend events
  io.emitFriendRequest = (receiverId, senderData) => {
    io.to(`user-${receiverId}`).emit('friend_request_received', {
      sender: senderData
    });
  };

  io.emitFriendAccepted = (userId, friendData) => {
    io.to(`user-${userId}`).emit('friend_accepted', {
      friend: friendData
    });
  };
};

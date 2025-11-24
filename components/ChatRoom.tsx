import React, { useState, useEffect, useRef } from 'react';
import { Message, User, Room, Reaction } from '../types';
import { Send, Image as ImageIcon, Smile, ArrowLeft, Users, Phone, Video, MoreVertical, X, Reply, SmilePlus, CornerUpLeft } from 'lucide-react';
import socketService from '../services/socket.js';
import { chatAPI } from '../services/api/index.js';

interface ChatRoomProps {
  room: Room;
  currentUser: User;
  messages: Message[];
  onSendMessage: (msg: Message) => void;
  onUpdateMessage?: (msg: Message) => void;
  onLoadMessages: (roomId: string, messages: Message[]) => void;
  onBack: () => void;
}

const EMOJIS = ['👍', '❤️', '😂', '😮', '😢', '🔥', '🎉', '👀', '🚀', '💯', '👋', '✨'];
const QUICK_REACTIONS = ['👍', '❤️', '😂', '🔥', '👀'];

const ChatRoom: React.FC<ChatRoomProps> = ({ room, currentUser, messages, onSendMessage, onUpdateMessage, onLoadMessages, onBack }) => {
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [typingUsers, setTypingUsers] = useState<string[]>([]);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [isAttaching, setIsAttaching] = useState(false);
  const [onlineCount, setOnlineCount] = useState(room.activeUsers || 0);
  const [hoveredMessageId, setHoveredMessageId] = useState<string | null>(null);
  const [showReactionPicker, setShowReactionPicker] = useState<string | null>(null);
  const [replyingTo, setReplyingTo] = useState<Message | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  // Join room and setup socket listeners
  useEffect(() => {
    const roomId = room.id;

    // Join the room via WebSocket (for group rooms only, not DMs)
    if (!roomId.startsWith('dm-')) {
      socketService.joinRoom(roomId);
    }

    // Load message history from API
    const loadHistory = async () => {
      try {
        let data;
        // Check if this is a DM or room chat
        if (roomId.startsWith('dm-')) {
          const userId = roomId.substring(3); // Extract userId from "dm-{userId}"
          data = await chatAPI.getDirectMessages(userId, 50);
        } else {
          data = await chatAPI.getRoomMessages(roomId, 50);
        }

        if (data.messages && data.messages.length > 0) {
          // Load all messages at once instead of one by one
          onLoadMessages(roomId, data.messages);
        }
      } catch (err) {
        console.error('Failed to load message history:', err);
      }
    };
    loadHistory();

    // Listen for new messages
    const handleNewMessage = (msg: Message) => {
      console.log('📨 Received new message:', {
        id: msg.id,
        type: msg.type,
        from: msg.senderName,
        senderId: msg.senderId,
        currentUserId: currentUser.id,
        roomId: roomId,
        willDisplay: msg.senderId !== currentUser.id
      });

      // Only add if not from current user (to avoid duplicates)
      if (msg.senderId !== currentUser.id) {
        console.log('✅ Adding message to chat');
        onSendMessage(msg);
      } else {
        console.log('⏭️  Skipping own message (already displayed locally)');
      }
    };

    // Listen for typing indicators
    const handleUserTyping = (data: { user: { nickname: string }, roomId: string }) => {
      if (data.roomId === roomId && data.user.nickname !== currentUser.username) {
        setTypingUsers(prev => {
          if (!prev.includes(data.user.nickname)) {
            return [...prev, data.user.nickname];
          }
          return prev;
        });
      }
    };

    const handleUserStoppedTyping = (data: { user: { nickname: string }, roomId: string }) => {
      if (data.roomId === roomId) {
        setTypingUsers(prev => prev.filter(name => name !== data.user.nickname));
      }
    };

    // Listen for user join/leave
    const handleUserJoined = (data: { user: any, roomId: string }) => {
      if (data.roomId === roomId) {
        setOnlineCount(prev => prev + 1);
      }
    };

    const handleUserLeft = (data: { user: any, roomId: string }) => {
      if (data.roomId === roomId) {
        setOnlineCount(prev => Math.max(0, prev - 1));
      }
    };

    const handleMessageError = (data: { error: string, code?: string }) => {
      console.error('Message error:', data);
      if (data.code === 'NOT_FRIENDS') {
        alert('You can only send messages to friends. This person is no longer your friend.');
        onBack(); // Return to previous screen
      } else {
        alert(`Failed to send message: ${data.error}`);
      }
    };

    socketService.on('new_message', handleNewMessage);
    socketService.on('user_typing', handleUserTyping);
    socketService.on('user_stopped_typing', handleUserStoppedTyping);
    socketService.on('user_joined', handleUserJoined);
    socketService.on('user_left', handleUserLeft);
    socketService.on('message_error', handleMessageError);

    // Cleanup on unmount
    return () => {
      if (!roomId.startsWith('dm-')) {
        socketService.leaveRoom(roomId);
      }
      socketService.off('new_message', handleNewMessage);
      socketService.off('user_typing', handleUserTyping);
      socketService.off('user_stopped_typing', handleUserStoppedTyping);
      socketService.off('user_joined', handleUserJoined);
      socketService.off('user_left', handleUserLeft);
      socketService.off('message_error', handleMessageError);
    };
  }, [room.id, currentUser.id, currentUser.username]);

  const handleSend = async () => {
    if (!inputText.trim()) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.username,
      senderAvatar: currentUser.avatar,
      content: inputText,
      timestamp: Date.now(),
      type: 'text',
      replyTo: replyingTo ? {
        id: replyingTo.id,
        senderName: replyingTo.senderName,
        content: replyingTo.content,
        type: replyingTo.type,
      } : undefined,
    };

    // Add to local state immediately for instant feedback
    onSendMessage(userMsg);

    // Extract receiverId if this is a DM
    const receiverId = room.id.startsWith('dm-') ? room.id.substring(3) : null;

    // Send via WebSocket to backend
    socketService.sendMessage(room.id, inputText, 'text', receiverId);

    // Stop typing indicator
    socketService.stopTyping(room.id);

    setInputText('');
    setShowEmojiPicker(false);
    setReplyingTo(null);
  };

  // Handle adding/removing reactions
  const handleReaction = (messageId: string, emoji: string) => {
    const message = messages.find(m => m.id === messageId);
    if (!message) return;

    const updatedMessage = { ...message };
    if (!updatedMessage.reactions) {
      updatedMessage.reactions = [];
    }

    const existingReaction = updatedMessage.reactions.find(r => r.emoji === emoji);

    if (existingReaction) {
      // Toggle user's reaction
      const userIndex = existingReaction.users.indexOf(currentUser.id);
      if (userIndex > -1) {
        existingReaction.users.splice(userIndex, 1);
        existingReaction.count--;
        if (existingReaction.count === 0) {
          updatedMessage.reactions = updatedMessage.reactions.filter(r => r.emoji !== emoji);
        }
      } else {
        existingReaction.users.push(currentUser.id);
        existingReaction.count++;
      }
    } else {
      // Add new reaction
      updatedMessage.reactions.push({
        emoji,
        users: [currentUser.id],
        count: 1,
      });
    }

    // Update existing message, not create new one
    if (onUpdateMessage) {
      onUpdateMessage(updatedMessage);
    }
    setShowReactionPicker(null);
  };

  // Handle reply to message
  const handleReply = (message: Message) => {
    setReplyingTo(message);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);

    // Send typing indicator
    socketService.startTyping(room.id);

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 2 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      socketService.stopTyping(room.id);
    }, 2000);
  };

  const addEmoji = (emoji: string) => {
    setInputText(prev => prev + emoji);
    inputRef.current?.focus();
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Check file size (max 5MB before compression)
    if (file.size > 5 * 1024 * 1024) {
      alert('Image too large. Max size is 5MB.');
      return;
    }

    // Compress and convert image to base64
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Create canvas for compression
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Calculate new dimensions (max 1200px width/height)
        let width = img.width;
        let height = img.height;
        const maxDimension = 1200;

        if (width > maxDimension || height > maxDimension) {
          if (width > height) {
            height = (height / width) * maxDimension;
            width = maxDimension;
          } else {
            width = (width / height) * maxDimension;
            height = maxDimension;
          }
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx?.drawImage(img, 0, 0, width, height);

        // Convert to base64 with quality compression (0.7 = 70% quality)
        const base64 = canvas.toDataURL('image/jpeg', 0.7);

        // Check final size (base64 should be under 1MB for WebSocket)
        const sizeInMB = (base64.length * 0.75) / (1024 * 1024);
        console.log(`📸 Compressed image size: ${sizeInMB.toFixed(2)}MB`);

        if (sizeInMB > 1.5) {
          alert('Image still too large after compression. Please try a smaller image.');
          return;
        }

        const imageMsg: Message = {
          id: Date.now().toString(),
          senderId: currentUser.id,
          senderName: currentUser.username,
          senderAvatar: currentUser.avatar,
          content: base64,
          timestamp: Date.now(),
          type: 'image',
        };

        console.log('📤 Sending image message:', {
          id: imageMsg.id,
          roomId: room.id,
          sizeInMB: sizeInMB.toFixed(2),
          isDM: room.id.startsWith('dm-')
        });

        onSendMessage(imageMsg);

        // Extract receiverId if this is a DM
        const receiverId = room.id.startsWith('dm-') ? room.id.substring(3) : null;
        console.log('🔌 Emitting via WebSocket:', { roomId: room.id, receiverId });
        socketService.sendMessage(room.id, base64, 'image', receiverId);
      };

      img.onerror = () => {
        alert('Failed to load image. Please try another file.');
      };

      img.src = event.target?.result as string;
    };

    reader.onerror = () => {
      alert('Failed to read file. Please try again.');
    };

    reader.readAsDataURL(file);

    setIsAttaching(false);
  };

  return (
    <div className="flex flex-col h-full bg-white rounded-[2.5rem] shadow-sm overflow-hidden relative animate-in fade-in duration-300">
      {/* Header */}
      <div className="h-20 px-8 flex items-center justify-between border-b border-gray-100 bg-white z-20">
        <div className="flex items-center gap-4">
          <button onClick={onBack} className="p-2 hover:bg-gray-100 rounded-full text-gray-500 transition">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
              {room.name}
              {room.isPrivate && <span className="px-2 py-0.5 bg-gray-100 text-gray-500 text-[10px] rounded-full uppercase tracking-wide">Private</span>}
            </h2>
            <p className="text-xs text-gray-500 font-medium flex items-center gap-1">
              {room.isPrivate ? (
                <span className="text-green-500 flex items-center gap-1">● Online</span>
              ) : (
                <><Users size={12} /> {onlineCount} online</>
              )}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
           {!room.isPrivate && (
             <div className="flex -space-x-2 mr-4">
                {room.members?.slice(0,3).map((m, i) => (
                  <img key={i} src={m.avatar} className="w-8 h-8 rounded-full border-2 border-white" alt="" />
                ))}
             </div>
           )}
           <button className="p-2.5 rounded-full hover:bg-gray-100 text-gray-400 transition">
             <Phone size={20} />
           </button>
           <button className="p-2.5 rounded-full hover:bg-gray-100 text-gray-400 transition">
             <Video size={20} />
           </button>
           <button className="p-2.5 rounded-full hover:bg-gray-100 text-gray-400 transition">
             <MoreVertical size={20} />
           </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-8 space-y-6 bg-[#FAFAFA]" onClick={() => setShowEmojiPicker(false)}>
        {messages.length === 0 && (
          <div className="h-full flex flex-col items-center justify-center text-gray-300">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <MessageCircle size={32} />
            </div>
            <p>No messages yet. Start the conversation!</p>
          </div>
        )}

        {messages.map((msg, index) => {
          const isMe = msg.senderId === currentUser.id;
          const showAvatar = !isMe && (index === 0 || messages[index - 1].senderId !== msg.senderId);
          const isHovered = hoveredMessageId === msg.id;

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isMe ? 'justify-end' : 'justify-start'} animate-in slide-in-from-bottom-2 duration-300 group relative`}
              onMouseEnter={() => setHoveredMessageId(msg.id)}
              onMouseLeave={() => setHoveredMessageId(null)}
            >
              {!isMe && (
                <div className="w-9 flex-shrink-0 flex items-start" style={{ paddingTop: showAvatar ? '26px' : '0' }}>
                  {showAvatar ? (
                    <img src={msg.senderAvatar} className="w-9 h-9 rounded-full shadow-sm" alt={msg.senderName} />
                  ) : <div className="w-9" />}
                </div>
              )}

              <div className={`max-w-[70%] space-y-1 flex flex-col ${isMe ? 'items-end' : 'items-start'} relative`}>
                 {showAvatar && <span className="text-sm text-gray-500 ml-1 font-medium">{msg.senderName}</span>}

                 {/* Reply Preview */}
                 {msg.replyTo && (
                   <div className={`px-3 py-2 mb-1 rounded-lg border-l-2 ${isMe ? 'border-gray-500 bg-gray-700/80' : 'border-gray-300 bg-gray-50'} text-xs`}>
                     <div className={`font-medium ${isMe ? 'text-gray-200' : 'text-gray-600'} flex items-center gap-1`}>
                       <CornerUpLeft size={12} />
                       {msg.replyTo.senderName}
                     </div>
                     <div className={`${isMe ? 'text-gray-300' : 'text-gray-500'} truncate`}>
                       {msg.replyTo.type === 'image' ? '🖼️ Image' : msg.replyTo.content}
                     </div>
                   </div>
                 )}

                 {/* Message Content with Actions */}
                 <div className="relative">
                   {/* Message Actions (hover) - positioned on the side */}
                   {isHovered && (
                     <div className={`absolute ${isMe ? '-left-14' : '-right-14'} top-1/2 -translate-y-1/2 flex ${isMe ? 'flex-row-reverse' : 'flex-row'} gap-1 bg-white border border-gray-200 rounded-lg shadow-lg p-1 z-10 opacity-0 group-hover:opacity-100 transition-opacity`}>
                       <button
                         onClick={() => handleReply(msg)}
                         className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition"
                         title="Reply"
                       >
                         <Reply size={16} />
                       </button>
                       <button
                         onClick={() => setShowReactionPicker(showReactionPicker === msg.id ? null : msg.id)}
                         className="p-1.5 hover:bg-gray-100 rounded text-gray-600 transition"
                         title="Add reaction"
                       >
                         <SmilePlus size={16} />
                       </button>
                     </div>
                   )}

                   {/* Reaction Picker */}
                   {showReactionPicker === msg.id && (
                     <div className={`absolute ${isMe ? 'right-0' : 'left-0'} -top-12 bg-white border border-gray-200 rounded-lg shadow-xl p-2 flex gap-1 z-20 animate-in zoom-in-95 duration-150`}>
                       {QUICK_REACTIONS.map(emoji => (
                         <button
                           key={emoji}
                           onClick={() => handleReaction(msg.id, emoji)}
                           className="text-xl p-2 hover:bg-gray-100 rounded-lg transition"
                         >
                           {emoji}
                         </button>
                       ))}
                     </div>
                   )}

                 {/* Message Content */}
                 {msg.type === 'image' ? (
                   <img
                     src={msg.content}
                     alt="Shared image"
                     className="max-w-full rounded-2xl shadow-sm"
                     style={{ maxHeight: '300px' }}
                   />
                 ) : (
                   <div className={`px-5 py-3.5 text-base leading-relaxed shadow-sm
                     ${isMe
                       ? 'bg-gray-900 text-white rounded-2xl rounded-tr-sm'
                       : 'bg-white text-gray-800 border border-gray-100 rounded-2xl rounded-tl-sm'
                     }
                   `}>
                     {msg.content}
                   </div>
                 )}
                 </div>

                 {/* Reactions */}
                 {msg.reactions && msg.reactions.length > 0 && (
                   <div className="flex flex-wrap gap-1 mt-1">
                     {msg.reactions.map((reaction) => {
                       const hasReacted = reaction.users.includes(currentUser.id);
                       return (
                         <button
                           key={reaction.emoji}
                           onClick={() => handleReaction(msg.id, reaction.emoji)}
                           className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all
                             ${hasReacted
                               ? 'bg-blue-100 border border-blue-300 text-blue-700'
                               : 'bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200'
                             }
                           `}
                         >
                           <span>{reaction.emoji}</span>
                           <span>{reaction.count}</span>
                         </button>
                       );
                     })}
                   </div>
                 )}

                 <div className={`text-xs text-gray-400 ${isMe ? 'text-right mr-1' : 'ml-1'}`}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                 </div>
              </div>
            </div>
          );
        })}

        {/* Typing indicator */}
        {typingUsers.length > 0 && (
          <div className="flex gap-3 items-end">
             <div className="w-9 h-9 rounded-full bg-gray-200 animate-pulse" />
             <div className="bg-white border border-gray-100 px-4 py-3 rounded-2xl rounded-tl-sm">
               <span className="text-sm text-gray-500">
                 {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing
               </span>
               <span className="flex items-center gap-1 mt-1">
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-75"></span>
                 <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce delay-150"></span>
               </span>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-6 bg-white border-t border-gray-50 relative">
        {/* Reply Preview */}
        {replyingTo && (
          <div className="mb-3 px-4 py-3 bg-gray-50 rounded-lg border-l-4 border-blue-500 flex items-center justify-between">
            <div className="flex-1">
              <div className="text-xs font-medium text-blue-600 mb-1 flex items-center gap-1">
                <Reply size={12} />
                Replying to {replyingTo.senderName}
              </div>
              <div className="text-sm text-gray-600 truncate">
                {replyingTo.type === 'image' ? '🖼️ Image' : replyingTo.content}
              </div>
            </div>
            <button
              onClick={() => setReplyingTo(null)}
              className="p-1 hover:bg-gray-200 rounded-full transition"
            >
              <X size={16} />
            </button>
          </div>
        )}

        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div className="absolute bottom-24 left-6 bg-white border border-gray-100 shadow-xl rounded-2xl p-4 w-64 grid grid-cols-4 gap-2 z-30 animate-in zoom-in-95 duration-200">
             {EMOJIS.map(emoji => (
               <button
                 key={emoji}
                 onClick={() => addEmoji(emoji)}
                 className="text-2xl p-2 hover:bg-gray-50 rounded-lg transition"
               >
                 {emoji}
               </button>
             ))}
          </div>
        )}

        <div className="bg-[#F2F4F7] rounded-full px-2 py-2 flex items-center gap-2 transition-all duration-200 ring-2 ring-transparent focus-within:ring-green-100 focus-within:bg-white border border-transparent focus-within:border-green-200">
          <label className={`p-2 rounded-full transition cursor-pointer ${isAttaching ? 'text-green-600 bg-green-100' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200/50'}`}>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
            />
            <ImageIcon size={20} />
          </label>

          <button
            onClick={() => setShowEmojiPicker(!showEmojiPicker)}
            className={`p-2 rounded-full transition ${showEmojiPicker ? 'text-yellow-500 bg-yellow-50' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-200/50'}`}
          >
            <Smile size={20} />
          </button>

          <input
            ref={inputRef}
            type="text"
            value={inputText}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder={`Message ${room.isPrivate ? room.name : '#' + room.name.toLowerCase().replace(/\s/g, '-')}`}
            className="flex-1 bg-transparent outline-none text-gray-700 placeholder-gray-400 px-2 text-base font-medium h-10"
          />

          <button
            onClick={handleSend}
            disabled={!inputText.trim()}
            className={`p-2.5 rounded-full text-white shadow-md transition-all duration-200 flex items-center justify-center
              ${inputText.trim() ? 'bg-green-500 hover:bg-green-600 scale-100 rotate-0' : 'bg-gray-300 scale-90 cursor-not-allowed -rotate-45 opacity-50'}
            `}
          >
            <Send size={16} className={inputText.trim() ? "ml-0.5" : ""} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper component for empty state
const MessageCircle = ({ size }: { size: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
  </svg>
);

export default ChatRoom;

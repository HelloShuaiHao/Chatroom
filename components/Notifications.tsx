import React, { useEffect, useState } from 'react';
import { Bell, Heart, MessageCircle, UserPlus, Star, Check, X } from 'lucide-react';
import { friendAPI } from '../services/api/index.js';
import socketService from '../services/socket.js';

interface FriendRequest {
  id: string;
  nickname: string;
  avatar: string;
  handle: string;
  studentId: string;
  requestedAt: string;
}

interface NotificationData {
  id: number;
  type: string;
  user: string;
  content: string;
  time: string;
  read: boolean;
}

interface NotificationsProps {
  onFriendAccepted?: () => void;
  onFriendRequestReceived?: () => void;
}

const MOCK_NOTIFICATIONS: NotificationData[] = [
  { id: 1, type: 'like', user: 'Theresa Webb', content: 'liked your message in Misfit Mafia', time: '2m ago', read: false },
  { id: 2, type: 'reply', user: 'Marvin McKinney', content: 'replied to you: "Absolutely!"', time: '15m ago', read: false },
  { id: 3, type: 'star', user: 'System', content: 'You reached Level 5 in Community Engagement!', time: '3h ago', read: true },
];

const Notifications: React.FC<NotificationsProps> = ({ onFriendAccepted, onFriendRequestReceived }) => {
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  // Load friend requests when component mounts or becomes visible
  useEffect(() => {
    loadFriendRequests();
  }, []);

  useEffect(() => {
    // Listen for real-time friend requests
    const handleNewFriendRequest = (data: any) => {
      console.log('📨 Real-time friend request received in Notifications:', data);
      console.log('📨 Current friendRequests state:', friendRequests);

      // Backend sends the request data directly (not wrapped in 'sender')
      const friendRequest: FriendRequest = {
        id: data.id,
        nickname: data.nickname,
        avatar: data.avatar,
        handle: data.handle,
        studentId: data.studentId,
        requestedAt: data.requestedAt
      };

      console.log('📨 Created friendRequest object:', friendRequest);

      setFriendRequests(prev => {
        console.log('📨 Previous state:', prev);
        // Prevent duplicates
        const exists = prev.some(req => req.id === friendRequest.id);
        console.log('📨 Duplicate check - exists?', exists);
        if (exists) {
          console.log('📨 Request already exists, not adding');
          return prev;
        }
        const newState = [friendRequest, ...prev];
        console.log('📨 New state:', newState);
        return newState;
      });

      // Notify parent component to update the badge count
      if (onFriendRequestReceived) {
        console.log('📨 Calling onFriendRequestReceived callback');
        onFriendRequestReceived();
      }
    };

    console.log('📨 Setting up WebSocket listener for friend_request_received');
    socketService.on('friend_request_received', handleNewFriendRequest);

    return () => {
      console.log('📨 Cleaning up WebSocket listener');
      socketService.off('friend_request_received', handleNewFriendRequest);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadFriendRequests = async () => {
    try {
      const data = await friendAPI.getPendingRequests();
      setFriendRequests(data.requests || []);
    } catch (error) {
      console.error('Failed to load friend requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (friendId: string) => {
    try {
      console.log('Accepting friend request from:', friendId);
      await friendAPI.acceptRequest(friendId);
      setFriendRequests(prev => prev.filter(req => req.id !== friendId));
      console.log('Friend request accepted, calling onFriendAccepted callback');
      // Notify parent to refresh friends list
      if (onFriendAccepted) {
        onFriendAccepted();
      } else {
        console.warn('onFriendAccepted callback not provided!');
      }
    } catch (error) {
      console.error('Failed to accept friend request:', error);
      alert('Failed to accept friend request');
    }
  };

  const handleReject = async (friendId: string) => {
    try {
      await friendAPI.rejectRequest(friendId);
      setFriendRequests(prev => prev.filter(req => req.id !== friendId));
    } catch (error) {
      console.error('Failed to reject friend request:', error);
      alert('Failed to reject friend request');
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const unreadCount = friendRequests.length + MOCK_NOTIFICATIONS.filter(n => !n.read).length;

  return (
    <div className="h-full overflow-y-auto px-8 py-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
          {unreadCount > 0 && (
            <span className="px-3 py-1 bg-green-500 text-white text-sm font-bold rounded-full">
              {unreadCount}
            </span>
          )}
        </div>
        {MOCK_NOTIFICATIONS.some(n => !n.read) && (
          <button className="text-sm font-medium text-green-600 hover:text-green-700">
            Mark all as read
          </button>
        )}
      </div>

      {/* Friend Requests Section */}
      {friendRequests.length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">
            Friend Requests ({friendRequests.length})
          </h3>
          <div className="space-y-3">
            {friendRequests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-gray-50 hover:shadow-md transition-shadow relative overflow-hidden"
              >
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-blue-500" />
                <img
                  src={request.avatar}
                  alt={request.nickname}
                  className="w-12 h-12 rounded-full object-cover flex-shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 font-semibold">{request.nickname}</p>
                  <p className="text-xs text-gray-500">{request.handle}</p>
                  <p className="text-xs text-gray-400 mt-1">{formatTime(request.requestedAt)}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleAccept(request.id)}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-1 text-sm font-medium"
                  >
                    <Check size={16} />
                    Accept
                  </button>
                  <button
                    onClick={() => handleReject(request.id)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition flex items-center gap-1 text-sm font-medium"
                  >
                    <X size={16} />
                    Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other Notifications */}
      {MOCK_NOTIFICATIONS.filter(n => !n.read).length > 0 && (
        <div className="mb-8">
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">New</h3>
          <div className="space-y-3">
            {MOCK_NOTIFICATIONS.filter(n => !n.read).map((notif) => (
              <NotificationItem key={notif.id} notification={notif} />
            ))}
          </div>
        </div>
      )}

      {MOCK_NOTIFICATIONS.filter(n => n.read).length > 0 && (
        <div>
          <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4">Earlier</h3>
          <div className="space-y-3">
            {MOCK_NOTIFICATIONS.filter(n => n.read).map((notif) => (
              <NotificationItem key={notif.id} notification={notif} />
            ))}
          </div>
        </div>
      )}

      {loading && (
        <div className="text-center py-8 text-gray-400">Loading...</div>
      )}

      {!loading && friendRequests.length === 0 && MOCK_NOTIFICATIONS.length === 0 && (
        <div className="text-center py-12">
          <Bell size={48} className="mx-auto mb-4 text-gray-300" />
          <p className="text-gray-400">No notifications yet</p>
        </div>
      )}
    </div>
  );
};

const NotificationItem: React.FC<{ notification: NotificationData }> = ({ notification }) => {
  const getIcon = () => {
    switch (notification.type) {
      case 'like': return <Heart size={16} className="text-red-500 fill-red-500" />;
      case 'reply': case 'mention': return <MessageCircle size={16} className="text-blue-500 fill-blue-500" />;
      case 'follow': return <UserPlus size={16} className="text-green-500 fill-green-500" />;
      case 'star': return <Star size={16} className="text-yellow-500 fill-yellow-500" />;
      default: return <Bell size={16} className="text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-2xl p-4 flex items-center gap-4 shadow-sm border border-gray-50 hover:shadow-md transition-shadow cursor-pointer relative overflow-hidden">
      {!notification.read && <div className="absolute left-0 top-0 bottom-0 w-1 bg-green-500" />}
      <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${notification.read ? 'bg-gray-50' : 'bg-green-50'}`}>
        {getIcon()}
      </div>
      <div className="flex-1">
        <p className="text-sm text-gray-800">
          <span className="font-bold">{notification.user}</span> {notification.content}
        </p>
        <span className="text-xs text-gray-400 mt-1 block">{notification.time}</span>
      </div>
    </div>
  );
};

export default Notifications;

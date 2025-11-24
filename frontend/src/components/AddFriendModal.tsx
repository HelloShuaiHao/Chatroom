import React, { useState } from 'react';
import { X, Search, UserPlus, Check, Clock } from 'lucide-react';
import { friendAPI } from '../services/api/index.js';

interface User {
  id: string;
  nickname: string;
  avatar: string;
  handle: string;
  studentId: string;
  email: string;
  friendshipStatus?: string;
}

interface AddFriendModalProps {
  isOpen: boolean;
  onClose: () => void;
  onFriendAdded: () => void;
  currentUserId?: string;
}

const AddFriendModal: React.FC<AddFriendModalProps> = ({ isOpen, onClose, onFriendAdded, currentUserId }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [sentRequests, setSentRequests] = useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search query');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const data = await friendAPI.searchUsers(searchQuery);
      // Filter out current user from results
      const filteredUsers = (data.users || []).filter(u => u.id !== currentUserId);
      setSearchResults(filteredUsers);
      if (filteredUsers.length === 0) {
        setError('No users found');
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Failed to search users');
    } finally {
      setLoading(false);
    }
  };

  const handleSendRequest = async (userId: string) => {
    try {
      await friendAPI.sendRequest(userId);
      setSentRequests(prev => new Set(prev).add(userId));
      onFriendAdded();
    } catch (err: any) {
      console.error('Send request error:', err);
      if (err.response?.data?.error) {
        alert(err.response.data.error);
      } else {
        alert('Failed to send friend request');
      }
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">Add Friend</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center text-gray-500 hover:text-gray-900 transition"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Search by name, email, or student ID..."
                className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-3 bg-green-500 text-white rounded-xl hover:bg-green-600 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
            >
              {loading ? 'Searching...' : 'Search'}
            </button>
          </div>
          {error && (
            <p className="mt-2 text-sm text-red-500">{error}</p>
          )}
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-6">
          {searchResults.length === 0 && !error && !loading && (
            <div className="text-center py-12 text-gray-400">
              <UserPlus size={48} className="mx-auto mb-4 opacity-50" />
              <p>Search for users to add as friends</p>
            </div>
          )}

          <div className="space-y-3">
            {searchResults.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-4">
                  <img
                    src={user.avatar}
                    alt={user.nickname}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <h3 className="font-semibold text-gray-900">{user.nickname}</h3>
                    <p className="text-sm text-gray-500">{user.handle}</p>
                    <p className="text-xs text-gray-400">{user.studentId} • {user.email}</p>
                  </div>
                </div>

                {/* Show different UI based on friendship status */}
                {user.friendshipStatus === 'friends' ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <Check size={18} />
                    <span className="text-sm font-medium">Already Friends</span>
                  </div>
                ) : user.friendshipStatus === 'request_sent' || sentRequests.has(user.id) ? (
                  <div className="flex items-center gap-2 text-gray-500">
                    <Clock size={18} />
                    <span className="text-sm">Request Sent</span>
                  </div>
                ) : user.friendshipStatus === 'request_received' ? (
                  <div className="flex items-center gap-2 text-blue-600">
                    <Clock size={18} />
                    <span className="text-sm">Request Received</span>
                  </div>
                ) : user.friendshipStatus === 'rejected' ? (
                  <button
                    onClick={() => handleSendRequest(user.id)}
                    className="px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition flex items-center gap-2 font-medium"
                  >
                    <UserPlus size={18} />
                    Resend Request
                  </button>
                ) : (
                  <button
                    onClick={() => handleSendRequest(user.id)}
                    className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-2 font-medium"
                  >
                    <UserPlus size={18} />
                    Add Friend
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddFriendModal;

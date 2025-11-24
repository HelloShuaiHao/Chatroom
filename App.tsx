
import React, { useState, useEffect, useCallback } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import ChatRoom from './components/ChatRoom';
import Notifications from './components/Notifications';
import ScheduleView from './components/ScheduleView';
import Clubs from './components/Clubs';
import ClubDetail from './components/ClubDetail'; // New Import
import Settings from './components/Settings';
import Profile from './components/Profile';
import Auth from './components/Auth';
import CreateModal from './components/CreateModal';
import AddFriendModal from './components/AddFriendModal';
import { RoomId, Room, User, Message, Club, Post } from './types';
import socketService from './services/socket.js';
import { authAPI, clubAPI, friendAPI } from './services/api/index.js';

// --- Mock Users ---
const USERS: User[] = [
  { id: 'u1', username: 'Theresa Webb', handle: '@theresa', studentId: '101', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Theresa', email: 't@uni.edu', isOnline: true },
  { id: 'u2', username: 'Marvin McKinney', handle: '@marvin', studentId: '102', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marvin', email: 'm@uni.edu', isOnline: true },
  { id: 'u3', username: 'Jenny Wilson', handle: '@jwilson', studentId: '103', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jenny', email: 'j@uni.edu', isOnline: false },
  { id: 'u4', username: 'Arlene McCoy', handle: '@arlene', studentId: '104', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Arlene', email: 'a@uni.edu', isOnline: true },
  { id: 'u5', username: 'Jacob Jones', handle: '@jacob', studentId: '105', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Jacob', email: 'j2@uni.edu', isOnline: true },
  { id: 'u6', username: 'Albert Flores', handle: '@albert', studentId: '106', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=Albert', email: 'af@uni.edu', isOnline: true },
];

// --- Mock Rooms ---
const INITIAL_ROOMS: Room[] = [
  {
    id: RoomId.SCHEDULE,
    name: 'Schedule',
    description: '',
    activeUsers: 0,
    totalMembers: 0,
    isSchedule: true,
    scheduleEvents: [
      { time: '05:00', title: 'Good Mood Mondays 😍 Live Performance', isLive: true, category: 'Arts', color: 'bg-purple-100 text-purple-700' },
      { time: '05:30', title: 'Wealth in the age of meme stocks', category: 'Tech', color: 'bg-blue-100 text-blue-700' },
      { time: '05:00', title: 'Top 3 Greatest Rappers of All Time: Debate', category: 'Social', color: 'bg-yellow-100 text-yellow-700' },
      { time: '06:00', title: 'Four Shark Tank Veterans Bite Back!', category: 'Tech', color: 'bg-blue-100 text-blue-700' }
    ],
    category: 'Social' // Maps to Student Union
  },
  {
    id: RoomId.MUSIC,
    name: 'Misfit Mafia', 
    description: 'Boardroom: Whats New & Next in Music Business',
    activeUsers: 8,
    totalMembers: 1400,
    members: [USERS[0], USERS[1], USERS[2], USERS[3]],
    category: 'Arts' // Maps to Arts Center
  },
  {
    id: RoomId.GAMING,
    name: 'CEOs #27: Competing with Netflix',
    description: '#streamingwares',
    activeUsers: 3,
    totalMembers: 14,
    members: [USERS[4], USERS[5], USERS[2]],
    category: 'Tech' // Maps to Tech Lab
  },
  {
    id: RoomId.RUNNING,
    name: 'We He Future (WTF)',
    description: 'LIGHTHOUSE: Shining & Protecting Your Light',
    activeUsers: 12,
    totalMembers: 850,
    members: [USERS[1], USERS[5]],
    category: 'Sports' // Maps to Stadium
  },
  {
    id: 'r4',
    name: 'Campus Photography',
    description: 'Sharing shots from the quad.',
    activeUsers: 5,
    totalMembers: 120,
    members: [USERS[0], USERS[4]],
    category: 'Arts'
  },
  {
    id: 'r5',
    name: 'Hackathon Prep',
    description: 'Getting ready for the big event next week.',
    activeUsers: 15,
    totalMembers: 300,
    members: [USERS[1], USERS[2], USERS[3]],
    category: 'Tech'
  },
  {
    id: 'r6',
    name: 'Chill Lounge',
    description: 'Just vibing. No homework talk.',
    activeUsers: 45,
    totalMembers: 2100,
    members: [USERS[0], USERS[1], USERS[2], USERS[3], USERS[4]],
    category: 'Social'
  }
];

// --- Mock Posts for Clubs ---
const MOCK_POSTS: Post[] = [
  {
    id: 'p1', authorId: 'u1', authorName: 'Theresa Webb', authorAvatar: USERS[0].avatar,
    title: 'Welcome to the Photography Club!', 
    content: 'We are excited to start this semester with a photo walk. Check the events tab for details. Also, remember to pay your dues by Friday!',
    likes: 24, comments: [], timestamp: Date.now() - 10000000, isPinned: true, type: 'announcement'
  },
  {
    id: 'p2', authorId: 'u5', authorName: 'Jacob Jones', authorAvatar: USERS[4].avatar,
    title: 'Best settings for night photography?',
    content: 'I was trying to shoot the stars last night but got a lot of noise. Any tips on ISO settings for the Sony A7III?',
    likes: 12, comments: [], timestamp: Date.now() - 500000, type: 'discussion',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800'
  }
];

// --- Mock Clubs ---
const INITIAL_CLUBS: Club[] = [
  { id: 'c1', name: 'Photography Club', members: 120, description: 'Capturing moments, one shutter at a time.', image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=800', category: 'Arts', tags: ['Photo', 'Creative'], nextMeetup: 'Tue 4PM', posts: MOCK_POSTS },
  { id: 'c2', name: 'Debate Society', members: 85, description: 'Discussing the world\'s most pressing issues.', image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&q=80&w=800', category: 'Academic', tags: ['Speech', 'Politics'], posts: [] },
  { id: 'c3', name: 'Robotics Team', members: 45, description: 'Building the future with code and metal.', image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=800', category: 'Tech', tags: ['Engineering', 'Code'], nextMeetup: 'Fri 2PM', posts: [] },
  { id: 'c4', name: 'Eco Warriors', members: 230, description: 'Making our campus greener and cleaner.', image: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&q=80&w=800', category: 'Social', tags: ['Environment', 'Nature'], posts: [] },
];

const MOCK_MESSAGES: Record<string, Message[]> = {
  [RoomId.MUSIC]: [
    { id: '1', senderId: 'u1', senderName: 'Theresa Webb', senderAvatar: USERS[0].avatar, content: 'Has anyone heard the new album?', timestamp: Date.now() - 100000, type: 'text' },
    { id: '2', senderId: 'u2', senderName: 'Marvin', senderAvatar: USERS[1].avatar, content: 'Yes! The production is insane.', timestamp: Date.now() - 5000, type: 'text' }
  ],
  [RoomId.GAMING]: [
    { id: '3', senderId: 'u5', senderName: 'Jacob', senderAvatar: USERS[4].avatar, content: 'Lobby is open, join up!', timestamp: Date.now(), type: 'text' }
  ],
  [RoomId.RUNNING]: []
};

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true); // Add loading state for auto-login
  const [currentView, setCurrentView] = useState<string>('dashboard');
  const [activeRoomId, setActiveRoomId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('all_rooms');
  const [selectedClub, setSelectedClub] = useState<Club | null>(null); // Track selected club for detail view
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false); // Sidebar collapse state

  const [rooms, setRooms] = useState<Room[]>(INITIAL_ROOMS);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [dynamicRooms, setDynamicRooms] = useState<Room[]>([]);

  // Friends state
  const [friends, setFriends] = useState<User[]>([]);
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [pendingRequestsCount, setPendingRequestsCount] = useState(0);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState<'room' | 'club'>('room');

  const allRooms = [...rooms, ...dynamicRooms];

  // Auto-login on page load if token exists
  useEffect(() => {
    const autoLogin = async () => {
      const token = localStorage.getItem('auth_token');
      console.log('🔍 Checking for stored token:', token ? 'Found' : 'Not found');

      if (token) {
        try {
          console.log('🔑 Token exists, attempting auto-login...');
          // Verify token and get user profile
          const response = await authAPI.getProfile();
          console.log('✅ getProfile response:', response);

          const userData: User = {
            id: response.id,
            username: response.nickname,
            handle: response.handle || `@${response.nickname.toLowerCase().replace(/\s+/g, '')}`,
            studentId: response.studentId,
            email: response.email,
            avatar: response.avatar,
            isOnline: true,
          };
          setUser(userData);
          setAuthToken(token);
          console.log('✅ Auto-login successful:', userData.username);
        } catch (error) {
          console.error('❌ Auto-login failed:', error);
          console.error('Error details:', error.response?.data || error.message);
          // Token is invalid, clear it
          localStorage.removeItem('auth_token');
        }
      } else {
        console.log('ℹ️ No token found, user needs to login');
      }
      setIsLoading(false);
    };

    autoLogin();
  }, []);

  // Cross-tab synchronization: listen for storage changes
  useEffect(() => {
    const handleStorageChange = (e: StorageEvent) => {
      // Logout event from another tab
      if (e.key === 'logout_event') {
        console.log('Logout detected from another tab');
        handleLogout();
      }
      // Token removed from another tab
      else if (e.key === 'auth_token' && !e.newValue && user) {
        console.log('Token removed from another tab');
        handleLogout();
      }
      // Token changed from another tab (different account login)
      else if (e.key === 'auth_token' && e.newValue && e.oldValue && e.newValue !== e.oldValue) {
        console.log('Different account logged in from another tab');
        alert('账号已在其他窗口更改，页面将刷新');
        window.location.reload();
      }
      // New login from another tab
      else if (e.key === 'auth_event' && !user) {
        console.log('Login detected from another tab');
        window.location.reload();
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, [user]);

  // Initialize WebSocket when user logs in
  useEffect(() => {
    if (user && authToken) {
      console.log('Connecting to WebSocket with token:', authToken.substring(0, 20) + '...');
      socketService.connect(authToken);

      // Listen for friend request notifications (update badge count)
      const handleFriendRequestReceived = (data: any) => {
        console.log('📨 Received friend request:', data);
        loadPendingRequestsCount();
      };

      // Listen for friend acceptance notifications
      const handleFriendAcceptedWS = (data: any) => {
        console.log('✅ Friend request accepted:', data);
        loadFriends();
        loadPendingRequestsCount();
      };

      socketService.on('friend_request_received', handleFriendRequestReceived);
      socketService.on('friend_accepted', handleFriendAcceptedWS);

      return () => {
        socketService.off('friend_request_received', handleFriendRequestReceived);
        socketService.off('friend_accepted', handleFriendAcceptedWS);
        socketService.disconnect();
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, authToken]);

  // Load clubs when user logs in
  useEffect(() => {
    if (user && authToken) {
      loadClubs();
      loadFriends();
      loadPendingRequestsCount();
    }
  }, [user, authToken]);

  const loadClubs = async () => {
    try {
      const data = await clubAPI.getAll();
      if (data.clubs) {
        setClubs(data.clubs);
      }
    } catch (error) {
      console.error('Failed to load clubs:', error);
    }
  };

  const loadFriends = useCallback(async () => {
    try {
      console.log('Loading friends...');
      const data = await friendAPI.getFriends();
      if (data.friends) {
        // Convert API response to User type
        const friendUsers: User[] = data.friends.map((f: any) => ({
          id: f.id,
          username: f.nickname,
          handle: f.handle,
          studentId: f.studentId,
          avatar: f.avatar,
          email: f.email,
          isOnline: f.isOnline || false
        }));
        console.log('Friends loaded:', friendUsers.length, 'friends');
        setFriends(friendUsers);
      }
    } catch (error) {
      console.error('Failed to load friends:', error);
    }
  }, []);

  const loadPendingRequestsCount = useCallback(async () => {
    try {
      const data = await friendAPI.getPendingRequests();
      setPendingRequestsCount(data.requests?.length || 0);
    } catch (error) {
      console.error('Failed to load pending requests count:', error);
    }
  }, []);

  const handleFriendAccepted = useCallback(() => {
    console.log('onFriendAccepted callback triggered, refreshing friends...');
    loadFriends();
    loadPendingRequestsCount();
  }, [loadFriends, loadPendingRequestsCount]);

  const handleRemoveFriend = async (friendId: string) => {
    try {
      console.log('Removing friend:', friendId);
      await friendAPI.removeFriend(friendId);
      console.log('Friend removed successfully');
      // Refresh friends list
      loadFriends();
    } catch (error) {
      console.error('Failed to remove friend:', error);
      alert('Failed to remove friend');
    }
  };

  const handleRoomSelect = (id: string) => {
    if (id === RoomId.SCHEDULE) {
      handleTabChange('schedule');
      return;
    }
    setActiveRoomId(id);
    setCurrentView('chat');
  };

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    if (tabId === 'all_rooms') {
      setCurrentView('dashboard');
      setActiveRoomId(null);
    } else {
      setCurrentView(tabId);
      setActiveRoomId(null);
    }
  };

  const handleUserSelect = (targetUser: User) => {
    const dmRoomId = `dm-${targetUser.id}`;
    const existingRoom = dynamicRooms.find(r => r.id === dmRoomId);
    
    if (!existingRoom) {
      const newDmRoom: Room = {
        id: dmRoomId,
        name: targetUser.username,
        description: 'Direct Message',
        activeUsers: 1,
        totalMembers: 2,
        isPrivate: true,
        members: [targetUser],
      };
      setDynamicRooms(prev => [...prev, newDmRoom]);
      setMessages(prev => ({ ...prev, [dmRoomId]: [] }));
    }
    
    setActiveRoomId(dmRoomId);
    setCurrentView('chat');
    setActiveTab('');
  };

  // Step 1: Select Club -> Go to Detail View
  const handleClubSelect = (club: Club) => {
    setSelectedClub(club);
    setCurrentView('club_detail');
    setActiveTab('clubs');
  };

  // Step 2: Enter Chat from Detail View
  const handleEnterClubChat = (club: Club) => {
    const clubRoomId = `club-${club.id}`;
    const existingRoom = dynamicRooms.find(r => r.id === clubRoomId);

    if (!existingRoom) {
        const newClubRoom: Room = {
            id: clubRoomId,
            name: club.name,
            description: club.description,
            activeUsers: club.members,
            totalMembers: club.members,
            category: club.category,
            members: USERS.slice(0, 3), // Mock members
        };
        setDynamicRooms(prev => [...prev, newClubRoom]);
        setMessages(prev => ({ ...prev, [clubRoomId]: [
            { id: 'init', senderId: 'sys', senderName: 'System', senderAvatar: '', content: `Welcome to the ${club.name} channel!`, timestamp: Date.now(), type: 'text' }
        ] }));
    }

    setActiveRoomId(clubRoomId);
    setCurrentView('chat');
  };

  const handleCreateTrigger = (type: 'room' | 'club') => {
      setModalType(type);
      setIsModalOpen(true);
  };

  const handleCreateSubmit = (data: { name: string; description: string; category: string }) => {
      if (modalType === 'room') {
          const newRoom: Room = {
              id: `room-${Date.now()}`,
              name: data.name,
              description: data.description,
              activeUsers: 1,
              totalMembers: 1,
              category: data.category,
              members: [user!]
          };
          setRooms(prev => [prev[0], newRoom, ...prev.slice(1)]); // Insert after Schedule
          handleRoomSelect(newRoom.id); // Go to it immediately
      } else {
          const newClub: Club = {
              id: `club-${Date.now()}`,
              name: data.name,
              description: data.description,
              category: data.category,
              members: 1,
              image: `https://source.unsplash.com/random/800x600?${data.category.toLowerCase()}`,
              tags: [data.category],
              posts: []
          };
          setClubs(prev => [newClub, ...prev]);
          // Don't auto navigate, just show in list
      }
  };

  const handleBackToDashboard = () => {
    if (activeTab === 'clubs' && currentView === 'chat') {
        // If we are in chat and came from clubs, go back to club detail if selected, else clubs list
        if (selectedClub) {
            setCurrentView('club_detail');
        } else {
            setCurrentView('clubs');
        }
    } else if (currentView === 'club_detail') {
        setCurrentView('clubs');
    } else {
        setCurrentView('dashboard');
        setActiveTab('all_rooms');
    }
    setActiveRoomId(null);
  };

  const handleSendMessage = (msg: Message) => {
    if (!activeRoomId) return;
    setMessages(prev => ({
      ...prev,
      [activeRoomId]: [...(prev[activeRoomId] || []), msg]
    }));
  };

  const handleUpdateMessage = (msg: Message) => {
    if (!activeRoomId) return;
    setMessages(prev => ({
      ...prev,
      [activeRoomId]: (prev[activeRoomId] || []).map(m =>
        m.id === msg.id ? msg : m
      )
    }));
  };

  const handleLoadMessages = (roomId: string, loadedMessages: Message[]) => {
    setMessages(prev => ({
      ...prev,
      [roomId]: loadedMessages
    }));
  };

  const handleLogin = (user: User, token: string) => {
    setUser(user);
    setAuthToken(token);
  };

  const handleLogout = () => {
    authAPI.logout();
    socketService.disconnect();
    setUser(null);
    setAuthToken(null);
    setCurrentView('dashboard');
    setActiveRoomId(null);
    setMessages({});
  };

  const handleEditProfile = () => {
    setCurrentView('profile');
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setUser(updatedUser);
  };

  const toggleSidebarCollapse = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  const renderContent = () => {
    switch (currentView) {
      case 'chat':
        const activeRoom = allRooms.find(r => r.id === activeRoomId);
        if (!activeRoom) return <div>Room not found</div>;
        return (
          <ChatRoom
            room={activeRoom}
            currentUser={user!}
            messages={messages[activeRoomId!] || []}
            onSendMessage={handleSendMessage}
            onUpdateMessage={handleUpdateMessage}
            onLoadMessages={handleLoadMessages}
            onBack={handleBackToDashboard}
          />
        );
      case 'club_detail':
        if (!selectedClub) return <div>Club not found</div>;
        return (
            <ClubDetail 
              club={selectedClub} 
              currentUser={user!}
              onBack={handleBackToDashboard} 
              onEnterChat={handleEnterClubChat} 
            />
        );
      case 'schedule':
        return <ScheduleView />;
      case 'clubs':
        return <Clubs clubs={clubs} onClubClick={handleClubSelect} onCreateClick={() => handleCreateTrigger('club')} />;
      case 'notifications':
        return <Notifications onFriendAccepted={handleFriendAccepted} onFriendRequestReceived={loadPendingRequestsCount} />;
      case 'settings':
        return <Settings onEditProfile={handleEditProfile} onLogout={handleLogout} />;
      case 'profile':
        return <Profile currentUser={user!} onUpdate={handleUpdateProfile} onBack={() => setCurrentView('settings')} />;
      case 'dashboard':
      default:
        return <Dashboard rooms={rooms} onRoomSelect={handleRoomSelect} onCreateRoom={() => handleCreateTrigger('room')} />;
    }
  };

  // Show loading spinner while checking for existing session
  if (isLoading) {
    return (
      <div className="flex h-screen w-screen bg-[#F2F0EA] items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-gray-200 border-t-green-500 rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading UniVibe...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="flex h-screen w-screen bg-[#F2F0EA] overflow-hidden font-sans text-[#1f2937]">

      <Sidebar
        currentUser={user}
        starredUsers={friends.slice(0, 5)}
        onlineUsers={friends}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onUserSelect={handleUserSelect}
        onLogout={handleLogout}
        onCreateRoom={() => handleCreateTrigger('room')}
        onCreateClub={() => handleCreateTrigger('club')}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapse}
        onAddFriend={() => setIsAddFriendModalOpen(true)}
        onRemoveFriend={handleRemoveFriend}
        notificationCount={pendingRequestsCount}
      />

      <main className="flex-1 h-full py-4 pr-4 relative flex flex-col">
        <div className="flex-1 relative rounded-[2.5rem] overflow-hidden shadow-lg bg-white">
           {renderContent()}
        </div>
      </main>

      <CreateModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        type={modalType}
        onSubmit={handleCreateSubmit}
      />

      <AddFriendModal
        isOpen={isAddFriendModalOpen}
        onClose={() => setIsAddFriendModalOpen(false)}
        onFriendAdded={loadFriends}
        currentUserId={user?.id}
      />
    </div>
  );
}

export default App;

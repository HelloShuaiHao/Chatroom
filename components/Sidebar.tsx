
import React, { useState } from 'react';
import { User } from '../types';
import { LayoutGrid, Calendar, Users, Bell, Settings, Plus, Mic, Smile, UserPlus, LogOut, MicOff, Headphones, Info, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface SidebarProps {
  currentUser: User;
  starredUsers: User[];
  onlineUsers: User[];
  activeTab: string;
  onTabChange: (tab: string) => void;
  onUserSelect: (user: User) => void;
  onLogout?: () => void;
  onCreateRoom: () => void;
  onCreateClub: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
  onAddFriend?: () => void;
  onRemoveFriend?: (userId: string) => void;
  notificationCount?: number;
}

const Sidebar: React.FC<SidebarProps> = ({
  currentUser,
  starredUsers,
  onlineUsers,
  activeTab,
  onTabChange,
  onUserSelect,
  onLogout,
  onCreateRoom,
  onCreateClub,
  isCollapsed = false,
  onToggleCollapse,
  onAddFriend,
  onRemoveFriend,
  notificationCount = 0
}) => {

  const [micMuted, setMicMuted] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [userAdded, setUserAdded] = useState(false);

  const navItems = [
    { id: 'all_rooms', label: 'All rooms', icon: <LayoutGrid size={20} />, action: onCreateRoom },
    { id: 'schedule', label: 'Schedule', icon: <Calendar size={20} /> },
    { id: 'clubs', label: 'Clubs', icon: <Users size={20} />, action: onCreateClub },
    { id: 'notifications', label: 'Notifications', icon: <Bell size={20} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className={`h-full flex flex-col py-6 pl-6 pr-4 bg-[#F2F0EA] transition-all duration-300 ease-in-out relative ${isCollapsed ? 'w-[80px]' : 'w-[280px]'}`}>

      {/* Scrollable Content Area */}
      <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">

        {/* Toggle Button - Inside sidebar at top */}
        <div className={`mb-6 ${isCollapsed ? 'flex justify-center' : 'flex justify-end'}`}>
          <button
            onClick={onToggleCollapse}
            className="w-10 h-10 bg-gradient-to-br from-gray-700 to-gray-900 rounded-xl shadow-lg flex items-center justify-center text-white hover:from-gray-800 hover:to-black hover:shadow-xl transition-all duration-200 hover:scale-105 active:scale-95"
            title={isCollapsed ? "展开侧边栏" : "折叠侧边栏"}
          >
            {isCollapsed ? <ChevronRight size={18} strokeWidth={2.5} /> : <ChevronLeft size={18} strokeWidth={2.5} />}
          </button>
        </div>

        {/* User Profile Section */}
        <div className={`mb-10 px-2 pt-2 cursor-pointer ${isCollapsed ? 'flex flex-col items-center' : ''}`} onClick={() => onTabChange('settings')}>
          <div className={`relative mb-4 group ${isCollapsed ? 'w-12 h-12' : 'w-16 h-16'}`}>
            <img
              src={currentUser.avatar}
              alt="Profile"
              className="w-full h-full rounded-full object-cover border-2 border-white shadow-md transition-transform group-hover:scale-105"
            />
            <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-[#F2F0EA] rounded-full"></div>
          </div>
          {!isCollapsed && (
            <>
              <h2 className="text-lg font-bold text-gray-900 leading-tight">{currentUser.username}</h2>
              <p className="text-sm text-gray-400 font-medium">{currentUser.handle}</p>
            </>
          )}
        </div>

        {/* Navigation */}
        <div className="space-y-1 mb-10">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            const showNotificationBadge = item.id === 'notifications' && notificationCount > 0;

            return (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`w-full flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-4 py-3 rounded-2xl transition-all duration-200 group relative
                  ${isActive
                    ? 'bg-[#E5E2D9] text-gray-900 font-semibold shadow-sm'
                    : 'text-gray-600 hover:bg-[#EBE8DF] hover:text-gray-900'
                  }
                `}
                title={isCollapsed ? item.label : undefined}
              >
                {isCollapsed ? (
                  <div className="relative">
                    <span className={`${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                      {item.icon}
                    </span>
                    {showNotificationBadge && (
                      <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                    )}
                  </div>
                ) : (
                  <>
                    <div className="flex items-center gap-3 relative">
                      <span className={`${isActive ? 'text-gray-900' : 'text-gray-500'}`}>
                        {item.icon}
                      </span>
                      <span>{item.label}</span>
                      {showNotificationBadge && (
                        <span className="ml-auto px-2 py-0.5 bg-red-500 text-white text-xs font-bold rounded-full">
                          {notificationCount}
                        </span>
                      )}
                    </div>
                    {item.action && (
                      <div
                        onClick={(e) => { e.stopPropagation(); item.action && item.action(); }}
                        className={`w-6 h-6 rounded-full flex items-center justify-center transition-colors cursor-pointer hover:bg-green-600 hover:text-white
                          ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}
                        `}
                      >
                        <Plus size={14} strokeWidth={3} />
                      </div>
                    )}
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Starred Users */}
        {!isCollapsed && (
          <div className="mb-8 px-2">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 px-2">Starred</h3>
            <div className="space-y-3">
              {starredUsers.map(user => (
                <div
                  key={user.id}
                  onClick={() => onUserSelect(user)}
                  className="flex items-center gap-3 px-2 py-1 hover:bg-[#EBE8DF] rounded-xl cursor-pointer transition-colors group"
                >
                  <div className="relative">
                    <img src={user.avatar} alt={user.username} className="w-8 h-8 rounded-full object-cover" />
                    {user.isOnline && <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#F2F0EA] rounded-full"></div>}
                  </div>
                  <span className="text-sm font-medium text-gray-600 group-hover:text-gray-900">{user.username}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Available to Chat */}
        {!isCollapsed && (
          <div className="px-2 mb-6">
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">Available to Chat</h3>
              <button
                onClick={onAddFriend}
                className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 hover:bg-green-500 hover:text-white transition"
                title="Add Friend"
              >
                <Plus size={12} />
              </button>
            </div>
            <div className="space-y-3">
              {onlineUsers.map(user => (
                <div
                  key={user.id}
                  className="flex items-center gap-3 px-2 py-1 hover:bg-[#EBE8DF] rounded-xl transition-colors group relative"
                >
                  <div
                    className="relative flex-shrink-0 cursor-pointer"
                    onClick={() => onUserSelect(user)}
                  >
                    <img src={user.avatar} alt={user.username} className="w-8 h-8 rounded-full object-cover grayscale group-hover:grayscale-0 transition-all" />
                    <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-[#F2F0EA] rounded-full"></div>
                  </div>
                  <span
                    className="text-sm font-medium text-gray-600 group-hover:text-gray-900 flex-1 cursor-pointer"
                    onClick={() => onUserSelect(user)}
                  >
                    {user.username}
                  </span>
                  {onRemoveFriend && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Remove ${user.username} from friends?`)) {
                          onRemoveFriend(user.id);
                        }
                      }}
                      className="opacity-50 group-hover:opacity-100 w-6 h-6 rounded-full bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition-all"
                      title="Remove friend"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Active Call / Control Module - Docked at bottom */}
      <div className="mt-2 pt-4 border-t border-gray-200/60">
        <div className={`bg-white rounded-[1.5rem] p-4 shadow-[0_4px_20px_rgba(0,0,0,0.03)] border border-gray-100/50 ${isCollapsed ? 'flex flex-col items-center' : ''}`}>
          {isCollapsed ? (
            // Collapsed view - vertical icon stack
            <div className="flex flex-col items-center gap-2">
              <button
                onClick={() => setMicMuted(!micMuted)}
                className={`w-9 h-9 rounded-full flex items-center justify-center transition duration-200
                  ${micMuted ? 'bg-red-100 text-red-500' : 'bg-gray-50 hover:bg-gray-100 text-gray-500'}
                `}
                title={micMuted ? "取消静音" : "静音"}
              >
                {micMuted ? <MicOff size={16} /> : <Mic size={16} />}
              </button>
              <button
                onClick={onLogout}
                className="w-9 h-9 rounded-full bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition"
                title="退出登录"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            // Expanded view - full control module
            <>
              <div className="flex items-center gap-3 mb-4">
                <div className="relative shrink-0">
                  <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Jacob" className="w-10 h-10 rounded-full border-2 border-white bg-gray-100" alt="" />
                  <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-gray-900 rounded-full border-2 border-white flex items-center justify-center text-white shadow-sm">
                    {micMuted ? <MicOff size={10} /> : <Mic size={10} />}
                  </div>
                </div>
                <div className="overflow-hidden min-w-0">
                  <h4 className="text-sm font-bold text-gray-900 truncate">Animation Director...</h4>
                  <p className="text-xs text-green-600 font-medium truncate flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                    23 listening
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-1">
                <button className="w-9 h-9 rounded-full bg-gray-50 hover:bg-gray-100 flex items-center justify-center text-gray-500 transition">
                  <Smile size={18} />
                </button>

                <button
                  onClick={() => setMicMuted(!micMuted)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition duration-200
                    ${micMuted ? 'bg-red-100 text-red-500' : 'bg-gray-50 hover:bg-gray-100 text-gray-500'}
                  `}
                >
                  {micMuted ? <MicOff size={18} /> : <Mic size={18} />}
                </button>

                <button
                  onClick={() => setUserAdded(!userAdded)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition duration-200
                   ${userAdded ? 'bg-green-100 text-green-600' : 'bg-gray-50 hover:bg-gray-100 text-gray-500'}
                  `}
                >
                  <UserPlus size={18} />
                </button>

                <button
                  onClick={onLogout}
                  className="w-9 h-9 rounded-full bg-red-50 hover:bg-red-100 flex items-center justify-center text-red-500 transition"
                  title="Log out"
                >
                  <LogOut size={18} />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Sidebar;

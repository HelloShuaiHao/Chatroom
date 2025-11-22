import React from 'react';
import { User } from '../types';
import { Bell, MapPin } from 'lucide-react';

interface ProfileCardProps {
  user: User;
}

const ProfileCard: React.FC<ProfileCardProps> = ({ user }) => {
  return (
    <div className="bg-white rounded-[2rem] p-6 shadow-sm border border-gray-100 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div className="w-12 h-12 rounded-full border-2 border-green-500 p-0.5">
           <img src={user.avatar} alt={user.username} className="w-full h-full rounded-full object-cover" />
        </div>
        <div className="flex gap-2">
           <button className="p-2 rounded-full bg-gray-50 hover:bg-gray-100 text-gray-400 transition">
             <Bell size={18} />
           </button>
        </div>
      </div>
      
      <h3 className="text-lg font-bold text-gray-800">{user.username}</h3>
      <p className="text-gray-400 text-xs mb-4">@{user.username.toLowerCase().replace(/\s/g, '')}</p>
      
      <div className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <MapPin size={14} />
        <span>Campus Library</span>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between text-sm">
           <span className="text-gray-500">Posts</span>
           <span className="font-semibold text-gray-800">124</span>
        </div>
        <div className="flex items-center justify-between text-sm">
           <span className="text-gray-500">Followers</span>
           <span className="font-semibold text-gray-800">1.2k</span>
        </div>
        <div className="flex items-center justify-between text-sm">
           <span className="text-gray-500">Following</span>
           <span className="font-semibold text-gray-800">450</span>
        </div>
      </div>
    </div>
  );
};

export default ProfileCard;

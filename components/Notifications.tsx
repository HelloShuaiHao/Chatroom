import React from 'react';
import { Bell, Heart, MessageCircle, UserPlus, Star } from 'lucide-react';

interface NotificationData {
  id: number;
  type: string;
  user: string;
  content: string;
  time: string;
  read: boolean;
}

const NOTIFICATIONS: NotificationData[] = [
  { id: 1, type: 'like', user: 'Theresa Webb', content: 'liked your message in Misfit Mafia', time: '2m ago', read: false },
  { id: 2, type: 'reply', user: 'Marvin McKinney', content: 'replied to you: "Absolutely!"', time: '15m ago', read: false },
  { id: 3, type: 'follow', user: 'Jenny Wilson', content: 'started following you', time: '1h ago', read: true },
  { id: 4, type: 'star', user: 'System', content: 'You reached Level 5 in Community Engagement!', time: '3h ago', read: true },
  { id: 5, type: 'like', user: 'Arlene McCoy', content: 'liked your photo', time: '5h ago', read: true },
  { id: 6, type: 'mention', user: 'Jacob Jones', content: 'mentioned you in Gaming', time: '1d ago', read: true },
];

const Notifications: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto px-8 py-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
        <button className="text-sm font-medium text-green-600 hover:text-green-700">Mark all as read</button>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">New</h3>
        {NOTIFICATIONS.filter(n => !n.read).map((notif) => (
           <NotificationItem key={notif.id} notification={notif} />
        ))}

        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mt-8 mb-2">Earlier</h3>
        {NOTIFICATIONS.filter(n => n.read).map((notif) => (
           <NotificationItem key={notif.id} notification={notif} />
        ))}
      </div>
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
      {notification.type === 'reply' && (
         <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
      )}
    </div>
  );
};

export default Notifications;
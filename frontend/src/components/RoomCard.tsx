import React from 'react';
import { Room } from '../types';
import { MessageCircle, Users, Home } from 'lucide-react';

interface RoomCardProps {
  room: Room;
  onClick: (id: string) => void;
}

const RoomCard: React.FC<RoomCardProps> = ({ room, onClick }) => {
  // Special rendering for the Schedule Card
  if (room.isSchedule) {
    return (
      <div className="bg-[#E8E6DE] rounded-[2rem] p-8 shadow-sm hover:shadow-md transition-all h-full">
        <div className="space-y-6">
          {room.scheduleEvents?.map((event, idx) => (
            <div key={idx} className="group cursor-pointer">
              <div className="flex items-start gap-4">
                <span className="text-sm font-medium text-gray-500 min-w-[50px] pt-1">{event.time}</span>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                     <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">EVENT</span>
                     {event.isLive && <Home size={12} className="text-green-600 fill-current" />}
                  </div>
                  <h4 className="text-gray-800 font-medium leading-snug group-hover:text-green-700 transition-colors">
                    {event.title}
                  </h4>
                </div>
              </div>
              {idx !== (room.scheduleEvents?.length || 0) - 1 && (
                <div className="h-px bg-gray-300/50 w-full ml-16 mt-4" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Standard Room Card
  return (
    <div 
      onClick={() => onClick(room.id)}
      className="bg-white rounded-[2rem] p-8 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 cursor-pointer group flex flex-col h-full justify-between"
    >
      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-3">
           <span className="text-xs font-bold text-gray-400 uppercase tracking-wide">{room.id.toUpperCase()}</span>
           <Home size={12} className="text-green-500 fill-current" />
        </div>
        <h3 className="text-2xl font-bold text-gray-900 leading-tight group-hover:text-green-600 transition-colors">
          {room.name}
        </h3>
        {room.description && (
           <p className="text-sm text-gray-500 mt-2 line-clamp-2">{room.description}</p>
        )}
      </div>

      {/* Footer Stats */}
      <div className="space-y-6">
        {/* Avatar Pile */}
        {room.members && (
          <div className="flex items-center">
             {room.members.slice(0, 4).map((member, i) => (
               <img 
                 key={i} 
                 src={member.avatar} 
                 className="w-10 h-10 rounded-full border-2 border-white -ml-3 first:ml-0" 
                 alt={member.username} 
               />
             ))}
             {room.members.length > 4 && (
               <div className="w-10 h-10 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-500 -ml-3">
                 +{room.members.length - 4}
               </div>
             )}
          </div>
        )}

        <div className="flex items-center gap-6 text-gray-400 text-sm font-medium">
           <div className="flex items-center gap-2">
             <Users size={18} />
             <span>{room.totalMembers >= 1000 ? `${(room.totalMembers/1000).toFixed(1)}k` : room.totalMembers}</span>
           </div>
           <div className="flex items-center gap-2">
             <MessageCircle size={18} />
             <span>{room.activeUsers}</span>
           </div>
        </div>
      </div>
    </div>
  );
};

export default RoomCard;
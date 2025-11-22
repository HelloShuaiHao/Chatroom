import React from 'react';
import { Calendar, Clock, MapPin, ChevronRight } from 'lucide-react';

const EVENTS = [
  { id: 1, title: 'Morning Yoga Flow', time: '08:00 AM', location: 'Campus Green', category: 'Wellness', color: 'bg-orange-100 text-orange-700' },
  { id: 2, title: 'Intro to React Workshop', time: '10:30 AM', location: 'Lab 304', category: 'Academic', color: 'bg-blue-100 text-blue-700' },
  { id: 3, title: 'Running Club Meetup', time: '05:00 PM', location: 'Track Field', category: 'Sports', color: 'bg-green-100 text-green-700' },
  { id: 4, title: 'Indie Movie Night', time: '08:00 PM', location: 'Student Center', category: 'Social', color: 'bg-purple-100 text-purple-700' },
];

const ScheduleView: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto px-8 py-6 animate-in fade-in duration-300">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold text-gray-900">My Schedule</h1>
        <div className="flex gap-2">
           <button className="p-2 rounded-xl bg-white border border-gray-200 text-gray-600 hover:bg-gray-50">Day</button>
           <button className="p-2 rounded-xl bg-gray-900 text-white">Week</button>
        </div>
      </div>

      {/* Calendar Strip Mockup */}
      <div className="flex justify-between items-center bg-white rounded-2xl p-4 mb-8 shadow-sm">
         {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => (
           <div key={day} className={`flex flex-col items-center justify-center w-12 h-16 rounded-xl cursor-pointer transition ${i === 2 ? 'bg-green-500 text-white shadow-lg scale-110' : 'hover:bg-gray-50 text-gray-500'}`}>
             <span className="text-xs font-medium mb-1">{day}</span>
             <span className={`text-lg font-bold ${i === 2 ? 'text-white' : 'text-gray-800'}`}>{12 + i}</span>
           </div>
         ))}
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-sm font-bold text-gray-500">Today, Oct 14</span>
        </div>
        
        {EVENTS.map((event) => (
          <div key={event.id} className="group bg-white rounded-2xl p-5 flex items-center gap-6 shadow-sm hover:shadow-md transition-all border border-transparent hover:border-green-100 cursor-pointer">
            <div className="flex flex-col items-center min-w-[60px]">
               <span className="text-sm font-bold text-gray-900">{event.time.split(' ')[0]}</span>
               <span className="text-xs text-gray-400">{event.time.split(' ')[1]}</span>
            </div>
            <div className="h-10 w-px bg-gray-100"></div>
            <div className="flex-1">
               <div className="flex items-center gap-2 mb-1">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${event.color}`}>{event.category}</span>
               </div>
               <h3 className="text-lg font-bold text-gray-900 group-hover:text-green-600 transition-colors">{event.title}</h3>
               <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                 <MapPin size={12} /> {event.location}
               </div>
            </div>
            <button className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 group-hover:bg-green-50 group-hover:text-green-600 transition">
               <ChevronRight size={18} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ScheduleView;
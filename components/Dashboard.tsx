
import React, { useState } from 'react';
import { Room, RoomId } from '../types';
import RoomCard from './RoomCard';
import { Plus, X, Trophy, Coffee, Cpu, Palette, Map as MapIcon, Cloud, ArrowLeft } from 'lucide-react';

interface DashboardProps {
  rooms: Room[];
  onRoomSelect: (id: string) => void;
  onCreateRoom: () => void;
}

type ZoneType = 'Sports' | 'Arts' | 'Tech' | 'Social' | null;

const Dashboard: React.FC<DashboardProps> = ({ rooms, onRoomSelect, onCreateRoom }) => {
  const [activeZone, setActiveZone] = useState<ZoneType>(null);

  // Filter rooms based on active zone
  const displayedRooms = activeZone 
    ? rooms.filter(r => {
        if (activeZone === 'Social') return r.category === 'Social' || r.id === RoomId.SCHEDULE;
        return r.category === activeZone;
      })
    : [];

  const getZoneColor = (zone: ZoneType) => {
    switch (zone) {
      case 'Sports': return 'bg-orange-500';
      case 'Tech': return 'bg-blue-500';
      case 'Arts': return 'bg-purple-500';
      case 'Social': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getZoneBg = (zone: ZoneType) => {
    switch (zone) {
        case 'Sports': return 'bg-orange-50';
        case 'Tech': return 'bg-blue-50';
        case 'Arts': return 'bg-purple-50';
        case 'Social': return 'bg-yellow-50';
        default: return 'bg-gray-50';
      }
  };

  return (
    <div className="h-full w-full relative overflow-hidden bg-[#87CEEB] font-sans select-none group perspective-1000">
      
      {/* --- World Background Container --- */}
      {/* When a zone is active, we push the world back (scale down) and blur it for depth of field */}
      <div className={`
        absolute inset-0 transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)] will-change-transform
        ${activeZone ? 'scale-[0.85] blur-sm brightness-[0.8] rounded-[3rem] overflow-hidden border-4 border-white/20' : 'scale-100'}
      `}>
        
        {/* Sky Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#87CEEB] to-[#B9E6FF] pointer-events-none" />

        {/* Animated Clouds */}
        <div className="absolute top-10 left-10 animate-[float_8s_ease-in-out_infinite] opacity-80">
           <Cloud size={64} className="text-white fill-white drop-shadow-md" />
        </div>
        <div className="absolute top-20 right-32 animate-[float_12s_ease-in-out_infinite_reverse] opacity-60">
           <Cloud size={48} className="text-white fill-white drop-shadow-md" />
        </div>
        <div className="absolute bottom-32 left-1/4 animate-[float_15s_ease-in-out_infinite] opacity-40 delay-1000">
           <Cloud size={80} className="text-white fill-white drop-shadow-md" />
        </div>

        {/* Floating Land Masses Container */}
        <div className="relative w-full h-full">
            
            {/* Central Map Area */}
            <div className="absolute inset-0 flex items-center justify-center">
                <div className="relative w-[800px] h-[600px]">
                    
                    {/* The Winding Path (SVG) */}
                    <svg className="absolute inset-0 w-full h-full pointer-events-none z-0 drop-shadow-sm" viewBox="0 0 800 600" fill="none">
                        <path 
                            d="M 400 500 C 200 500, 150 350, 200 200 C 250 50, 550 50, 600 200 C 650 350, 600 500, 400 500" 
                            stroke="#D4A373" 
                            strokeWidth="40" 
                            strokeLinecap="round"
                        />
                        <path 
                            d="M 400 500 C 200 500, 150 350, 200 200 C 250 50, 550 50, 600 200 C 650 350, 600 500, 400 500" 
                            stroke="#FAE1DD" 
                            strokeWidth="30" 
                            strokeLinecap="round"
                            strokeDasharray="20 20"
                        />
                    </svg>

                    {/* ZONE 1: Social Village (Bottom Center) */}
                    <div className="absolute bottom-[10%] left-1/2 -translate-x-1/2 z-20">
                        <MapNode 
                            title="Student Union"
                            count={rooms.filter(r => r.category === 'Social').length}
                            color="bg-yellow-400"
                            shadowColor="bg-yellow-600"
                            icon={<Coffee size={32} className="text-yellow-900" />}
                            isActive={activeZone === 'Social'}
                            onClick={() => setActiveZone('Social')}
                            delay={0}
                        />
                    </div>

                    {/* ZONE 2: Sports Arena (Top Left) */}
                    <div className="absolute top-[20%] left-[15%] z-20">
                        <MapNode 
                            title="The Arena"
                            count={rooms.filter(r => r.category === 'Sports').length}
                            color="bg-orange-500"
                            shadowColor="bg-orange-700"
                            icon={<Trophy size={32} className="text-white" />}
                            isActive={activeZone === 'Sports'}
                            onClick={() => setActiveZone('Sports')}
                            delay={100}
                        />
                    </div>

                    {/* ZONE 3: Tech Valley (Top Right) */}
                    <div className="absolute top-[20%] right-[15%] z-20">
                        <MapNode 
                            title="Tech Valley"
                            count={rooms.filter(r => r.category === 'Tech').length}
                            color="bg-blue-500"
                            shadowColor="bg-blue-700"
                            icon={<Cpu size={32} className="text-white" />}
                            isActive={activeZone === 'Tech'}
                            onClick={() => setActiveZone('Tech')}
                            delay={200}
                        />
                    </div>

                    {/* ZONE 4: Arts District (Center) */}
                    <div className="absolute top-[45%] left-[50%] -translate-x-1/2 -translate-y-1/2 z-30">
                        <MapNode 
                            title="Arts District"
                            count={rooms.filter(r => r.category === 'Arts').length}
                            color="bg-purple-500"
                            shadowColor="bg-purple-700"
                            icon={<Palette size={32} className="text-white" />}
                            isActive={activeZone === 'Arts'}
                            onClick={() => setActiveZone('Arts')}
                            delay={300}
                            isCenter
                        />
                    </div>

                    {/* Decor Elements (Trees, etc) */}
                    <DecorTree top="30%" left="35%" delay={500} />
                    <DecorTree top="60%" left="20%" delay={700} />
                    <DecorTree top="25%" right="30%" delay={900} />
                    <DecorTree top="65%" right="25%" delay={1100} />
                </div>
            </div>
        </div>

        {/* Header UI (Hidden when zoomed in) */}
        <div className={`absolute top-8 left-8 transition-all duration-500 ${activeZone ? '-translate-y-32 opacity-0' : 'translate-y-0 opacity-100'}`}>
            <div className="bg-white/90 backdrop-blur-md p-4 rounded-3xl shadow-[0_8px_30px_rgba(0,0,0,0.1)] border-4 border-white transform -rotate-1">
                <h1 className="text-3xl font-extrabold text-gray-900 flex items-center gap-3">
                <div className="p-2 bg-green-500 rounded-xl text-white shadow-sm">
                    <MapIcon size={24} />
                </div>
                Campus Map
                </h1>
                <p className="text-gray-500 font-bold text-sm mt-1 ml-1">Choose a zone to explore</p>
            </div>
        </div>
      </div>

      {/* --- IMMERSIVE GRID OVERLAY --- */}
      {/* This replaces the side drawer with a full-screen 'Level View' */}
      {activeZone && (
        <div className="fixed inset-0 z-50 flex flex-col animate-in fade-in duration-300">
          
          {/* Backdrop Blur/Tint */}
          <div className="absolute inset-0 bg-white/60 backdrop-blur-xl" onClick={() => setActiveZone(null)} />

          <div className="relative w-full h-full flex flex-col p-6 md:p-12 max-w-[1600px] mx-auto">
             
             {/* Header Section */}
             <div className="flex items-start justify-between mb-8 animate-in slide-in-from-top-10 duration-500">
                <div className="flex items-center gap-6">
                    <button 
                        onClick={() => setActiveZone(null)}
                        className="w-14 h-14 rounded-full bg-white border-2 border-gray-200 shadow-lg flex items-center justify-center hover:scale-110 transition-transform group"
                    >
                        <ArrowLeft size={28} className="text-gray-400 group-hover:text-gray-800" strokeWidth={3} />
                    </button>
                    
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                            <span className={`px-4 py-1.5 rounded-full text-sm font-black uppercase tracking-wider text-white shadow-sm ${getZoneColor(activeZone)}`}>
                                Zone {activeZone}
                            </span>
                            <span className="px-3 py-1.5 rounded-full bg-gray-900/5 text-gray-500 font-bold text-xs">
                                {displayedRooms.length} Active Rooms
                            </span>
                        </div>
                        <h1 className="text-5xl md:text-6xl font-black text-gray-900 tracking-tight drop-shadow-sm">
                            {activeZone === 'Social' ? 'Student Union' : 
                            activeZone === 'Tech' ? 'Tech Valley' :
                            activeZone === 'Arts' ? 'Arts District' : 'The Arena'}
                        </h1>
                    </div>
                </div>

                <div className="hidden md:block">
                    <button 
                        onClick={() => setActiveZone(null)}
                        className="p-4 rounded-2xl bg-white hover:bg-gray-50 text-gray-400 hover:text-red-500 transition-colors"
                    >
                        <X size={32} strokeWidth={3} />
                    </button>
                </div>
             </div>

             {/* Scrollable Grid Area */}
             <div className="flex-1 overflow-y-auto custom-scrollbar -mr-4 pr-4 pb-20">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-in zoom-in-95 duration-500 delay-75">
                    
                    {/* Create Room Card (First Item) */}
                    <button 
                        onClick={onCreateRoom}
                        className="min-h-[320px] rounded-[2.5rem] border-4 border-dashed border-gray-300 hover:border-green-400 bg-white/50 hover:bg-green-50/50 transition-all group flex flex-col items-center justify-center gap-4"
                    >
                        <div className="w-20 h-20 rounded-full bg-white shadow-xl flex items-center justify-center group-hover:scale-110 group-hover:rotate-90 transition-all duration-500">
                            <Plus size={40} className="text-green-500" strokeWidth={4} />
                        </div>
                        <div className="text-center">
                            <h3 className="text-xl font-black text-gray-800 group-hover:text-green-700">Create Room</h3>
                            <p className="text-gray-400 font-medium">Start a new topic</p>
                        </div>
                    </button>

                    {/* Room Cards */}
                    {displayedRooms.map((room, idx) => (
                        <div key={room.id} style={{ animationDelay: `${idx * 50}ms` }} className="animate-in slide-in-from-bottom-4 fill-mode-backwards duration-500">
                            <div className="h-full transform transition-all duration-300 hover:-translate-y-2 hover:shadow-xl rounded-[2.5rem]">
                                <RoomCard room={room} onClick={onRoomSelect} />
                            </div>
                        </div>
                    ))}
                </div>
             </div>
          </div>
        </div>
      )}

    </div>
  );
};

// --- Helper Components ---

interface MapNodeProps {
    title: string;
    count: number;
    color: string;
    shadowColor: string;
    icon: React.ReactNode;
    isActive: boolean;
    isCenter?: boolean;
    onClick: () => void;
    delay: number;
}

const MapNode: React.FC<MapNodeProps> = ({ title, count, color, shadowColor, icon, isActive, isCenter, onClick, delay }) => {
    return (
        <div 
            className="group relative cursor-pointer"
            style={{ animation: `float 6s ease-in-out infinite ${delay}ms` }}
            onClick={(e) => { e.stopPropagation(); onClick(); }}
        >
            {/* The "Island" Base */}
            <div className={`
                relative flex flex-col items-center transition-transform duration-500 ease-out
                ${isActive ? 'scale-125 -translate-y-4' : 'group-hover:-translate-y-2 group-hover:scale-105'}
            `}>
                
                {/* 3D Block Button */}
                <div className="relative">
                    {/* Shadow/Side of the block */}
                    <div className={`absolute top-2 left-0 w-full h-full rounded-[2rem] ${shadowColor} translate-y-2 translate-x-0 rounded-b-[2.5rem]`}></div>
                    
                    {/* Top Face */}
                    <div className={`
                        relative w-40 h-40 rounded-[2rem] ${color} border-4 border-white/20 shadow-[inset_0_4px_20px_rgba(255,255,255,0.3)]
                        flex flex-col items-center justify-center gap-2 transition-transform active:translate-y-2
                    `}>
                        <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm shadow-inner text-white">
                            {icon}
                        </div>
                        <div className="text-center">
                            <h3 className="text-white font-black text-lg leading-tight drop-shadow-md">{title}</h3>
                            <span className="inline-block mt-1 px-2 py-0.5 bg-black/10 rounded-lg text-white/90 text-xs font-bold">
                                {count} Rooms
                            </span>
                        </div>
                    </div>

                    {/* Notification Badge */}
                    {count > 5 && (
                        <div className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 border-4 border-white rounded-full flex items-center justify-center text-white text-xs font-bold animate-bounce">
                            !
                        </div>
                    )}
                </div>

                {/* Ground Shadow */}
                <div className="absolute -bottom-10 w-32 h-8 bg-black/10 rounded-[100%] blur-md transition-all group-hover:w-28 group-hover:blur-lg"></div>
            </div>
        </div>
    );
}

const DecorTree = ({ top, left, right, delay }: { top: string; left?: string; right?: string; delay: number }) => (
    <div 
        className="absolute z-10 pointer-events-none"
        style={{ top, left, right, animation: `popIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) ${delay}ms backwards` }}
    >
        <div className="relative group">
             {/* Tree Top */}
             <div className="w-8 h-10 bg-green-500 rounded-full border-b-4 border-green-700 relative z-10 animate-[sway_3s_ease-in-out_infinite_alternate] origin-bottom"></div>
             {/* Tree Trunk */}
             <div className="w-2 h-4 bg-amber-700 mx-auto -mt-1 rounded-b-md"></div>
             {/* Shadow */}
             <div className="w-8 h-2 bg-black/10 rounded-full blur-[2px] mx-auto -mt-1"></div>
        </div>
    </div>
);

export default Dashboard;

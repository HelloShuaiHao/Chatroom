
import React, { useState, useMemo } from 'react';
import { Search, Users, ArrowUpRight, Calendar, Zap } from 'lucide-react';
import { Club } from '../types';
import { ClubsNavigationPill } from './ui/clubs-navigation-pill';

interface ClubsProps {
  clubs: Club[];
  onClubClick: (club: Club) => void;
  onCreateClick: () => void;
}

const Clubs: React.FC<ClubsProps> = ({ clubs, onClubClick, onCreateClick }) => {
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Extract unique categories from clubs
  const categories = useMemo(() => {
    const uniqueCategories = Array.from(new Set(clubs.map(club => club.category)));
    return [
      { label: 'All Clubs', id: 'all' },
      ...uniqueCategories.map(cat => ({ label: cat, id: cat.toLowerCase() }))
    ];
  }, [clubs]);

  // Filter clubs based on category and search
  const filteredClubs = useMemo(() => {
    return clubs.filter(club => {
      const matchesCategory = activeCategory === 'all' || club.category.toLowerCase() === activeCategory;
      const matchesSearch = searchQuery === '' ||
        club.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        club.description.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [clubs, activeCategory, searchQuery]);

  return (
    <div className="h-full overflow-y-auto px-8 py-6 animate-in fade-in duration-300 bg-[#F9FAFB]">
      {/* Compact Header with Navigation Pill */}
      <div className="flex items-center justify-between mb-6">
        <ClubsNavigationPill
          items={categories}
          activeItem={activeCategory}
          onItemChange={setActiveCategory}
        />
        <div className="relative group">
           <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors" />
           <input
             type="text"
             placeholder="Find a community..."
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="pl-10 pr-4 py-3 rounded-2xl bg-white border border-gray-100 shadow-sm focus:shadow-md focus:border-green-200 focus:ring-4 focus:ring-green-50 outline-none text-sm w-72 transition-all duration-300"
           />
        </div>
      </div>

      {/* Featured Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
        {filteredClubs.map(club => (
          <div 
            key={club.id} 
            onClick={() => onClubClick(club)}
            className="relative h-72 rounded-[2.5rem] overflow-hidden group cursor-pointer shadow-sm hover:shadow-2xl hover:shadow-green-900/10 transition-all duration-500"
          >
            {/* Background Image with Zoom Effect */}
            <img 
              src={club.image} 
              alt={club.name} 
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
            />
            
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent opacity-80 group-hover:opacity-90 transition-opacity duration-500" />
            
            {/* Content Container */}
            <div className="absolute inset-0 p-8 flex flex-col justify-between">
              
              {/* Top Badges */}
              <div className="flex justify-between items-start translate-y-[-10px] opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500 delay-75">
                 <span className="px-3 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-xs font-bold border border-white/10">
                    {club.category}
                 </span>
                 {club.nextMeetup && (
                   <span className="px-3 py-1 rounded-full bg-green-500/80 backdrop-blur-md text-white text-xs font-bold flex items-center gap-1">
                     <Calendar size={12} /> {club.nextMeetup}
                   </span>
                 )}
              </div>

              {/* Bottom Info */}
              <div>
                <h3 className="text-3xl font-bold text-white mb-2 leading-tight group-hover:text-green-300 transition-colors duration-300">
                  {club.name}
                </h3>
                <p className="text-gray-300 text-sm mb-4 line-clamp-2 group-hover:text-white transition-colors duration-300">
                  {club.description}
                </p>
                
                {/* Footer Metadata */}
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <div className="flex -space-x-2">
                         {[1,2,3].map(i => (
                           <div key={i} className="w-8 h-8 rounded-full border-2 border-black/50 bg-gray-800 flex items-center justify-center text-[10px] text-white">
                             <Users size={12} />
                           </div>
                         ))}
                      </div>
                      <span className="text-white/80 text-xs font-medium pl-1">{club.members} members</span>
                   </div>

                   <button className="w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white group-hover:bg-green-500 group-hover:border-green-500 group-hover:rotate-45 transition-all duration-300">
                      <ArrowUpRight size={24} />
                   </button>
                </div>
              </div>
            </div>
          </div>
        ))}
        
        {/* Create Club Card - Futuristic Design */}
        <div 
          onClick={onCreateClick}
          className="relative h-72 rounded-[2.5rem] overflow-hidden group cursor-pointer border-2 border-dashed border-gray-300 hover:border-green-400 bg-gray-50/50 hover:bg-green-50/30 transition-all duration-300 flex flex-col items-center justify-center text-center"
        >
           <div className="w-20 h-20 rounded-full bg-white shadow-lg flex items-center justify-center text-gray-300 group-hover:text-green-500 group-hover:scale-110 transition-all duration-500 mb-6">
             <Zap size={32} className="fill-current" />
           </div>
           <h3 className="text-2xl font-bold text-gray-400 group-hover:text-gray-800 transition-colors">Start a Movement</h3>
           <p className="text-gray-400 text-sm mt-2 group-hover:text-green-600 transition-colors">Create your own club</p>
        </div>
      </div>
    </div>
  );
};

export default Clubs;

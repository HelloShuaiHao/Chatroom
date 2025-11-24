
import React, { useState, useEffect, useRef } from 'react';
import { Club, Post, User } from '../types';
import { ArrowLeft, MessageCircle, Users, Calendar, Pin, ThumbsUp, Share2, MessageSquare, PenLine, X, Image as ImageIcon, Send, Hash, Plus } from 'lucide-react';
import { ClubsNavigationPill } from './ui/clubs-navigation-pill';

const PostCard: React.FC<{ post: Post; isPinned?: boolean }> = ({ post, isPinned }) => (
  <div className={`bg-white rounded-[2rem] p-6 shadow-sm border transition-all hover:shadow-md ${isPinned ? 'border-green-100 bg-green-50/30' : 'border-gray-100'}`}>
    <div className="flex items-start gap-4">
      <img src={post.authorAvatar} alt={post.authorName} className="w-12 h-12 rounded-full bg-gray-100 border-2 border-white shadow-sm" />
      <div className="flex-1">
        <div className="flex items-center justify-between mb-1">
          <div>
            <span className="font-bold text-gray-900 mr-2 text-lg">{post.authorName}</span>
            <span className="text-xs text-gray-400 font-medium">{new Date(post.timestamp).toLocaleDateString()}</span>
          </div>
          {isPinned && <Pin size={18} className="text-green-600 fill-green-600 rotate-45" />}
        </div>
        
        <h4 className="text-xl font-bold text-gray-800 mb-2 leading-tight">{post.title}</h4>
        <p className="text-gray-600 text-base leading-relaxed mb-4">
          {post.content}
        </p>
        
        {post.image && (
            <div className="mb-4 rounded-2xl overflow-hidden shadow-sm border border-gray-100">
                <img src={post.image} alt="Post content" className="w-full h-64 object-cover hover:scale-105 transition-transform duration-500" />
            </div>
        )}

        <div className="flex items-center gap-6 pt-2">
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-green-50 text-gray-400 hover:text-green-600 transition-colors font-bold text-sm">
            <ThumbsUp size={18} />
            {post.likes}
          </button>
          <button className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors font-bold text-sm">
            <MessageSquare size={18} />
            {post.comments.length}
          </button>
          <button className="ml-auto p-2 rounded-full hover:bg-gray-100 text-gray-300 hover:text-gray-600 transition-colors">
            <Share2 size={18} />
          </button>
        </div>
      </div>
    </div>
  </div>
);

interface ClubDetailProps {
  club: Club;
  currentUser: User;
  onBack: () => void;
  onEnterChat: (club: Club) => void;
}

const ClubDetail: React.FC<ClubDetailProps> = ({ club, currentUser, onBack, onEnterChat }) => {
  const [activeTab, setActiveTab] = useState<'board' | 'events' | 'members'>('board');
  const [posts, setPosts] = useState<Post[]>(club.posts || []);
  const [showPostModal, setShowPostModal] = useState(false);
  const [showHeader, setShowHeader] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Form State
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');

  // Tab navigation items
  const tabItems = [
    { label: 'Board', id: 'board' },
    { label: 'Events', id: 'events' },
    { label: 'Members', id: 'members' }
  ];

  // Auto-hide header on scroll
  useEffect(() => {
    const handleScroll = () => {
      const container = scrollContainerRef.current;
      if (!container) return;

      const currentScrollY = container.scrollTop;

      if (currentScrollY < 20) {
        // At the top, always show header
        setShowHeader(true);
      } else if (currentScrollY > lastScrollY && currentScrollY > 100) {
        // Scrolling down & past threshold, hide header
        setShowHeader(false);
      } else if (currentScrollY < lastScrollY - 5) {
        // Scrolling up, show header
        setShowHeader(true);
      }

      setLastScrollY(currentScrollY);
    };

    const container = scrollContainerRef.current;
    if (container) {
      container.addEventListener('scroll', handleScroll, { passive: true });
      return () => container.removeEventListener('scroll', handleScroll);
    }
  }, [lastScrollY]);

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const newPost: Post = {
      id: `p-${Date.now()}`,
      authorId: currentUser.id,
      authorName: currentUser.username,
      authorAvatar: currentUser.avatar,
      title: newPostTitle,
      content: newPostContent,
      likes: 0,
      comments: [],
      timestamp: Date.now(),
      type: 'discussion'
    };

    setPosts([newPost, ...posts]);
    setNewPostTitle('');
    setNewPostContent('');
    setShowPostModal(false);
  };

  return (
    <div className="h-full flex flex-col bg-[#F9FAFB] overflow-hidden animate-in slide-in-from-right duration-300 relative">

      {/* Scrollable Container */}
      <div ref={scrollContainerRef} className="h-full overflow-y-auto custom-scrollbar">

        {/* Sticky Header Section */}
        <div
          className="sticky top-0 z-40 transition-transform duration-300 ease-in-out bg-[#F9FAFB]"
          style={{
            transform: showHeader ? 'translateY(0)' : 'translateY(-100%)'
          }}
        >
          {/* Compact Hero Section */}
          <div className="relative h-48">
            <img src={club.image} className="w-full h-full object-cover" alt={club.name} />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

            <div className="absolute top-4 left-4 z-10">
              <button
                onClick={onBack}
                className="w-12 h-12 flex items-center justify-center rounded-full bg-white/90 hover:bg-white text-gray-800 backdrop-blur-md transition-all border border-gray-200 shadow-lg hover:shadow-xl hover:scale-110"
              >
                <ArrowLeft size={20} strokeWidth={2.5} />
              </button>
            </div>

            <div className="absolute bottom-0 left-0 right-0 px-6 py-4 text-white">
              <div className="flex items-end justify-between">
                <div>
                  <h1 className="text-3xl font-bold mb-2 tracking-tight drop-shadow-md">{club.name}</h1>
                  <div className="flex items-center gap-4 text-xs font-semibold text-gray-200">
                    <div className="flex items-center gap-1.5">
                      <Users size={14} className="text-green-400" />
                      {club.members} Members
                    </div>
                    {club.nextMeetup && (
                      <div className="flex items-center gap-1.5">
                        <Calendar size={14} className="text-yellow-400" />
                        {club.nextMeetup}
                      </div>
                    )}
                  </div>
                </div>

                <button
                  onClick={() => onEnterChat(club)}
                  className="px-5 py-2.5 bg-white text-gray-900 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all flex items-center gap-2 transform hover:scale-105 text-sm"
                >
                  <MessageCircle size={18} className="fill-green-500 text-green-500" />
                  Chat
                </button>
              </div>
            </div>
          </div>

          {/* Compact Navigation with Pill */}
          <div className="px-6 py-4 bg-white/95 backdrop-blur-md shadow-sm border-b border-gray-200">
            <ClubsNavigationPill
              items={tabItems}
              activeItem={activeTab}
              onItemChange={(id) => setActiveTab(id as 'board' | 'events' | 'members')}
            />
          </div>
        </div>

        {/* Floating Back Button - Shows when header is hidden */}
        <div
          className="fixed top-4 left-4 z-50 transition-all duration-300 ease-in-out"
          style={{
            opacity: showHeader ? 0 : 1,
            pointerEvents: showHeader ? 'none' : 'auto',
            transform: showHeader ? 'scale(0.8)' : 'scale(1)'
          }}
        >
          <button
            onClick={onBack}
            className="w-12 h-12 flex items-center justify-center rounded-full bg-white text-gray-800 backdrop-blur-md transition-all border border-gray-200 shadow-xl hover:shadow-2xl hover:scale-110"
          >
            <ArrowLeft size={20} strokeWidth={2.5} />
          </button>
        </div>

        {/* Floating Compact Navigation Pill - Shows when header is hidden */}
        <div
          className="fixed top-4 right-4 z-50 transition-all duration-300 ease-in-out"
          style={{
            opacity: showHeader ? 0 : 1,
            pointerEvents: showHeader ? 'none' : 'auto',
            transform: showHeader ? 'translateY(-20px) scale(0.9)' : 'translateY(0) scale(1)'
          }}
        >
          <div className="bg-white backdrop-blur-md rounded-full px-3 py-2 shadow-xl border border-gray-200">
            <ClubsNavigationPill
              items={tabItems}
              activeItem={activeTab}
              onItemChange={(id) => setActiveTab(id as 'board' | 'events' | 'members')}
            />
          </div>
        </div>

        {/* Content Area */}
        <div className="bg-[#F2F4F7] min-h-screen p-8">
          <div className="max-w-4xl mx-auto space-y-8">

          {/* Pinned / Announcements */}
          {activeTab === 'board' && (
            <>
              {/* Pinned Section */}
              {posts.some(p => p.isPinned) && (
                 <div className="space-y-4">
                    <h3 className="flex items-center gap-2 text-xs font-black text-gray-400 uppercase tracking-wider ml-2">
                       <Pin size={14} className="text-green-500" /> Pinned & Announcements
                    </h3>
                    {posts.filter(p => p.isPinned).map(post => (
                    <PostCard key={post.id} post={post} isPinned />
                    ))}
                </div>
              )}

              <div className="space-y-6 pb-20">
                <div className="flex items-center justify-between ml-2 mt-8">
                   <h3 className="text-xs font-black text-gray-400 uppercase tracking-wider">Discussion Board</h3>
                </div>

                {/* --- NEW PROMINENT COMPOSE CARD --- */}
                <div 
                    onClick={() => setShowPostModal(true)}
                    className="bg-white rounded-[2.5rem] p-6 shadow-sm border-2 border-white hover:border-green-300 hover:shadow-[0_10px_40px_-10px_rgba(16,185,129,0.2)] transition-all duration-300 cursor-pointer group transform hover:-translate-y-1"
                >
                    <div className="flex items-center gap-5">
                        <div className="relative">
                            <img src={currentUser.avatar} alt="Me" className="w-16 h-16 rounded-full bg-gray-100 border-4 border-white shadow-md" />
                            <div className="absolute bottom-0 right-0 w-5 h-5 bg-green-500 border-2 border-white rounded-full"></div>
                        </div>
                        
                        <div className="flex-1 bg-gray-50 rounded-[1.5rem] h-16 px-6 flex items-center text-gray-400 font-medium text-lg group-hover:bg-white group-hover:shadow-inner transition-all border border-transparent group-hover:border-gray-100">
                            <span>Start a discussion...</span>
                        </div>

                        <button className="w-14 h-14 rounded-[1.5rem] bg-gray-900 text-white flex items-center justify-center shadow-lg group-hover:bg-green-500 group-hover:scale-110 group-hover:rotate-90 transition-all duration-300">
                            <Plus size={32} strokeWidth={3} />
                        </button>
                    </div>

                    <div className="flex items-center gap-3 mt-4 pl-[5.5rem]">
                        <button className="px-4 py-2 rounded-xl bg-blue-50 text-blue-600 hover:bg-blue-100 font-bold text-sm flex items-center gap-2 transition-colors">
                            <ImageIcon size={18} /> Photo
                        </button>
                        <button className="px-4 py-2 rounded-xl bg-purple-50 text-purple-600 hover:bg-purple-100 font-bold text-sm flex items-center gap-2 transition-colors">
                            <Hash size={18} /> Topic
                        </button>
                        <button className="px-4 py-2 rounded-xl bg-orange-50 text-orange-600 hover:bg-orange-100 font-bold text-sm flex items-center gap-2 transition-colors">
                            <Calendar size={18} /> Event
                        </button>
                    </div>
                </div>
                {/* ---------------------------------- */}
                
                {posts.filter(p => !p.isPinned).map(post => (
                  <PostCard key={post.id} post={post} />
                ))}
                
                {posts.filter(p => !p.isPinned).length === 0 && (
                    <div className="text-center py-16 text-gray-400 bg-white/50 rounded-[2.5rem] border-4 border-dashed border-gray-200/50">
                        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <MessageSquare size={32} className="text-gray-300" />
                        </div>
                        <p className="text-lg font-bold text-gray-500">Quiet in here...</p>
                        <p className="text-sm font-medium">Be the first to start a discussion!</p>
                    </div>
                 )}
              </div>
            </>
          )}
          
          {activeTab === 'events' && (
             <div className="text-center py-32 text-gray-400">
               <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <Calendar size={40} className="text-gray-300" />
               </div>
               <p className="text-2xl font-bold text-gray-700">Upcoming Events</p>
               <p className="font-medium mt-2">Check back later for the schedule.</p>
             </div>
          )}

          {activeTab === 'members' && (
             <div className="text-center py-32 text-gray-400">
               <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                  <Users size={40} className="text-gray-300" />
               </div>
               <p className="text-2xl font-bold text-gray-700">Member List</p>
               <p className="font-medium mt-2">Only members can view the full roster.</p>
             </div>
          )}
          </div>
        </div>

      </div>

      {/* Create Post Modal Overlay */}
      {showPostModal && (
        <div className="absolute inset-0 z-50 flex items-end sm:items-center justify-center p-4">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm animate-in fade-in duration-200"
            onClick={() => setShowPostModal(false)}
          />

          {/* Modal Content */}
          <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl transform transition-all animate-in slide-in-from-bottom-10 sm:zoom-in-95 duration-300 relative overflow-hidden flex flex-col max-h-[90%] border-8 border-white/20 bg-clip-padding">
             <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-white">
                <h3 className="text-2xl font-black text-gray-900 tracking-tight">Create Post</h3>
                <button onClick={() => setShowPostModal(false)} className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-400 hover:text-gray-600">
                  <X size={24} strokeWidth={3} />
                </button>
             </div>

             <form onSubmit={handleCreatePost} className="p-8 space-y-6 overflow-y-auto bg-white h-full">
                <div className="flex gap-6">
                   <div className="shrink-0">
                       <img src={currentUser.avatar} className="w-16 h-16 rounded-full border-4 border-gray-50 shadow-sm" alt="" />
                   </div>
                   <div className="flex-1 space-y-4">
                      <input 
                        type="text"
                        value={newPostTitle}
                        onChange={e => setNewPostTitle(e.target.value)}
                        placeholder="Give your post a catchy title..."
                        className="w-full text-2xl font-bold placeholder-gray-300 border-none focus:ring-0 p-0 bg-transparent text-gray-900"
                        autoFocus
                      />
                      <textarea 
                        value={newPostContent}
                        onChange={e => setNewPostContent(e.target.value)}
                        placeholder="Share your thoughts, questions, or ideas..."
                        className="w-full min-h-[200px] resize-none text-lg text-gray-600 placeholder-gray-300 border-none focus:ring-0 p-0 bg-transparent leading-relaxed font-medium"
                      />
                   </div>
                </div>

                <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                   <div className="flex gap-2">
                      <button type="button" className="p-3 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-2xl transition-colors">
                        <ImageIcon size={24} />
                      </button>
                      <button type="button" className="p-3 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-2xl transition-colors">
                        <Hash size={24} />
                      </button>
                      <button type="button" className="p-3 text-gray-400 hover:text-orange-600 hover:bg-orange-50 rounded-2xl transition-colors">
                        <Calendar size={24} />
                      </button>
                   </div>
                   <button 
                     type="submit"
                     disabled={!newPostTitle.trim() || !newPostContent.trim()}
                     className={`px-8 py-4 rounded-2xl font-black text-lg flex items-center gap-3 transition-all shadow-xl
                       ${(!newPostTitle.trim() || !newPostContent.trim()) 
                         ? 'bg-gray-100 text-gray-300 cursor-not-allowed shadow-none'
                         : 'bg-green-500 text-white hover:bg-green-600 hover:scale-105 hover:-translate-y-1 hover:shadow-green-500/40'
                       }
                     `}
                   >
                     Post It <Send size={20} />
                   </button>
                </div>
             </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ClubDetail;

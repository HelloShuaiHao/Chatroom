
import React, { useState } from 'react';
import { X, Image as ImageIcon, Hash, Type } from 'lucide-react';

interface CreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: 'room' | 'club';
  onSubmit: (data: { name: string; description: string; category: string }) => void;
}

const CreateModal: React.FC<CreateModalProps> = ({ isOpen, onClose, type, onSubmit }) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({ name, description, category });
    setName('');
    setDescription('');
    setCategory('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal Content */}
      <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl transform transition-all animate-in zoom-in-95 slide-in-from-bottom-4 duration-300 relative overflow-hidden">
        
        <div className="px-8 py-6 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
          <h2 className="text-2xl font-bold text-gray-900">
            Create New {type === 'room' ? 'Room' : 'Club'}
          </h2>
          <button 
            onClick={onClose}
            className="p-2 rounded-full hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-8 space-y-6">
          
          {/* Name Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <Type size={14} className="text-green-500" />
              Name
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              placeholder={type === 'room' ? "e.g. Late Night Coding" : "e.g. AI Enthusiasts"}
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all font-medium"
            />
          </div>

          {/* Category Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1 flex items-center gap-2">
              <Hash size={14} className="text-blue-500" />
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all font-medium text-gray-600 appearance-none"
            >
              <option value="" disabled>Select a category</option>
              <option value="Social">Social</option>
              <option value="Academic">Academic</option>
              <option value="Sports">Sports</option>
              <option value="Arts">Arts</option>
              <option value="Tech">Technology</option>
            </select>
          </div>

          {/* Description Input */}
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="What is this community about?"
              className="w-full px-4 py-3 rounded-xl bg-gray-50 border border-gray-200 focus:border-green-500 focus:ring-2 focus:ring-green-100 outline-none transition-all resize-none font-medium"
            />
          </div>

          {/* Image Placeholder (Visual only for now) */}
          <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center justify-center text-gray-400 hover:bg-gray-50 hover:border-green-300 transition-colors cursor-pointer group">
            <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center mb-2 group-hover:bg-white group-hover:shadow-md transition-all">
               <ImageIcon size={20} className="group-hover:text-green-500 transition-colors" />
            </div>
            <span className="text-sm font-medium">Upload Cover Image (Optional)</span>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-gray-900 hover:bg-black text-white rounded-xl font-bold text-lg shadow-lg shadow-gray-200 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-200"
          >
            Create {type === 'room' ? 'Room' : 'Club'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateModal;

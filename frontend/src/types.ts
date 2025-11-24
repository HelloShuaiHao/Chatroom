
export enum RoomId {
  MUSIC = 'music',
  RUNNING = 'running',
  GAMING = 'gaming',
  SCHEDULE = 'schedule' // Special type for dashboard
}

export interface User {
  id: string;
  username: string;
  handle: string; // @handle
  studentId: string;
  avatar: string;
  email: string;
  isOnline: boolean;
  status?: string;
}

export interface Reaction {
  emoji: string;
  users: string[]; // Array of user IDs who reacted
  count: number;
}

export interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: number;
  type: 'text' | 'image' | 'emoji';
  isAi?: boolean;
  reactions?: Reaction[]; // Emoji reactions
  replyTo?: {
    id: string;
    senderName: string;
    content: string;
    type: 'text' | 'image';
  }; // Reply to another message
}

export interface Room {
  id: string;
  name: string;
  description: string;
  icon?: string; 
  color?: string; // CSS class for icon bg
  activeUsers: number;
  totalMembers: number;
  coverImage?: string;
  members?: User[]; // Preview members
  isSchedule?: boolean;
  isPrivate?: boolean; // New: for Direct Messages
  scheduleEvents?: { time: string; title: string; isLive?: boolean; category?: string; color?: string; location?: string }[];
  category?: string; // Added for filtering
}

export interface Comment {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  content: string;
  timestamp: number;
}

export interface Post {
  id: string;
  authorId: string;
  authorName: string;
  authorAvatar: string;
  title: string;
  content: string;
  likes: number;
  comments: Comment[];
  timestamp: number;
  isPinned?: boolean;
  image?: string;
  type: 'announcement' | 'discussion' | 'event';
}

export interface Club {
  id: string;
  name: string;
  members: number;
  description: string;
  image: string;
  category: string;
  tags: string[];
  nextMeetup?: string;
  posts?: Post[]; // Forum posts
}

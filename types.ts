export interface User {
  id: string;
  username: string;
  avatarUrl: string;
  status: 'online' | 'offline' | 'busy';
  email: string;
}

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  content: string;
  type: 'text' | 'image' | 'file' | 'video';
  fileUrl?: string;
  fileName?: string;
  status: 'sending' | 'delivered' | 'seen';
  createdAt: string;
}

export interface Conversation {
  id: string;
  name?: string;
  participants: User[];
  lastMessage?: Message;
  unreadCount: number;
  isGroup: boolean;
  typingUsers: string[]; // IDs of users currently typing
}

export interface Theme {
  id: string;
  name: string;
  colors: {
    primary: string;
    secondary: string;
    bg: string;
    surface: string;
    text: string;
  };
}

export enum CallStatus {
  IDLE = 'idle',
  CALLING = 'calling', // Outgoing
  INCOMING = 'incoming',
  CONNECTED = 'connected',
  ENDED = 'ended'
}

export interface CallState {
  status: CallStatus;
  caller: User | null;
  isVideo: boolean;
  isMuted: boolean;
  isCameraOff: boolean;
}
import { Theme, User } from './types';

export const THEMES: Theme[] = [
  {
    id: 'pastel-pink',
    name: 'Bannie Pink',
    colors: {
      primary: '#FF7EB3',
      secondary: '#FFB3D9',
      bg: '#FFF0F5',
      surface: '#FFFFFF',
      text: '#4A4A4A',
    },
  },
  {
    id: 'ocean-breeze',
    name: 'Ocean Breeze',
    colors: {
      primary: '#4FACFE',
      secondary: '#00F2FE',
      bg: '#E0F7FA',
      surface: '#FFFFFF',
      text: '#01579B',
    },
  },
  {
    id: 'lemon-zest',
    name: 'Lemon Zest',
    colors: {
      primary: '#FFD700',
      secondary: '#FFE57F',
      bg: '#FFFDE7',
      surface: '#FFFFFF',
      text: '#3E2723',
    },
  },
  {
    id: 'dark-neon',
    name: 'Cyber Night',
    colors: {
      primary: '#BB86FC',
      secondary: '#3700B3',
      bg: '#121212',
      surface: '#1E1E1E',
      text: '#E0E0E0',
    },
  },
];

export const MOCK_USERS: User[] = [
  { id: '1', username: 'Bannie', avatarUrl: 'https://picsum.photos/id/64/200/200', status: 'online', email: 'bannie@chat.com' },
  { id: '2', username: 'CoolCat', avatarUrl: 'https://picsum.photos/id/237/200/200', status: 'offline', email: 'cat@chat.com' },
  { id: '3', username: 'Doggo', avatarUrl: 'https://picsum.photos/id/1025/200/200', status: 'online', email: 'dog@chat.com' },
  { id: '4', username: 'SpaceMan', avatarUrl: 'https://picsum.photos/id/903/200/200', status: 'busy', email: 'space@chat.com' },
];

export const INITIAL_GREETING = "Welcome to BannieFed Chat! ✨ Start a conversation or make a new friend!";

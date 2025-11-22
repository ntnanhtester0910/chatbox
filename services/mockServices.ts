import { User, Message, Conversation } from '../types';
import { MOCK_USERS } from '../constants';

// Simulated latency
const delay = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class MockService {
  private currentUser: User | null = null;
  private messages: Record<string, Message[]> = {};
  private conversations: Conversation[] = [];
  
  // Event listeners
  private listeners: Record<string, Function[]> = {};

  constructor() {
    this.initMockData();
  }

  private initMockData() {
    // Setup initial conversations
    this.conversations = [
      {
        id: 'c1',
        participants: [MOCK_USERS[0], MOCK_USERS[1]],
        unreadCount: 2,
        isGroup: false,
        typingUsers: [],
        lastMessage: {
          id: 'm-init-1',
          conversationId: 'c1',
          senderId: MOCK_USERS[1].id,
          content: 'Hey! Are we still on for coding tonight?',
          type: 'text',
          status: 'delivered',
          createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        }
      },
      {
        id: 'c2',
        participants: [MOCK_USERS[0], MOCK_USERS[2], MOCK_USERS[3]],
        name: 'The Cool Squad 😎',
        unreadCount: 0,
        isGroup: true,
        typingUsers: [],
        lastMessage: {
          id: 'm-init-2',
          conversationId: 'c2',
          senderId: MOCK_USERS[3].id,
          content: 'I just deployed the new backend! 🚀',
          type: 'text',
          status: 'seen',
          createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
        }
      }
    ];

    this.messages['c1'] = [
      {
        id: 'm1',
        conversationId: 'c1',
        senderId: MOCK_USERS[0].id,
        content: 'Hi CoolCat! 👋',
        type: 'text',
        status: 'seen',
        createdAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
      },
      {
        id: 'm2',
        conversationId: 'c1',
        senderId: MOCK_USERS[1].id,
        content: 'Hey! Are we still on for coding tonight?',
        type: 'text',
        status: 'delivered',
        createdAt: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      }
    ];

    this.messages['c2'] = [
      {
        id: 'm3',
        conversationId: 'c2',
        senderId: MOCK_USERS[2].id,
        content: 'Who wants to see my new photo?',
        type: 'text',
        status: 'seen',
        createdAt: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      },
      {
        id: 'm4',
        conversationId: 'c2',
        senderId: MOCK_USERS[2].id,
        content: '',
        type: 'image',
        fileUrl: 'https://picsum.photos/id/237/400/300',
        status: 'seen',
        createdAt: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
      },
      {
        id: 'm5',
        conversationId: 'c2',
        senderId: MOCK_USERS[3].id,
        content: 'I just deployed the new backend! 🚀',
        type: 'text',
        status: 'seen',
        createdAt: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      }
    ];
  }

  // --- Auth ---
  async login(username: string): Promise<User> {
    await delay(800);
    const user = MOCK_USERS.find(u => u.username.toLowerCase() === username.toLowerCase()) || MOCK_USERS[0];
    this.currentUser = user;
    return user;
  }

  async logout() {
    this.currentUser = null;
  }

  // --- Realtime Simulation ---
  on(event: string, callback: Function) {
    if (!this.listeners[event]) this.listeners[event] = [];
    this.listeners[event].push(callback);
  }

  emit(event: string, data: any) {
    if (this.listeners[event]) {
      this.listeners[event].forEach(cb => cb(data));
    }
  }

  // --- Chat ---
  async getConversations(): Promise<Conversation[]> {
    await delay(300);
    return [...this.conversations];
  }

  async getMessages(conversationId: string): Promise<Message[]> {
    await delay(300);
    return this.messages[conversationId] || [];
  }

  async sendMessage(conversationId: string, content: string, type: 'text' | 'image' | 'file' = 'text', file?: File): Promise<Message> {
    if (!this.currentUser) throw new Error("Not logged in");

    let fileUrl = '';
    if (file) {
      // Fake upload
      fileUrl = URL.createObjectURL(file);
    }

    const newMessage: Message = {
      id: `m-${Date.now()}`,
      conversationId,
      senderId: this.currentUser.id,
      content,
      type,
      fileUrl,
      fileName: file?.name,
      status: 'sending',
      createdAt: new Date().toISOString(),
    };

    if (!this.messages[conversationId]) this.messages[conversationId] = [];
    this.messages[conversationId].push(newMessage);

    // Simulate network delay for "delivered"
    setTimeout(() => {
      newMessage.status = 'delivered';
      this.emit('message.update', newMessage);
      
      // Simulate auto-reply from bot in direct chat
      if (conversationId === 'c1' && type === 'text') {
        this.simulateReply(conversationId);
      }
    }, 600);

    return newMessage;
  }

  private simulateReply(conversationId: string) {
    setTimeout(() => {
      this.emit('typing.start', { conversationId, userId: MOCK_USERS[1].id });
      setTimeout(() => {
        const reply: Message = {
          id: `m-reply-${Date.now()}`,
          conversationId,
          senderId: MOCK_USERS[1].id,
          content: 'That sounds awesome! Count me in! 😸',
          type: 'text',
          status: 'delivered',
          createdAt: new Date().toISOString(),
        };
        if (!this.messages[conversationId]) this.messages[conversationId] = [];
        this.messages[conversationId].push(reply);
        
        this.emit('typing.stop', { conversationId, userId: MOCK_USERS[1].id });
        this.emit('message.receive', reply);
      }, 2000);
    }, 1000);
  }

  // --- Calling ---
  simulateIncomingCall(isVideo: boolean) {
    setTimeout(() => {
      this.emit('call.incoming', {
        caller: MOCK_USERS[1],
        isVideo
      });
    }, 5000); // 5 seconds after load
  }
}

export const mockService = new MockService();
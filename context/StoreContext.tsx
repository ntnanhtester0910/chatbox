import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User, Conversation, Message, Theme, CallState, CallStatus } from '../types';
import { THEMES, MOCK_USERS } from '../constants';
import { mockService } from '../services/mockServices';

interface State {
  currentUser: User | null;
  conversations: Conversation[];
  activeConversationId: string | null;
  messages: Record<string, Message[]>;
  theme: Theme;
  call: CallState;
  isLoading: boolean;
}

type Action =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_CONVERSATIONS'; payload: Conversation[] }
  | { type: 'SET_ACTIVE_CONVERSATION'; payload: string }
  | { type: 'SET_MESSAGES'; payload: { conversationId: string; messages: Message[] } }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'UPDATE_MESSAGE'; payload: Message }
  | { type: 'SET_THEME'; payload: Theme }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_CALL_STATUS'; payload: CallStatus }
  | { type: 'SET_CALL_INCOMING'; payload: { caller: User; isVideo: boolean } }
  | { type: 'TOGGLE_MUTE' }
  | { type: 'TOGGLE_CAMERA' }
  | { type: 'SET_TYPING'; payload: { conversationId: string; userId: string; isTyping: boolean } };

const initialState: State = {
  currentUser: null,
  conversations: [],
  activeConversationId: null,
  messages: {},
  theme: THEMES[0],
  call: {
    status: CallStatus.IDLE,
    caller: null,
    isVideo: false,
    isMuted: false,
    isCameraOff: false,
  },
  isLoading: false,
};

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'SET_USER': return { ...state, currentUser: action.payload };
    case 'SET_CONVERSATIONS': return { ...state, conversations: action.payload };
    case 'SET_ACTIVE_CONVERSATION': return { ...state, activeConversationId: action.payload };
    case 'SET_MESSAGES':
      return {
        ...state,
        messages: { ...state.messages, [action.payload.conversationId]: action.payload.messages }
      };
    case 'ADD_MESSAGE': {
      const { conversationId } = action.payload;
      const currentMessages = state.messages[conversationId] || [];
      return {
        ...state,
        messages: { ...state.messages, [conversationId]: [...currentMessages, action.payload] }
      };
    }
    case 'UPDATE_MESSAGE': {
      const { conversationId, id } = action.payload;
      const msgs = state.messages[conversationId]?.map(m => m.id === id ? action.payload : m) || [];
      return {
        ...state,
        messages: { ...state.messages, [conversationId]: msgs }
      };
    }
    case 'SET_THEME': return { ...state, theme: action.payload };
    case 'SET_LOADING': return { ...state, isLoading: action.payload };
    case 'SET_CALL_STATUS': 
      return { ...state, call: { ...state.call, status: action.payload } };
    case 'SET_CALL_INCOMING':
      return { ...state, call: { ...state.call, status: CallStatus.INCOMING, caller: action.payload.caller, isVideo: action.payload.isVideo } };
    case 'TOGGLE_MUTE': return { ...state, call: { ...state.call, isMuted: !state.call.isMuted } };
    case 'TOGGLE_CAMERA': return { ...state, call: { ...state.call, isCameraOff: !state.call.isCameraOff } };
    case 'SET_TYPING': {
      const convos = state.conversations.map(c => {
        if (c.id === action.payload.conversationId) {
          const isTyping = action.payload.isTyping;
          const userSet = new Set(c.typingUsers);
          if (isTyping) userSet.add(action.payload.userId);
          else userSet.delete(action.payload.userId);
          return { ...c, typingUsers: Array.from(userSet) };
        }
        return c;
      });
      return { ...state, conversations: convos };
    }
    default: return state;
  }
};

const StoreContext = createContext<{ state: State; dispatch: React.Dispatch<Action> } | undefined>(undefined);

export const StoreProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(reducer, initialState);

  // Apply theme to CSS variables
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--color-primary', state.theme.colors.primary);
    root.style.setProperty('--color-secondary', state.theme.colors.secondary);
    root.style.setProperty('--color-bg', state.theme.colors.bg);
    root.style.setProperty('--color-surface', state.theme.colors.surface);
    root.style.setProperty('--color-text', state.theme.colors.text);
  }, [state.theme]);

  // Global listeners
  useEffect(() => {
    mockService.on('message.receive', (msg: Message) => {
      dispatch({ type: 'ADD_MESSAGE', payload: msg });
    });
    mockService.on('message.update', (msg: Message) => {
      dispatch({ type: 'UPDATE_MESSAGE', payload: msg });
    });
    mockService.on('typing.start', (data: any) => {
      dispatch({ type: 'SET_TYPING', payload: { ...data, isTyping: true } });
    });
    mockService.on('typing.stop', (data: any) => {
      dispatch({ type: 'SET_TYPING', payload: { ...data, isTyping: false } });
    });
    mockService.on('call.incoming', (data: any) => {
        if (state.currentUser && state.call.status === CallStatus.IDLE) {
            dispatch({ type: 'SET_CALL_INCOMING', payload: data });
        }
    });
  }, [state.currentUser, state.call.status]);

  return (
    <StoreContext.Provider value={{ state, dispatch }}>
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used within StoreProvider");
  return context;
};
import React, { useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { mockService } from '../services/mockServices';
import Avatar from './Avatar';
import { User } from '../types';

interface Props {
    onSelect: () => void; // For mobile to close sidebar
}

const ConversationList: React.FC<Props> = ({ onSelect }) => {
  const { state, dispatch } = useStore();

  useEffect(() => {
    const loadConversations = async () => {
        const convos = await mockService.getConversations();
        dispatch({ type: 'SET_CONVERSATIONS', payload: convos });
    };
    loadConversations();
  }, [dispatch]);

  const getOtherUser = (users: User[]): User | undefined => {
      return users.find(u => u.id !== state.currentUser?.id) || users[0];
  };

  const handleSelect = (id: string) => {
      dispatch({ type: 'SET_ACTIVE_CONVERSATION', payload: id });
      onSelect();
  }

  return (
    <div className="flex-1 overflow-y-auto p-2 space-y-2">
      {state.conversations.map(conv => {
          const otherUser = getOtherUser(conv.participants);
          const isActive = state.activeConversationId === conv.id;
          const isTyping = conv.typingUsers.some(uid => uid !== state.currentUser?.id);

          return (
            <div 
              key={conv.id}
              onClick={() => handleSelect(conv.id)}
              className={`
                flex items-center p-3 rounded-2xl cursor-pointer transition-all duration-200
                ${isActive ? 'bg-white shadow-md scale-[1.02]' : 'hover:bg-white/60 hover:shadow-sm'}
              `}
            >
              <div className="relative">
                {conv.isGroup ? (
                    <div className="w-12 h-12 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-500 font-bold border-2 border-white">
                        {conv.name?.[0] || 'G'}
                    </div>
                ) : (
                    <Avatar user={otherUser} size="lg" />
                )}
                {conv.unreadCount > 0 && !isActive && (
                    <div className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full border-2 border-white animate-bounce-short">
                        {conv.unreadCount}
                    </div>
                )}
              </div>
              
              <div className="ml-3 flex-1 min-w-0">
                <div className="flex justify-between items-baseline">
                    <h3 className="font-bold text-gray-800 truncate">
                        {conv.isGroup ? conv.name : otherUser?.username}
                    </h3>
                    {conv.lastMessage && (
                        <span className="text-[10px] text-gray-400">
                            {new Date(conv.lastMessage.createdAt).toLocaleTimeString([], { hour: '2-digit', minute:'2-digit' })}
                        </span>
                    )}
                </div>
                
                <p className="text-sm text-gray-500 truncate h-5">
                    {isTyping ? (
                        <span className="text-primary italic animate-pulse">typing...</span>
                    ) : (
                        <span>
                            {conv.lastMessage?.senderId === state.currentUser?.id && 'You: '}
                            {conv.lastMessage?.type === 'image' ? 'Sent a photo 📷' : conv.lastMessage?.content}
                        </span>
                    )}
                </p>
              </div>
            </div>
          );
      })}
    </div>
  );
};

export default ConversationList;
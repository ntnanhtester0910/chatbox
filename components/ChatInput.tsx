import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../context/StoreContext';
import { mockService } from '../services/mockServices';

const ChatInput: React.FC = () => {
  const { state } = useStore();
  const [content, setContent] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeConversationId = state.activeConversationId;

  const handleSend = async () => {
    if ((!content.trim()) || !activeConversationId) return;
    
    await mockService.sendMessage(activeConversationId, content, 'text');
    setContent('');
    setIsTyping(false);
    if(typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    mockService.emit('typing.stop', { conversationId: activeConversationId, userId: state.currentUser?.id });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    setContent(e.target.value);
    
    if (!activeConversationId) return;

    if (!isTyping) {
      setIsTyping(true);
      mockService.emit('typing.start', { conversationId: activeConversationId, userId: state.currentUser?.id });
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    
    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      mockService.emit('typing.stop', { conversationId: activeConversationId, userId: state.currentUser?.id });
    }, 2000);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0] && activeConversationId) {
       const file = e.target.files[0];
       const type = file.type.startsWith('image/') ? 'image' : 'file';
       await mockService.sendMessage(activeConversationId, '', type, file);
    }
  };

  return (
    <div className="p-4 bg-white/50 backdrop-blur-md border-t border-gray-100 flex items-center gap-2">
      <button 
        className="p-2 text-gray-500 hover:text-primary transition-colors hover:animate-wiggle"
        onClick={() => fileInputRef.current?.click()}
      >
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
      </button>
      <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileSelect} />
      
      <div className="flex-1 bg-white rounded-3xl shadow-inner px-4 py-2 border border-gray-100 focus-within:ring-2 focus-within:ring-primary/30 transition-shadow">
        <input 
          type="text" 
          value={content}
          onChange={handleInput}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..." 
          className="w-full bg-transparent outline-none text-gray-700"
        />
      </div>

      <button 
        onClick={handleSend}
        disabled={!content.trim()}
        className="p-3 bg-primary text-white rounded-full shadow-md hover:shadow-lg hover:scale-105 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-default"
      >
        <svg className="w-5 h-5 translate-x-[2px]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
      </button>
    </div>
  );
};

export default ChatInput;
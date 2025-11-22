import React, { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { mockService } from '../services/mockServices';
import ConversationList from '../components/ConversationList';
import MessageBubble from '../components/MessageBubble';
import ChatInput from '../components/ChatInput';
import Avatar from '../components/Avatar';
import Button from '../components/Button';
import { CallStatus } from '../types';

const ChatPage: React.FC = () => {
  const { state, dispatch } = useStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const activeConversation = state.conversations.find(c => c.id === state.activeConversationId);
  const activeMessages = state.activeConversationId ? state.messages[state.activeConversationId] || [] : [];
  
  const otherUser = activeConversation ? activeConversation.participants.find(p => p.id !== state.currentUser?.id) : null;

  useEffect(() => {
    if (state.activeConversationId) {
        mockService.getMessages(state.activeConversationId).then(msgs => {
            dispatch({ type: 'SET_MESSAGES', payload: { conversationId: state.activeConversationId!, messages: msgs } });
        });
        // On mobile, auto close sidebar when active changes
        if (window.innerWidth < 768) setSidebarOpen(false);
    }
  }, [state.activeConversationId, dispatch]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeMessages]);

  const handleStartCall = (video: boolean) => {
      if(!otherUser) return;
      dispatch({ type: 'SET_CALL_STATUS', payload: CallStatus.CALLING });
      dispatch({ type: 'SET_CALL_INCOMING', payload: { caller: otherUser, isVideo: video } }); // Using payload to set caller
      
      // Mock connection after 2 seconds
      setTimeout(() => {
          dispatch({ type: 'SET_CALL_STATUS', payload: CallStatus.CONNECTED });
      }, 2000);
  };

  return (
    <div className="flex h-screen bg-bg overflow-hidden relative">
      
      {/* Sidebar - Overlay on mobile */}
      <div className={`
        fixed inset-y-0 left-0 z-20 w-80 bg-white/80 backdrop-blur-xl border-r border-white shadow-xl transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 md:bg-white/50
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
          <div className="h-full flex flex-col">
              <div className="p-4 border-b border-gray-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                      <Avatar user={state.currentUser} size="md" />
                      <div>
                          <h1 className="font-bold text-gray-800">Messages</h1>
                          <p className="text-xs text-primary font-bold">● Online</p>
                      </div>
                  </div>
                  <button onClick={() => dispatch({type: 'SET_USER', payload: null})} className="text-xs text-gray-400 hover:text-red-500">Log out</button>
              </div>
              <ConversationList onSelect={() => setSidebarOpen(false)} />
          </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col relative w-full h-full">
          
          {/* Header */}
          <div className="h-16 px-4 bg-white/60 backdrop-blur-md flex items-center justify-between shadow-sm z-10">
              <div className="flex items-center gap-3">
                  <button className="md:hidden p-2 -ml-2 text-gray-600" onClick={() => setSidebarOpen(true)}>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
                  </button>
                  
                  {activeConversation ? (
                      <>
                        <Avatar user={otherUser} size="md" />
                        <div>
                            <h2 className="font-bold text-gray-800 leading-tight">
                                {activeConversation.isGroup ? activeConversation.name : otherUser?.username}
                            </h2>
                            <p className="text-xs text-gray-500">
                                {activeConversation.typingUsers.length > 0 ? 'typing...' : (otherUser?.status || 'Active now')}
                            </p>
                        </div>
                      </>
                  ) : <div className="font-bold text-gray-400">Select a chat</div>}
              </div>

              {activeConversation && (
                  <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={() => handleStartCall(false)} className="rounded-full w-10 h-10 p-0 flex items-center justify-center">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                      </Button>
                      <Button variant="primary" size="sm" onClick={() => handleStartCall(true)} className="rounded-full w-10 h-10 p-0 flex items-center justify-center shadow-primary/30">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                      </Button>
                  </div>
              )}
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth">
              {state.activeConversationId ? (
                  <>
                    <div className="text-center text-xs text-gray-400 my-4">Today</div>
                    {activeMessages.map(msg => (
                        <MessageBubble 
                            key={msg.id} 
                            message={msg} 
                            isMe={msg.senderId === state.currentUser?.id}
                            sender={activeConversation?.participants.find(p => p.id === msg.senderId)}
                        />
                    ))}
                    <div ref={messagesEndRef} />
                  </>
              ) : (
                  <div className="h-full flex flex-col items-center justify-center text-gray-400 opacity-50">
                      <div className="text-6xl mb-4 animate-bounce">💬</div>
                      <p>Start a conversation to see messages here.</p>
                  </div>
              )}
          </div>

          {/* Input */}
          {state.activeConversationId && <ChatInput />}
      </div>
      
      {/* Sidebar Backdrop for Mobile */}
      {isSidebarOpen && (
          <div className="md:hidden fixed inset-0 bg-black/20 z-10 backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}
    </div>
  );
};

export default ChatPage;
import React from 'react';
import { Message, User } from '../types';
import Avatar from './Avatar';

interface MessageBubbleProps {
  message: Message;
  isMe: boolean;
  sender?: User;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message, isMe, sender }) => {
  
  const time = new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  return (
    <div className={`flex w-full mb-4 animate-slide-up ${isMe ? 'justify-end' : 'justify-start'}`}>
      {!isMe && (
        <div className="mr-2 flex items-end">
          <Avatar user={sender} size="sm" showStatus={false} />
        </div>
      )}
      
      <div className={`flex flex-col max-w-[70%] ${isMe ? 'items-end' : 'items-start'}`}>
        {!isMe && sender && <span className="text-xs text-gray-500 ml-1 mb-1">{sender.username}</span>}
        
        <div 
          className={`
            relative p-3 rounded-2xl shadow-sm text-sm break-words
            ${isMe ? 'bg-primary text-white rounded-br-none' : 'bg-white text-gray-800 rounded-bl-none'}
          `}
        >
          {message.type === 'text' && <p>{message.content}</p>}
          
          {message.type === 'image' && (
            <div className="rounded-xl overflow-hidden mt-1 mb-1">
              <img src={message.fileUrl} alt="attachment" className="max-w-full h-auto object-cover" />
            </div>
          )}

          {message.type === 'file' && (
             <div className="flex items-center gap-2 bg-black/10 p-2 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
                <span className="underline">{message.fileName || 'Document'}</span>
             </div>
          )}
          
          <div className={`text-[10px] mt-1 flex items-center justify-end gap-1 ${isMe ? 'text-white/80' : 'text-gray-400'}`}>
            <span>{time}</span>
            {isMe && message.status === 'delivered' && <span>✓</span>}
            {isMe && message.status === 'seen' && <span>✓✓</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default MessageBubble;
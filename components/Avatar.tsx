import React from 'react';
import { User } from '../types';

interface AvatarProps {
  user?: User | null; // Allow null for skeleton state
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showStatus?: boolean;
}

const Avatar: React.FC<AvatarProps> = ({ user, size = 'md', showStatus = true }) => {
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-10 h-10",
    lg: "w-14 h-14",
    xl: "w-24 h-24"
  };

  const statusColor = {
    online: "bg-green-400",
    offline: "bg-gray-400",
    busy: "bg-red-400"
  };

  if (!user) {
    return <div className={`${sizeClasses[size]} rounded-full bg-gray-200 animate-pulse`} />;
  }

  return (
    <div className="relative inline-block">
      <img 
        src={user.avatarUrl} 
        alt={user.username} 
        className={`${sizeClasses[size]} rounded-full object-cover border-2 border-white shadow-sm transition-transform hover:scale-105`}
      />
      {showStatus && (
        <span className={`absolute bottom-0 right-0 block h-3 w-3 rounded-full ring-2 ring-white ${statusColor[user.status]}`} />
      )}
    </div>
  );
};

export default Avatar;
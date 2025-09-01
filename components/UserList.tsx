'use client';

import React from 'react';
import { useChat } from '@/contexts/ChatContext';
import { Users, Circle } from 'lucide-react';

export default function UserList() {
  const { onlineUsers, currentUser } = useChat();

  return (
    <div className="w-64 bg-gray-50 border-l border-gray-200 p-4">
      <div className="flex items-center space-x-2 mb-4">
        <Users size={20} className="text-gray-600" />
        <h3 className="text-lg font-semibold text-gray-800">
          Online Users ({onlineUsers.length})
        </h3>
      </div>
      
      <div className="space-y-2">
        {onlineUsers.map((user) => (
          <div
            key={user.id}
            className={`flex items-center space-x-2 p-2 rounded-md ${
              user.username === currentUser?.username
                ? 'bg-blue-100 border border-blue-200'
                : 'bg-white border border-gray-200'
            }`}
          >
            <Circle
              size={8}
              className={`${
                user.username === currentUser?.username
                  ? 'text-blue-500'
                  : 'text-green-500'
              }`}
              fill="currentColor"
            />
            <span
              className={`text-sm font-medium ${
                user.username === currentUser?.username
                  ? 'text-blue-800'
                  : 'text-gray-800'
              }`}
            >
              {user.username}
              {user.username === currentUser?.username && ' (You)'}
            </span>
          </div>
        ))}
        
        {onlineUsers.length === 0 && (
          <div className="text-center text-gray-500 text-sm py-4">
            No users online
          </div>
        )}
      </div>
    </div>
  );
}

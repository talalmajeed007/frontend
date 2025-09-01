'use client';

import React, { useRef, useEffect } from 'react';
import { useChat } from '@/contexts/ChatContext';
import { Message } from '@/types/chat';

export default function MessageList() {
  const { messages, currentUser, typingUsers } = useChat();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const formatTime = (timestamp: Date) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isOwnMessage = (message: Message) => {
    return message.username === currentUser?.username;
  };

  const isSystemMessage = (message: Message) => {
    return message.username === 'System';
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex ${isOwnMessage(message) ? 'justify-end' : 'justify-start'}`}
        >
          <div
            className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
              isSystemMessage(message)
                ? 'bg-gray-100 text-gray-600 text-center mx-auto'
                : isOwnMessage(message)
                ? 'bg-blue-500 text-white'
                : 'bg-gray-200 text-gray-800'
            }`}
          >
            {!isSystemMessage(message) && !isOwnMessage(message) && (
              <div className="text-xs font-semibold mb-1 text-gray-600">
                {message.username}
              </div>
            )}
            <div className="text-sm">{message.content}</div>
            <div
              className={`text-xs mt-1 ${
                isOwnMessage(message) ? 'text-blue-100' : 'text-gray-500'
              }`}
            >
              {formatTime(message.timestamp)}
            </div>
          </div>
        </div>
      ))}

      {typingUsers.length > 0 && (
        <div className="flex justify-start">
          <div className="bg-gray-100 text-gray-600 px-4 py-2 rounded-lg">
            <div className="text-sm italic">
              {typingUsers.length === 1
                ? `${typingUsers[0]} is typing...`
                : `${typingUsers.join(', ')} are typing...`}
            </div>
          </div>
        </div>
      )}

      <div ref={messagesEndRef} />
    </div>
  );
}

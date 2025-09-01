'use client';

import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { Socket } from 'socket.io-client';
import socketManager from '@/lib/socket';
import { ChatState, Message, User, SocketEvents } from '@/types/chat';

// Action types
type ChatAction =
  | { type: 'SET_CONNECTED'; payload: boolean }
  | { type: 'SET_CURRENT_USER'; payload: User | null }
  | { type: 'SET_MESSAGES'; payload: Message[] }
  | { type: 'ADD_MESSAGE'; payload: Message }
  | { type: 'SET_ONLINE_USERS'; payload: User[] }
  | { type: 'USER_JOINED'; payload: { username: string; users: User[] } }
  | { type: 'USER_LEFT'; payload: { username: string; users: User[] } }
  | { type: 'SET_TYPING_USERS'; payload: string[] }
  | { type: 'USER_TYPING'; payload: { username: string; isTyping: boolean } }
  | { type: 'SET_CURRENT_ROOM'; payload: string }
  | { type: 'CLEAR_STATE' };

// Initial state
const initialState: ChatState = {
  messages: [],
  onlineUsers: [],
  typingUsers: [],
  currentUser: null,
  isConnected: false,
  currentRoom: 'general',
};

// Reducer
function chatReducer(state: ChatState, action: ChatAction): ChatState {
  switch (action.type) {
    case 'SET_CONNECTED':
      return { ...state, isConnected: action.payload };
    
    case 'SET_CURRENT_USER':
      return { ...state, currentUser: action.payload };
    
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload };
    
    case 'ADD_MESSAGE':
      return { 
        ...state, 
        messages: [...state.messages, action.payload]
      };
    
    case 'SET_ONLINE_USERS':
      return { ...state, onlineUsers: action.payload };
    
    case 'USER_JOINED':
      return { 
        ...state, 
        onlineUsers: action.payload.users,
        messages: [...state.messages, {
          id: Date.now().toString(),
          username: 'System',
          content: `${action.payload.username} joined the chat`,
          timestamp: new Date(),
          room: state.currentRoom,
        }]
      };
    
    case 'USER_LEFT':
      return { 
        ...state, 
        onlineUsers: action.payload.users,
        messages: [...state.messages, {
          id: Date.now().toString(),
          username: 'System',
          content: `${action.payload.username} left the chat`,
          timestamp: new Date(),
          room: state.currentRoom,
        }]
      };
    
    case 'SET_TYPING_USERS':
      return { ...state, typingUsers: action.payload };
    
    case 'USER_TYPING':
      const { username, isTyping } = action.payload;
      let newTypingUsers = [...state.typingUsers];
      
      if (isTyping && !newTypingUsers.includes(username)) {
        newTypingUsers.push(username);
      } else if (!isTyping) {
        newTypingUsers = newTypingUsers.filter(user => user !== username);
      }
      
      return { ...state, typingUsers: newTypingUsers };
    
    case 'SET_CURRENT_ROOM':
      return { ...state, currentRoom: action.payload };
    
    case 'CLEAR_STATE':
      return initialState;
    
    default:
      return state;
  }
}

// Context
interface ChatContextType extends ChatState {
  socket: Socket | null;
  login: (username: string) => void;
  sendMessage: (content: string) => void;
  startTyping: () => void;
  stopTyping: () => void;
  joinRoom: (room: string) => void;
  disconnect: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

// Provider component
interface ChatProviderProps {
  children: ReactNode;
}

export function ChatProvider({ children }: ChatProviderProps) {
  const [state, dispatch] = useReducer(chatReducer, initialState);
  const [socket, setSocket] = React.useState<Socket | null>(null);

  useEffect(() => {
    const socket = socketManager.connect();
    setSocket(socket);

    // Socket event listeners
    socket.on('connect', () => {
      dispatch({ type: 'SET_CONNECTED', payload: true });
    });

    socket.on('disconnect', () => {
      dispatch({ type: 'SET_CONNECTED', payload: false });
    });

    socket.on('login_success', (data) => {
      const user: User = {
        id: data.userId,
        username: data.username,
        socketId: data.userId,
        joinedAt: new Date(),
        isTyping: false,
        room: 'general',
      };
      dispatch({ type: 'SET_CURRENT_USER', payload: user });
    });

    socket.on('login_error', (data) => {
      console.error('Login error:', data.message);
      alert(data.message);
    });

    socket.on('new_message', (message) => {
      dispatch({ type: 'ADD_MESSAGE', payload: message });
    });

    socket.on('message_history', (data) => {
      dispatch({ type: 'SET_MESSAGES', payload: data.messages });
    });

    socket.on('online_users', (data) => {
      dispatch({ type: 'SET_ONLINE_USERS', payload: data.users });
    });

    socket.on('user_joined', (data) => {
      dispatch({ type: 'USER_JOINED', payload: data });
    });

    socket.on('user_left', (data) => {
      dispatch({ type: 'USER_LEFT', payload: data });
    });

    socket.on('user_typing', (data) => {
      dispatch({ type: 'USER_TYPING', payload: data });
    });

    socket.on('error', (data) => {
      console.error('Socket error:', data.message);
      alert(data.message);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('login_success');
      socket.off('login_error');
      socket.off('new_message');
      socket.off('message_history');
      socket.off('online_users');
      socket.off('user_joined');
      socket.off('user_left');
      socket.off('user_typing');
      socket.off('error');
    };
  }, []);

  const login = (username: string) => {
    if (socket) {
      socket.emit('user_login', { username });
    }
  };

  const sendMessage = (content: string) => {
    if (socket && state.currentUser) {
      socket.emit('send_message', { content, room: state.currentRoom });
    }
  };

  const startTyping = () => {
    if (socket) {
      socket.emit('typing_start', { room: state.currentRoom });
    }
  };

  const stopTyping = () => {
    if (socket) {
      socket.emit('typing_stop', { room: state.currentRoom });
    }
  };

  const joinRoom = (room: string) => {
    if (socket) {
      socket.emit('join_room', { room });
      dispatch({ type: 'SET_CURRENT_ROOM', payload: room });
      dispatch({ type: 'SET_MESSAGES', payload: [] });
    }
  };

  const disconnect = () => {
    socketManager.disconnect();
    dispatch({ type: 'CLEAR_STATE' });
  };

  const value: ChatContextType = {
    ...state,
    socket,
    login,
    sendMessage,
    startTyping,
    stopTyping,
    joinRoom,
    disconnect,
  };

  return (
    <ChatContext.Provider value={value}>
      {children}
    </ChatContext.Provider>
  );
}

// Hook to use the chat context
export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChat must be used within a ChatProvider');
  }
  return context;
}

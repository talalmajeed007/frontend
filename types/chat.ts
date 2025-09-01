export interface Message {
  id: string;
  username: string;
  content: string;
  timestamp: Date;
  room: string;
}

export interface User {
  id: string;
  username: string;
  socketId: string;
  joinedAt: Date;
  isTyping: boolean;
  room: string;
}

export interface ChatState {
  messages: Message[];
  onlineUsers: User[];
  typingUsers: string[];
  currentUser: User | null;
  isConnected: boolean;
  currentRoom: string;
}

// Socket event types
export interface SocketEvents {
  // Client to server
  user_login: (data: { username: string }) => void;
  send_message: (data: { content: string; room?: string }) => void;
  typing_start: (data: { room?: string }) => void;
  typing_stop: (data: { room?: string }) => void;
  join_room: (data: { room: string }) => void;

  // Server to client
  login_success: (data: { username: string; userId: string }) => void;
  login_error: (data: { message: string }) => void;
  new_message: (message: Message) => void;
  message_history: (data: { messages: Message[] }) => void;
  online_users: (data: { users: User[] }) => void;
  user_joined: (data: { username: string; users: User[] }) => void;
  user_left: (data: { username: string; users: User[] }) => void;
  user_typing: (data: { username: string; isTyping: boolean }) => void;
  error: (data: { message: string }) => void;
}

'use client';

import { useChat } from '@/contexts/ChatContext';
import LoginForm from '@/components/LoginForm';
import ChatRoom from '@/components/ChatRoom';

export default function Home() {
  const { currentUser } = useChat();

  return (
    <main>
      {currentUser ? <ChatRoom /> : <LoginForm />}
    </main>
  );
}

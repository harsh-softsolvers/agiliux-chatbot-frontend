"use client";

import { ChatWelcome } from "@/components/chat-welcome";
import { ChatInput } from "@/components/chat-input";
import { useUser, getFirstName } from "@/store";

export default function ChatPage() {
  const { userData } = useUser();

  // Get user's first name or default to "User"
  const userName = getFirstName(userData);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8">
      <div className="w-full max-w-5xl">
        {/* Welcome Header */}
        <ChatWelcome userName={userName} />

        {/* Chat Input Component */}
        <ChatInput
          // onSubmit={handleSubmit}
          // onNewChat={handleNewChat}
          placeholder="How can I help you today?"
        />
      </div>
    </div>
  );
}

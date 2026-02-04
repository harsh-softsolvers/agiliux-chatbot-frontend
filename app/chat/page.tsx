"use client";

import { ChatWelcome } from "@/components/chat-welcome";
import { ChatInput } from "@/components/chat-input";
import { ChatHeader } from "@/components/chat-header";
import { useSidebar } from "@/components/sidebar-toggle";
import { useUser, getFirstName } from "@/store";

export default function ChatPage() {
  const { userData } = useUser();
  const { toggle } = useSidebar();

  // Get user's first name or default to "User"
  const userName = getFirstName(userData);

  return (
    <>
      {/* Header */}
      <ChatHeader title="New Conversation" onToggleSidebar={toggle} />

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 md:px-8 py-8">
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
    </>
  );
}

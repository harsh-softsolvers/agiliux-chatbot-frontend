"use client";

import { useParams } from "next/navigation";
import { ChatInput } from "@/components/chat-input";
import { useConversation } from "@/store/hooks/conversations";

export default function ConversationPage() {
  const params = useParams();
  const conversationId = params.conversationId as string;
  
  const { conversation } = useConversation(conversationId);

  return (
    <div className="flex-1 flex flex-col">
      {/* Header with conversation title */}
      {conversation && (
        <div className="border-b border-gray-200 px-8 py-4">
          <h1 className="text-xl font-semibold text-gray-900">
            {conversation.title}
          </h1>
          {conversation.description && (
            <p className="text-sm text-gray-600 mt-1">
              {conversation.description}
            </p>
          )}
        </div>
      )}

      {/* Messages Area - TODO: Implement message list */}
      <div className="flex-1 overflow-y-auto px-8 py-4">
        <div className="text-center text-gray-500 mt-8">
          {conversation ? (
            <p>Conversation: {conversation.title}</p>
          ) : (
            <p>Loading conversation...</p>
          )}
        </div>
      </div>

      {/* Chat Input at bottom */}
      <div className="border-t border-gray-200 px-8 py-4">
        <div className="max-w-5xl mx-auto">
          <ChatInput
            // onSubmit={handleSubmit}
            placeholder="Type your message..."
          />
        </div>
      </div>
    </div>
  );
}

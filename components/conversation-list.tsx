"use client";

import { useConversations } from "@/store/hooks/conversations";
import { ConversationItem } from "./conversation-item";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useSidebar } from "./sidebar-toggle";

interface ConversationListProps {
  activeConversationId?: string;
  onConversationSelect: (conversationId: string) => void;
}

export function ConversationList({
  activeConversationId,
  onConversationSelect,
}: ConversationListProps) {
  const { conversations } = useConversations();
  const { isOpen } = useSidebar();

  const sortedConversations = conversations;

  if (sortedConversations.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        {isOpen ? (
          <div className="text-center">
            <p className="text-sm text-gray-500">
              No conversations yet
            </p>
            <p className="text-xs text-gray-400 mt-1">
              Start a new chat to begin
            </p>
          </div>
        ) : (
          <div className="w-8 h-8 flex items-center justify-center">
            <span className="text-2xl text-gray-400">💬</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 px-2">
      {isOpen && <div className="relative pt-2 px-2 w-full">
        <p className="text-xs font-semibold text-gray-500">Recent chats</p>
      </div>}
      <div className="space-y-1 py-2">
        {sortedConversations.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            conversation={conversation}
            isActive={conversation.id === activeConversationId}
            onClick={() => onConversationSelect(conversation.id)}
          />
        ))}
      </div>
    </ScrollArea>
  );
}

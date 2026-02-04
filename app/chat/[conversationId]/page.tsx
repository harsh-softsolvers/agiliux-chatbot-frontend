"use client";

import { useParams, useRouter } from "next/navigation";
import { ChatInput } from "@/components/chat-input";
import { ChatHeader } from "@/components/chat-header";
import { useSidebar } from "@/components/sidebar-toggle";
import { useConversation, useConversationActions } from "@/store/hooks/conversations";
import { ChatMessageList } from "@/components/ChatMessageList";
import { useGlobalStore } from "@/store";

export default function Conversation() {
  const params = useParams();
  const router = useRouter();
  const conversationId = params.conversationId as string;
  const { toggle } = useSidebar();

  const { meta } = useConversation(conversationId);
  const { updateConversation, removeConversation } = useConversationActions();
  const messages = useGlobalStore(store => (store.chatMessages.byConversationId[conversationId]?.entities));
  const isLoading = useGlobalStore(store => (store.chatMessages.byConversationId[conversationId]?.pagination.isLoading ?? false));
  const hasMore = useGlobalStore(store => (store.chatMessages.byConversationId[conversationId]?.pagination.hasMore ?? false));
  const formattedMessages = messages ? Object.values(messages) : [];

  const handleTitleChange = (newTitle: string) => {
    if (meta) {
      updateConversation(conversationId, { title: newTitle });
    }
  };

  const handleShare = () => {
    // TODO: Implement share functionality
    console.log("Share conversation:", conversationId);
  };

  const handleArchive = () => {
    // TODO: Implement archive functionality
    console.log("Archive conversation:", conversationId);
  };

  const handleAddToFavorites = () => {
    // TODO: Implement favorites functionality
    console.log("Add to favorites:", conversationId);
  };

  const handleDelete = () => {
    removeConversation(conversationId);
    router.push("/chat");
  };

  return (
    <>
      {/* Header */}
      <ChatHeader
        conversationId={conversationId}
        title={meta?.title || "Loading..."}
        onTitleChange={handleTitleChange}
        onShare={handleShare}
        onArchive={handleArchive}
        onAddToFavorites={handleAddToFavorites}
        onDelete={handleDelete}
        onToggleSidebar={toggle}
      />

      {/* Messages Area - TODO: Implement message list */}
      {/* <div className="flex-1 overflow-y-auto px-8 py-4">
        <div className="text-center text-gray-500 mt-8">
          {meta ? (
            <p>Conversation: {meta.title}</p>
          ) : (
            <p>Loading conversation...</p>
          )}
        </div>
      </div> */}

      {/* <ConversationPage conversationId={conversationId} /> */}
      <ChatMessageList
        conversationId={conversationId}
        messages={formattedMessages}
        isLoading={isLoading}
        hasMore={hasMore}
        className="flex-1"
      />

      {/* Chat Input at bottom */}
      <div className="px-4 md:px-8 py-4">
        <div className="max-w-5xl mx-auto">
          <ChatInput
            // onSubmit={handleSubmit}
            placeholder="Type your message..."
          />
        </div>
      </div>
    </>
  );
}

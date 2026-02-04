/**
 * Conversation Page Component
 * 
 * Example usage of ChatMessageList with Zustand store integration.
 * This shows how to connect the components to the message store.
 */

'use client';

import { useEffect, useCallback } from 'react';
import { ChatMessageList } from '@/components/ChatMessageList';
import { useGlobalStore } from '@/store/provider';
import { selectConversationMessages } from '@/store/slices/messages/selectors';

interface ConversationPageProps {
  /** Conversation ID from route params */
  conversationId: string;
}

/**
 * Client component that manages store integration
 */
export function ConversationPage({ conversationId }: ConversationPageProps) {
  // Subscribe to messages for this conversation using optimized selectors
  const messages = useGlobalStore(selectConversationMessages(conversationId));
  const isLoading = useGlobalStore(state => 
    state.chatMessages.byConversationId[conversationId]?.pagination.isLoading ?? false
  );
  const hasMore = useGlobalStore(state => 
    state.chatMessages.byConversationId[conversationId]?.pagination.hasMore ?? false
  );

  // Get store actions
  const loadMessages = useGlobalStore(state => state.loadMessages);
  const loadMoreMessages = useGlobalStore(state => state.loadMoreMessages);
  const setActiveConversation = useGlobalStore(state => state.setActiveConversation);

  // Get conversation state for checking if loaded
  const conversationState = useGlobalStore(state => 
    state.chatMessages.byConversationId[conversationId]
  );

  // Set active conversation and load messages if needed
  useEffect(() => {
    if (conversationId) {
      setActiveConversation(conversationId);
      
      // Load messages if not already loaded
      if (!conversationState?.pagination.isLoaded && !conversationState?.pagination.isLoading) {
        loadMessages({ conversationId });
      }
    }
  }, [conversationId, setActiveConversation, loadMessages, conversationState]);

  // Load more messages handler
  const handleLoadMore = useCallback(() => {
    if (!isLoading && hasMore) {
      loadMoreMessages(conversationId);
    }
  }, [conversationId, isLoading, hasMore, loadMoreMessages]);

  return (
    <div className="flex flex-col h-full">
      <ChatMessageList
        conversationId={conversationId}
        messages={messages}
        isLoading={isLoading}
        hasMore={hasMore}
        className="flex-1"
      />
      
      {/* Optional: Load more button */}
      {hasMore && !isLoading && (
        <div className="border-t p-4 text-center">
          <button
            onClick={handleLoadMore}
            className="text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            Load more messages
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Alternative: Server Component approach (if you want to handle store on server)
 * This would require additional setup for SSR with Zustand
 */

// interface ConversationPageServerProps {
//   conversationId: string;
//   initialMessages?: Message[];
// }

// export function ConversationPageServer({ 
//   conversationId, 
//   initialMessages = [] 
// }: ConversationPageServerProps) {
//   return (
//     <div className="flex flex-col h-full">
//       <ChatMessageList
//         conversationId={conversationId}
//         messages={initialMessages}
//         className="flex-1"
//       />
//     </div>
//   );
// }
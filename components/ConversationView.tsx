/**
 * Improved Conversation Page
 * 
 * Example showing clean integration with the custom message hooks.
 * Demonstrates proper loading, error handling, and state management.
 */

'use client';

import { useEffect } from 'react';
import { ChatMessageList } from '@/components/ChatMessageList';
import { useConversationMessages } from '@/store/slices/messages/hooks';
import { Button } from '@/components/ui/button';
import { useGlobalStore } from '@/store/provider';

interface ConversationViewProps {
  /** Conversation ID from route params */
  conversationId: string;
}

/**
 * Main conversation view component
 */
export function ConversationView({ conversationId }: ConversationViewProps) {
  // Use the custom hook for clean state management
  const {
    messages,
    isLoading,
    hasMore,
    error,
    messageCount,
    actions,
  } = useConversationMessages(conversationId);

  // Set active conversation on mount
  const setActiveConversation = useGlobalStore(state => state.setActiveConversation);

  useEffect(() => {
    if (conversationId) {
      setActiveConversation(conversationId);
      
      // Auto-load messages if not already loaded
      if (messageCount === 0 && !isLoading && !error) {
        actions.loadMessages();
      }
    }
  }, [conversationId, setActiveConversation, messageCount, isLoading, error, actions]);

  // Handle error state
  if (error) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="text-destructive">
            <h3 className="text-lg font-semibold">Failed to load messages</h3>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
          <Button 
            onClick={actions.refreshMessages}
            variant="outline"
            disabled={isLoading}
          >
            {isLoading ? 'Retrying...' : 'Retry'}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Load more messages button at top */}
      {hasMore && messages.length > 0 && (
        <div className="border-b p-3 text-center">
          <Button
            variant="ghost"
            size="sm"
            onClick={actions.loadMoreMessages}
            disabled={isLoading}
            className="text-sm"
          >
            {isLoading ? 'Loading...' : 'Load earlier messages'}
          </Button>
        </div>
      )}

      {/* Message list */}
      <ChatMessageList
        conversationId={conversationId}
        messages={messages}
        isLoading={isLoading && messages.length === 0}
        hasMore={hasMore}
        className="flex-1"
      />

      {/* Message count indicator (development only) */}
      {process.env.NODE_ENV === 'development' && (
        <div className="border-t p-2 text-xs text-muted-foreground text-center">
          {messageCount} message{messageCount !== 1 ? 's' : ''} loaded
        </div>
      )}
    </div>
  );
}

/**
 * Next.js App Router page component example
 * Place this in app/conversation/[id]/page.tsx
 */
// export default function ConversationPage({ 
//   params 
// }: { 
//   params: { id: string } 
// }) {
//   return <ConversationView conversationId={params.id} />;
// }
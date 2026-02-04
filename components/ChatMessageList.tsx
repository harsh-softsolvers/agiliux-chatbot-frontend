/**
 * Chat Message List Component
 * 
 * Server component that renders a list of messages for a conversation.
 * Optimized for performance with minimal client-side JavaScript.
 */

import { ChatMessageItem } from './ChatMessageItem';
import type { Message } from '@/store/slices/messages/types';

interface ChatMessageListProps {
  /** Conversation ID to display messages for */
  conversationId: string;
  /** Messages to display (passed from parent that uses store) */
  messages: Message[];
  /** Loading state */
  isLoading?: boolean;
  /** Whether there are more messages to load */
  hasMore?: boolean;
  /** Optional className for styling */
  className?: string;
}

/**
 * Server Component for rendering message list
 * Uses React Server Components for optimal performance
 */
export function ChatMessageList({
  conversationId,
  messages,
  isLoading = false,
  hasMore = false,
  className,
}: ChatMessageListProps) {
  if (!conversationId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <p>Select a conversation to view messages</p>
      </div>
    );
  }

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <p className="text-lg mb-2">No messages yet</p>
          <p className="text-sm">Start a conversation by sending a message</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex-1 overflow-y-auto ${className || ''}`}>
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Load more indicator */}
        {hasMore && (
          <div className="text-center py-4">
            <button 
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
              // Load more functionality would be handled by parent component
            >
              Load earlier messages
            </button>
          </div>
        )}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex flex-col gap-4 py-4">
            {/* Simulate 2 loading chat bubbles */}
            <div className="flex justify-end">
              <div className="flex flex-col items-end animate-pulse bg-transparent rounded-lg px-4 py-3 max-w-full md:max-w-[60%] w-full">
                <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </div>
            </div>
            <div className="flex justify-start">
              <div className="animate-pulse bg-transparent rounded-lg px-4 py-3 max-w-full md:max-w-[60%] w-full">
                <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </div>
            </div>
            <div className="flex justify-end">
              <div className="flex flex-col items-end animate-pulse bg-transparent rounded-lg px-4 py-3 max-w-full md:max-w-[60%] w-full">
                <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </div>
            </div>
            <div className="flex justify-start">
              <div className="animate-pulse bg-transparent rounded-lg px-4 py-3 max-w-full md:max-w-[60%] w-full">
                <div className="h-4 bg-muted rounded w-2/3 mb-2"></div>
                <div className="h-4 bg-muted rounded w-1/3"></div>
              </div>
            </div>
          </div>
        )}

        {/* Messages */}
        {messages.map((message, index) => {
          const previousMessage = index > 0 ? messages[index - 1] : null;
          const shouldGroupWithPrevious = 
            previousMessage &&
            previousMessage.sender.type === message.sender.type &&
            new Date(message.timestamp).getTime() - new Date(previousMessage.timestamp).getTime() < 300000; // 5 minutes

          return (
            <ChatMessageItem
              key={message.id}
              message={message}
              groupedWithPrevious={shouldGroupWithPrevious || undefined}
            />
          );
        })}

        {/* Scroll anchor for auto-scroll */}
        <div id="message-list-bottom" />
      </div>
    </div>
  );
}
/**
 * Enhanced Chat Message List with Auto-Scroll
 * 
 * Improved version with auto-scroll to bottom and performance optimizations
 */

'use client';

import { useEffect, useRef, useCallback } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { ChatMessageItem } from './ChatMessageItem';
import type { Message } from '@/store/slices/messages/types';

interface EnhancedChatMessageListProps {
  /** Conversation ID to display messages for */
  conversationId: string;
  /** Messages to display */
  messages: Message[];
  /** Loading state */
  isLoading?: boolean;
  /** Whether there are more messages to load */
  hasMore?: boolean;
  /** Whether to auto-scroll to bottom on new messages */
  autoScroll?: boolean;
  /** Callback when user scrolls to top (for loading more) */
  onScrollTop?: () => void;
  /** Optional className for styling */
  className?: string;
}

export function EnhancedChatMessageList({
  conversationId,
  messages,
  isLoading = false,
  hasMore = false,
  autoScroll = true,
  onScrollTop,
  className,
}: EnhancedChatMessageListProps) {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const lastMessageCountRef = useRef(messages.length);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (autoScroll && messages.length > lastMessageCountRef.current) {
      messagesEndRef.current?.scrollIntoView({ 
        behavior: 'smooth',
        block: 'end'
      });
    }
    lastMessageCountRef.current = messages.length;
  }, [messages.length, autoScroll]);

  // Handle scroll events for load more functionality
  const handleScroll = useCallback((event: React.UIEvent<HTMLDivElement>) => {
    const { scrollTop } = event.currentTarget;
    
    // Check if user scrolled to top
    if (scrollTop === 0 && hasMore && !isLoading && onScrollTop) {
      onScrollTop();
    }
  }, [hasMore, isLoading, onScrollTop]);

  if (!conversationId) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <div className="text-6xl mb-4">💬</div>
          <p className="text-lg mb-2">Select a conversation</p>
          <p className="text-sm">Choose a conversation from the sidebar to start chatting</p>
        </div>
      </div>
    );
  }

  if (messages.length === 0 && !isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center text-muted-foreground">
        <div className="text-center">
          <div className="text-6xl mb-4">🚀</div>
          <p className="text-lg mb-2">Start the conversation</p>
          <p className="text-sm">Send a message to begin chatting with the AI assistant</p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea 
      ref={scrollAreaRef}
      className={`flex-1 ${className || ''}`}
      onScrollCapture={handleScroll}
    >
      <div className="max-w-4xl mx-auto px-4 py-6 space-y-4">
        {/* Load more indicator */}
        {hasMore && messages.length > 0 && (
          <div className="text-center py-4 border-b">
            <button 
              onClick={onScrollTop}
              disabled={isLoading}
              className="text-sm text-primary hover:text-primary/80 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span>Loading earlier messages...</span>
                </div>
              ) : (
                'Load earlier messages'
              )}
            </button>
          </div>
        )}

        {/* Initial loading skeleton */}
        {isLoading && messages.length === 0 && (
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, index) => (
              <div key={index} className="flex space-x-3">
                <div className="w-8 h-8 bg-muted rounded-full animate-pulse" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-1/4 animate-pulse" />
                  <div className="bg-muted rounded-lg p-4 space-y-2">
                    <div className="h-4 bg-muted-foreground/20 rounded w-3/4 animate-pulse" />
                    <div className="h-4 bg-muted-foreground/20 rounded w-1/2 animate-pulse" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Messages */}
        {messages.map((message, index) => {
          const previousMessage = index > 0 ? messages[index - 1] : null;
          const nextMessage = index < messages.length - 1 ? messages[index + 1] : null;
          
          // Group messages from same sender within 5 minutes
          const shouldGroupWithPrevious = 
            previousMessage &&
            previousMessage.sender.type === message.sender.type &&
            new Date(message.timestamp).getTime() - new Date(previousMessage.timestamp).getTime() < 300000;

          const shouldGroupWithNext = 
            nextMessage &&
            nextMessage.sender.type === message.sender.type &&
            new Date(nextMessage.timestamp).getTime() - new Date(message.timestamp).getTime() < 300000;

          return (
            <ChatMessageItem
              key={message.id}
              message={message}
              groupedWithPrevious={!!shouldGroupWithPrevious}
            />
          );
        })}

        {/* Scroll target for auto-scroll */}
        <div ref={messagesEndRef} className="h-1" />
      </div>
    </ScrollArea>
  );
}
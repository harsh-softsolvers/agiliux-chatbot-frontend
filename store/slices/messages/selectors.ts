/**
 * Chat Messages Store Selectors
 * 
 * Optimized selectors for efficient component re-renders.
 * Use these selectors to subscribe only to relevant data changes.
 */

import type { MessagesState, Message, ConversationMessageState, ConversationPaginationState } from "./types";

// ============================================================================
// Core Message Selectors
// ============================================================================

/**
 * Select all messages for a specific conversation
 * Returns messages in chronological order (oldest first for display)
 */
export const selectConversationMessages = (conversationId: string) => 
  (state: MessagesState): Message[] => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    if (!conversationState) return [];
    
    // Return messages in reverse order (oldest first for chat display)
    return conversationState.ids
      .map(id => conversationState.entities[id])
      .filter(Boolean)
      .reverse();
  };

/**
 * Select a specific message by ID within a conversation
 */
export const selectMessageById = (conversationId: string, messageId: string) =>
  (state: MessagesState): Message | undefined => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    return conversationState?.entities[messageId];
  };

/**
 * Select the latest (most recent) message in a conversation
 */
export const selectLatestMessage = (conversationId: string) =>
  (state: MessagesState): Message | undefined => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    if (!conversationState || conversationState.ids.length === 0) return undefined;
    
    const latestId = conversationState.ids[0]; // First ID is most recent
    return conversationState.entities[latestId];
  };

/**
 * Select messages that are currently being sent (optimistic updates)
 */
export const selectPendingMessages = (conversationId: string) =>
  (state: MessagesState): Message[] => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    if (!conversationState) return [];
    
    return conversationState.ids
      .map(id => conversationState.entities[id])
      .filter(message => message && message.status === "sending");
  };

// ============================================================================
// Pagination Selectors
// ============================================================================

/**
 * Select pagination state for a conversation
 */
export const selectPaginationState = (conversationId: string) =>
  (state: MessagesState): ConversationPaginationState | undefined => {
    return state.chatMessages.byConversationId[conversationId]?.pagination;
  };

/**
 * Select whether conversation has more messages to load
 */
export const selectHasMore = (conversationId: string) =>
  (state: MessagesState): boolean => {
    return state.chatMessages.byConversationId[conversationId]?.pagination.hasMore ?? false;
  };

/**
 * Select loading state for a conversation
 */
export const selectIsLoading = (conversationId: string) =>
  (state: MessagesState): boolean => {
    return state.chatMessages.byConversationId[conversationId]?.pagination.isLoading ?? false;
  };

/**
 * Select whether conversation messages are loaded
 */
export const selectIsLoaded = (conversationId: string) =>
  (state: MessagesState): boolean => {
    return state.chatMessages.byConversationId[conversationId]?.pagination.isLoaded ?? false;
  };

/**
 * Select error state for a conversation
 */
export const selectError = (conversationId: string) =>
  (state: MessagesState): string | undefined => {
    return state.chatMessages.byConversationId[conversationId]?.pagination.error;
  };

// ============================================================================
// Conversation State Selectors
// ============================================================================

/**
 * Select complete conversation state
 */
export const selectConversationState = (conversationId: string) =>
  (state: MessagesState): ConversationMessageState | undefined => {
    return state.chatMessages.byConversationId[conversationId];
  };

/**
 * Select messages for the currently active conversation
 */
export const selectActiveConversationMessages = () =>
  (state: MessagesState): Message[] => {
    if (!state.chatMessages.activeConversationId) return [];
    return selectConversationMessages(state.chatMessages.activeConversationId)(state);
  };

/**
 * Select the active conversation ID
 */
export const selectActiveConversationId = () =>
  (state: MessagesState): string | undefined => {
    return state.chatMessages.activeConversationId;
  };

// ============================================================================
// Utility Selectors
// ============================================================================

/**
 * Select message count for a conversation
 */
export const selectMessageCount = (conversationId: string) =>
  (state: MessagesState): number => {
    return state.chatMessages.byConversationId[conversationId]?.ids.length ?? 0;
  };

/**
 * Select total message count (from server) for a conversation
 */
export const selectTotalMessageCount = (conversationId: string) =>
  (state: MessagesState): number | undefined => {
    return state.chatMessages.byConversationId[conversationId]?.totalCount;
  };

/**
 * Select unread message count since a given message ID
 */
export const selectUnreadCount = (conversationId: string, lastReadMessageId?: string) =>
  (state: MessagesState): number => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    if (!conversationState || !lastReadMessageId) return 0;
    
    const lastReadIndex = conversationState.ids.indexOf(lastReadMessageId);
    if (lastReadIndex === -1) return conversationState.ids.length;
    
    // Count messages after the last read message
    return lastReadIndex;
  };

/**
 * Select whether a conversation exists in the store
 */
export const selectConversationExists = (conversationId: string) =>
  (state: MessagesState): boolean => {
    return !!state.chatMessages.byConversationId[conversationId];
  };

/**
 * Select all conversation IDs that have messages loaded
 */
export const selectLoadedConversationIds = () =>
  (state: MessagesState): string[] => {
    return Object.keys(state.chatMessages.byConversationId).filter(
      id => state.chatMessages.byConversationId[id].pagination.isLoaded
    );
  };

/**
 * Select conversation IDs that haven't been accessed recently (for cleanup)
 */
export const selectInactiveConversations = (maxAgeMinutes: number = 60) =>
  (state: MessagesState): string[] => {
    const cutoffTime = new Date(Date.now() - maxAgeMinutes * 60 * 1000).toISOString();
    
    return Object.entries(state.chatMessages.byConversationId)
      .filter(([id, conversationState]) => {
        // Skip active conversation
        if (id === state.chatMessages.activeConversationId) return false;
        
        // Include conversations that haven't been fetched recently
        return !conversationState.pagination.lastFetched || 
               conversationState.pagination.lastFetched < cutoffTime;
      })
      .map(([id]) => id);
  };

// ============================================================================
// Performance-Optimized Selectors
// ============================================================================

/**
 * Create memoized selector for conversation messages
 * Use this for components that render message lists
 */
export const createConversationMessagesSelector = (conversationId: string) => {
  let lastIds: string[] = [];
  let lastMessages: Message[] = [];
  
  return (state: MessagesState): Message[] => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    if (!conversationState) return [];
    
    // Only recalculate if IDs changed
    if (conversationState.ids === lastIds) {
      return lastMessages;
    }
    
    lastIds = conversationState.ids;
    lastMessages = conversationState.ids
      .map(id => conversationState.entities[id])
      .filter(Boolean)
      .reverse();
    
    return lastMessages;
  };
};

/**
 * Selector for message virtualization - get messages in a specific range
 */
export const selectMessageRange = (conversationId: string, startIndex: number, endIndex: number) =>
  (state: MessagesState): Message[] => {
    const conversationState = state.chatMessages.byConversationId[conversationId];
    if (!conversationState) return [];
    
    return conversationState.ids
      .slice(startIndex, endIndex + 1)
      .map(id => conversationState.entities[id])
      .filter(Boolean)
      .reverse(); // Oldest first for display
  };
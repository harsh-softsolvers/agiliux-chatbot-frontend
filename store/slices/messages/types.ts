import type { StateCreator } from 'zustand';

// Forward declaration for GlobalStore (will be defined in main types)
import type { GlobalStore } from '../../types';

/**
 * Chat Messages Store Types
 * 
 * Type definitions for the chat messages store slice.
 * Optimized for performance, scalability, and minimal memory footprint.
 */

// ============================================================================
// Core Message Types
// ============================================================================

/**
 * Message status for optimistic updates
 */
export type MessageStatus = "sending" | "sent" | "failed" | "read";

/**
 * Message types supported by the chat system
 */
export type MessageType = "text" | "image" | "file" | "system";

/**
 * Sender information
 */
export interface MessageSender {
  id: string;
  name: string;
  avatar?: string;
  type: "user" | "assistant" | "system";
}

/**
 * File attachment interface
 */
export interface MessageAttachment {
  id: string;
  name: string;
  size: number;
  type: string; // MIME type
  url?: string;
  uploadProgress?: number; // 0-100 for upload progress
}

/**
 * Core message interface - raw data only, no UI state
 */
export interface Message {
  /** Unique message identifier */
  id: string;
  
  /** Conversation this message belongs to */
  conversationId: string;
  
  /** Message content */
  content: string;
  
  /** Message type */
  type: MessageType;
  
  /** Message sender information */
  sender: MessageSender;
  
  /** Message timestamp (ISO string) */
  timestamp: string;
  
  /** Message status for optimistic updates */
  status: MessageStatus;
  
  /** Optional attachments */
  attachments?: MessageAttachment[];
  
  /** Parent message ID for threading/replies */
  parentId?: string;
  
  /** Message metadata - extensible for future features */
  metadata?: {
    /** Whether message is edited */
    isEdited?: boolean;
    /** Edit timestamp */
    editedAt?: string;
    /** Message reactions (for future use) */
    reactions?: Record<string, string[]>; // emoji -> user IDs
    /** Whether message is pinned */
    isPinned?: boolean;
    /** Search relevance score (for future search) */
    relevanceScore?: number;
  };
}

// ============================================================================
// Pagination & Loading State
// ============================================================================

/**
 * Pagination cursor for infinite scroll
 */
export interface MessageCursor {
  /** Timestamp-based cursor for pagination */
  timestamp: string;
  /** Message ID for tie-breaking */
  messageId: string;
}

/**
 * Pagination info for each conversation
 */
export interface ConversationPaginationState {
  /** Whether there are more messages to load */
  hasMore: boolean;
  
  /** Cursor for next page */
  cursor?: MessageCursor;
  
  /** Loading state */
  isLoading: boolean;
  
  /** Whether initial load is complete */
  isLoaded: boolean;
  
  /** Last fetch timestamp for cache invalidation */
  lastFetched?: string;
  
  /** Error state */
  error?: string;
}

// ============================================================================
// Normalized State Structure
// ============================================================================

/**
 * Normalized message state per conversation
 */
export interface ConversationMessageState {
  /** Message entities indexed by ID */
  entities: Record<string, Message>;
  
  /** Ordered array of message IDs (newest first) */
  ids: string[];
  
  /** Pagination state */
  pagination: ConversationPaginationState;
  
  /** Total message count (if known) */
  totalCount?: number;
  
  /** Maximum messages to keep in memory */
  maxCacheSize: number;
}

/**
 * Root messages state
 */
export interface MessagesState {
  chatMessages: {
    /** Messages organized by conversation ID */
    byConversationId: Record<string, ConversationMessageState>;
    
    /** Currently active conversation for optimization */
    activeConversationId?: string;
    
    /** Global settings */
    settings: {
      /** Default max messages per conversation cache */
      defaultMaxCacheSize: number;
      /** Auto-cleanup inactive conversations after N minutes */
      inactiveCleanupMinutes: number;
    };
  };
}

// ============================================================================
// API Types
// ============================================================================

/**
 * Fetch messages request parameters
 */
export interface FetchMessagesParams {
  conversationId: string;
  limit?: number;
  cursor?: MessageCursor;
  direction?: "before" | "after";
}

/**
 * Fetch messages response
 */
export interface FetchMessagesResponse {
  messages: Message[];
  hasMore: boolean;
  cursor?: MessageCursor;
  totalCount?: number;
}

/**
 * Send message request
 */
export interface SendMessageRequest {
  conversationId: string;
  content: string;
  type?: MessageType;
  attachments?: Omit<MessageAttachment, "id">[];
  parentId?: string;
  tempId?: string; // For optimistic updates
}

// ============================================================================
// Store Actions Interface
// ============================================================================

/**
 * Messages store actions
 */
export interface MessagesActions {
  // Core CRUD operations
  setMessages: (conversationId: string, messages: Message[], replace?: boolean) => void;
  addMessage: (conversationId: string, message: Message) => void;
  updateMessage: (conversationId: string, messageId: string, partial: Partial<Message>) => void;
  removeMessage: (conversationId: string, messageId: string) => void;
  
  // Optimistic updates
  addOptimisticMessage: (request: SendMessageRequest) => string; // Returns temp ID
  updateMessageStatus: (conversationId: string, messageId: string, status: MessageStatus) => void;
  replaceOptimisticMessage: (conversationId: string, tempId: string, message: Message) => void;
  
  // Pagination
  loadMessages: (params: FetchMessagesParams) => Promise<void>;
  loadMoreMessages: (conversationId: string) => Promise<void>;
  refreshMessages: (conversationId: string) => Promise<void>;
  
  // Conversation management
  setActiveConversation: (conversationId: string) => void;
  clearConversationMessages: (conversationId: string) => void;
  clearInactiveConversations: () => void;
  
  // Memory management
  trimConversationCache: (conversationId: string, maxSize?: number) => void;
  setMaxCacheSize: (conversationId: string, maxSize: number) => void;
  
  // Pagination state management
  setPaginationState: (conversationId: string, state: Partial<ConversationPaginationState>) => void;
  setLoadingState: (conversationId: string, isLoading: boolean) => void;
  setError: (conversationId: string, error: string | undefined) => void;
  
  // Utility actions
  getMessageById: (conversationId: string, messageId: string) => Message | undefined;
  getConversationMessages: (conversationId: string) => Message[];
  getConversationState: (conversationId: string) => ConversationMessageState | undefined;
  
  // Cleanup
  cleanup: () => void;
}

// ============================================================================
// Selector Types
// ============================================================================

/**
 * Selectors for efficient component subscriptions
 */
export interface MessagesSelectors {
  // Message selectors
  selectConversationMessages: (conversationId: string) => (state: MessagesState) => Message[];
  selectMessageById: (conversationId: string, messageId: string) => (state: MessagesState) => Message | undefined;
  selectLatestMessage: (conversationId: string) => (state: MessagesState) => Message | undefined;
  
  // Pagination selectors
  selectPaginationState: (conversationId: string) => (state: MessagesState) => ConversationPaginationState | undefined;
  selectHasMore: (conversationId: string) => (state: MessagesState) => boolean;
  selectIsLoading: (conversationId: string) => (state: MessagesState) => boolean;
  
  // Conversation selectors
  selectConversationState: (conversationId: string) => (state: MessagesState) => ConversationMessageState | undefined;
  selectActiveConversationMessages: () => (state: MessagesState) => Message[];
  
  // Utility selectors
  selectMessageCount: (conversationId: string) => (state: MessagesState) => number;
  selectUnreadCount: (conversationId: string, lastReadMessageId?: string) => (state: MessagesState) => number;
}

// ============================================================================
// Slice Type Definitions
// ============================================================================

/**
 * Messages slice creator type for type-safe slice creation
 */
export type MessagesSliceCreator<T> = StateCreator<
  GlobalStore,
  [['zustand/immer', never], ['zustand/devtools', never]],
  [],
  T
>;

/**
 * Messages slice interface (state + actions)
 */
export interface MessagesSlice extends MessagesState, MessagesActions {}
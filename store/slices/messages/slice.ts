/**
 * Chat Messages Store Slice
 * 
 * Zustand store slice for managing chat messages across multiple conversations.
 * Optimized for performance, scalability, and minimal memory footprint.
 */

import type {
  MessagesState,
  // MessagesActions,
  MessagesSlice,
  MessagesSliceCreator,
  Message,
  ConversationMessageState,
  ConversationPaginationState,
  FetchMessagesParams,
  FetchMessagesResponse,
  SendMessageRequest,
  MessageCursor,
  MessageStatus,
} from "./types";
import { generateUUID } from "@/lib/utils";

// ============================================================================
// Default State
// ============================================================================

/**
 * Create default conversation state
 */
const createDefaultConversationState = (maxCacheSize: number = 100): ConversationMessageState => ({
  entities: {},
  ids: [],
  pagination: {
    hasMore: true,
    isLoading: false,
    isLoaded: false,
  },
  maxCacheSize,
});

/**
 * Initial messages state
 */
const initialMessagesState: MessagesState = {
  chatMessages: {
    byConversationId: {},
    activeConversationId: undefined,
    settings: {
      defaultMaxCacheSize: 100,
      inactiveCleanupMinutes: 60,
    },
  },
};

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Generate temporary message ID for optimistic updates
 */
const generateTempId = (): string => generateUUID();

/**
 * Create cursor from message
 */
const createCursor = (message: Message): MessageCursor => ({
  timestamp: message.timestamp,
  messageId: message.id,
});

/**
 * Sort messages by timestamp (newest first)
 */
const sortMessagesByTimestamp = (messages: Message[]): Message[] => {
  return [...messages].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

/**
 * Trim conversation cache to maxSize, keeping newest messages
 */
const trimMessageCache = (
  entities: Record<string, Message>,
  ids: string[],
  maxSize: number
): { entities: Record<string, Message>; ids: string[] } => {
  if (ids.length <= maxSize) {
    return { entities, ids };
  }

  const keepIds = ids.slice(0, maxSize);
  const newEntities: Record<string, Message> = {};
  
  keepIds.forEach(id => {
    if (entities[id]) {
      newEntities[id] = entities[id];
    }
  });

  return { entities: newEntities, ids: keepIds };
};

// ============================================================================
// Store Slice Implementation
// ============================================================================

/**
 * Messages store slice with all actions and state management
 */
export const createMessagesSlice: MessagesSliceCreator<MessagesSlice> = (set, get) => ({
  // Initial state
  ...initialMessagesState,

  // ============================================================================
  // Core CRUD Operations
  // ============================================================================

  setMessages: (conversationId: string, messages: Message[], replace = true) => {
    set((state) => {
      // Initialize conversation state if needed
      if (!state.chatMessages.byConversationId[conversationId]) {
        state.chatMessages.byConversationId[conversationId] = createDefaultConversationState(
          state.chatMessages.settings.defaultMaxCacheSize
        );
      }

      const conversationState = state.chatMessages.byConversationId[conversationId];
      const sortedMessages = sortMessagesByTimestamp(messages);

      if (replace) {
        // Replace all messages
        conversationState.entities = {};
        conversationState.ids = [];
      }

      // Add messages to entities and ids
      sortedMessages.forEach(message => {
        if (!conversationState.entities[message.id]) {
          conversationState.entities[message.id] = message;
          conversationState.ids.push(message.id);
        }
      });

      // Remove duplicates and maintain order
      conversationState.ids = [...new Set(conversationState.ids)];

      // Trim cache if needed
      const trimmed = trimMessageCache(
        conversationState.entities,
        conversationState.ids,
        conversationState.maxCacheSize
      );
      
      conversationState.entities = trimmed.entities;
      conversationState.ids = trimmed.ids;
    });
  },

  addMessage: (conversationId: string, message: Message) => {
    set((state) => {
      // Initialize conversation state if needed
      if (!state.chatMessages.byConversationId[conversationId]) {
        state.chatMessages.byConversationId[conversationId] = createDefaultConversationState(
          state.chatMessages.settings.defaultMaxCacheSize
        );
      }

      const conversationState = state.chatMessages.byConversationId[conversationId];

      // Add message if it doesn't exist
      if (!conversationState.entities[message.id]) {
        conversationState.entities[message.id] = message;
        
        // Insert in correct position (newest first)
        const insertIndex = conversationState.ids.findIndex(id => {
          const existingMessage = conversationState.entities[id];
          return existingMessage && 
                 new Date(existingMessage.timestamp).getTime() < new Date(message.timestamp).getTime();
        });

        if (insertIndex === -1) {
          conversationState.ids.push(message.id);
        } else {
          conversationState.ids.splice(insertIndex, 0, message.id);
        }

        // Trim cache if needed
        const trimmed = trimMessageCache(
          conversationState.entities,
          conversationState.ids,
          conversationState.maxCacheSize
        );
        
        conversationState.entities = trimmed.entities;
        conversationState.ids = trimmed.ids;
      }
    });
  },

  updateMessage: (conversationId: string, messageId: string, partial: Partial<Message>) => {
    set((state) => {
      const conversationState = state.chatMessages.byConversationId[conversationId];
      if (conversationState?.entities[messageId]) {
        conversationState.entities[messageId] = {
          ...conversationState.entities[messageId],
          ...partial,
        };
      }
    });
  },

  removeMessage: (conversationId: string, messageId: string) => {
    set((state) => {
      const conversationState = state.chatMessages.byConversationId[conversationId];
      if (conversationState) {
        delete conversationState.entities[messageId];
        conversationState.ids = conversationState.ids.filter((id: string) => id !== messageId);
      }
    });
  },

  // ============================================================================
  // Optimistic Updates
  // ============================================================================

  addOptimisticMessage: (request: SendMessageRequest): string => {
    const tempId = request.tempId || generateTempId();
    const optimisticMessage: Message = {
      id: tempId,
      conversationId: request.conversationId,
      content: request.content,
      type: request.type || "text",
      sender: {
        id: "current-user", // This should come from user state
        name: "You",
        type: "user",
      },
      timestamp: new Date().toISOString(),
      status: "sending",
      attachments: request.attachments?.map(att => ({
        ...att,
        id: generateTempId(),
      })),
      parentId: request.parentId,
    };

    get().addMessage(request.conversationId, optimisticMessage);
    return tempId;
  },

  updateMessageStatus: (conversationId: string, messageId: string, status: MessageStatus) => {
    get().updateMessage(conversationId, messageId, { status });
  },

  replaceOptimisticMessage: (conversationId: string, tempId: string, message: Message) => {
    set((state) => {
      const conversationState = state.chatMessages.byConversationId[conversationId];
      if (conversationState) {
        // Remove temp message
        delete conversationState.entities[tempId];
        conversationState.ids = conversationState.ids.filter((id: string) => id !== tempId);
        
        // Add real message
        conversationState.entities[message.id] = message;
        
        // Insert in correct position
        const insertIndex = conversationState.ids.findIndex((id: string) => {
          const existingMessage = conversationState.entities[id];
          return existingMessage && 
                 new Date(existingMessage.timestamp).getTime() < new Date(message.timestamp).getTime();
        });

        if (insertIndex === -1) {
          conversationState.ids.push(message.id);
        } else {
          conversationState.ids.splice(insertIndex, 0, message.id);
        }
      }
    });
  },

  // ============================================================================
  // Pagination & Loading
  // ============================================================================

  loadMessages: async (params: FetchMessagesParams) => {
    const { conversationId, limit = 50, cursor, direction = "before" } = params;
    
    // Set loading state
    get().setLoadingState(conversationId, true);
    get().setError(conversationId, undefined);

    try {
      // This should be replaced with actual API call
      const response = await mockFetchMessages(params);
      
      // Add messages to store
      if (direction === "before") {
        // Loading older messages - append to existing
        const existingMessages = get().getConversationMessages(conversationId);
        const newMessages = [...existingMessages, ...response.messages];
        get().setMessages(conversationId, newMessages, false);
      } else {
        // Loading newer messages - prepend
        get().setMessages(conversationId, response.messages, !cursor);
      }

      // Update pagination state
      get().setPaginationState(conversationId, {
        hasMore: response.hasMore,
        cursor: response.cursor,
        isLoaded: true,
        lastFetched: new Date().toISOString(),
      });

      // Update total count if provided
      if (response.totalCount !== undefined) {
        set((state) => {
          const conversationState = state.chatMessages.byConversationId[conversationId];
          if (conversationState) {
            conversationState.totalCount = response.totalCount;
          }
        });
      }
    } catch (error) {
      get().setError(conversationId, error instanceof Error ? error.message : "Failed to load messages");
    } finally {
      get().setLoadingState(conversationId, false);
    }
  },

  loadMoreMessages: async (conversationId: string) => {
    const conversationState = get().getConversationState(conversationId);
    if (!conversationState?.pagination.hasMore || conversationState.pagination.isLoading) {
      return;
    }

    await get().loadMessages({
      conversationId,
      cursor: conversationState.pagination.cursor,
      direction: "before",
    });
  },

  refreshMessages: async (conversationId: string) => {
    await get().loadMessages({ conversationId });
  },

  // ============================================================================
  // Conversation Management
  // ============================================================================

  setActiveConversation: (conversationId: string) => {
    set((state) => {
      state.chatMessages.activeConversationId = conversationId;
    });
  },

  clearConversationMessages: (conversationId: string) => {
    set((state) => {
      if (state.chatMessages.byConversationId[conversationId]) {
        state.chatMessages.byConversationId[conversationId] = createDefaultConversationState(
          state.chatMessages.settings.defaultMaxCacheSize
        );
      }
    });
  },

  clearInactiveConversations: () => {
    set((state) => {
      const cutoffTime = new Date(Date.now() - state.chatMessages.settings.inactiveCleanupMinutes * 60 * 1000).toISOString();
      
      Object.keys(state.chatMessages.byConversationId).forEach(conversationId => {
        // Skip active conversation
        if (conversationId === state.chatMessages.activeConversationId) return;
        
        const conversationState = state.chatMessages.byConversationId[conversationId];
        const lastFetched = conversationState.pagination.lastFetched;
        
        // Clear if not fetched recently
        if (!lastFetched || lastFetched < cutoffTime) {
          delete state.chatMessages.byConversationId[conversationId];
        }
      });
    });
  },

  // ============================================================================
  // Memory Management
  // ============================================================================

  trimConversationCache: (conversationId: string, maxSize?: number) => {
    set((state) => {
      const conversationState = state.chatMessages.byConversationId[conversationId];
      if (conversationState) {
        const size = maxSize || conversationState.maxCacheSize;
        const trimmed = trimMessageCache(conversationState.entities, conversationState.ids, size);
        conversationState.entities = trimmed.entities;
        conversationState.ids = trimmed.ids;
      }
    });
  },

  setMaxCacheSize: (conversationId: string, maxSize: number) => {
    set((state) => {
      const conversationState = state.chatMessages.byConversationId[conversationId];
      if (conversationState) {
        conversationState.maxCacheSize = maxSize;
        
        // Trim immediately if current cache exceeds new size
        if (conversationState.ids.length > maxSize) {
          const trimmed = trimMessageCache(conversationState.entities, conversationState.ids, maxSize);
          conversationState.entities = trimmed.entities;
          conversationState.ids = trimmed.ids;
        }
      }
    });
  },

  // ============================================================================
  // State Management Helpers
  // ============================================================================

  setPaginationState: (conversationId: string, state: Partial<ConversationPaginationState>) => {
    set((storeState) => {
      if (!storeState.chatMessages.byConversationId[conversationId]) {
        storeState.chatMessages.byConversationId[conversationId] = createDefaultConversationState(
          storeState.chatMessages.settings.defaultMaxCacheSize
        );
      }
      
      Object.assign(storeState.chatMessages.byConversationId[conversationId].pagination, state);
    });
  },

  setLoadingState: (conversationId: string, isLoading: boolean) => {
    get().setPaginationState(conversationId, { isLoading });
  },

  setError: (conversationId: string, error: string | undefined) => {
    get().setPaginationState(conversationId, { error });
  },

  // ============================================================================
  // Utility Methods
  // ============================================================================

  getMessageById: (conversationId: string, messageId: string): Message | undefined => {
    return get().chatMessages.byConversationId[conversationId]?.entities[messageId];
  },

  getConversationMessages: (conversationId: string): Message[] => {
    const conversationState = get().chatMessages.byConversationId[conversationId];
    if (!conversationState) return [];
    
    return conversationState.ids
      .map((id: string) => conversationState.entities[id])
      .filter(Boolean)
      .reverse(); // Oldest first for display
  },

  getConversationState: (conversationId: string): ConversationMessageState | undefined => {
    return get().chatMessages.byConversationId[conversationId];
  },

  // ============================================================================
  // Cleanup
  // ============================================================================

  cleanup: () => {
    set((state) => {
      // Clear all conversation data
      state.chatMessages.byConversationId = {};
      state.chatMessages.activeConversationId = undefined;
    });
  },
});

// ============================================================================
// Mock API Function (replace with real implementation)
// ============================================================================

/**
 * Mock function for fetching messages - replace with real API call
 */
async function mockFetchMessages(params: FetchMessagesParams): Promise<FetchMessagesResponse> {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Mock response
  const mockMessages: Message[] = Array.from({ length: params.limit || 20 }, (_, i) => ({
    id: generateTempId(),
    conversationId: params.conversationId,
    content: `Mock message ${i + 1}`,
    type: "text" as const,
    sender: {
      id: i % 2 === 0 ? "user-1" : "assistant-1",
      name: i % 2 === 0 ? "User" : "Assistant",
      type: i % 2 === 0 ? "user" : "assistant",
    },
    timestamp: new Date(Date.now() - i * 60000).toISOString(), // 1 minute apart
    status: "sent" as const,
  }));

  return {
    messages: mockMessages,
    hasMore: true,
    cursor: mockMessages.length > 0 ? createCursor(mockMessages[mockMessages.length - 1]) : undefined,
    totalCount: 1000, // Mock total
  };
}
import type { StateCreator } from 'zustand'
import type { ConversationsState, ConversationMeta, FullConversation } from './schema'

// Forward declaration for GlobalStore
import type { GlobalStore } from '../../types'

// Slice creator type for type-safe slice creation
export type ConversationsSliceCreator<T> = StateCreator<
  GlobalStore,
  [['zustand/immer', never], ['zustand/devtools', never]],
  [],
  T
>

// ============================================================================
// Conversations Slice Interface
// ============================================================================

/**
 * Conversations slice interface (state + actions)
 */
export interface ConversationsSlice extends ConversationsState {
  /**
   * Set conversation meta list (lightweight data for list view)
   * Handles duplicate IDs intelligently - only updates if data has changed
   * 
   * @param metaList - Array of conversation metadata
   */
  setConversationMetaList: (metaList: ConversationMeta[]) => void

  /**
   * Set a single conversation's metadata
   * 
   * @param meta - Conversation metadata
   */
  setConversationMeta: (meta: ConversationMeta) => void

  /**
   * Set full conversation data for a specific conversation
   * Also updates the corresponding meta entry
   * 
   * @param conversation - Full conversation object
   */
  setConversationData: (conversation: FullConversation) => void

  /**
   * Update an existing conversation in conversationData
   * Merges the updates with existing data
   * 
   * @param conversationId - ID of the conversation to update
   * @param updates - Partial conversation updates
   */
  updateConversation: (conversationId: string, updates: Partial<FullConversation>) => void

  /**
   * Get a specific conversation's full data
   * 
   * @param conversationId - ID of the conversation
   * @returns Full conversation object or undefined
   */
  getConversationData: (conversationId: string) => FullConversation | undefined

  /**
   * Get a specific conversation's metadata
   * 
   * @param conversationId - ID of the conversation
   * @returns Conversation metadata or undefined
   */
  getConversationMeta: (conversationId: string) => ConversationMeta | undefined

  /**
   * Check if full conversation data is loaded for a conversation
   * 
   * @param conversationId - ID of the conversation
   * @returns True if full data is loaded
   */
  isConversationDataLoaded: (conversationId: string) => boolean

  /**
   * Remove a conversation from both meta and data stores
   * 
   * @param conversationId - ID of the conversation to remove
   */
  removeConversation: (conversationId: string) => void

  /**
   * Clear all conversation data (useful for logout)
   */
  clearConversations: () => void

  /**
   * Clear only full conversation data, keeping meta intact
   * Useful for memory optimization
   */
  clearConversationData: () => void

  /**
   * Get all conversation IDs from meta
   */
  getConversationIds: () => string[]

  /**
   * Get conversation count
   */
  getConversationCount: () => number
}

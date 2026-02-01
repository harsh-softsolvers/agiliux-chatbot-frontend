import type { ConversationsSlice, ConversationsSliceCreator } from './types'
import type { ConversationsState, ConversationMeta, FullConversation } from './schema'

// ============================================================================
// Initial State
// ============================================================================

const initialConversationsState: ConversationsState = {
  conversationMeta: {},
  conversationData: {},
}

// ============================================================================
// Helper Functions
// ============================================================================

/**
 * Check if two conversation meta objects are equal
 * Used to avoid unnecessary updates
 */
function isMetaEqual(a: ConversationMeta, b: ConversationMeta): boolean {
  return (
    a.id === b.id &&
    a.title === b.title &&
    a.description === b.description &&
    a.createdAt === b.createdAt &&
    a.updatedAt === b.updatedAt
  )
}

/**
 * Extract meta from full conversation object
 */
function extractMetaFromConversation(conversation: FullConversation): ConversationMeta {
  return {
    id: conversation.id,
    title: conversation.title,
    description: conversation.description,
    createdAt: conversation.createdAt,
    updatedAt: conversation.updatedAt,
  }
}

// ============================================================================
// Conversations Slice Creator
// ============================================================================

export const createConversationsSlice: ConversationsSliceCreator<ConversationsSlice> = (
  set,
  get
) => ({
  ...initialConversationsState,

  setConversationMetaList: (metaList) =>
    set(
      (state) => {
        metaList.forEach((meta) => {
          const existing = state.conversationMeta[meta.id]
          
          // Only update if meta doesn't exist or has changed
          if (!existing || !isMetaEqual(existing, meta)) {
            state.conversationMeta[meta.id] = meta
          }
        })
      },
      false,
      'conversations/setConversationMetaList'
    ),

  setConversationMeta: (meta) =>
    set(
      (state) => {
        const existing = state.conversationMeta[meta.id]
        
        // Only update if meta doesn't exist or has changed
        if (!existing || !isMetaEqual(existing, meta)) {
          state.conversationMeta[meta.id] = meta
        }
      },
      false,
      'conversations/setConversationMeta'
    ),

  setConversationData: (conversation) =>
    set(
      (state) => {
        // Store full conversation data
        state.conversationData[conversation.id] = conversation

        // Also update/create meta entry
        const meta = extractMetaFromConversation(conversation)
        const existing = state.conversationMeta[conversation.id]
        
        if (!existing || !isMetaEqual(existing, meta)) {
          state.conversationMeta[conversation.id] = meta
        }
      },
      false,
      'conversations/setConversationData'
    ),

  updateConversation: (conversationId, updates) =>
    set(
      (state) => {
        const existing = state.conversationData[conversationId]
        
        if (existing) {
          // Merge updates with existing data
          state.conversationData[conversationId] = {
            ...existing,
            ...updates,
            // Ensure ID cannot be changed
            id: conversationId,
          }

          // Update meta if relevant fields changed
          if (
            updates.title !== undefined ||
            updates.description !== undefined ||
            updates.createdAt !== undefined ||
            updates.updatedAt !== undefined
          ) {
            const updatedConversation = state.conversationData[conversationId]
            state.conversationMeta[conversationId] = extractMetaFromConversation(updatedConversation)
          }
        }
      },
      false,
      'conversations/updateConversation'
    ),

  getConversationData: (conversationId) => {
    return get().conversationData[conversationId]
  },

  getConversationMeta: (conversationId) => {
    return get().conversationMeta[conversationId]
  },

  isConversationDataLoaded: (conversationId) => {
    return conversationId in get().conversationData
  },

  removeConversation: (conversationId) =>
    set(
      (state) => {
        delete state.conversationMeta[conversationId]
        delete state.conversationData[conversationId]
      },
      false,
      'conversations/removeConversation'
    ),

  clearConversations: () =>
    set(
      (state) => {
        state.conversationMeta = {}
        state.conversationData = {}
      },
      false,
      'conversations/clearConversations'
    ),

  clearConversationData: () =>
    set(
      (state) => {
        state.conversationData = {}
      },
      false,
      'conversations/clearConversationData'
    ),

  getConversationIds: () => {
    return Object.keys(get().conversationMeta)
  },

  getConversationCount: () => {
    return Object.keys(get().conversationMeta).length
  },
})

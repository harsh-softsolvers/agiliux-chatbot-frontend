"use client"

import { useGlobalStore } from '../provider'
import type { GlobalStore } from '../types'
import type { ConversationMeta, FullConversation } from '../slices/conversations'
import { getSortedConversations, filterConversations } from '../slices/conversations'

// ============================================================================
// useConversations Hook
// ============================================================================

/**
 * Hook to access conversation metadata (lightweight list view)
 * 
 * @example
 * ```tsx
 * const { conversations, count } = useConversations()
 * 
 * return (
 *   <div>
 *     {conversations.map(conv => (
 *       <ConversationItem key={conv.id} conversation={conv} />
 *     ))}
 *   </div>
 * )
 * ```
 */
export function useConversations() {
  const conversationMeta = useGlobalStore((state: GlobalStore) => state.conversationMeta)
  const getConversationCount = useGlobalStore((state: GlobalStore) => state.getConversationCount)

  const conversations = getSortedConversations(conversationMeta)
  const count = getConversationCount()

  return {
    conversations,
    conversationMeta,
    count,
  }
}

// ============================================================================
// useConversation Hook
// ============================================================================

/**
 * Hook to access a specific conversation's full data
 * 
 * @param conversationId - ID of the conversation
 * 
 * @example
 * ```tsx
 * const { conversation, isLoaded, meta } = useConversation(conversationId)
 * 
 * if (!isLoaded) return <LoadingSpinner />
 * if (!conversation) return <NotFound />
 * 
 * return <ConversationDetail conversation={conversation} />
 * ```
 */
export function useConversation(conversationId: string | null) {
  const getConversationData = useGlobalStore((state: GlobalStore) => state.getConversationData)
  const getConversationMeta = useGlobalStore((state: GlobalStore) => state.getConversationMeta)
  const isConversationDataLoaded = useGlobalStore(
    (state: GlobalStore) => state.isConversationDataLoaded
  )

  if (!conversationId) {
    return {
      conversation: undefined,
      meta: undefined,
      isLoaded: false,
    }
  }

  const conversation = getConversationData(conversationId)
  const meta = getConversationMeta(conversationId)
  const isLoaded = isConversationDataLoaded(conversationId)

  return {
    conversation,
    meta,
    isLoaded,
  }
}

// ============================================================================
// useConversationActions Hook
// ============================================================================

/**
 * Hook to access conversation actions
 * 
 * @example
 * ```tsx
 * const { setMetaList, setData, updateConversation, removeConversation } = useConversationActions()
 * 
 * // Load conversation list
 * const loadConversations = async () => {
 *   const list = await fetchConversationList()
 *   setMetaList(list)
 * }
 * 
 * // Load full conversation
 * const loadConversation = async (id: string) => {
 *   const data = await fetchConversation(id)
 *   setData(data)
 * }
 * ```
 */
export function useConversationActions() {
  const setConversationMetaList = useGlobalStore(
    (state: GlobalStore) => state.setConversationMetaList
  )
  const setConversationMeta = useGlobalStore((state: GlobalStore) => state.setConversationMeta)
  const setConversationData = useGlobalStore((state: GlobalStore) => state.setConversationData)
  const updateConversation = useGlobalStore((state: GlobalStore) => state.updateConversation)
  const removeConversation = useGlobalStore((state: GlobalStore) => state.removeConversation)
  const clearConversations = useGlobalStore((state: GlobalStore) => state.clearConversations)
  const clearConversationData = useGlobalStore((state: GlobalStore) => state.clearConversationData)

  return {
    setMetaList: setConversationMetaList,
    setMeta: setConversationMeta,
    setData: setConversationData,
    updateConversation,
    removeConversation,
    clearConversations,
    clearConversationData,
  }
}

// ============================================================================
// useConversationSearch Hook
// ============================================================================

/**
 * Hook to search conversations by query
 * 
 * @param query - Search query string
 * 
 * @example
 * ```tsx
 * const [query, setQuery] = useState('')
 * const { results, hasResults } = useConversationSearch(query)
 * 
 * return (
 *   <div>
 *     <input value={query} onChange={(e) => setQuery(e.target.value)} />
 *     {results.map(conv => <ConversationItem key={conv.id} conversation={conv} />)}
 *   </div>
 * )
 * ```
 */
export function useConversationSearch(query: string) {
  const conversationMeta = useGlobalStore((state: GlobalStore) => state.conversationMeta)

  const results = query.trim() 
    ? filterConversations(conversationMeta, query)
    : getSortedConversations(conversationMeta)

  return {
    results,
    hasResults: results.length > 0,
    count: results.length,
  }
}

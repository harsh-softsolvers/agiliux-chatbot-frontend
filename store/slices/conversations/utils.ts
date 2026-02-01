import type { ConversationMeta, FullConversation } from './schema'

// ============================================================================
// Selector Helpers
// ============================================================================

/**
 * Get sorted conversation list by updatedAt (most recent first)
 */
export function getSortedConversations(
  conversationMeta: Record<string, ConversationMeta>
): ConversationMeta[] {
  return Object.values(conversationMeta).sort((a, b) => {
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  })
}

/**
 * Get sorted conversation list by createdAt (newest first)
 */
export function getSortedConversationsByCreated(
  conversationMeta: Record<string, ConversationMeta>
): ConversationMeta[] {
  return Object.values(conversationMeta).sort((a, b) => {
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  })
}

/**
 * Filter conversations by search query (title or description)
 */
export function filterConversations(
  conversationMeta: Record<string, ConversationMeta>,
  query: string
): ConversationMeta[] {
  const lowerQuery = query.toLowerCase()
  
  return Object.values(conversationMeta).filter((meta) => {
    const titleMatch = meta.title.toLowerCase().includes(lowerQuery)
    const descriptionMatch = meta.description?.toLowerCase().includes(lowerQuery)
    return titleMatch || descriptionMatch
  })
}

/**
 * Get unread count for a conversation
 */
export function getUnreadCount(conversation: FullConversation | undefined): number {
  if (!conversation) return 0
  return conversation.summary.unreadCount
}

/**
 * Get participant count for a conversation
 */
export function getParticipantCount(conversation: FullConversation | undefined): number {
  if (!conversation) return 0
  return conversation.summary.participantCount
}

/**
 * Check if user is owner of conversation
 */
export function isConversationOwner(
  conversation: FullConversation | undefined,
  userId: string
): boolean {
  if (!conversation) return false
  
  const participant = conversation.participants.find((p) => p.userId === userId)
  return participant?.role === 'OWNER'
}

/**
 * Check if user is admin or owner of conversation
 */
export function isConversationAdminOrOwner(
  conversation: FullConversation | undefined,
  userId: string
): boolean {
  if (!conversation) return false
  
  const participant = conversation.participants.find((p) => p.userId === userId)
  return participant?.role === 'OWNER' || participant?.role === 'ADMIN'
}

/**
 * Format last activity timestamp
 */
export function formatLastActivity(lastActivity: string): string {
  const now = new Date()
  const activityDate = new Date(lastActivity)
  const diffMs = now.getTime() - activityDate.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  
  return activityDate.toLocaleDateString()
}

/**
 * Get conversation type label
 */
export function getConversationTypeLabel(conversation: FullConversation): string {
  switch (conversation.type) {
    case 'DIRECT':
      return 'Direct Message'
    case 'GROUP':
      return 'Group Chat'
    case 'CHANNEL':
      return 'Channel'
    default:
      return 'Conversation'
  }
}

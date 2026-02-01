// Conversations slice exports
export { createConversationsSlice } from './slice'
export type { ConversationsSlice, ConversationsSliceCreator } from './types'

// Schemas
export {
  ConversationMetaSchema,
  FullConversationSchema,
  ConversationsStateSchema,
  ConversationTypeSchema,
  ConversationStatusSchema,
  ConversationPrioritySchema,
  ParticipantRoleSchema,
  ParticipantSchema,
  ConversationSettingsSchema,
  ConversationSummarySchema,
} from './schema'

// Types
export type {
  ConversationMeta,
  FullConversation,
  ConversationsState,
  ConversationType,
  ConversationStatus,
  ConversationPriority,
  ParticipantRole,
  Participant,
  ConversationSettings,
  ConversationSummary,
} from './schema'

// Utility functions
export {
  getSortedConversations,
  getSortedConversationsByCreated,
  filterConversations,
  getUnreadCount,
  getParticipantCount,
  isConversationOwner,
  isConversationAdminOrOwner,
  formatLastActivity,
  getConversationTypeLabel,
} from './utils'

// Store factory and types
export { createGlobalStore, defaultInitState } from './store'
export type { GlobalStoreApi, GlobalStoreInitState } from './store'

// Provider and hooks for Next.js
export {
  GlobalStoreProvider,
  GlobalStoreContext,
  useGlobalStore,
  useDeviceStore,
} from './provider'
export type { GlobalStoreProviderProps } from './provider'

// Export user initialization and access hooks
export { useInitializeUser, useUser, useUserActions } from './hooks'

// Export conversation hooks
export {
  useConversations,
  useConversation,
  useConversationActions,
  useConversationSearch,
} from './hooks'

// Export types
export type {
  GlobalStore,
  DeviceSlice,
  DeviceInfo,
  DeviceState,
  DeviceType,
  UserSlice,
  UserInfo,
  SessionInfo,
  UserData,
  UserState,
  ConversationsSlice,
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
} from './types'

// Export schemas for validation
export {
  DeviceInfoSchema,
  DeviceStateSchema,
  DeviceTypeSchema,
  UserInfoSchema,
  SessionInfoSchema,
  UserDataSchema,
  UserStateSchema,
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
} from './slices'

// Export user utilities
export {
  fetchUserData,
  getFullName,
  getFirstName,
  isSessionExpiringSoon,
  formatExpiryTime,
} from './slices/user'

// Export conversation utilities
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
} from './slices/conversations'

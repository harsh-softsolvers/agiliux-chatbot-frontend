// Import slice types
import type { DeviceSlice } from './slices/device'
import type { UserSlice } from './slices/user'
import type { ConversationsSlice } from './slices/conversations'
import type { MessagesSlice } from './slices/messages'

// Global store type combining all slices
export type GlobalStore = DeviceSlice & UserSlice & ConversationsSlice & MessagesSlice

// Re-export slice types for convenience
export type { DeviceSlice, DeviceSliceCreator, DeviceInfo, DeviceState, DeviceType } from './slices/device'
export type { UserSlice, UserSliceCreator, UserInfo, SessionInfo, UserData, UserState } from './slices/user'
export type {
  ConversationsSlice,
  ConversationsSliceCreator,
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
} from './slices/conversations'

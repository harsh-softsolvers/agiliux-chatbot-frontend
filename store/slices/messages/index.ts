/**
 * Messages Store Index
 * 
 * Entry point for the messages store slice.
 * Exports all types, selectors, and utilities needed by components.
 */

// Core slice
export { createMessagesSlice } from "./slice";

// Types
export type {
  Message,
  MessageSender,
  MessageAttachment,
  MessageStatus,
  MessageType,
  MessageCursor,
  MessagesState,
  MessagesActions,
  MessagesSlice,
  MessagesSliceCreator,
  ConversationMessageState,
  ConversationPaginationState,
  FetchMessagesParams,
  FetchMessagesResponse,
  SendMessageRequest,
} from "./types";

// Selectors
export {
  selectConversationMessages,
  selectMessageById,
  selectLatestMessage,
  selectPendingMessages,
  selectPaginationState,
  selectHasMore,
  selectIsLoading,
  selectIsLoaded,
  selectError,
  selectConversationState,
  selectActiveConversationMessages,
  selectActiveConversationId,
  selectMessageCount,
  selectTotalMessageCount,
  selectUnreadCount,
  selectConversationExists,
  selectLoadedConversationIds,
  selectInactiveConversations,
  createConversationMessagesSelector,
  selectMessageRange,
} from "./selectors";

// API utilities (for external API integration) 
export type { MessagesAPI } from "./api";
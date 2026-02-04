import { createStore } from "zustand/vanilla";
import { devtools, subscribeWithSelector } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { GlobalStore } from "./types";
import {
  createDeviceSlice,
  createUserSlice,
  createConversationsSlice,
  createMessagesSlice,
} from "./slices";
import { getOrCreateDeviceInfo } from "./slices/device";
import type { DeviceState } from "./slices/device";
import type { UserState } from "./slices/user";
import type { ConversationsState } from "./slices/conversations";
import type { MessagesState } from "./slices/messages";

// Initial state type for hydration
export type GlobalStoreInitState = Partial<
  DeviceState & UserState & ConversationsState & MessagesState
>;

// Default initial state
export const defaultInitState: GlobalStoreInitState = {
  deviceInfo: getOrCreateDeviceInfo(),
  userData: null,
  conversationMeta: {
    "convo-1": {
      id: "convo-1",
      title: "Project Kickoff",
      description: "Initial meeting to discuss project scope and objectives.",
      createdAt: "2026-01-31T07:00:00.000Z",
      updatedAt: "2026-01-31T08:00:00.000Z",
    },
    "convo-2": {
      id: "convo-2",
      title: "Project Kickoff - Duplicate",
      description: "Initial meeting to discuss project scope and objectives.",
      createdAt: "2026-01-31T07:00:00.000Z",
      updatedAt: "2026-01-31T08:00:00.000Z",
    },
  },
  conversationData: {},
  // Messages slice defaults - nested structure
  chatMessages: {
    byConversationId: {
      "convo-1": {
        ids: [],
        entities: {
          "msg-1": {
            id: "msg-1",
            conversationId: "convo-1",
            content: "Hello, team! Welcome to the project kickoff meeting.",
            type: "text",
            sender: {
              id: "user-1",
              name: "Alice",
              type: "user",
            },
            timestamp: "2026-01-31T07:05:00.000Z",
            status: "sent",
            attachments: [],
            parentId: undefined,
          },
          "msg-2": {
            id: "msg-2",
            conversationId: "convo-1",
            content: "Thank you, Alice! Looking forward to collaborating.",
            type: "text",
            sender: {
              id: "user-2",
              name: "Bob",
              type: "user",
            },
            timestamp: "2026-01-31T07:06:00.000Z",
            status: "sent",
            attachments: [],
            parentId: "msg-1",
          },
        },
        pagination: {
          hasMore: true,
          isLoading: false,
          isLoaded: false,
        },
        maxCacheSize: 100,
        totalCount: undefined,
      },
      "convo-2": {
        ids: [],
        entities: {},
        pagination: {
          hasMore: true,
          isLoading: false,
          isLoaded: false,
        },
        maxCacheSize: 100,
        totalCount: undefined,
      }
    },
    activeConversationId: undefined,
    settings: {
      defaultMaxCacheSize: 100,
      inactiveCleanupMinutes: 60,
    },
  },
};

// Store factory function - creates a new store instance per request
export const createGlobalStore = (
  initState: GlobalStoreInitState = defaultInitState
) => {
  return createStore<GlobalStore>()(
    devtools(
      subscribeWithSelector(
        immer((...args) => ({
          ...createDeviceSlice(...args),
          ...createUserSlice(...args),
          ...createConversationsSlice(...args),
          ...createMessagesSlice(...args),
          // Override with initial state for hydration
          ...initState,
        }))
      ),
      {
        name: "global-store",
        enabled: process.env.NODE_ENV === "development",
        trace: process.env.NODE_ENV === "development",
        anonymousActionType: "unknown",
        serialize: {
          options: {
            map: true,
            set: true,
            date: true,
            symbol: true,
            undefined: true,
          },
        },
      }
    )
  );
};

// Store API type
export type GlobalStoreApi = ReturnType<typeof createGlobalStore>;

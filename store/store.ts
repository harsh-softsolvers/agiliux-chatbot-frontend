import { createStore } from "zustand/vanilla";
import { devtools, subscribeWithSelector } from "zustand/middleware";
import { immer } from "zustand/middleware/immer";

import type { GlobalStore } from "./types";
import {
  createDeviceSlice,
  createUserSlice,
  createConversationsSlice,
} from "./slices";
import { getOrCreateDeviceInfo, type DeviceState } from "./slices/device";
import type { UserState } from "./slices/user";
import type { ConversationsState } from "./slices/conversations";

// Initial state type for hydration
export type GlobalStoreInitState = Partial<
  DeviceState & UserState & ConversationsState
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

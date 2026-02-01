import type { StateCreator } from 'zustand'
import type { UserState, UserData } from './schema'

// Forward declaration for GlobalStore
import type { GlobalStore } from '../../types'

// Slice creator type for type-safe slice creation
export type UserSliceCreator<T> = StateCreator<
  GlobalStore,
  [['zustand/immer', never], ['zustand/devtools', never]],
  [],
  T
>

// ============================================================================
// User Slice Interface
// ============================================================================

/**
 * User slice interface (state + actions)
 */
export interface UserSlice extends UserState {
  /**
   * Set user data after successful authentication/validation
   */
  setUserData: (userData: UserData) => void

  /**
   * Clear user data (logout)
   */
  clearUserData: () => void

  /**
   * Check if session is expired
   */
  isSessionExpired: () => boolean

  /**
   * Get time until session expires (in milliseconds)
   */
  getTimeUntilExpiry: () => number | null
}

import type { UserSlice, UserSliceCreator } from './types'
import type { UserState } from './schema'

// ============================================================================
// Initial State
// ============================================================================

const initialUserState: UserState = {
  userData: null,
}

// ============================================================================
// User Slice Creator
// ============================================================================

export const createUserSlice: UserSliceCreator<UserSlice> = (set, get) => ({
  ...initialUserState,

  setUserData: (userData) =>
    set(
      (state) => {
        state.userData = userData
      },
      false,
      'user/setUserData'
    ),

  clearUserData: () =>
    set(
      (state) => {
        state.userData = null
      },
      false,
      'user/clearUserData'
    ),

  isSessionExpired: () => {
    const { userData } = get()
    if (!userData) return true
    return Date.now() > userData.sessionInfo.expiresAt
  },

  getTimeUntilExpiry: () => {
    const { userData } = get()
    if (!userData) return null
    const timeRemaining = userData.sessionInfo.expiresAt - Date.now()
    return timeRemaining > 0 ? timeRemaining : 0
  },
})

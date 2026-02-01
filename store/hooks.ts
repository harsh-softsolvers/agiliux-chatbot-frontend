"use client"

import { useEffect } from 'react'
import { useGlobalStore } from './provider'
import { fetchUserData } from './slices/user'
import type { GlobalStore } from './types'

// ============================================================================
// Re-export conversation hooks
// ============================================================================

export {
  useConversations,
  useConversation,
  useConversationActions,
  useConversationSearch,
} from './hooks/conversations'

// ============================================================================
// useInitializeUser Hook
// ============================================================================

/**
 * Hook to initialize user data on app load
 * 
 * This hook should be called once at the root level (e.g., in layout or app component)
 * It fetches user data from /api/user and updates the store
 * If no user data is found, clears the store (middleware handles redirect to login)
 * 
 * Uses useEffect for client-side initialization after hydration
 */
export function useInitializeUser() {
  const setUserData = useGlobalStore((state: GlobalStore) => state.setUserData)
  const clearUserData = useGlobalStore((state: GlobalStore) => state.clearUserData)
  const userData = useGlobalStore((state: GlobalStore) => state.userData)

  useEffect(() => {
    // Only fetch if we don't already have user data
    if (userData !== null) return

    let isMounted = true

    const initializeUser = async () => {
      try {
        const data = await fetchUserData()

        if (!isMounted) return

        if (data) {
          // User is authenticated, update store
          setUserData(data)
        } else {
          // No user data means not authenticated or session invalid
          // Just clear the store - middleware will handle redirect to login
          clearUserData()
        }
      } catch (error) {
        if (!isMounted) return
        
        console.error('Failed to initialize user:', error)
        
        // On error, just clear data - middleware will handle redirect
        clearUserData()
      }
    }

    initializeUser()

    // Cleanup function
    return () => {
      isMounted = false
    }
  }, []) // Empty dependency array - run once on mount
}

// ============================================================================
// useUser Hook
// ============================================================================

/**
 * Hook to access user data from the store
 * 
 * @example
 * ```tsx
 * const { userData, isAuthenticated } = useUser()
 * 
 * if (!isAuthenticated) return <LoginPrompt />
 * 
 * return <div>Welcome, {userData.user.firstName}!</div>
 * ```
 */
export function useUser() {
  const userData = useGlobalStore((state: GlobalStore) => state.userData)
  const isSessionExpired = useGlobalStore((state: GlobalStore) => state.isSessionExpired)
  const getTimeUntilExpiry = useGlobalStore((state: GlobalStore) => state.getTimeUntilExpiry)

  return {
    userData,
    isAuthenticated: userData !== null && !isSessionExpired(),
    isSessionExpired,
    getTimeUntilExpiry,
  }
}

// ============================================================================
// useUserActions Hook
// ============================================================================

/**
 * Hook to access user actions from the store
 * 
 * @example
 * ```tsx
 * const { logout, refreshUserData } = useUserActions()
 * 
 * const handleLogout = () => {
 *   logout()
 *   router.push('/login')
 * }
 * ```
 */
export function useUserActions() {
  const setUserData = useGlobalStore((state: GlobalStore) => state.setUserData)
  const clearUserData = useGlobalStore((state: GlobalStore) => state.clearUserData)

  const refreshUserData = async () => {
    try {
      const data = await fetchUserData()
      if (data) {
        setUserData(data)
      } else {
        clearUserData()
      }
    } catch (error) {
      console.error('Failed to refresh user data:', error)
      clearUserData()
    }
  }

  const logout = () => {
    clearUserData()
  }

  return {
    refreshUserData,
    logout,
  }
}

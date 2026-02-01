import type { UserData } from './schema'

// ============================================================================
// API Response Types (from /api/user)
// ============================================================================

interface UserDetailsSuccessResponse {
  code: string
  message: string
  data: {
    user: {
      email: string
      firstName: string
      lastName: string
    }
    sessionInfo: {
      expiresAt: number
      lastAccessedAt: number
      rotationCount: number
    }
  }
}

interface UserDetailsErrorResponse {
  code: string
  message: string
  reason?: string
}

// ============================================================================
// Fetch User Data
// ============================================================================

/**
 * Fetches user details from the /api/user endpoint
 * 
 * @returns UserData if successful, null if authentication failed or error occurred
 */
export async function fetchUserData(): Promise<UserData | null> {
  try {
    const response = await fetch('/api/user', {
      method: 'GET',
      credentials: 'include', // Include cookies
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      // Handle authentication errors (401, 403)
      if (response.status === 401 || response.status === 403) {
        console.warn('User not authenticated or session invalid')
        return null
      }

      // Handle other errors
      const errorData: UserDetailsErrorResponse = await response.json()
      console.error('Failed to fetch user data:', errorData.message)
      return null
    }

    const data: UserDetailsSuccessResponse = await response.json()

    // Transform API response to UserData format
    const userData: UserData = {
      user: {
        email: data.data.user.email,
        firstName: data.data.user.firstName,
        lastName: data.data.user.lastName,
      },
      sessionInfo: {
        expiresAt: data.data.sessionInfo.expiresAt,
        lastAccessedAt: data.data.sessionInfo.lastAccessedAt,
        rotationCount: data.data.sessionInfo.rotationCount,
      },
      lastLogin: data.data.sessionInfo.lastAccessedAt, // Use lastAccessedAt as lastLogin
    }

    return userData
  } catch (error) {
    console.error('Error fetching user data:', error)
    return null
  }
}

// ============================================================================
// Format Helper Functions
// ============================================================================

/**
 * Get full name from user data
 */
export function getFullName(userData: UserData | null): string {
  if (!userData) return 'Guest'
  return `${userData.user.firstName} ${userData.user.lastName}`.trim()
}

/**
 * Get first name from user data
 */
export function getFirstName(userData: UserData | null): string {
  if (!userData) return 'Guest'
  return userData.user.firstName
}

/**
 * Check if session is expiring soon (within 5 minutes)
 */
export function isSessionExpiringSoon(userData: UserData | null): boolean {
  if (!userData) return false
  const fiveMinutes = 5 * 60 * 1000
  const timeRemaining = userData.sessionInfo.expiresAt - Date.now()
  return timeRemaining > 0 && timeRemaining <= fiveMinutes
}

/**
 * Format session expiry time as human-readable string
 */
export function formatExpiryTime(expiresAt: number): string {
  const now = Date.now()
  const timeRemaining = expiresAt - now

  if (timeRemaining <= 0) return 'Expired'

  const hours = Math.floor(timeRemaining / (1000 * 60 * 60))
  const minutes = Math.floor((timeRemaining % (1000 * 60 * 60)) / (1000 * 60))

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }
  return `${minutes}m`
}

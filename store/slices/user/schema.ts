import { z } from 'zod'

// ============================================================================
// User Info Schema
// ============================================================================

/**
 * User information schema based on API response
 */
export const UserInfoSchema = z.object({
  email: z.string().email(),
  firstName: z.string(),
  lastName: z.string(),
})

export type UserInfo = z.infer<typeof UserInfoSchema>

// ============================================================================
// Session Info Schema
// ============================================================================

/**
 * Session information schema
 */
export const SessionInfoSchema = z.object({
  expiresAt: z.number(), // Timestamp in milliseconds
  lastAccessedAt: z.number(), // Timestamp in milliseconds
  rotationCount: z.number(),
})

export type SessionInfo = z.infer<typeof SessionInfoSchema>

// ============================================================================
// User Data Schema (User + Session)
// ============================================================================

/**
 * Combined user data schema including session info
 */
export const UserDataSchema = z.object({
  user: UserInfoSchema,
  sessionInfo: SessionInfoSchema,
  lastLogin: z.number(), // Timestamp when session was created/logged in
})

export type UserData = z.infer<typeof UserDataSchema>

// ============================================================================
// User State Schema
// ============================================================================

/**
 * User state schema for the store
 */
export const UserStateSchema = z.object({
  userData: UserDataSchema.nullable(),
})

export type UserState = z.infer<typeof UserStateSchema>

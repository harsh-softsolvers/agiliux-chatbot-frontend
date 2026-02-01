import { z } from 'zod'

// ============================================================================
// Enums
// ============================================================================

export const ConversationTypeSchema = z.enum(['DIRECT', 'GROUP', 'CHANNEL'])
export type ConversationType = z.infer<typeof ConversationTypeSchema>

export const ConversationStatusSchema = z.enum(['ACTIVE', 'ARCHIVED', 'DELETED'])
export type ConversationStatus = z.infer<typeof ConversationStatusSchema>

export const ConversationPrioritySchema = z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT'])
export type ConversationPriority = z.infer<typeof ConversationPrioritySchema>

export const ParticipantRoleSchema = z.enum(['OWNER', 'ADMIN', 'MEMBER', 'GUEST'])
export type ParticipantRole = z.infer<typeof ParticipantRoleSchema>

// ============================================================================
// Participant Schema
// ============================================================================

export const ParticipantSchema = z.object({
  userId: z.string(),
  role: ParticipantRoleSchema,
  isActive: z.boolean(),
  unreadCount: z.number().int().min(0),
})

export type Participant = z.infer<typeof ParticipantSchema>

// ============================================================================
// Conversation Settings Schema
// ============================================================================

export const ConversationSettingsSchema = z.object({
  allowFileSharing: z.boolean(),
  enableNotifications: z.boolean(),
})

export type ConversationSettings = z.infer<typeof ConversationSettingsSchema>

// ============================================================================
// Conversation Summary Schema
// ============================================================================

export const ConversationSummarySchema = z.object({
  lastActivity: z.string(), // ISO 8601 timestamp
  participantCount: z.number().int().min(0),
  unreadCount: z.number().int().min(0),
})

export type ConversationSummary = z.infer<typeof ConversationSummarySchema>

// ============================================================================
// Conversation Meta Schema (Lightweight)
// ============================================================================

/**
 * Lightweight conversation metadata for list views
 * Only includes essential fields to minimize payload
 */
export const ConversationMetaSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  createdAt: z.string(), // ISO 8601 timestamp
  updatedAt: z.string(), // ISO 8601 timestamp
})

export type ConversationMeta = z.infer<typeof ConversationMetaSchema>

// ============================================================================
// Full Conversation Schema
// ============================================================================

/**
 * Complete conversation object with all details
 * Loaded lazily when user opens a specific conversation
 */
export const FullConversationSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string().optional(),
  type: ConversationTypeSchema,
  status: ConversationStatusSchema,
  priority: ConversationPrioritySchema,
  tenantId: z.string(),
  creatorId: z.string(),
  participants: z.array(ParticipantSchema),
  settings: ConversationSettingsSchema,
  summary: ConversationSummarySchema,
  tags: z.array(z.string()).optional(),
  createdAt: z.string(), // ISO 8601 timestamp
  updatedAt: z.string(), // ISO 8601 timestamp
})

export type FullConversation = z.infer<typeof FullConversationSchema>

// ============================================================================
// Conversations State Schema
// ============================================================================

/**
 * Normalized conversation state structure
 * Separates lightweight meta from full conversation data
 */
export const ConversationsStateSchema = z.object({
  conversationMeta: z.record(z.string(), ConversationMetaSchema),
  conversationData: z.record(z.string(), FullConversationSchema),
})

export type ConversationsState = z.infer<typeof ConversationsStateSchema>

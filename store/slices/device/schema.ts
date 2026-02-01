import { z } from 'zod'

// ============================================
// Device Type Schema
// ============================================
export const DeviceTypeSchema = z.enum(['mobile', 'desktop', 'tablet', 'unknown'])

export type DeviceType = z.infer<typeof DeviceTypeSchema>

// ============================================
// Device Info Schema
// ============================================
export const DeviceInfoSchema = z.object({
  deviceId: z.string().uuid(),
  deviceType: DeviceTypeSchema,
  os: z.string(),
  browser: z.string(),
  userAgent: z.string(),
})

export type DeviceInfo = z.infer<typeof DeviceInfoSchema>

// ============================================
// Device State Schema
// ============================================
export const DeviceStateSchema = z.object({
  deviceInfo: DeviceInfoSchema.nullable(),
})

export type DeviceState = z.infer<typeof DeviceStateSchema>

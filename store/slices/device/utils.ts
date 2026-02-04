import { generateUUID } from '@/lib/utils'
import type { DeviceInfo, DeviceType } from './schema'

const DEVICE_INFO_STORAGE_KEY = 'device-info'

/**
 * Detect device type from user agent
 */
export function detectDeviceType(userAgent: string): DeviceType {
  const ua = userAgent.toLowerCase()

  if (/tablet|ipad|playbook|silk/i.test(ua)) {
    return 'tablet'
  }

  if (/mobile|iphone|ipod|android|blackberry|opera mini|iemobile/i.test(ua)) {
    return 'mobile'
  }

  if (/windows|macintosh|linux|cros/i.test(ua)) {
    return 'desktop'
  }

  return 'unknown'
}

/**
 * Detect operating system from user agent
 */
export function detectOS(userAgent: string): string {
  const ua = userAgent.toLowerCase()

  if (ua.includes('win')) return 'Windows'
  if (ua.includes('mac')) return 'macOS'
  if (ua.includes('linux')) return 'Linux'
  if (ua.includes('android')) return 'Android'
  if (ua.includes('iphone') || ua.includes('ipad')) return 'iOS'
  if (ua.includes('cros')) return 'ChromeOS'

  return 'Unknown'
}

/**
 * Detect browser from user agent
 */
export function detectBrowser(userAgent: string): string {
  const ua = userAgent.toLowerCase()

  // Order matters - check more specific browsers first
  if (ua.includes('edg/')) return 'Edge'
  if (ua.includes('opr/') || ua.includes('opera')) return 'Opera'
  if (ua.includes('chrome') && !ua.includes('edg/')) return 'Chrome'
  if (ua.includes('safari') && !ua.includes('chrome')) return 'Safari'
  if (ua.includes('firefox')) return 'Firefox'
  if (ua.includes('msie') || ua.includes('trident/')) return 'Internet Explorer'

  return 'Unknown'
}

/**
 * Generate a new device info object
 */
export function generateDeviceInfo(): DeviceInfo {
  const userAgent = typeof window !== 'undefined' ? navigator.userAgent : ''

  return {
    deviceId: generateUUID(),
    deviceType: detectDeviceType(userAgent),
    os: detectOS(userAgent),
    browser: detectBrowser(userAgent),
    userAgent,
  }
}

/**
 * Save device info to localStorage
 */
export function saveDeviceInfoToStorage(deviceInfo: DeviceInfo): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.setItem(DEVICE_INFO_STORAGE_KEY, JSON.stringify(deviceInfo))
  } catch (error) {
    console.error('Failed to save device info to localStorage:', error)
  }
}

/**
 * Load device info from localStorage
 */
export function loadDeviceInfoFromStorage(): DeviceInfo | null {
  if (typeof window === 'undefined') return null

  try {
    const stored = localStorage.getItem(DEVICE_INFO_STORAGE_KEY)
    if (!stored) return null

    const parsed = JSON.parse(stored) as DeviceInfo

    // Validate that all required fields exist
    if (
      parsed.deviceId &&
      parsed.deviceType &&
      parsed.os &&
      parsed.browser &&
      parsed.userAgent
    ) {
      return parsed
    }

    return null
  } catch (error) {
    console.error('Failed to load device info from localStorage:', error)
    return null
  }
}

/**
 * Clear device info from localStorage
 */
export function clearDeviceInfoFromStorage(): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(DEVICE_INFO_STORAGE_KEY)
  } catch (error) {
    console.error('Failed to clear device info from localStorage:', error)
  }
}

/**
 * Get or create device info
 * Loads from localStorage if valid, otherwise generates new
 */
export function getOrCreateDeviceInfo(): DeviceInfo {
  const stored = loadDeviceInfoFromStorage()
  if (stored) {
    return stored
  }

  const newDeviceInfo = generateDeviceInfo()
  saveDeviceInfoToStorage(newDeviceInfo)

  return newDeviceInfo
}

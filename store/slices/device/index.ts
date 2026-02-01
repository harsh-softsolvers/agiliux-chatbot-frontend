// Device slice exports
export { createDeviceSlice } from './slice'
export type { DeviceSlice, DeviceSliceCreator } from './types'
export { DeviceInfoSchema, DeviceStateSchema, DeviceTypeSchema } from './schema'
export type { DeviceInfo, DeviceState, DeviceType } from './schema'

// Utility functions
export {
  generateDeviceInfo,
  getOrCreateDeviceInfo,
  saveDeviceInfoToStorage,
  loadDeviceInfoFromStorage,
  clearDeviceInfoFromStorage,
  detectDeviceType,
  detectOS,
  detectBrowser,
} from './utils'

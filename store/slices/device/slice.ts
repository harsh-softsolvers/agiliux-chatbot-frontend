import type { DeviceSlice, DeviceSliceCreator } from './types'
import type { DeviceState } from './schema'
import {
  getOrCreateDeviceInfo,
  saveDeviceInfoToStorage,
  clearDeviceInfoFromStorage,
} from './utils'

// Initial state - always null, will be hydrated on client
const initialDeviceState: DeviceState = {
  deviceInfo: null,
}

export const createDeviceSlice: DeviceSliceCreator<DeviceSlice> = (set, get) => ({
  ...initialDeviceState,

  initializeDeviceInfo: () => {
    // Only run on client side and if not already initialized
    if (typeof window === 'undefined') return
    if (get().deviceInfo !== null) return

    const deviceInfo = getOrCreateDeviceInfo()
    set(
      (state) => {
        state.deviceInfo = deviceInfo
      },
      false,
      'device/initializeDeviceInfo'
    )
  },

  setDeviceInfo: (deviceInfo) =>
    set(
      (state) => {
        state.deviceInfo = deviceInfo
        // Persist to localStorage
        saveDeviceInfoToStorage(deviceInfo)
      },
      false,
      'device/setDeviceInfo'
    ),

  clearDeviceInfo: () =>
    set(
      (state) => {
        state.deviceInfo = null
        // Clear from localStorage
        clearDeviceInfoFromStorage()
      },
      false,
      'device/clearDeviceInfo'
    ),
})

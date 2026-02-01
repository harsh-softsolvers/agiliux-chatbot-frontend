import type { StateCreator } from 'zustand'
import type { DeviceState, DeviceInfo } from './schema'

// Forward declaration for GlobalStore (will be defined in main types)
import type { GlobalStore } from '../../types'

// Slice creator type for type-safe slice creation
export type DeviceSliceCreator<T> = StateCreator<
  GlobalStore,
  [['zustand/immer', never], ['zustand/devtools', never]],
  [],
  T
>

// Device slice interface (state + actions)
export interface DeviceSlice extends DeviceState {
  initializeDeviceInfo: () => void
  setDeviceInfo: (deviceInfo: DeviceInfo) => void
  clearDeviceInfo: () => void
}

'use client'

import { type ReactNode, createContext, useContext, useRef } from 'react'
import { useStore } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

import type { GlobalStore } from './types'
import {
  createGlobalStore,
  type GlobalStoreApi,
  type GlobalStoreInitState,
  defaultInitState,
} from './store'

// Create context for the store
export const GlobalStoreContext = createContext<GlobalStoreApi | undefined>(undefined)

// Provider props
export interface GlobalStoreProviderProps {
  children: ReactNode
  initialState?: GlobalStoreInitState
}

// Provider component - creates store per request
export const GlobalStoreProvider = ({
  children,
  initialState,
}: GlobalStoreProviderProps) => {
  const storeRef = useRef<GlobalStoreApi | null>(null)

  // Create store only once per component lifecycle
  if (storeRef.current === null) {
    storeRef.current = createGlobalStore({
      ...defaultInitState,
      ...initialState,
    })
  }

  // Initialize device info after hydration on client
  // useEffect(() => {
  //   storeRef.current?.getState().initializeDeviceInfo()
  // }, [])

  return (
    <GlobalStoreContext.Provider value={storeRef.current}>
      {children}
    </GlobalStoreContext.Provider>
  )
}

// Hook to access the global store with selector
export function useGlobalStore<T>(selector: (store: GlobalStore) => T): T {
  const storeContext = useContext(GlobalStoreContext)

  if (!storeContext) {
    throw new Error('useGlobalStore must be used within GlobalStoreProvider')
  }

  return useStore(storeContext, selector)
}

export const useDeviceStore = () => {
  const storeContext = useContext(GlobalStoreContext)

  if (!storeContext) {
    throw new Error('useDeviceStore must be used within GlobalStoreProvider')
  }

  return useStore(
    storeContext,
    useShallow((state: GlobalStore) => ({
      deviceInfo: state.deviceInfo,
      initializeDeviceInfo: state.initializeDeviceInfo,
      setDeviceInfo: state.setDeviceInfo,
      clearDeviceInfo: state.clearDeviceInfo,
    }))
  )
}

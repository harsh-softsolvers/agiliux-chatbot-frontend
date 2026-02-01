"use client"

import { useInitializeUser } from '@/store'
import { usePathname } from 'next/navigation'

// ============================================================================
// UserInitializer Component
// ============================================================================

/**
 * UserInitializer - Client component that initializes user data on app load
 * 
 * This component should be included once at the root layout level.
 * It automatically fetches user data from /api/user and populates the store.
 * 
 * Features:
 * - Runs only once on initial mount (after hydration)
 * - Skips initialization on public routes (login, signup, etc.)
 * - Updates Zustand store with user session data
 * - Silent - doesn't render any UI
 * 
 * @example
 * ```tsx
 * // In app/layout.tsx
 * export default function RootLayout({ children }) {
 *   return (
 *     <GlobalStoreProvider>
 *       <UserInitializer />
 *       {children}
 *     </GlobalStoreProvider>
 *   )
 * }
 * ```
 */
export function UserInitializer() {
  const pathname = usePathname()
  
  // Public routes that don't need user initialization
  const publicRoutes = ['/login', '/login-password', '/verify-otp', '/reset-password']
  const isPublicRoute = publicRoutes.some(route => pathname?.startsWith(route))
  
  // Only initialize user data on protected routes
  if (!isPublicRoute) {
    useInitializeUser()
  }
  
  // This component doesn't render anything
  return null
}

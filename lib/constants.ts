/**
 * Application route constants
 * Use these constants instead of hardcoded strings for type safety and maintainability
 */

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  LOGIN_PASSWORD: '/login-password',
  VERIFY_OTP: '/verify-otp',
  RESET_PASSWORD: '/reset-password',
  CHAT: '/chat',
} as const

/**
 * Public routes that don't require authentication
 */
export const PUBLIC_ROUTES = [
  ROUTES.LOGIN,
  ROUTES.LOGIN_PASSWORD,
  ROUTES.VERIFY_OTP,
  ROUTES.RESET_PASSWORD,
] as const

/**
 * Helper function to check if a route is public
 */
export const isPublicRoute = (pathname: string): boolean => {
  return PUBLIC_ROUTES.some(route => pathname.startsWith(route))
}

/**
 * Helper function to build route with query params
 */
export const buildRoute = (
  route: string,
  params?: Record<string, string | number>
): string => {
  if (!params) return route
  
  const queryString = Object.entries(params)
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join('&')
  
  return `${route}?${queryString}`
}

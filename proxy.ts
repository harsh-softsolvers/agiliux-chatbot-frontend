import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { ROUTES } from "@/lib/constants";
import { SessionServiceInstance, extractClientMeta } from "@/lib/session";

/**
 * Checks if the user has a valid session
 * @param request - The incoming request
 * @returns Promise<boolean> - true if session is valid
 */
async function hasValidSession(request: NextRequest): Promise<boolean> {
  try {
    // Get session cookie
    const sessionId = request.cookies.get("session_id")?.value;
    
    if (!sessionId) {
      return false;
    }
    
    // Extract client metadata for validation
    const clientMeta = extractClientMeta(request);
    // Validate session using SessionService
    const validationResult = await SessionServiceInstance.validateSession(
      sessionId,
      clientMeta
    );

    return validationResult.isValid;
  } catch (error) {
    // If validation fails, treat as invalid session
    console.error("Session validation error:", error);
    return false;
  }
}

/**
 * Checks if a route is public (doesn't require authentication)
 * @param pathname - The request pathname
 * @returns boolean - true if route is public
 */
function isPublicRoute(pathname: string): boolean {
  const publicRoutes = [
    ROUTES.LOGIN,
    ROUTES.LOGIN_PASSWORD,
    ROUTES.VERIFY_OTP,
    ROUTES.RESET_PASSWORD,
  ];

  return publicRoutes.some((route) => pathname.startsWith(route));
}

/**
 * Checks if a route is an auth route (login/register pages)
 * @param pathname - The request pathname
 * @returns boolean - true if route is auth related
 */
function isAuthRoute(pathname: string): boolean {
  const authRoutes = [
    ROUTES.LOGIN,
    ROUTES.LOGIN_PASSWORD,
  ];

  return authRoutes.some((route) => pathname.startsWith(route));
}

/**
 * Validates if a redirect URL is safe and belongs to this application
 * @param redirectPath - The path to validate
 * @returns boolean - true if valid internal path
 */
function isValidInternalPath(redirectPath: string): boolean {
  // Check if path is empty
  if (!redirectPath || redirectPath.trim() === "") {
    return false;
  }

  // Remove leading/trailing whitespace
  const path = redirectPath.trim();

  // Must start with /
  if (!path.startsWith("/")) {
    return false;
  }

  // Prevent external URLs
  if (
    path.startsWith("//") ||
    path.includes("://") ||
    path.startsWith("http") ||
    path.startsWith("javascript:") ||
    path.startsWith("data:")
  ) {
    return false;
  }

  // Prevent redirect to public/auth routes (avoid redirect loops)
  const publicRoutes = [
    ROUTES.LOGIN,
    ROUTES.LOGIN_PASSWORD,
    ROUTES.VERIFY_OTP,
    ROUTES.RESET_PASSWORD,
  ];

  if (publicRoutes.some((route) => path.startsWith(route))) {
    return false;
  }

  // Additional security: prevent path traversal attempts
  if (path.includes("..") || path.includes("\\")) {
    return false;
  }

  return true;
}

// This function can be marked `async` if using `await` inside
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow static files and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/api") ||
    pathname.includes(".")
  ) {
    return NextResponse.next();
  }

  // Check if user has a valid session
  const hasSession = await hasValidSession(request);

  // If user has valid session but tries to access auth routes, redirect to chat
  if (hasSession && isAuthRoute(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = "/chat";
    return NextResponse.redirect(url);
  }

  // If user has valid session and accesses root, redirect to chat
  if (hasSession && pathname === "/") {
    const url = request.nextUrl.clone();
    url.pathname = "/chat";
    return NextResponse.redirect(url);
  }

  // If user doesn't have valid session but tries to access protected routes, redirect to login
  if (!hasSession && !isPublicRoute(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = ROUTES.LOGIN;
    
    // Add original URL as redirect parameter for post-login redirect
    if (isValidInternalPath(pathname)) {
      url.searchParams.set("redirect", pathname);
    }
    
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}

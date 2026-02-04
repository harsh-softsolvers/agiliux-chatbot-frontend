import { NextRequest, NextResponse } from "next/server";
import { logger } from "@/lib/logger";
import { generateUUID } from "./utils";

/**
 * Type definition for API route handler
 */
type ApiHandler = (
  request: NextRequest,
  context?: { params?: Promise<Record<string, string | string[]>> | Record<string, string | string[]> }
) => Promise<Response> | Response;

/**
 * Extract request details for logging
 */
const extractRequestDetails = async (request: NextRequest) => {
  const url = new URL(request.url);
  
  // Get request body if applicable
  let body: unknown = null;
  if (request.method !== "GET" && request.method !== "HEAD") {
    try {
      // Clone the request to read body without consuming it
      const clonedRequest = request.clone();
      const contentType = request.headers.get("content-type") || "";
      
      if (contentType.includes("application/json")) {
        body = await clonedRequest.json();
      } else if (contentType.includes("text/")) {
        body = await clonedRequest.text();
      } else if (contentType.includes("form")) {
        const formData = await clonedRequest.formData();
        body = Object.fromEntries(formData.entries());
      }
    } catch {
      body = "[Unable to parse body]";
    }
  }

  // Extract headers (excluding sensitive ones)
  const headers: Record<string, string> = {};
  const sensitiveHeaders = ["authorization", "cookie", "set-cookie", "x-api-key"];
  request.headers.forEach((value, key) => {
    if (!sensitiveHeaders.includes(key.toLowerCase())) {
      headers[key] = value;
    } else {
      headers[key] = "[REDACTED]";
    }
  });

  return {
    method: request.method,
    url: request.url,
    pathname: url.pathname,
    query: Object.fromEntries(url.searchParams.entries()),
    headers,
    body,
    ip: request.headers.get("x-forwarded-for") || request.headers.get("x-real-ip") || "unknown",
    userAgent: request.headers.get("user-agent") || "unknown",
  };
};

/**
 * Extract response details for logging
 */
const extractResponseDetails = async (response: Response) => {
  let body: unknown = null;
  
  try {
    // Clone the response to read body without consuming it
    const clonedResponse = response.clone();
    const contentType = response.headers.get("content-type") || "";
    
    if (contentType.includes("application/json")) {
      body = await clonedResponse.json();
    } else if (contentType.includes("text/")) {
      const text = await clonedResponse.text();
      // Truncate long text responses
      body = text.length > 1000 ? text.substring(0, 1000) + "..." : text;
    }
  } catch {
    body = "[Unable to parse response body]";
  }

  // Extract response headers
  const headers: Record<string, string> = {};
  response.headers.forEach((value, key) => {
    headers[key] = value;
  });

  return {
    status: response.status,
    statusText: response.statusText,
    headers,
    body,
  };
};

/**
 * Middleware wrapper to log API requests and responses
 * 
 * @param handler - The API route handler function
 * @param options - Optional configuration for the middleware
 * @returns Wrapped handler with logging
 * 
 * @example
 * ```typescript
 * import { withApiLogger } from "@/lib/api-logger-middleware";
 * 
 * async function handler(request: NextRequest) {
 *   return NextResponse.json({ message: "Hello" });
 * }
 * 
 * export const GET = withApiLogger(handler);
 * ```
 */
export function withApiLogger(
  handler: ApiHandler,
  options?: {
    /** Skip logging request body */
    skipRequestBody?: boolean;
    /** Skip logging response body */
    skipResponseBody?: boolean;
    /** Custom route name for logging */
    routeName?: string;
  }
): ApiHandler {
  return async (request: NextRequest, context?: { params?: Promise<Record<string, string | string[]>> | Record<string, string | string[]> }) => {
    const startTime = Date.now();
    const requestId = generateUUID();
    
    // Extract request details
    const requestDetails = await extractRequestDetails(request);
    
    // Log incoming request
    logger.incoming(
      requestDetails.ip,
      `${requestDetails.method} ${requestDetails.pathname}`,
      {
        requestId,
        routeName: options?.routeName || requestDetails.pathname,
        method: requestDetails.method,
        url: requestDetails.url,
        query: requestDetails.query,
        headers: requestDetails.headers,
        body: options?.skipRequestBody ? "[SKIPPED]" : requestDetails.body,
        userAgent: requestDetails.userAgent,
      }
    );

    try {
      // Execute the actual handler
      const response = await handler(request, context);
      
      const duration = Date.now() - startTime;
      
      // Extract response details
      const responseDetails = await extractResponseDetails(response);
      
      // Log outgoing response
      logger.outgoing(
        requestDetails.ip,
        `${requestDetails.method} ${requestDetails.pathname} - ${responseDetails.status}`,
        {
          requestId,
          routeName: options?.routeName || requestDetails.pathname,
          method: requestDetails.method,
          url: requestDetails.url,
          status: responseDetails.status,
          statusText: responseDetails.statusText,
          duration: `${duration}ms`,
          responseHeaders: responseDetails.headers,
          responseBody: options?.skipResponseBody ? "[SKIPPED]" : responseDetails.body,
        }
      );

      // Also log to API logger for centralized API tracking
      logger.apiCall(
        requestDetails.method,
        requestDetails.pathname,
        responseDetails.status,
        duration,
        {
          requestId,
          query: requestDetails.query,
        }
      );

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      
      // Log error
      logger.error(
        `API Error: ${requestDetails.method} ${requestDetails.pathname}`,
        {
          requestId,
          routeName: options?.routeName || requestDetails.pathname,
          method: requestDetails.method,
          url: requestDetails.url,
          duration: `${duration}ms`,
          error: error instanceof Error ? error.message : String(error),
        },
        error instanceof Error ? error : undefined
      );

      // Re-throw the error to be handled by Next.js
      throw error;
    }
  };
}

/**
 * Create a logger middleware with pre-configured options
 * Useful for creating route-specific loggers
 * 
 * @example
 * ```typescript
 * const authLogger = createApiLogger({ routeName: "auth" });
 * export const POST = authLogger(handler);
 * ```
 */
export function createApiLogger(defaultOptions?: {
  skipRequestBody?: boolean;
  skipResponseBody?: boolean;
  routeName?: string;
}) {
  return (handler: ApiHandler, options?: typeof defaultOptions) => {
    return withApiLogger(handler, { ...defaultOptions, ...options });
  };
}

export default withApiLogger;

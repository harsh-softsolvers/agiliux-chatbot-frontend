import { NextRequest, NextResponse } from "next/server";
import { withApiLogger } from "@/lib/api-logger-middleware";
import { SessionServiceInstance, extractClientMeta, type NodeSessionUser } from "@/lib/session";


interface UserDetailsSuccessResponse {
  code: string;
  message: string;
  data: {
    user: Partial<NodeSessionUser>;
    sessionInfo: {
      expiresAt: number;
      lastAccessedAt: number;
      rotationCount: number;
    };
  };
}

interface UserDetailsErrorResponse {
  code: string;
  message: string;
  reason?: string;
}


async function handler(
  request: NextRequest
): Promise<NextResponse<UserDetailsSuccessResponse | UserDetailsErrorResponse>> {
  try {
    // Extract session ID from cookies
    const sessionId = request.cookies.get("session_id")?.value;

    if (!sessionId) {
      return NextResponse.json(
        {
          code: "001",
          message: "Session cookie not found",
          reason: "NO_SESSION_COOKIE",
        },
        { status: 401 }
      );
    }

    // Extract client metadata for session validation
    const clientMeta = extractClientMeta(request);

    // Validate session using SessionService
    const validationResult = await SessionServiceInstance.validateSession(
      sessionId,
      clientMeta
    );

    if (!validationResult.isValid) {
      // Map validation reasons to appropriate HTTP status codes
      const statusCode = mapValidationReasonToStatus(validationResult.reason);
      
      return NextResponse.json(
        {
          code: mapValidationReasonToCode(validationResult.reason),
          message: mapValidationReasonToMessage(validationResult.reason),
          reason: validationResult.reason,
        },
        { status: statusCode }
      );
    }

    // Session is valid, extract user details
    const { session } = validationResult;
    
    if (!session) {
      // This should never happen if isValid is true, but adding for type safety
      return NextResponse.json(
        {
          code: "005",
          message: "Session data unavailable",
          reason: "SESSION_DATA_MISSING",
        },
        { status: 500 }
      );
    }

    // Prepare successful response with user details
    const response: UserDetailsSuccessResponse = {
      code: "000",
      message: "User details retrieved successfully",
      data: {
        user: {
          email: session.nodeSession.user.email,
          firstName: session.nodeSession.user.firstName,
          lastName: session.nodeSession.user.lastName,
        },
        sessionInfo: {
          expiresAt: session.nodeSession.expiresAt,
          lastAccessedAt: session.lastAccessedAt,
          rotationCount: session.rotationCount,
        },
      },
    };

    return NextResponse.json(response, { status: 200 });

  } catch (error) {
    // Handle unexpected errors
    return NextResponse.json(
      {
        code: "500",
        message: "Internal server error while retrieving user details",
        reason: error instanceof Error ? error.message : "UNKNOWN_ERROR",
      },
      { status: 500 }
    );
  }
}

/**
 * Maps session validation reason to appropriate HTTP status code
 */
function mapValidationReasonToStatus(reason?: string): number {
  switch (reason) {
    case "SESSION_NOT_FOUND":
    case "SESSION_EXPIRED":
      return 401; // Unauthorized - session invalid
    case "FINGERPRINT_MISMATCH":
      return 403; // Forbidden - potential security issue
    default:
      return 401; // Default to unauthorized for any session issue
  }
}

/**
 * Maps session validation reason to response code
 */
function mapValidationReasonToCode(reason?: string): string {
  switch (reason) {
    case "SESSION_NOT_FOUND":
      return "002";
    case "SESSION_EXPIRED":
      return "003";
    case "FINGERPRINT_MISMATCH":
      return "004";
    default:
      return "002"; // Default to session not found
  }
}

/**
 * Maps session validation reason to user-friendly message
 */
function mapValidationReasonToMessage(reason?: string): string {
  switch (reason) {
    case "SESSION_NOT_FOUND":
      return "Session not found or invalid";
    case "SESSION_EXPIRED":
      return "Session has expired";
    case "FINGERPRINT_MISMATCH":
      return "Session security validation failed";
    default:
      return "Invalid session";
  }
}

export const GET = withApiLogger(handler, { routeName: "user/details" });
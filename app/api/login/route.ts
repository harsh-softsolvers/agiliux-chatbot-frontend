import { NextRequest, NextResponse } from "next/server";
import { withApiLogger } from "@/lib/api-logger-middleware";
import {
  SessionServiceInstance,
  extractClientMeta,
  type NodeSessionResponse,
} from "@/lib/session";
import { loginSchema } from "./schema";
import type { LoginSuccessResponse, LoginErrorResponse } from "./types";
import { getDummyExternalApiResponse } from "./service";

// ============================================================================
// Route Handler
// ============================================================================

async function handler(
  request: NextRequest
): Promise<NextResponse<LoginSuccessResponse | LoginErrorResponse>> {
  // Parse request body
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        code: "001",
        message: "Invalid JSON payload",
      },
      { status: 400 }
    );
  }

  // Validate request payload using Zod
  const validationResult = loginSchema.safeParse(body);

  if (!validationResult.success) {
    return NextResponse.json(
      {
        code: "002",
        message: "Validation failed",
        errors: validationResult?.error?.issues?.map((issue) => ({
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const { email } = validationResult.data;

  try {
    // Get dummy external API response (replace with actual API call later)
    const externalApiResponse = getDummyExternalApiResponse(email);

    // Check if external API call was successful
    if (externalApiResponse.code !== "000") {
      return NextResponse.json(
        {
          code: "003",
          message: "Invalid credentials",
        },
        { status: 401 }
      );
    }

    // Extract client metadata for session fingerprinting
    const clientMeta = extractClientMeta(request);

    // Create NodeSessionResponse from external API data
    const nodeSessionData: NodeSessionResponse = externalApiResponse.data;

    // Create internal session using SessionService
    const internalSessionId = await SessionServiceInstance.createSession(
      nodeSessionData,
      clientMeta
    );

    // Build success response
    const responseBody: LoginSuccessResponse = {
      code: "000",
      message: "Login successful",
      data: null,
    };

    // Create response with session cookie
    const response = NextResponse.json(responseBody, { status: 200 });

    // Calculate cookie expiry time from external API response
    const expiresAt = new Date(externalApiResponse.data.expiresAt);
    const maxAgeSeconds = Math.floor((externalApiResponse.data.expiresAt - Date.now()) / 1000);

    // Set session cookie (using our internal session ID, not the external "sid" cookie)
    response.cookies.set("session_id", internalSessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      expires: expiresAt,
      maxAge: maxAgeSeconds,
    });

    return response;
  } catch (error) {
    return NextResponse.json(
      {
        code: "500",
        message: "Failed to create session",
      },
      { status: 500 }
    );
  }
}

// Export with API logger middleware
export const POST = withApiLogger(handler, { routeName: "auth/login" });

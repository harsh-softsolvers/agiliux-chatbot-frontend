import { NextRequest, NextResponse } from "next/server";
import { withApiLogger } from "@/lib/api-logger-middleware";
import { CacheManagerInstance } from "@/lib/redis";

// ============================================================================
// Response Types
// ============================================================================

interface CacheValueResponse {
  code: string;
  message: string;
  data: {
    key: string;
    value: any;
    exists: boolean;
    type: string;
  };
}

interface ErrorResponse {
  code: string;
  message: string;
}

// ============================================================================
// Route Handler - Get Specific Cache Value
// ============================================================================

async function handler(
  request: NextRequest,
  context?: { params?: Promise<Record<string, string | string[]>> | Record<string, string | string[]> }
): Promise<NextResponse> {
  try {
    // Handle both Promise and non-Promise params for compatibility
    const params = context?.params instanceof Promise ? await context.params : context?.params;
    const key = params?.key as string;

    if (!key) {
      const errorResponse: ErrorResponse = {
        code: "400",
        message: "Cache key is required",
      };
      return NextResponse.json(errorResponse, { status: 400 });
    }

    // Decode the key (in case it was URL encoded)
    const decodedKey = decodeURIComponent(key);

    // Check if key exists
    const exists = await CacheManagerInstance.exists(decodedKey);

    if (!exists) {
      const response: CacheValueResponse = {
        code: "404",
        message: "Cache key not found",
        data: {
          key: decodedKey,
          value: null,
          exists: false,
          type: "null",
        },
      };
      return NextResponse.json(response, { status: 404 });
    }

    // Get the value
    const value = await CacheManagerInstance.get(decodedKey);

    // Determine value type
    const valueType = value === null ? "null" : 
                     value === undefined ? "undefined" :
                     Array.isArray(value) ? "array" :
                     typeof value;

    const response: CacheValueResponse = {
      code: "000",
      message: "Cache value retrieved successfully",
      data: {
        key: decodedKey,
        value,
        exists: true,
        type: valueType,
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    const errorResponse: ErrorResponse = {
      code: "500",
      message: error instanceof Error ? error.message : "Failed to retrieve cache value",
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// Export with API logger middleware
export const GET = withApiLogger(handler, { routeName: "cache/get" });
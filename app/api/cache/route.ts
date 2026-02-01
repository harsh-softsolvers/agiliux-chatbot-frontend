import { NextRequest, NextResponse } from "next/server";
import { withApiLogger } from "@/lib/api-logger-middleware";
import { GlobalCacheManagerInstance } from "@/lib/redis/globalCache";
import { extractClientMeta, SessionServiceInstance } from "@/lib/session";

// ============================================================================
// Response Types
// ============================================================================

interface CacheListResponse {
  code: string;
  message: string;
  data: {
    keys: string[];
    total: number;
    stats: {
      hits: number;
      misses: number;
      keys: number;
      size?: number;
    };
  };
}

interface ErrorResponse {
  code: string;
  message: string;
}

// ============================================================================
// Route Handler - List All Cache Keys
// ============================================================================

async function handler(request: NextRequest): Promise<NextResponse> {
  try {
    const url = new URL(request.url);
    const pattern = url.searchParams.get("pattern") || "*";
    const limit = parseInt(url.searchParams.get("limit") || "100");
    // Get all keys matching the pattern
    const allKeys = await GlobalCacheManagerInstance.keys(pattern);
    const sess = await SessionServiceInstance.validateSession(
      request.cookies.get("session_id")?.value || "",
      extractClientMeta(request)
    );

    // Apply limit if specified
    const keys = limit > 0 ? allKeys.slice(0, limit) : allKeys;

    // Get cache statistics
    const stats = await GlobalCacheManagerInstance.getStats();

    const response: CacheListResponse = {
      code: "000",
      message: "Cache keys retrieved successfully",
      data: {
        keys,
        total: allKeys.length,
        stats,
      },
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    const errorResponse: ErrorResponse = {
      code: "500",
      message:
        error instanceof Error
          ? error.message
          : "Failed to retrieve cache keys",
    };

    return NextResponse.json(errorResponse, { status: 500 });
  }
}

// Export with API logger middleware
export const GET = withApiLogger(handler, { routeName: "cache/list" });

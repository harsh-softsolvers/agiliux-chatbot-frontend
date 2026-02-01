/**
 * Session Management Module
 *
 * Provides a BFF-layer session service that wraps external Node.js backend sessions
 * with additional security features like fingerprinting and metadata tracking.
 *
 * Features:
 * - Session wrapping with client metadata (IP, User-Agent, X-Forwarded-For)
 * - Security fingerprinting to prevent session hijacking
 * - Cache-based persistence with automatic TTL management
 * - Session rotation support
 * - Clean Architecture - no fetch calls, pure session state management
 *
 * Usage:
 * ```typescript
 * import { SessionService, extractClientMeta } from "@/lib/session";
 * import { CacheManager, RedisCache, MemoryCache } from "@/lib/redis";
 *
 * // Initialize cache
 * const redis = new RedisCache({ host: "localhost", port: 6379 });
 * const memory = new MemoryCache({ stdTTL: 600 });
 * const cache = new CacheManager(redis, memory);
 *
 * // Initialize session service
 * const sessionService = new SessionService(cache);
 *
 * // In a Route Handler
 * export async function POST(request: NextRequest) {
 *   const clientMeta = extractClientMeta(request);
 *
 *   // After authenticating with Node.js backend
 *   const internalId = await sessionService.createSession(nodeData, clientMeta);
 *
 *   // Set cookie with internal ID
 *   const response = NextResponse.json({ success: true });
 *   response.cookies.set("session", internalId, { httpOnly: true, secure: true });
 *   return response;
 * }
 * ```
 */

export {
  SessionServiceInstance,
  SessionService,
  extractClientMeta,
  type NodeSessionResponse,
  type NodeSessionUser,
  type ClientMeta,
  type InternalSession,
  type ValidationResult,
} from "./SessionService";

export { SessionService as default } from "./SessionService";

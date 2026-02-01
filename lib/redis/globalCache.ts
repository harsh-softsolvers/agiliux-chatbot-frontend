/**
 * Global Cache Singleton
 * 
 * This module creates a truly global cache instance that works across
 * Next.js execution contexts (API routes, middleware, etc.)
 * 
 * The issue: Next.js middleware and API routes run in different contexts,
 * causing module imports to create separate instances even for "singletons"
 * 
 * Solution: Use globalThis to store a single cache instance
 */

import { CacheManager } from "./CacheManager";
import { RedisCache } from "./redis";
import { MemoryCache } from "./memoryCache";

// ============================================================================
// Global Cache Instance
// ============================================================================

/**
 * Type for the global cache storage
 */
interface GlobalCacheStorage {
  cacheManager?: CacheManager;
  redisCache?: RedisCache;
  memoryCache?: MemoryCache;
  initialized?: boolean;
}

/**
 * Get or create the global cache storage
 */
function getGlobalCacheStorage(): GlobalCacheStorage {
  if (!globalThis.__agiliux_cache__) {
    globalThis.__agiliux_cache__ = {
      initialized: false
    };
  }
  return globalThis.__agiliux_cache__ as GlobalCacheStorage;
}

/**
 * Initialize the global cache instances if not already done
 */
function initializeGlobalCache(): CacheManager {
  const global = getGlobalCacheStorage();
  
  if (!global.initialized || !global.cacheManager) {
    console.log('Initializing global cache instance...');
    
    // Create Redis cache
    global.redisCache = new RedisCache({
      host: process.env.REDIS_HOST || "localhost",
      port: parseInt(process.env.REDIS_PORT || "6379"),
      password: process.env.REDIS_PASSWORD,
      db: parseInt(process.env.REDIS_DB || "0"),
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    });

    // Create Memory cache
    global.memoryCache = new MemoryCache({
      stdTTL: 3600,
      checkperiod: 120,
      useClones: true,
    });

    // Create CacheManager
    global.cacheManager = new CacheManager(
      global.redisCache,
      global.memoryCache,
      {
        healthCheckInterval: process.env.CACHE_HEALTH_CHECK_INTERVAL
          ? parseInt(process.env.CACHE_HEALTH_CHECK_INTERVAL)
          : 5000,
        autoSync: true,
        syncOnRecovery: true,
      }
    );

    global.initialized = true;
    console.log(`Global cache initialized with instance ID: ${(global.cacheManager as any).instanceId}`);
  } else {
    console.log(`Using existing global cache instance: ${(global.cacheManager as any).instanceId}`);
  }

  return global.cacheManager;
}

// ============================================================================
// Exports
// ============================================================================

/**
 * Global cache manager instance that works across all Next.js contexts
 */
export const GlobalCacheManagerInstance = initializeGlobalCache();

/**
 * Re-export for compatibility
 */
export { CacheManager } from "./CacheManager";
export type { ICache } from "./ICache";

export default GlobalCacheManagerInstance;
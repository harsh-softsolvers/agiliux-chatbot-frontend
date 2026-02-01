/**
 * Redis Cache System - Entry Point
 *
 * This module provides a high-availability caching solution with automatic failover:
 * - Primary: Redis (distributed, persistent cache)
 * - Fallback: MemoryCache (in-memory, process-local cache)
 * - Orchestration: CacheManager (automatic failover and sync)
 *
 * Features:
 * - Automatic failover when Redis is unavailable
 * - Automatic sync from MemoryCache to Redis when it recovers
 * - Health monitoring with configurable intervals
 * - Follows SOLID principles for maintainability
 * - Implements ICache interface for Liskov Substitution
 *
 * Usage:
 * ```typescript
 * import { CacheManager, RedisCache, MemoryCache } from './config/redis';
 *
 * const redis = new RedisCache({ host: 'localhost', port: 6379 });
 * const memory = new MemoryCache({ stdTTL: 600 });
 * const cache = new CacheManager(redis, memory);
 *
 * // Use cache transparently - failover is automatic
 * await cache.set('key', 'value', 300);
 * const value = await cache.get('key');
 * ```
 */

export type { ICache } from "./ICache";
export { RedisCache, type RedisConfig } from "./redis";
export { MemoryCache, type NodeCacheConfig } from "./memoryCache";
export { CacheManagerInstance, CacheManager, type CacheManagerConfig } from "./CacheManager";

// Re-export default as well
export { default as RedisCacheDefault } from "./redis";
export { default as MemoryCacheDefault } from "./memoryCache";
export { default as CacheManagerDefault } from "./CacheManager";

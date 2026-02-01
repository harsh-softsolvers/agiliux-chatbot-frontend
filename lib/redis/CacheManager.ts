import { logger } from "@/lib/logger";
import { ICache } from "./ICache";
import { RedisCache } from "./redis";
import { MemoryCache } from "./memoryCache";

/**
 * CacheManager Configuration
 */
export interface CacheManagerConfig {
  healthCheckInterval?: number; // Interval in ms to check Redis health (default: 5000)
  autoSync?: boolean; // Auto sync MemoryCache to Redis when it recovers (default: true)
  syncOnRecovery?: boolean; // Sync data on Redis recovery (default: true)
}

/**
 * CacheManager Class
 *
 * Orchestrates Redis and MemoryCache with automatic failover and recovery
 *
 * Follows SOLID Principles:
 * - Single Responsibility: Manages cache failover and sync logic
 * - Open/Closed: Extensible through ICache interface
 * - Liskov Substitution: Uses ICache abstraction for both implementations
 * - Interface Segregation: Depends only on ICache interface
 * - Dependency Inversion: Depends on ICache abstraction, not concrete classes
 *
 * Features:
 * - Primary: Redis, Fallback: MemoryCache
 * - Automatic failover when Redis is down
 * - Health monitoring with configurable interval
 * - Auto-sync MemoryCache data to Redis when it recovers
 * - Transparent operation - implements ICache interface
 * - Graceful degradation and recovery
 */
export class CacheManager implements ICache {
  private redisCache: RedisCache;
  private memoryCache: MemoryCache;
  private isRedisHealthy: boolean = false;
  public readonly instanceId: string;
  private healthCheckTimer?: NodeJS.Timeout;
  private readonly config: CacheManagerConfig;
  private isRecovering: boolean = false;

  constructor(
    redisCache: RedisCache,
    memoryCache: MemoryCache,
    config?: CacheManagerConfig
  ) {
    this.redisCache = redisCache;
    this.memoryCache = memoryCache;
    this.instanceId = `CM_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    this.config = {
      healthCheckInterval: config?.healthCheckInterval || 5000, // 5 seconds
      autoSync: config?.autoSync ?? true,
      syncOnRecovery: config?.syncOnRecovery ?? true,
    };

    this.checkRedisHealth();
    this.startHealthChecking();

    logger.info("CacheManager initialized", {
      instanceId: this.instanceId,
      healthCheckInterval: this.config.healthCheckInterval,
      autoSync: this.config.autoSync,
    });
  }

  /**
   * Get the active cache (Redis if healthy, otherwise MemoryCache)
   */
  private getActiveCache(): ICache {
    return this.isRedisHealthy ? this.redisCache : this.memoryCache;
  }

  /**
   * Check Redis health status
   */
  private checkRedisHealth(): void {
    const wasHealthy = this.isRedisHealthy;
    this.isRedisHealthy = this.redisCache.isConnected();

    if (!wasHealthy && this.isRedisHealthy) {
      logger.info("Redis recovered - switching from MemoryCache to Redis");
      this.onRedisRecovery();
    } else if (wasHealthy && !this.isRedisHealthy) {
      logger.warn("Redis disconnected - switching to MemoryCache");
    }
  }

  /**
   * Start periodic health checking
   */
  private startHealthChecking(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
    }

    this.healthCheckTimer = setInterval(() => {
      this.checkRedisHealth();
    }, this.config.healthCheckInterval);

    logger.debug("Health checking started", {
      interval: this.config.healthCheckInterval,
    });
  }

  /**
   * Stop health checking
   */
  private stopHealthChecking(): void {
    if (this.healthCheckTimer) {
      clearInterval(this.healthCheckTimer);
      this.healthCheckTimer = undefined;
      logger.debug("Health checking stopped");
    }
  }

  /**
   * Handle Redis recovery
   * Sync MemoryCache data to Redis and clear MemoryCache
   */
  private async onRedisRecovery(): Promise<void> {
    if (!this.config.syncOnRecovery || this.isRecovering) {
      return;
    }

    try {
      this.isRecovering = true;
      logger.info("Starting MemoryCache to Redis sync...");

      const syncData = this.memoryCache.getSyncData();

      if (syncData.size === 0) {
        logger.info("No data to sync from MemoryCache to Redis");
        return;
      }

      // Convert Map to mset entries
      const entries = Array.from(syncData.entries()).map(([key, data]) => ({
        key,
        value: data.value,
        ttl: data.ttl,
      }));

      // Sync to Redis
      const success = await this.redisCache.mset(entries);

      if (success) {
        logger.info("Successfully synced data to Redis", {
          keys: syncData.size,
        });

        // Clear MemoryCache after successful sync
        await this.memoryCache.clear();
        this.memoryCache.clearSyncData();

        logger.info("MemoryCache cleared after successful sync");
      } else {
        logger.error("Failed to sync data to Redis");
      }
    } catch (error) {
      logger.error("Error during Redis recovery sync", { error });
    } finally {
      this.isRecovering = false;
    }
  }

  /**
   * Execute operation with automatic failover
   */
  private async executeWithFailover<T>(
    operation: (cache: ICache) => Promise<T>,
    operationName: string
  ): Promise<T> {
    try {
      // Try Redis first if healthy
      if (this.isRedisHealthy) {
        return await operation(this.redisCache);
      }
    } catch (error) {
      logger.warn(
        `Redis ${operationName} failed, falling back to MemoryCache`,
        {
          error: error instanceof Error ? error.message : error,
        }
      );
      this.isRedisHealthy = false;
    }
    // Fallback to MemoryCache
    return operation(this.memoryCache);
  }

  /**
   * Get a value from cache
   */
  async get<T = any>(key: string): Promise<T | null> {
    return this.executeWithFailover((cache) => cache.get<T>(key), "GET");
  }

  /**
   * Set a value in cache
   */
  async set<T = any>(key: string, value: T, ttl?: number): Promise<boolean> {
    return this.executeWithFailover(
      (cache) => cache.set(key, value, ttl),
      "SET"
    );
  }

  /**
   * Delete a key from cache
   */
  async delete(key: string): Promise<boolean> {
    return this.executeWithFailover((cache) => cache.delete(key), "DELETE");
  }

  /**
   * Check if a key exists in cache
   */
  async exists(key: string): Promise<boolean> {
    return this.executeWithFailover((cache) => cache.exists(key), "EXISTS");
  }

  /**
   * Get multiple values from cache
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    return this.executeWithFailover((cache) => cache.mget<T>(keys), "MGET");
  }

  /**
   * Set multiple values in cache
   */
  async mset(
    entries: Array<{ key: string; value: any; ttl?: number }>
  ): Promise<boolean> {
    return this.executeWithFailover((cache) => cache.mset(entries), "MSET");
  }

  /**
   * Delete multiple keys from cache
   */
  async mdel(keys: string[]): Promise<number> {
    return this.executeWithFailover((cache) => cache.mdel(keys), "MDEL");
  }

  /**
   * Clear all keys from cache
   */
  async clear(): Promise<boolean> {
    return this.executeWithFailover((cache) => cache.clear(), "CLEAR");
  }

  /**
   * Get all keys matching a pattern
   */
  async keys(pattern: string): Promise<string[]> {
    return this.executeWithFailover((cache) => cache.keys(pattern), "KEYS");
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{
    hits: number;
    misses: number;
    keys: number;
    size?: number;
  }> {
    const activeCache = this.getActiveCache();
    const stats = await activeCache.getStats();

    return {
      ...stats,
      // @ts-ignore - Add cache type info
      cacheType: this.isRedisHealthy ? "redis" : "memory",
    };
  }

  /**
   * Check if cache is connected
   */
  isConnected(): boolean {
    return this.isRedisHealthy || this.memoryCache.isConnected();
  }

  /**
   * Get cache status
   */
  getStatus(): {
    redisHealthy: boolean;
    memoryCacheActive: boolean;
    activeCache: "redis" | "memory";
    isRecovering: boolean;
  } {
    return {
      redisHealthy: this.isRedisHealthy,
      memoryCacheActive: !this.isRedisHealthy,
      activeCache: this.isRedisHealthy ? "redis" : "memory",
      isRecovering: this.isRecovering,
    };
  }

  /**
   * Get Redis cache instance
   */
  getRedisCache(): RedisCache {
    return this.redisCache;
  }

  /**
   * Get MemoryCache instance
   */
  getMemoryCache(): MemoryCache {
    return this.memoryCache;
  }

  /**
   * Disconnect both caches
   */
  async disconnect(): Promise<void> {
    try {
      this.stopHealthChecking();
      await this.redisCache.disconnect();
      await this.memoryCache.disconnect();
      logger.info("CacheManager disconnected");
    } catch (error) {
      logger.error("Error disconnecting CacheManager", { error });
    }
  }

  /**
   * Force sync from MemoryCache to Redis
   * Useful for manual recovery or testing
   */
  async forceSyncToRedis(): Promise<boolean> {
    if (!this.isRedisHealthy) {
      logger.warn("Cannot force sync - Redis is not healthy");
      return false;
    }

    try {
      await this.onRedisRecovery();
      return true;
    } catch (error) {
      logger.error("Force sync failed", { error });
      return false;
    }
  }
}

// initialize cache manager with default Redis and MemoryCache
const redisCache = new RedisCache({
  host: process.env.REDIS_HOST || "localhost",
  port: process.env.REDIS_PORT ? parseInt(process.env.REDIS_PORT) : 6379,
  password: process.env.REDIS_PASSWORD,
  db: process.env.REDIS_DB ? parseInt(process.env.REDIS_DB) : 0,
  keyPrefix: process.env.REDIS_KEY_PREFIX || "agiliux:",
  // max try 1 time to connect on startup
  retryStrategy: (times: number) => {
    if (times >= 1) {
      return null;
    }
    return Math.min(times * 50, 2000);
  },
});

const memoryCache = new MemoryCache({
  stdTTL: process.env.CACHE_TTL ? parseInt(process.env.CACHE_TTL) : 600,
  checkperiod: 120,
  useClones: true,
});

export const CacheManagerInstance = new CacheManager(redisCache, memoryCache, {
  healthCheckInterval: process.env.CACHE_HEALTH_CHECK_INTERVAL
    ? parseInt(process.env.CACHE_HEALTH_CHECK_INTERVAL)
    : 5000,
  autoSync: true,
  syncOnRecovery: true,
});

export default CacheManager;

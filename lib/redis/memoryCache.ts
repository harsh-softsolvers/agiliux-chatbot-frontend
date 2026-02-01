import NodeCache from "node-cache";
import { logger } from "@/lib/logger";
import { ICache } from "./ICache";

/**
 * NodeCacheConfig Interface
 * Configuration options for NodeCache
 */
export interface NodeCacheConfig {
  stdTTL?: number; // Default TTL in seconds
  checkperiod?: number; // Period in seconds for automatic delete check
  useClones?: boolean; // Clone variables on set/get
  deleteOnExpire?: boolean; // Delete on expire or keep expired keys
  maxKeys?: number; // Maximum number of keys
}

/**
 * NodeCache Implementation (In-Memory Fallback)
 *
 * Follows SOLID Principles:
 * - Single Responsibility: Handles only in-memory caching
 * - Open/Closed: Extensible through ICache interface
 * - Liskov Substitution: Drop-in replacement for RedisCache
 * - Interface Segregation: Implements focused ICache interface
 * - Dependency Inversion: Depends on ICache abstraction
 *
 * Features:
 * - In-memory cache with TTL support
 * - Used as fallback when Redis is unavailable
 * - Automatic cleanup of expired keys
 * - Statistics tracking
 * - Can sync data back to Redis when it comes online
 */
export class MemoryCache implements ICache {
  private cache: NodeCache;
  private hits: number = 0;
  private misses: number = 0;
  private readonly config: NodeCacheConfig;
  private syncData: Map<string, { value: any; ttl?: number }> = new Map();

  constructor(config?: NodeCacheConfig) {
    this.config = {
      stdTTL: config?.stdTTL || 600, // Default 10 minutes
      checkperiod: config?.checkperiod || 120, // Check every 2 minutes
      useClones: config?.useClones ?? true,
      deleteOnExpire: config?.deleteOnExpire ?? true,
      maxKeys: config?.maxKeys || -1, // No limit
    };

    this.cache = new NodeCache({
      stdTTL: this.config.stdTTL,
      checkperiod: this.config.checkperiod,
      useClones: this.config.useClones,
      deleteOnExpire: this.config.deleteOnExpire,
      maxKeys: this.config.maxKeys,
    });

    this.setupEventHandlers();
    logger.info("MemoryCache initialized", { ...this.config });
  }

  /**
   * Setup event handlers for NodeCache
   */
  private setupEventHandlers(): void {
    this.cache.on("set", (key, value) => {
      logger.debug("MemoryCache SET", { key });
      // Track for potential sync to Redis
      this.syncData.set(key, { value });
    });

    this.cache.on("del", (key, value) => {
      logger.debug("MemoryCache DEL", { key });
      this.syncData.delete(key);
    });

    this.cache.on("expired", (key, value) => {
      logger.debug("MemoryCache EXPIRED", { key });
      this.syncData.delete(key);
    });

    this.cache.on("flush", () => {
      logger.info("MemoryCache FLUSH");
      this.syncData.clear();
    });
  }

  /**
   * Get a value from memory cache
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      const value = this.cache.get<T>(key);

      if (value === undefined) {
        this.misses++;
        return null;
      }

      this.hits++;
      return value;
    } catch (error) {
      logger.error("MemoryCache GET error", { key, error });
      this.misses++;
      return null;
    }
  }

  /**
   * Set a value in memory cache
   */
  async set<T = any>(key: string, value: T, ttl?: number): Promise<boolean> {
    try {
      const success = this.cache.set(key, value, ttl || this.config.stdTTL || 0);

      if (success) {
        // Store for sync
        this.syncData.set(key, { value, ttl });
        logger.debug("MemoryCache SET success", { key, ttl });
      }

      return success;
    } catch (error) {
      logger.error("MemoryCache SET error", { key, error });
      return false;
    }
  }

  /**
   * Delete a key from memory cache
   */
  async delete(key: string): Promise<boolean> {
    try {
      const deleted = this.cache.del(key);
      this.syncData.delete(key);
      logger.debug("MemoryCache DEL success", { key, deleted: deleted > 0 });
      return deleted > 0;
    } catch (error) {
      logger.error("MemoryCache DEL error", { key, error });
      return false;
    }
  }

  /**
   * Check if a key exists in memory cache
   */
  async exists(key: string): Promise<boolean> {
    try {
      return this.cache.has(key);
    } catch (error) {
      logger.error("MemoryCache EXISTS error", { key, error });
      return false;
    }
  }

  /**
   * Get multiple values from memory cache
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    try {
      return keys.map((key) => {
        const value = this.cache.get<T>(key);
        if (value === undefined) {
          this.misses++;
          return null;
        }
        this.hits++;
        return value;
      });
    } catch (error) {
      logger.error("MemoryCache MGET error", { keys, error });
      return keys.map(() => null);
    }
  }

  /**
   * Set multiple values in memory cache
   */
  async mset(entries: Array<{ key: string; value: any; ttl?: number }>): Promise<boolean> {
    try {
      let allSuccess = true;

      for (const entry of entries) {
        const success = this.cache.set(
          entry.key,
          entry.value,
          entry.ttl || this.config.stdTTL || 0,
        );

        if (success) {
          this.syncData.set(entry.key, { value: entry.value, ttl: entry.ttl });
        } else {
          allSuccess = false;
        }
      }

      logger.debug("MemoryCache MSET", { count: entries.length, success: allSuccess });
      return allSuccess;
    } catch (error) {
      logger.error("MemoryCache MSET error", { count: entries.length, error });
      return false;
    }
  }

  /**
   * Delete multiple keys from memory cache
   */
  async mdel(keys: string[]): Promise<number> {
    try {
      const deleted = this.cache.del(keys);
      keys.forEach((key) => this.syncData.delete(key));
      logger.debug("MemoryCache MDEL success", { deleted });
      return deleted;
    } catch (error) {
      logger.error("MemoryCache MDEL error", { keys, error });
      return 0;
    }
  }

  /**
   * Clear all keys from memory cache
   */
  async clear(): Promise<boolean> {
    try {
      this.cache.flushAll();
      this.syncData.clear();
      logger.info("MemoryCache CLEAR success");
      return true;
    } catch (error) {
      logger.error("MemoryCache CLEAR error", { error });
      return false;
    }
  }

  /**
   * Get all keys matching a pattern
   */
  async keys(pattern: string): Promise<string[]> {
    try {
      const allKeys = this.cache.keys();

      // Convert glob pattern to regex
      const regexPattern = pattern.replace(/\*/g, ".*").replace(/\?/g, ".");
      const regex = new RegExp(`^${regexPattern}$`);

      return allKeys.filter((key) => regex.test(key));
    } catch (error) {
      logger.error("MemoryCache KEYS error", { pattern, error });
      return [];
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ hits: number; misses: number; keys: number; size?: number }> {
    try {
      const stats = this.cache.getStats();
      return {
        hits: this.hits,
        misses: this.misses,
        keys: stats.keys,
      };
    } catch (error) {
      logger.error("MemoryCache STATS error", { error });
      return {
        hits: this.hits,
        misses: this.misses,
        keys: 0,
      };
    }
  }

  /**
   * Check if the cache is connected/available
   * Memory cache is always available
   */
  isConnected(): boolean {
    return true;
  }

  /**
   * Get the raw NodeCache client (for advanced operations)
   */
  getClient(): NodeCache {
    return this.cache;
  }

  /**
   * Disconnect (no-op for memory cache)
   */
  async disconnect(): Promise<void> {
    this.cache.close();
    logger.info("MemoryCache closed");
  }

  /**
   * Reset statistics
   */
  resetStats(): void {
    this.hits = 0;
    this.misses = 0;
    logger.debug("MemoryCache stats reset");
  }

  /**
   * Get all data for syncing to Redis
   * Returns all cached data that needs to be synced
   */
  getSyncData(): Map<string, { value: any; ttl?: number }> {
    return new Map(this.syncData);
  }

  /**
   * Clear sync data after successful sync to Redis
   */
  clearSyncData(): void {
    this.syncData.clear();
    logger.info("MemoryCache sync data cleared");
  }

  /**
   * Get TTL for a specific key
   */
  getTTL(key: string): number | undefined {
    return this.cache.getTtl(key);
  }
}

export default MemoryCache;

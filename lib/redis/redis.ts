import Redis, { RedisOptions } from "ioredis";
import { logger } from "@/lib/logger";
import { ICache } from "./ICache";

/**
 * RedisConfig Interface
 * Configuration options for Redis connection
 */
export interface RedisConfig {
  host?: string;
  port?: number;
  password?: string;
  db?: number;
  keyPrefix?: string;
  retryStrategy?: (times: number) => number | null;
  maxRetriesPerRequest?: number;
  enableReadyCheck?: boolean;
  lazyConnect?: boolean;
  connectionName?: string;
}

/**
 * Redis Cache Implementation
 *
 * Follows SOLID Principles:
 * - Single Responsibility: Handles only Redis caching operations
 * - Open/Closed: Extensible through ICache interface
 * - Liskov Substitution: Can be replaced with any ICache implementation
 * - Interface Segregation: Implements focused ICache interface
 * - Dependency Inversion: Depends on ICache abstraction
 *
 * Features:
 * - Automatic reconnection on failure
 * - Connection health monitoring
 * - Comprehensive error handling
 * - Type-safe operations
 * - Statistics tracking
 */
export class RedisCache implements ICache {
  private client: Redis;
  private isConnectedFlag: boolean = false;
  private hits: number = 0;
  private misses: number = 0;
  private readonly config: RedisConfig;
  private reconnectAttempts: number = 0;
  private readonly maxReconnectAttempts: number = 10;

  constructor(config?: RedisConfig) {
    this.config = {
      host: config?.host || process.env.REDIS_HOST || "localhost",
      port: config?.port || parseInt(process.env.REDIS_PORT || "6379"),
      password: config?.password || process.env.REDIS_PASSWORD,
      db: config?.db || parseInt(process.env.REDIS_DB || "0"),
      keyPrefix: config?.keyPrefix || "app:",
      maxRetriesPerRequest: config?.maxRetriesPerRequest || 3,
      enableReadyCheck: config?.enableReadyCheck ?? true,
      lazyConnect: config?.lazyConnect ?? false,
      connectionName: config?.connectionName || "agiliux-chatbot",
      retryStrategy: config?.retryStrategy || this.defaultRetryStrategy.bind(this),
    };

    this.client = this.createClient();
    this.setupEventHandlers();
  }

  /**
   * Create Redis client instance
   */
  private createClient(): Redis {
    const options: RedisOptions = {
      host: this.config.host,
      port: this.config.port,
      password: this.config.password,
      db: this.config.db,
      keyPrefix: this.config.keyPrefix,
      maxRetriesPerRequest: this.config.maxRetriesPerRequest,
      enableReadyCheck: this.config.enableReadyCheck,
      lazyConnect: this.config.lazyConnect,
      connectionName: this.config.connectionName,
      retryStrategy: this.config.retryStrategy,
    };

    return new Redis(options);
  }

  /**
   * Default retry strategy
   * Implements exponential backoff with maximum attempts
   */
  private defaultRetryStrategy(times: number): number | null {
    this.reconnectAttempts = times;

    if (times > this.maxReconnectAttempts) {
      logger.error("Redis max reconnection attempts reached", {
        attempts: times,
        maxAttempts: this.maxReconnectAttempts,
      });
      return null; // Stop retrying
    }

    // Exponential backoff: 2^times * 100ms, max 3 seconds
    const delay = Math.min(Math.pow(2, times) * 100, 3000);
    logger.info("Redis reconnecting...", { attempt: times, delayMs: delay });
    return delay;
  }

  /**
   * Setup event handlers for Redis client
   */
  private setupEventHandlers(): void {
    this.client.on("connect", () => {
      logger.info("Redis connecting...", {
        host: this.config.host,
        port: this.config.port,
      });
    });

    this.client.on("ready", () => {
      this.isConnectedFlag = true;
      this.reconnectAttempts = 0;
      logger.info("Redis connected and ready", {
        host: this.config.host,
        port: this.config.port,
        db: this.config.db,
      });
    });

    this.client.on("error", (error) => {
      logger.error("Redis error", {
        error: error.message,
        stack: error.stack,
      });
    });

    this.client.on("close", () => {
      this.isConnectedFlag = false;
      logger.warn("Redis connection closed");
    });

    this.client.on("reconnecting", (time: number) => {
      logger.info("Redis reconnecting", { delayMs: time });
    });

    this.client.on("end", () => {
      this.isConnectedFlag = false;
      logger.warn("Redis connection ended");
    });
  }

  /**
   * Ensure Redis is connected before operations
   */
  private async ensureConnection(): Promise<void> {
    if (!this.isConnectedFlag) {
      try {
        await this.client.ping();
        this.isConnectedFlag = true;
      } catch (error) {
        throw new Error("Redis is not connected");
      }
    }
  }

  /**
   * Get a value from Redis
   */
  async get<T = any>(key: string): Promise<T | null> {
    try {
      await this.ensureConnection();
      const value = await this.client.get(key);

      if (value === null) {
        this.misses++;
        return null;
      }

      this.hits++;
      return JSON.parse(value) as T;
    } catch (error) {
      logger.error("Redis GET error", { key, error });
      this.misses++;
      return null;
    }
  }

  /**
   * Set a value in Redis
   */
  async set<T = any>(key: string, value: T, ttl?: number): Promise<boolean> {
    try {
      await this.ensureConnection();
      const serialized = JSON.stringify(value);

      if (ttl && ttl > 0) {
        await this.client.setex(key, ttl, serialized);
      } else {
        await this.client.set(key, serialized);
      }

      logger.debug("Redis SET success", { key, ttl });
      return true;
    } catch (error) {
      logger.error("Redis SET error", { key, error });
      return false;
    }
  }

  /**
   * Delete a key from Redis
   */
  async delete(key: string): Promise<boolean> {
    try {
      await this.ensureConnection();
      const result = await this.client.del(key);
      logger.debug("Redis DEL success", { key, deleted: result > 0 });
      return result > 0;
    } catch (error) {
      logger.error("Redis DEL error", { key, error });
      return false;
    }
  }

  /**
   * Check if a key exists in Redis
   */
  async exists(key: string): Promise<boolean> {
    try {
      await this.ensureConnection();
      const result = await this.client.exists(key);
      return result === 1;
    } catch (error) {
      logger.error("Redis EXISTS error", { key, error });
      return false;
    }
  }

  /**
   * Get multiple values from Redis
   */
  async mget<T = any>(keys: string[]): Promise<(T | null)[]> {
    try {
      await this.ensureConnection();
      const values = await this.client.mget(...keys);

      return values.map((value) => {
        if (value === null) {
          this.misses++;
          return null;
        }
        this.hits++;
        try {
          return JSON.parse(value) as T;
        } catch {
          return null;
        }
      });
    } catch (error) {
      logger.error("Redis MGET error", { keys, error });
      return keys.map(() => null);
    }
  }

  /**
   * Set multiple values in Redis
   */
  async mset(entries: Array<{ key: string; value: any; ttl?: number }>): Promise<boolean> {
    try {
      await this.ensureConnection();

      // Use pipeline for atomic operations
      const pipeline = this.client.pipeline();

      for (const entry of entries) {
        const serialized = JSON.stringify(entry.value);
        if (entry.ttl && entry.ttl > 0) {
          pipeline.setex(entry.key, entry.ttl, serialized);
        } else {
          pipeline.set(entry.key, serialized);
        }
      }

      await pipeline.exec();
      logger.debug("Redis MSET success", { count: entries.length });
      return true;
    } catch (error) {
      logger.error("Redis MSET error", { count: entries.length, error });
      return false;
    }
  }

  /**
   * Delete multiple keys from Redis
   */
  async mdel(keys: string[]): Promise<number> {
    try {
      await this.ensureConnection();
      const result = await this.client.del(...keys);
      logger.debug("Redis MDEL success", { deleted: result });
      return result;
    } catch (error) {
      logger.error("Redis MDEL error", { keys, error });
      return 0;
    }
  }

  /**
   * Clear all keys with the configured prefix
   */
  async clear(): Promise<boolean> {
    try {
      await this.ensureConnection();
      const pattern = `${this.config.keyPrefix}*`;
      const keys = await this.client.keys(pattern);

      if (keys.length > 0) {
        // Remove prefix from keys before deletion (ioredis adds it automatically)
        const keysWithoutPrefix = keys.map((key) => key.replace(this.config.keyPrefix || "", ""));
        await this.client.del(...keysWithoutPrefix);
      }

      logger.info("Redis CLEAR success", { keysDeleted: keys.length });
      return true;
    } catch (error) {
      logger.error("Redis CLEAR error", { error });
      return false;
    }
  }

  /**
   * Get all keys matching a pattern
   */
  async keys(pattern: string): Promise<string[]> {
    try {
      await this.ensureConnection();
      const keys = await this.client.keys(pattern);
      // Remove prefix from returned keys
      return keys.map((key) => key.replace(this.config.keyPrefix || "", ""));
    } catch (error) {
      logger.error("Redis KEYS error", { pattern, error });
      return [];
    }
  }

  /**
   * Get cache statistics
   */
  async getStats(): Promise<{ hits: number; misses: number; keys: number; size?: number }> {
    try {
      await this.ensureConnection();
      const dbSize = await this.client.dbsize();
      const info = await this.client.info("memory");

      // Extract used memory from info string
      const memoryMatch = info.match(/used_memory:(\d+)/);
      const usedMemory = memoryMatch ? parseInt(memoryMatch[1]) : undefined;

      return {
        hits: this.hits,
        misses: this.misses,
        keys: dbSize,
        size: usedMemory,
      };
    } catch (error) {
      logger.error("Redis STATS error", { error });
      return {
        hits: this.hits,
        misses: this.misses,
        keys: 0,
      };
    }
  }

  /**
   * Check if Redis is connected
   */
  isConnected(): boolean {
    return this.isConnectedFlag && this.client.status === "ready";
  }

  /**
   * Get the raw Redis client (for advanced operations)
   */
  getClient(): Redis {
    return this.client;
  }

  /**
   * Disconnect from Redis
   */
  async disconnect(): Promise<void> {
    try {
      await this.client.quit();
      this.isConnectedFlag = false;
      logger.info("Redis disconnected gracefully");
    } catch (error) {
      logger.error("Redis disconnect error", { error });
      this.client.disconnect();
    }
  }

  /**
   * Reset statistics
   */
  resetStats(): void {
    this.hits = 0;
    this.misses = 0;
    logger.debug("Redis stats reset");
  }
}

export default RedisCache;

/**
 * ICache Interface
 * Defines the contract for cache implementations
 * Following Interface Segregation Principle (ISP)
 */

export interface ICache {
  /**
   * Get a value from cache
   * @param key - Cache key
   * @returns The cached value or null if not found
   */
  get<T = any>(key: string): Promise<T | null>;

  /**
   * Set a value in cache
   * @param key - Cache key
   * @param value - Value to cache
   * @param ttl - Time to live in seconds (optional)
   */
  set<T = any>(key: string, value: T, ttl?: number): Promise<boolean>;

  /**
   * Delete a key from cache
   * @param key - Cache key
   */
  delete(key: string): Promise<boolean>;

  /**
   * Check if a key exists in cache
   * @param key - Cache key
   */
  exists(key: string): Promise<boolean>;

  /**
   * Get multiple values from cache
   * @param keys - Array of cache keys
   */
  mget<T = any>(keys: string[]): Promise<(T | null)[]>;

  /**
   * Set multiple values in cache
   * @param entries - Array of key-value pairs with optional TTL
   */
  mset(entries: Array<{ key: string; value: any; ttl?: number }>): Promise<boolean>;

  /**
   * Delete multiple keys from cache
   * @param keys - Array of cache keys
   */
  mdel(keys: string[]): Promise<number>;

  /**
   * Clear all keys from cache
   */
  clear(): Promise<boolean>;

  /**
   * Get all keys matching a pattern
   * @param pattern - Pattern to match (e.g., "user:*")
   */
  keys(pattern: string): Promise<string[]>;

  /**
   * Get cache statistics
   */
  getStats(): Promise<{
    hits: number;
    misses: number;
    keys: number;
    size?: number;
  }>;

  /**
   * Check if the cache is connected/available
   */
  isConnected(): boolean;

  /**
   * Close/disconnect the cache
   */
  disconnect(): Promise<void>;
}

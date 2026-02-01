# Redis Cache System with Automatic Failover

This module provides a high-availability caching solution with automatic failover between Redis and in-memory cache.

## Features

✅ **Automatic Failover**: Seamlessly switches from Redis to MemoryCache when Redis is unavailable  
✅ **Automatic Recovery**: Detects when Redis comes back online and syncs data  
✅ **Data Sync**: Automatically copies MemoryCache data to Redis after recovery  
✅ **Health Monitoring**: Configurable health check intervals  
✅ **SOLID Principles**: Interface-based design for maintainability  
✅ **Type Safety**: Full TypeScript support  
✅ **Statistics**: Track cache hits, misses, keys, and memory usage  
✅ **TTL Support**: Time-to-live for cache entries  
✅ **Bulk Operations**: Efficient mget, mset, mdel operations

## Architecture

```
┌─────────────────┐
│  CacheManager   │  ← Orchestrator with automatic failover
└────────┬────────┘
         │
    ┌────┴─────┐
    │          │
┌───▼───┐  ┌──▼───────┐
│ Redis │  │ Memory   │  ← Both implement ICache interface
│ Cache │  │  Cache   │
└───────┘  └──────────┘
```

### Components

1. **ICache Interface**: Defines the contract for all cache implementations
2. **RedisCache**: Redis implementation with connection management and retry logic
3. **MemoryCache**: In-memory fallback using node-cache
4. **CacheManager**: Orchestrator that manages failover and recovery

## Installation

The required packages are already installed:

- `ioredis@5.8.2` - Redis client
- `node-cache@5.1.2` - In-memory cache

## Configuration

Add these environment variables to your `.env` file:

```env
# Redis Configuration
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=
REDIS_DB=0
REDIS_KEY_PREFIX=agiliux:

# Cache Configuration
CACHE_TTL=600                      # Default TTL in seconds
CACHE_HEALTH_CHECK_INTERVAL=5000   # Health check interval in ms
```

## Usage

### Basic Setup (Already Integrated in `src/index.ts`)

```typescript
import { RedisCache, MemoryCache, CacheManager } from "./config/redis";

// Initialize Redis
const redisCache = new RedisCache({
  host: process.env.REDIS_HOST || "localhost",
  port: parseInt(process.env.REDIS_PORT || "6379"),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || "0"),
  keyPrefix: process.env.REDIS_KEY_PREFIX || "agiliux:",
});

// Initialize MemoryCache
const memoryCache = new MemoryCache({
  stdTTL: 600, // 10 minutes
  checkperiod: 120, // Check for expired keys every 2 minutes
  useClones: true,
});

// Initialize CacheManager
const cacheManager = new CacheManager(redisCache, memoryCache, {
  healthCheckInterval: 5000, // Check Redis health every 5 seconds
  autoSync: true, // Auto sync on recovery
  syncOnRecovery: true, // Sync MemoryCache data to Redis when it recovers
});

// Register in ServiceRegistry
ServiceRegistry.register("cacheManager", cacheManager);
```

### Using the Cache

```typescript
import { ServiceRegistry } from "./services/registry";

const cache = ServiceRegistry.get("cacheManager");

// Basic operations
await cache.set("user:123", { name: "John", age: 30 }, 300); // TTL: 5 minutes
const user = await cache.get("user:123");
await cache.delete("user:123");

// Check existence
const exists = await cache.exists("user:123");

// Bulk operations
await cache.mset([
  { key: "user:1", value: { name: "Alice" }, ttl: 600 },
  { key: "user:2", value: { name: "Bob" }, ttl: 600 },
]);

const users = await cache.mget(["user:1", "user:2"]);
await cache.mdel(["user:1", "user:2"]);

// Pattern matching
const userKeys = await cache.keys("user:*");

// Statistics
const stats = await cache.getStats();
console.log(stats); // { hits, misses, keys, size, cacheType }

// Cache status
const status = cache.getStatus();
console.log(status);
// {
//   redisHealthy: true,
//   memoryCacheActive: false,
//   activeCache: 'redis',
//   isRecovering: false
// }
```

## How It Works

### Normal Operation (Redis Available)

1. All cache operations go to Redis
2. Health checker verifies Redis connection every 5 seconds
3. Statistics tracked for monitoring

### Failover (Redis Down)

1. Redis operation fails
2. CacheManager catches error
3. Automatically routes request to MemoryCache
4. All subsequent requests use MemoryCache
5. Health checker continues polling Redis

### Recovery (Redis Back Online)

1. Health checker detects Redis is available
2. CacheManager triggers recovery sync
3. All MemoryCache data copied to Redis (mset operation)
4. MemoryCache cleared after successful sync
5. Future requests route back to Redis

## API Reference

### ICache Interface

```typescript
interface ICache {
  get<T = any>(key: string): Promise<T | null>;
  set<T = any>(key: string, value: T, ttl?: number): Promise<boolean>;
  delete(key: string): Promise<boolean>;
  exists(key: string): Promise<boolean>;
  mget<T = any>(keys: string[]): Promise<(T | null)[]>;
  mset(entries: Array<{ key: string; value: any; ttl?: number }>): Promise<boolean>;
  mdel(keys: string[]): Promise<number>;
  clear(): Promise<boolean>;
  keys(pattern: string): Promise<string[]>;
  getStats(): Promise<{ hits: number; misses: number; keys: number; size?: number }>;
  isConnected(): boolean;
  disconnect(): Promise<void>;
}
```

### CacheManager Methods

```typescript
// Get cache status
getStatus(): {
  redisHealthy: boolean;
  memoryCacheActive: boolean;
  activeCache: 'redis' | 'memory';
  isRecovering: boolean;
}

// Get underlying cache instances
getRedisCache(): RedisCache;
getMemoryCache(): MemoryCache;

// Force sync from MemoryCache to Redis
forceSyncToRedis(): Promise<boolean>;

// All ICache methods (get, set, delete, etc.)
```

## SOLID Principles Applied

### Single Responsibility

- **RedisCache**: Only handles Redis operations
- **MemoryCache**: Only handles in-memory operations
- **CacheManager**: Only handles orchestration and failover

### Open/Closed

- Extensible through ICache interface
- New cache implementations can be added without modifying existing code

### Liskov Substitution

- All implementations follow ICache contract
- RedisCache and MemoryCache are interchangeable

### Interface Segregation

- ICache defines focused cache operations
- No unnecessary methods forced on implementations

### Dependency Inversion

- CacheManager depends on ICache abstraction
- Not tied to concrete Redis or MemoryCache implementations

## Monitoring

### Health Endpoint

The cache status is included in the `/health` endpoint:

```bash
curl http://localhost:3000/health
```

Response includes:

```json
{
  "cache": {
    "redisHealthy": true,
    "memoryCacheActive": false,
    "activeCache": "redis",
    "isRecovering": false,
    "stats": {
      "hits": 150,
      "misses": 10,
      "keys": 42,
      "size": 1024000
    }
  }
}
```

### Logs

The cache system provides detailed logging:

- Connection events (connect, ready, error, close, reconnecting, end)
- Failover events (switching to MemoryCache)
- Recovery events (syncing back to Redis)
- Operation failures and retries

## Testing

### Test Redis Connection

```typescript
const cache = ServiceRegistry.get("cacheManager");
const redisCache = cache.getRedisCache();

console.log("Redis connected:", redisCache.isConnected());
```

### Test Failover

1. Stop Redis: `redis-cli shutdown` or stop Docker container
2. Make cache requests - should automatically use MemoryCache
3. Check status: `cache.getStatus().activeCache === 'memory'`

### Test Recovery

1. Start Redis: `redis-server` or start Docker container
2. Wait 5 seconds for health check
3. Check logs for "Redis recovered - switching from MemoryCache to Redis"
4. Verify data synced: `redis-cli KEYS agiliux:*`

## Best Practices

1. **Use TTL**: Always set TTL to prevent memory leaks

   ```typescript
   await cache.set("key", "value", 600); // 10 minutes
   ```

2. **Bulk Operations**: Use mget/mset for multiple keys

   ```typescript
   const values = await cache.mget(["key1", "key2", "key3"]);
   ```

3. **Error Handling**: Cache operations can fail silently in fallback mode

   ```typescript
   const value = await cache.get("key");
   if (!value) {
     // Cache miss or error - fetch from DB
   }
   ```

4. **Monitor Stats**: Track cache hit ratio

   ```typescript
   const stats = await cache.getStats();
   const hitRatio = stats.hits / (stats.hits + stats.misses);
   ```

5. **Graceful Shutdown**: Always disconnect on app shutdown
   ```typescript
   await cache.disconnect();
   ```

## Troubleshooting

### Redis Connection Issues

**Problem**: "Redis connection failed"  
**Solution**:

- Check REDIS_HOST and REDIS_PORT in .env
- Verify Redis is running: `redis-cli ping`
- Check network/firewall rules

### Memory Cache Growing

**Problem**: MemoryCache using too much memory  
**Solution**:

- Set maxKeys in MemoryCache config
- Lower CACHE_TTL value
- Increase checkperiod for more frequent cleanup

### Data Not Syncing

**Problem**: MemoryCache data not syncing to Redis after recovery  
**Solution**:

- Check logs for sync errors
- Verify Redis has enough memory
- Call `cache.forceSyncToRedis()` manually

## Performance Considerations

- **Redis**: Fast, distributed, persistent, but network overhead
- **MemoryCache**: Fastest (no network), but process-local and volatile
- **Bulk Operations**: Use mget/mset for better performance
- **Health Checks**: Balance frequency vs overhead (default: 5s)
- **Key Patterns**: Use prefixes for easier management (e.g., `user:123`)

## License

MIT

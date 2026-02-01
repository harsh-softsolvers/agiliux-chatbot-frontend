// Global type declarations for cache storage
declare global {
  var __agiliux_cache__: {
    cacheManager?: import("./lib/redis/CacheManager").CacheManager;
    redisCache?: import("./lib/redis/redis").RedisCache;
    memoryCache?: import("./lib/redis/memoryCache").MemoryCache;
    initialized?: boolean;
  } | undefined;
}

export {};
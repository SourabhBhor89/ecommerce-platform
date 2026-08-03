package com.ecommerce.product.config;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.databind.jsontype.BasicPolymorphicTypeValidator;
import com.fasterxml.jackson.databind.jsontype.PolymorphicTypeValidator;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.Cache;
import org.springframework.cache.annotation.CachingConfigurer;
import org.springframework.cache.interceptor.CacheErrorHandler;
import org.springframework.cache.interceptor.SimpleCacheErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.cache.RedisCacheConfiguration;
import org.springframework.data.redis.cache.RedisCacheManager;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.RedisSerializationContext;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;

@Slf4j
@Configuration
public class RedisCacheConfig implements CachingConfigurer {

    /**
     * Shared cache configuration: keys as plain strings, values as typed JSON.
     * The ObjectMapper uses NON_FINAL default typing so every cached object
     * carries its @class, enabling safe round-trips for List<T> and other
     * polymorphic types.
     */
    @Bean
    public RedisCacheConfiguration redisCacheConfiguration() {
        return buildCacheConfig(Duration.ofMinutes(15));
    }

    /**
     * Explicit CacheManager so we control the serializer consistently across
     * all caches.
     */
    @Bean
    public RedisCacheManager cacheManager(RedisConnectionFactory connectionFactory) {
        return RedisCacheManager.builder(connectionFactory)
                .cacheDefaults(buildCacheConfig(Duration.ofMinutes(15)))
                .build();
    }

    /**
     * Lenient error handler: on a cache READ failure (e.g. stale entry written
     * by a previous incompatible serializer) we evict the bad key and let the
     * method execute normally so it re-populates the cache with a clean entry.
     * Write/evict errors are just logged — they never propagate to the caller.
     */
    @Override
    public CacheErrorHandler errorHandler() {
        return new SimpleCacheErrorHandler() {
            @Override
            public void handleCacheGetError(RuntimeException e, Cache cache, Object key) {
                log.warn("Cache GET error on cache='{}' key='{}' — evicting stale entry and falling through to DB. Cause: {}",
                        cache.getName(), key, e.getMessage());
                try {
                    cache.evict(key);
                } catch (Exception evictEx) {
                    log.warn("Could not evict stale cache entry: {}", evictEx.getMessage());
                }
                // Do NOT rethrow — Spring will call the real method instead.
            }

            @Override
            public void handleCachePutError(RuntimeException e, Cache cache, Object key, Object value) {
                log.warn("Cache PUT error on cache='{}' key='{}': {}", cache.getName(), key, e.getMessage());
            }

            @Override
            public void handleCacheEvictError(RuntimeException e, Cache cache, Object key) {
                log.warn("Cache EVICT error on cache='{}' key='{}': {}", cache.getName(), key, e.getMessage());
            }

            @Override
            public void handleCacheClearError(RuntimeException e, Cache cache) {
                log.warn("Cache CLEAR error on cache='{}': {}", cache.getName(), e.getMessage());
            }
        };
    }

    // -------------------------------------------------------------------------

    private RedisCacheConfiguration buildCacheConfig(Duration ttl) {
        PolymorphicTypeValidator ptv = BasicPolymorphicTypeValidator
                .builder()
                .allowIfBaseType(Object.class)
                .build();

        ObjectMapper mapper = new ObjectMapper();
        mapper.registerModule(new JavaTimeModule());
        mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
        // Embed @class in every cached object so List<CategoryResponse> etc.
        // can be reconstructed without extra type hints at call sites.
        mapper.activateDefaultTyping(ptv, ObjectMapper.DefaultTyping.NON_FINAL);

        GenericJackson2JsonRedisSerializer serializer =
                new GenericJackson2JsonRedisSerializer(mapper);

        return RedisCacheConfiguration.defaultCacheConfig()
                .entryTtl(ttl)
                .disableCachingNullValues()
                .serializeKeysWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(
                                new StringRedisSerializer()))
                .serializeValuesWith(
                        RedisSerializationContext.SerializationPair.fromSerializer(
                                serializer));
    }
}
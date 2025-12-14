const { createClient } = require("redis");
require("dotenv").config();

const url = process.env.REDIS_URL || null;
let redisClient = null;

async function initRedis() {
  if (!url) {
    console.warn("⚠️ REDIS_URL not set — skipping Redis init");
    return null;
  }

  try {
    redisClient = createClient({ 
      url,
      socket: {
        connectTimeout: 5000,
        reconnectStrategy: false,
      }
    });
    
    redisClient.on("error", (err) => {
      if (!redisClient?.isOpen) {
        console.warn("⚠️ Redis connection error:", err.message);
      }
    });

    await Promise.race([
      redisClient.connect(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error("Redis connection timeout")), 5000)
      )
    ]);
    
    console.log("✅ Redis connected");
    return redisClient;
  } catch (err) {
    console.warn("⚠️ Redis not available:", err.message);
    redisClient = null;
    return null;
  }
}

function getRedis() {
  if (redisClient && redisClient.isOpen) {
    return redisClient;
  }
  return null;
}

module.exports = { initRedis, getRedis };

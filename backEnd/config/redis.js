import { createClient } from 'redis';
const redisClient = createClient({
  url: process.env.REDIS_URL || 'redis://127.0.0.1:6379',
  socket: {
    reconnectStrategy: retries => (retries >= 3 ? new Error('Redis is not reachable') : retries * 200)
  }
});
let redisErrorLogged = false;
redisClient.on('error', error => {
  if (redisErrorLogged) return;
  redisErrorLogged = true;
  console.error(`Redis Error: ${error.message}`);
});
const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log('Redis Connected');
  } catch (error) {
    console.error(`Redis not available: ${error.message}`);
  }
};
export { redisClient };
export default connectRedis;

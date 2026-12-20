import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import mongoose from 'mongoose';
// Unit/integration test JWT is never used by the actual running server.
process.env.JWT_SECRET = randomUUID() + randomUUID();
process.env.NODE_ENV = "test";
process.env.COOKIE_SAME_SITE = "lax";
process.env.TRUST_PROXY = "0";
const database = 'taskflow_test_' + randomUUID().replace(/-/g,'');
export const mochaHooks = {
    async beforeAll() {
        const {default:connectDB} = await import('../config/db.js');
        const {initializeDatabase} = await import('../index.js');
        await connectDB(process.env.TEST_MONGO_URI || process.env.MONGO_URI,database);
        await initializeDatabase();
    },
    async afterAll() {
        try { if (mongoose.connection.readyState === 1 && mongoose.connection.name === database) await mongoose.connection.dropDatabase(); }
        finally { const {disconnectDB} = await import('../config/db.js'); await disconnectDB(); }
    }
};

import 'dotenv/config';
import mongoose from 'mongoose';

// Same connection pattern as Resumely, but the caller awaits it before listening.
export async function connectDB(uri = process.env.MONGO_URI, database = process.env.MONGO_DATABASE || "taskflow_day6") {
    if (!uri || !database) {
        throw new Error('Set MONGO_URI and MONGO_DATABASE in backEnd/.env.');
    }
    const conn = await mongoose.connect(uri, {
        dbName: database,
        serverSelectionTimeoutMS: 10000,
        maxPoolSize: 10
    });
    console.log(`MongoDB Connected: ${conn.connection.host} (${conn.connection.name})`);
    return conn;
}

export async function disconnectDB() {
    await mongoose.disconnect();
}

export default connectDB;

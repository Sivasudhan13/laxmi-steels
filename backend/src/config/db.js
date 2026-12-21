import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let embeddedMongo = null;

const connectDB = async () => {
  let uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is not defined in environment variables.');
  }

  mongoose.set('strictQuery', true);

  const isLocalUri =
    uri.includes('127.0.0.1') || uri.includes('localhost');

  try {
    const conn = await mongoose.connect(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: isLocalUri ? 3000 : 10000,
    });
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    if (isLocalUri && process.env.NODE_ENV !== 'production') {
      console.log('Local MongoDB service not running on 27017. Starting persistent embedded MongoDB...');
      const { MongoMemoryServer } = await import('mongodb-memory-server');
      const dbPath = path.join(__dirname, '../../.mongodb-data');
      if (!fs.existsSync(dbPath)) {
        fs.mkdirSync(dbPath, { recursive: true });
      }

      embeddedMongo = await MongoMemoryServer.create({
        instance: {
          port: 27017,
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });

      const embeddedUri = embeddedMongo.getUri('lexmi_steels');
      const conn = await mongoose.connect(embeddedUri, { maxPoolSize: 10 });
      console.log('Embedded MongoDB connected (data persisted at backend/.mongodb-data)');
      return conn;
    }
    throw err;
  }
};

export const stopEmbeddedDB = async () => {
  if (embeddedMongo) {
    await mongoose.disconnect();
    await embeddedMongo.stop();
  }
};

export default connectDB;

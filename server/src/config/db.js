import mongoose from 'mongoose';
import { config } from './env.js';
import { logger } from './logger.js';

let isConnected = false;

export const connectDB = async () => {
  if (!config.mongodbUri) {
    logger.info('MONGODB_URI not provided. Utilizing persistent local datastore engine.');
    return false;
  }

  try {
    const conn = await mongoose.connect(config.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });
    isConnected = true;
    logger.info(`MongoDB Connected: ${conn.connection.host}`);
    return true;
  } catch (error) {
    logger.error(`MongoDB Connection Failed: ${error.message}. Continuing with local datastore engine.`);
    isConnected = false;
    return false;
  }
};

export const isMongoDBConnected = () => isConnected;

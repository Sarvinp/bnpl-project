import dotenv from 'dotenv';

dotenv.config();

export const config = {
  port: process.env.PORT || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  
  // Database configuration
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/bnpl-db',
    options: {
      // Add database options here
    },
  },
  
  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'bnpl-secret-key-change-in-production',
    expiresIn: process.env.JWT_EXPIRE || '7d',
  },
  
  // Service configurations
  services: {
    authentication: {
      enabled: true,
      // Add auth service config
    },
    database: {
      enabled: true,
      // Add database service config
    },
    wallet: {
      enabled: true,
      // Add wallet service config
    },
    exchange: {
      enabled: true,
      // Add exchange service config
    },
  },
};


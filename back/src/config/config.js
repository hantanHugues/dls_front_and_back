require('dotenv').config();

const config = {
  port: process.env.PORT || 5000,
  mongoURI: process.env.MONGODB_URI || 'mongodb+srv://sannicharbel:fzdLOWRUgFCHYqwl@cluster0.fccao1l.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0',
  jwtSecret: process.env.JWT_SECRET || 'cfc872d54eb75f029b94e36275cbb903',
  nodeEnv: process.env.NODE_ENV || 'development',
  backendUrl: process.env.BACKEND_URL || 'http://localhost:5000',
  frontendUrl: process.env.FRONTEND_URL || 'http://localhost:5173',
  cors: {
    origin: process.env.FRONTEND_URL || ['http://localhost:8080', 'http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: parseInt(process.env.CORS_MAX_AGE || '86400', 10)
  },
  moneroo: {
    apiKey: process.env.MONEROO_API_KEY,
    secretKey: process.env.MONEROO_SECRET_KEY,
    environment: process.env.MONEROO_ENVIRONMENT || 'live',
    callbackUrl: process.env.MONEROO_CALLBACK_URL 
  },
  cinetpay: {
    apiKey: process.env.CINETPAY_API_KEY,
    apiPassword: process.env.CINETPAY_API_PASSWORD ,
    siteId: process.env.CINETPAY_SITE_ID ,
    environment: process.env.CINETPAY_ENVIRONMENT || 'PROD',
    callbackUrl: process.env.CINETPAY_CALLBACK_URL ,
    notificationUrl: process.env.CINETPAY_NOTIFICATION_URL 
  },
};

// Validation de la configuration
if (!config.mongoURI) {
  console.error('MONGODB_URI is not set in environment variables');
  process.exit(1);
}

if (!config.jwtSecret || config.jwtSecret === 'your_jwt_secret_key_here') {
  console.warn('Warning: Using default JWT secret. In production, set JWT_SECRET environment variable.');
}

module.exports = config; 
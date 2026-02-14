import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';
import productRoutes from './routes/products';
import orderRoutes from './routes/orders';
import bannerRoutes from './routes/banners';
import adminRoutes from './routes/admin';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

app.use(morgan('dev'));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 1000
});
app.use('/api/', limiter);

// Body parsing
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// CORS configuration
const allowedOrigins = [
  process.env.FRONTEND_URL || 'https://denethfashion.vercel.app',
  process.env.ADMIN_URL || 'https://deneth-fashion-admin.vercel.app',
  'http://localhost:3000',
  'http://localhost:3001'
].filter(Boolean);

app.use(cors({
  origin: function (origin, callback) {
    if (!origin || allowedOrigins.indexOf(origin) !== -1) {
      callback(null, true);
    } else {
      console.warn(`Blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'), false);
    }
  },
  credentials: true,
  optionsSuccessStatus: 200
}));

// Routes
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/banners', bannerRoutes);
app.use('/api/admin', adminRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'Deneth Fashion Backend is running on Vercel',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
    mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Root endpoint
app.get('/', (req, res) => {
  res.json({ 
    message: 'Deneth Fashion API',
    endpoints: {
      products: '/api/products',
      orders: '/api/orders',
      banners: '/api/banners',
      admin: '/api/admin',
      health: '/api/health'
    }
  });
});

// MongoDB connection
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI environment variable is not defined');
  if (process.env.NODE_ENV !== 'production') {
    process.exit(1);
  }
} else {
  // Connect to MongoDB
  mongoose.connect(MONGODB_URI)
    .then(() => {
      console.log('✅ Connected to MongoDB Atlas');
      
      // Only start the server if NOT in serverless environment
      if (process.env.NODE_ENV !== 'production') {
        app.listen(PORT, () => {
          console.log(`🚀 Server running on port ${PORT}`);
        });
      } else {
        console.log('🌍 Running in serverless mode on Vercel');
      }
    })
    .catch((error) => {
      console.error('❌ MongoDB connection error:', error);
      if (process.env.NODE_ENV !== 'production') {
        process.exit(1);
      }
    });
}

// For Vercel serverless
export default app;
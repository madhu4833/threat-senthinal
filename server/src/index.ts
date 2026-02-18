/**
 * THREAT SENTINEL - Production Backend Server
 * Main Express Application
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import { logger, httpLoggerStream } from './utils/logger.js';
import apiRoutes from './routes/api.js';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 8081;
const NODE_ENV = process.env.NODE_ENV || 'development';

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// CORS configuration - Allow browser extensions
app.use(cors({
  origin: function(origin, callback) {
    // Allow requests with no origin (like mobile apps, curl, Postman)
    if (!origin) return callback(null, true);
    
    // Allow browser extension origins
    if (origin.startsWith('chrome-extension://') || origin.startsWith('moz-extension://')) {
      return callback(null, true);
    }
    
    // Allow localhost origins in development
    if (NODE_ENV !== 'production') {
      return callback(null, true);
    }
    
    // Production whitelist
    const allowedOrigins = ['https://yourdomain.com'];
    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    
    callback(new Error('Not allowed by CORS'));
  },
  credentials: true
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Compression middleware
app.use(compression());

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info(`${req.method} ${req.path} - ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// API Routes
app.use('/api', apiRoutes);

// Root endpoint
app.get('/', (req: Request, res: Response) => {
  res.json({
    name: 'Threat Sentinel API',
    version: '1.0.0',
    status: 'operational',
    endpoints: {
      health: '/api/health',
      emailScan: 'POST /api/scan/email',
      urlScan: 'POST /api/scan/url',
      fileScan: 'POST /api/scan/file',
      batchUrlScan: 'POST /api/scan/urls/batch',
      stats: 'GET /api/stats'
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Cannot ${req.method} ${req.path}`
  });
});

// Error handling middleware
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  logger.error(`Unhandled error: ${err.message}`, { stack: err.stack });
  
  res.status(err.status || 500).json({
    error: NODE_ENV === 'production' ? 'Internal Server Error' : err.message,
    ...(NODE_ENV !== 'production' && { stack: err.stack })
  });
});

// Start server
app.listen(PORT, () => {
  logger.info(`
  ╔══════════════════════════════════════════════════════════╗
  ║                 THREAT SENTINEL SERVER                   ║
  ║                  Production Backend v1.0.0               ║
  ╠══════════════════════════════════════════════════════════╣
  ║  Status: RUNNING                                         ║
  ║  Port: ${PORT}                                            ║
  ║  Environment: ${NODE_ENV}                                ║
  ║  API: http://localhost:${PORT}/api                       ║
  ╚══════════════════════════════════════════════════════════╝
  `);

  logger.info('Detection Engines Loaded:');
  logger.info('  ✓ Phishing Detection Engine (NLP + TF-IDF)');
  logger.info('  ✓ URL Reputation Engine (Domain Analysis + Threat Feeds)');
  logger.info('  ✓ Malware Detection Engine (Hash + Entropy + PE Analysis)');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully...');
  process.exit(0);
});

export default app;

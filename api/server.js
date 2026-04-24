const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
require('dotenv').config();

const logger = require('./utils/logger');
const { connectDB, syncDB } = require('./models');
const aiHealthEngine = require('./services/aiHealthEngine');

// B-LOOP API Routes
const batteryRoutes = require('./routes/battery');
const actorRoutes = require('./routes/actor');
const ledgerRoutes = require('./routes/ledger');
const marketplaceRoutes = require('./routes/marketplace');
const complianceRoutes = require('./routes/compliance');
const passportRoutes = require('./routes/passport');
const qrRoutes = require('./routes/qr');
const dashboardRoutes = require('./routes/dashboard');
const reportsRoutes = require('./routes/reports');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3001', 'http://127.0.0.1:3001', 'http://localhost:3000', 'http://127.0.0.1:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
}));
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/qr-codes', express.static(path.join(__dirname, 'qr-codes')));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'B-LOOP EV Battery Circular Economy Platform',
    database: 'connected',
    ai: 'available'
  });
});

// B-LOOP API Routes
app.use('/api/batteries', batteryRoutes);
app.use('/api/actors', actorRoutes);
app.use('/api/ledger', ledgerRoutes);
app.use('/api/marketplace', marketplaceRoutes);
app.use('/api/compliance', complianceRoutes);
app.use('/api/passports', passportRoutes);
app.use('/api/qr', qrRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/reports', reportsRoutes);

// Error handling middleware
app.use((err, req, res, next) => {
  logger.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Initialize B-LOOP services
async function initializeServices() {
  try {
    await connectDB();
    await syncDB();
    logger.info('B-LOOP database initialized successfully');
  } catch (error) {
    logger.error('Failed to initialize B-LOOP services:', error);
    process.exit(1);
  }
}

// Start server
async function startServer() {
  await initializeServices();

  app.listen(PORT, () => {
    logger.info(`B-LOOP API server running on port ${PORT}`);
    logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
    logger.info(`Health check: http://localhost:${PORT}/health`);
    logger.info(`AI Health Engine: ${aiHealthEngine ? 'loaded' : 'failed'}`);
  });
}

// Graceful shutdown
process.on('SIGINT', async () => {
  logger.info('Received SIGINT, shutting down B-LOOP gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  logger.info('Received SIGTERM, shutting down B-LOOP gracefully...');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

startServer().catch(error => {
  logger.error('Failed to start server:', error);
  process.exit(1);
});

module.exports = app;


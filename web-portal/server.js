const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const path = require('path');

const logger = require('./utils/logger');

const app = express();
const PORT = process.env.PORT || 3001;

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      scriptSrc: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net"],
      scriptSrcAttr: ["'unsafe-inline'"],
      fontSrc: ["'self'", "https:", "data:"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'", "http://localhost:3000", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
      styleSrcElem: ["'self'", "'unsafe-inline'", "https://cdn.jsdelivr.net", "https://cdnjs.cloudflare.com"],
    },
  },
}));
app.use(cors());
app.use(compression());
app.use(limiter);
app.use(morgan('combined', { stream: { write: message => logger.info(message.trim()) } }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files with cache control
app.use('/static', express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, path) => {
        res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
        res.set('Pragma', 'no-cache');
        res.set('Expires', '0');
    }
}));
app.use('/qr-codes', express.static(path.join(__dirname, 'qr-codes')));

// Main HTML files with no cache
app.use('/', express.static(path.join(__dirname, 'public'), {
    setHeaders: (res, path) => {
        if (path.endsWith('.html')) {
            res.set('Cache-Control', 'no-cache, no-store, must-revalidate');
            res.set('Pragma', 'no-cache');
            res.set('Expires', '0');
        }
    }
}));

// Serve static files with proper MIME types
app.use('/static/js', express.static(path.join(__dirname, 'public', 'static', 'js'), {
  setHeaders: (res, path) => {
    if (path.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));

// Serve JS files from public/js directory
app.use('/js', express.static(path.join(__dirname, 'public', 'js'), {
  setHeaders: (res, path) => {
    if (path.endsWith('.js')) {
      res.setHeader('Content-Type', 'application/javascript');
    }
  }
}));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
    service: 'b-loop-web-portal'
  });
});

// API routes
app.use('/api', require('./routes/api'));
app.use('/qr', require('./routes/qr'));

// Serve main HTML page
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve dashboard
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

// Serve forms
app.get('/forms', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'forms.html'));
});

// Serve test page
app.get('/test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test.html'));
});

// Serve simple dashboard
app.get('/simple', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'simple-dashboard.html'));
});

// Serve working dashboard
app.get('/working', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'working-dashboard.html'));
});

// Serve fixed dashboard
app.get('/fixed', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'fixed-dashboard.html'));
});

// Serve simple test
app.get('/test-simple', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test-simple.html'));
});

// Serve external JS test
app.get('/test-external', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test-external.html'));
});

// Serve final test
app.get('/test-final', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test-final.html'));
});

// Serve forms test
app.get('/test-forms', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test-forms.html'));
});

// Serve no-CDN test
app.get('/test-no-cdn', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'test-no-cdn.html'));
});

// Serve consumer portal
app.get('/consumer', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'consumer.html'));
});

// Serve collector app
app.get('/collector-app', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'collector-app.html'));
});

// Test route
app.get('/test-basic', (req, res) => {
  res.send('Basic portal test route is working!');
});

// Serve basic portal
app.get('/basic-portal', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'basic-portal.html'));
});

// Serve basic portal with .html extension
app.get('/basic-portal.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'basic-portal.html'));
});

// Serve admin dashboard
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// Serve admin dashboard (alternative route)
app.get('/admin-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'admin-dashboard.html'));
});

// Serve QR manager
app.get('/qr-manager', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'qr-manager.html'));
});

// Serve processing portal
app.get('/processing', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'processing-portal.html'));
});

// Serve processing portal with full name
app.get('/processing-portal', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'processing-portal.html'));
});

// Serve quality portal
app.get('/quality', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'quality-portal.html'));
});

// Serve quality portal with full name
app.get('/quality-portal', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'quality-portal.html'));
});

// Serve batch manager
app.get('/batch-manager', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'batch-manager.html'));
});

// Serve network diagnostic
app.get('/diagnostic', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'network-diagnostic.html'));
});

// Serve ultimate test page
app.get('/ultimate-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'ultimate-test.html'));
});

// Serve simple test page
app.get('/simple-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'simple-test.html'));
});

// Serve language test page
app.get('/language-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'language-test.html'));
});

// Serve quick test page
app.get('/quick-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'quick-test.html'));
});

// Serve voice commands test page
app.get('/voice-commands-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'voice-commands-test.html'));
});

// Serve multilingual test page
app.get('/multilingual-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'multilingual-test.html'));
});

// Serve network test
app.get('/network-test', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'network-test.html'));
});

// B-LOOP Portal Routes

// Battery Passport Portal
app.get('/battery-passport', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'battery-passport.html'));
});

// Battery Passport with ID parameter
app.get('/passport/:id', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'battery-passport.html'));
});

// OEM Dashboard
app.get('/oem-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'oem-dashboard.html'));
});

// Collection Center Portal
app.get('/collection-center', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'collection-center.html'));
});

// AI Diagnostic Lab Portal
app.get('/diagnostic-lab', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'diagnostic-lab.html'));
});

// Dual Marketplace Portal
app.get('/marketplace', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'marketplace.html'));
});

app.get('/supply-chain', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'supply-chain.html'));
});

// Refurbisher Portal
app.get('/refurbisher-portal', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'refurbisher-portal.html'));
});

// Recycler Dashboard
app.get('/recycler-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'recycler-dashboard.html'));
});

// Regulator/CPCB Dashboard
app.get('/regulator-dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'regulator-dashboard.html'));
});

// QR Scan Portal
app.get('/qr-scan.html', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'qr-scan.html'));
});

// QR Scan Portal (alternative route)
app.get('/qr-scan', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'qr-scan.html'));
});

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

// Start server
app.listen(PORT, () => {
  logger.info(`B-LOOP Web Portal running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Health check: http://localhost:${PORT}/health`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  logger.info('Received SIGINT, shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', () => {
  logger.info('Received SIGTERM, shutting down gracefully...');
  process.exit(0);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  process.exit(1);
});

module.exports = app;
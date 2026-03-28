const express = require('express');
const bodyParser = require('body-parser');
require('dotenv').config();

// Import routes
const schoolRoutes = require('./routes');

// Initialize Express app
const app = express();

// Middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'OK',
    message: 'School Management API is running',
    timestamp: new Date().toISOString()
  });
});

// API routes
app.use('/api', schoolRoutes);

// Root endpoint
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'School Management API',
    version: '1.0.0',
    endpoints: {
      health: 'GET /health',
      addSchool: 'POST /api/addSchool',
      listSchools: 'GET /api/listSchools?latitude=&longitude='
    }
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'Endpoint not found',
    path: req.path
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Application error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Start server
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║    School Management API Running       ║
╟────────────────────────────────────────╢
║ Server: http://localhost:${PORT}
║ Environment: ${process.env.NODE_ENV}
║ Database: ${process.env.DB_NAME} (${process.env.DB_HOST})
╚════════════════════════════════════════╝
  `);
});

// Handle server errors
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

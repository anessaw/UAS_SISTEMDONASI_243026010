const express = require('express');
const path = require('path');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
require('dotenv').config();

const authRoutes = require('./src/routes/authRoutes');
const userRoutes = require('./src/routes/userRoutes');
const programRoutes = require('./src/routes/programRoutes');
const donationRoutes = require('./src/routes/donationRoutes');
const reportRoutes = require('./src/routes/reportRoutes');
const financialRoutes = require('./src/routes/financialRoutes');
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const exportRoutes = require('./src/routes/exportRoutes');
const { notFound, errorHandler } = require('./src/middleware/errorHandler');

const app = express();
const frontendPath = path.join(__dirname, '../frontend');

// Security middleware
app.use(helmet({
  contentSecurityPolicy: false,
  crossOriginEmbedderPolicy: false
}));

// Cross-origin
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || true, credentials: true }));

// Body parser
app.use(express.json({ limit: '8mb' }));
app.use(express.urlencoded({ extended: true, limit: '8mb' }));

// Logger
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
}

// Rate limit untuk auth
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Terlalu banyak percobaan. Coba lagi beberapa menit.' }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'API Sistem Donasi NGO berjalan',
    database: process.env.DB_NAME || 'db_uas'
  });
});

// Debug Request tidak ditampilkan saat testing
if (process.env.NODE_ENV !== 'test') {
  app.use((req, res, next) => {
    console.log(`[${req.method}] ${req.url}`);
    next();
  });
}

// Routes API
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/programs', programRoutes);
app.use('/api/donations', donationRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/financial-reports', financialRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/export', exportRoutes);

// Static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Static frontend
app.use(express.static(frontendPath));

// Route halaman frontend
app.get('/', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});
app.get('/index.html', (req, res) => {
  res.sendFile(path.join(frontendPath, 'index.html'));
});
app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(frontendPath, 'dashboard.html'));
});
app.get('/dashboard.html', (req, res) => {
  res.sendFile(path.join(frontendPath, 'dashboard.html'));
});

// Error handling
app.use('/api/*', notFound);
app.use(errorHandler);

module.exports = app;
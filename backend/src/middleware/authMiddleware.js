const jwt = require('jsonwebtoken');
const pool = require('../config/db');

async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      const err = new Error('Token tidak ditemukan. Silakan login ulang.');
      err.statusCode = 401;
      throw err;
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'development_secret');
    const [rows] = await pool.execute(
      'SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ? LIMIT 1',
      [decoded.id]
    );

    if (!rows.length) {
      const err = new Error('Akun tidak ditemukan.');
      err.statusCode = 401;
      throw err;
    }

    req.user = rows[0];
    next();
  } catch (error) {
    error.statusCode = error.statusCode || 401;
    next(error);
  }
}

function checkRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const err = new Error('Akses ditolak. Role Anda tidak memiliki izin.');
      err.statusCode = 403;
      return next(err);
    }
    return next();
  };
}

module.exports = { verifyToken, checkRole };

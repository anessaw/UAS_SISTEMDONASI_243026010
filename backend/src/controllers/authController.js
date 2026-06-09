const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');

function signToken(user) {
  return jwt.sign(
    { id: user.id, role: user.role, email: user.email },
    process.env.JWT_SECRET || 'development_secret',
    { expiresIn: process.env.JWT_EXPIRES_IN || '1d' }
  );
}

async function login(req, res, next) {
  try {
    const { email, password, role } = req.body;
    const [rows] = await pool.execute(
      'SELECT id, name, email, password, role, phone, address FROM users WHERE email = ? LIMIT 1',
      [email]
    );

    if (!rows.length) {
      const err = new Error('Email, password, atau role tidak sesuai.');
      err.statusCode = 401;
      throw err;
    }

    const user = rows[0];
    if (user.role !== role) {
      const err = new Error('Role yang dipilih tidak sesuai dengan akun.');
      err.statusCode = 401;
      throw err;
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      const err = new Error('Email, password, atau role tidak sesuai.');
      err.statusCode = 401;
      throw err;
    }

    delete user.password;
    res.json({ success: true, token: signToken(user), user });
  } catch (error) {
    next(error);
  }
}

async function register(req, res, next) {
  try {
    const { name, email, password, role, phone, address } = req.body;

    if (!['Donatur', 'Relawan'].includes(role)) {
      const err = new Error('Register hanya tersedia untuk Donatur dan Relawan.');
      err.statusCode = 403;
      throw err;
    }

    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);
    if (existing.length) {
      const err = new Error('Email sudah digunakan.');
      err.statusCode = 409;
      throw err;
    }

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hashed, role, phone || null, address || null]
    );

    res.status(201).json({
      success: true,
      message: `Akun ${role.toLowerCase()} berhasil dibuat.`,
      user: { id: result.insertId, name, email, role, phone: phone || null, address: address || null }
    });
  } catch (error) {
    next(error);
  }
}

async function registerDonor(req, res, next) {
  req.body.role = 'Donatur';
  return register(req, res, next);
}

async function me(req, res) {
  res.json({ success: true, user: req.user });
}

async function updateMe(req, res, next) {
  try {
    const { name, email, phone, address, password } = req.body;

    if (email !== req.user.email) {
      const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? AND id <> ? LIMIT 1', [email, req.user.id]);
      if (existing.length) {
        const err = new Error('Email sudah digunakan oleh akun lain.');
        err.statusCode = 409;
        throw err;
      }
    }

    const fields = ['name = ?', 'email = ?', 'phone = ?', 'address = ?'];
    const params = [name, email, phone || null, address || null];

    if (password) {
      fields.push('password = ?');
      params.push(await bcrypt.hash(password, 10));
    }

    params.push(req.user.id);
    await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);

    const [rows] = await pool.execute(
      'SELECT id, name, email, role, phone, address, created_at FROM users WHERE id = ? LIMIT 1',
      [req.user.id]
    );

    res.json({ success: true, message: 'Profile berhasil diperbarui.', user: rows[0] });
  } catch (error) {
    next(error);
  }
}

module.exports = { login, register, registerDonor, me, updateMe };

const bcrypt = require('bcryptjs');
const pool = require('../config/db');

async function listUsers(req, res, next) {
  try {
    const { role = '', search = '' } = req.query;
    const params = [];
    const where = [];
    if (role) { where.push('role = ?'); params.push(role); }
    if (search) {
      where.push('(name LIKE ? OR email LIKE ? OR phone LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [rows] = await pool.execute(`
      SELECT id, name, email, role, phone, address, created_at, updated_at
      FROM users
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY created_at DESC
    `, params);

    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
}

async function createUser(req, res, next) {
  try {
    const { name, email, password = 'Password123!', role, phone, address } = req.body;
    const [existing] = await pool.execute('SELECT id FROM users WHERE email = ? LIMIT 1', [email]);

    if (existing.length) {
      const err = new Error('Email sudah digunakan.');
      err.statusCode = 409;
      throw err;
    }

    const hash = await bcrypt.hash(password || 'Password123!', 10);
    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password, role, phone, address) VALUES (?, ?, ?, ?, ?, ?)',
      [name, email, hash, role, phone || null, address || null]
    );

    res.status(201).json({ success: true, id: result.insertId, message: 'User berhasil ditambahkan.' });
  } catch (error) { next(error); }
}

async function updateUser(req, res, next) {
  try {
    const { id } = req.params;
    const { name, email, password, role, phone, address } = req.body;
    const fields = ['name = ?', 'email = ?', 'role = ?', 'phone = ?', 'address = ?'];
    const params = [name, email, role, phone || null, address || null];

    if (password) {
      fields.push('password = ?');
      params.push(await bcrypt.hash(password, 10));
    }

    params.push(id);
    const [result] = await pool.execute(`UPDATE users SET ${fields.join(', ')} WHERE id = ?`, params);

    if (!result.affectedRows) {
      const err = new Error('User tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    res.json({ success: true, message: 'User berhasil diperbarui.' });
  } catch (error) { next(error); }
}

async function deleteUser(req, res, next) {
  const conn = await pool.getConnection();
  try {
    if (Number(req.params.id) === Number(req.user.id)) {
      const err = new Error('Anda tidak bisa menghapus akun yang sedang digunakan.');
      err.statusCode = 409;
      throw err;
    }

    const { id } = req.params;
    await conn.beginTransaction();

    const [users] = await conn.execute('SELECT id FROM users WHERE id = ? FOR UPDATE', [id]);
    if (!users.length) {
      const err = new Error('User tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    const [affectedPrograms] = await conn.execute(
      'SELECT DISTINCT program_id FROM donations WHERE user_id = ? AND status = ?',
      [id, 'success']
    );

    await conn.execute('DELETE FROM donations WHERE user_id = ?', [id]);
    await conn.execute('DELETE FROM users WHERE id = ?', [id]);

    for (const row of affectedPrograms) {
      await conn.execute(`
        UPDATE programs p
        SET collected_amount = (
          SELECT COALESCE(SUM(d.amount), 0)
          FROM donations d
          WHERE d.program_id = p.id AND d.status = 'success'
        )
        WHERE p.id = ?
      `, [row.program_id]);
    }

    await conn.commit();
    res.json({ success: true, message: 'User beserta riwayat terkait berhasil dihapus.' });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
}

module.exports = { listUsers, createUser, updateUser, deleteUser };

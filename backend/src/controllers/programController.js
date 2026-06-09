const pool = require('../config/db');

async function listPrograms(req, res, next) {
  try {
    const { search = '', active = '' } = req.query;
    const params = [];
    const where = [];
    if (search) {
      where.push('(p.name LIKE ? OR p.description LIKE ? OR p.location LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (active === 'true') where.push('p.end_date >= CURDATE()');

    const [rows] = await pool.execute(`
      SELECT p.*, u.name AS created_by_name,
        ROUND((p.collected_amount / NULLIF(p.target_amount, 0)) * 100, 1) AS progress_percent,
        CASE WHEN p.collected_amount >= p.target_amount THEN 1 ELSE 0 END AS is_fully_funded
      FROM programs p
      LEFT JOIN users u ON u.id = p.created_by
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY p.created_at DESC
    `, params);

    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
}

async function createProgram(req, res, next) {
  try {
    const { name, description, target_amount, location, photo_url, start_date, end_date } = req.body;
    const [result] = await pool.execute(`
      INSERT INTO programs (name, description, target_amount, location, photo_url, start_date, end_date, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, [name, description, target_amount, location || null, photo_url || null, start_date, end_date, req.user.id]);

    res.status(201).json({ success: true, id: result.insertId, message: 'Program bantuan berhasil ditambahkan.' });
  } catch (error) { next(error); }
}

async function updateProgram(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, target_amount, location, photo_url, start_date, end_date } = req.body;
    const [result] = await pool.execute(`
      UPDATE programs
      SET name = ?, description = ?, target_amount = ?, location = ?, photo_url = ?, start_date = ?, end_date = ?
      WHERE id = ?
    `, [name, description, target_amount, location || null, photo_url || null, start_date, end_date, id]);

    if (!result.affectedRows) {
      const err = new Error('Program tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    await pool.execute(`
      UPDATE programs
      SET collected_amount = LEAST(collected_amount, target_amount)
      WHERE id = ?
    `, [id]);

    res.json({ success: true, message: 'Program bantuan berhasil diperbarui.' });
  } catch (error) { next(error); }
}

async function deleteProgram(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    await conn.beginTransaction();

    const [programs] = await conn.execute('SELECT id, name FROM programs WHERE id = ? FOR UPDATE', [id]);
    if (!programs.length) {
      const err = new Error('Program tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    await conn.execute('DELETE FROM donations WHERE program_id = ?', [id]);
    await conn.execute('DELETE FROM reports WHERE program_id = ?', [id]);
    await conn.execute('DELETE FROM financial_reports WHERE program_id = ?', [id]);
    await conn.execute('DELETE FROM programs WHERE id = ?', [id]);

    await conn.commit();
    res.json({ success: true, message: 'Program bantuan beserta data terkait berhasil dihapus.' });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally {
    conn.release();
  }
}

module.exports = { listPrograms, createProgram, updateProgram, deleteProgram };

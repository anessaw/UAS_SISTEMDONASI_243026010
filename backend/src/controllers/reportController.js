const pool = require('../config/db');

// Helper tanggal
function toDateOnly(value) {
  if (!value) return '';
  if (value instanceof Date) {
    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
  return String(value).slice(0, 10);
}

function todayDateOnly() {
  const today = new Date();
  today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
  return today.toISOString().slice(0, 10);
}

// Helper validasi program untuk laporan
async function validateReportProgram(program_id, user) {
  const [programs] = await pool.execute(
    'SELECT id, collected_amount, target_amount, end_date FROM programs WHERE id = ? LIMIT 1',
    [program_id]
  );

  if (!programs.length) {
    const err = new Error('Program bantuan tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  const program = programs[0];

  if (['Koordinator', 'Relawan'].includes(user.role)) {
    const targetReached = Number(program.collected_amount) >= Number(program.target_amount);
    const programFinished = program.end_date && todayDateOnly() >= toDateOnly(program.end_date);
    const hasDonation = Number(program.collected_amount) > 0;

    // Syarat: target tercapai atau program selesai, harus ada donasi
    const canCreateReport = (targetReached || programFinished) && hasDonation;

    if (!canCreateReport) {
      const err = new Error(
        'Laporan dampak hanya bisa dibuat jika target program tercapai atau program selesai, dan sudah memiliki donasi.'
      );
      err.statusCode = 403;
      throw err;
    }
  }

  return program;
}

// List laporan
async function listReports(req, res, next) {
  try {
    const { search = '', start_date = '' } = req.query;
    const params = [];
    const where = [];
    if (search) {
      where.push('(r.title LIKE ? OR r.description LIKE ? OR p.name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (start_date) {
      where.push('COALESCE(r.activity_date, DATE(r.created_at)) = ?');
      params.push(start_date);
    }

    const [rows] = await pool.execute(`
      SELECT r.*, p.name AS program_name, u.name AS created_by_name
      FROM reports r
      JOIN programs p ON p.id = r.program_id
      LEFT JOIN users u ON u.id = r.created_by
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY COALESCE(r.activity_date, DATE(r.created_at)) DESC, r.created_at DESC
    `, params);

    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
}

// Create laporan
async function createReport(req, res, next) {
  try {
    const { program_id, title, description, activity_date, photo_url } = req.body;

    // Validasi program dan syarat relawan/koordinator
    await validateReportProgram(program_id, req.user);

    const [result] = await pool.execute(`
      INSERT INTO reports (program_id, title, description, activity_date, photo_url, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [program_id, title, description, activity_date, photo_url || null, req.user.id]);

    res.status(201).json({
      success: true,
      id: result.insertId,
      message: 'Laporan dampak berhasil ditambahkan.'
    });
  } catch (error) { next(error); }
}

// Update laporan
async function updateReport(req, res, next) {
  try {
    const { id } = req.params;
    const { program_id, title, description, activity_date, photo_url } = req.body;

    // Validasi program
    await validateReportProgram(program_id, req.user);

    const params = [program_id, title, description, activity_date, photo_url || null, id];
    let ownershipClause = '';
    if (req.user.role === 'Relawan') {
      ownershipClause = ' AND created_by = ?';
      params.push(req.user.id);
    }

    const [result] = await pool.execute(`
      UPDATE reports
      SET program_id = ?, title = ?, description = ?, activity_date = ?, photo_url = ?
      WHERE id = ? ${ownershipClause}
    `, params);

    if (!result.affectedRows) {
      const err = new Error('Laporan tidak ditemukan atau bukan milik akun Anda.');
      err.statusCode = 404;
      throw err;
    }

    res.json({ success: true, message: 'Laporan dampak berhasil diperbarui.' });
  } catch (error) { next(error); }
}

// Delete laporan
async function deleteReport(req, res, next) {
  try {
    const { id } = req.params;
    const params = [id];
    let ownershipClause = '';
    if (req.user.role === 'Relawan') {
      ownershipClause = ' AND created_by = ?';
      params.push(req.user.id);
    }

    const [result] = await pool.execute(`
      DELETE FROM reports WHERE id = ? ${ownershipClause}
    `, params);

    if (!result.affectedRows) {
      const err = new Error('Laporan tidak ditemukan atau bukan milik akun Anda.');
      err.statusCode = 404;
      throw err;
    }

    res.json({ success: true, message: 'Laporan dampak berhasil dihapus.' });
  } catch (error) { next(error); }
}

module.exports = { listReports, createReport, updateReport, deleteReport };
const pool = require('../config/db');

// Helper: Hitung total donasi berhasil
async function getSuccessfulDonationIncome(programId) {
  const [rows] = await pool.execute(`
    SELECT COALESCE(SUM(amount), 0) AS total_income
    FROM donations
    WHERE program_id = ? AND status = 'success'
  `, [programId]);
  return Number(rows[0]?.total_income || 0);
}

// Helper: Validasi sebelum create/update
async function validateFinancialReport(programId, totalExpense) {
  const [programs] = await pool.execute(
    'SELECT id, name FROM programs WHERE id = ? LIMIT 1',
    [programId]
  );

  if (!programs.length) {
    const err = new Error('Program bantuan tidak ditemukan.');
    err.statusCode = 404;
    throw err;
  }

  const totalIncome = await getSuccessfulDonationIncome(programId);

  if (totalIncome <= 0) {
    const err = new Error('Laporan keuangan tidak dapat dibuat karena program belum memiliki donasi berhasil.');
    err.statusCode = 400;
    throw err;
  }

  if (Number(totalExpense) > totalIncome) {
    const err = new Error('Pengeluaran tidak boleh lebih besar dari total donasi berhasil.');
    err.statusCode = 400;
    throw err;
  }

  return totalIncome;
}

// List laporan keuangan
async function listFinancialReports(req, res, next) {
  try {
    const { start_date = '', end_date = '', search = '' } = req.query;
    const params = [];
    const where = [];

if (start_date) {
  where.push('fr.report_date >= ?');
  params.push(start_date);
}

if (end_date) {
  where.push('fr.report_date <= ?');
  params.push(end_date);
}
    if (search) { where.push('(p.name LIKE ? OR fr.description LIKE ?)'); params.push(`%${search}%`, `%${search}%`); }

    const [rows] = await pool.execute(`
      SELECT fr.*, COALESCE(di.total_income,0) AS total_income, p.name AS program_name, u.name AS created_by_name
      FROM financial_reports fr
      JOIN programs p ON p.id = fr.program_id
      LEFT JOIN users u ON u.id = fr.created_by
      LEFT JOIN (
        SELECT program_id, COALESCE(SUM(amount), 0) AS total_income
        FROM donations
        WHERE status='success'
        GROUP BY program_id
      ) di ON di.program_id = fr.program_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY fr.report_date DESC, fr.id DESC
    `, params);

    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
}

// Create laporan
async function createFinancialReport(req, res, next) {
  try {
    const { program_id, total_expense, report_date, description } = req.body;
    const total_income = await validateFinancialReport(program_id, total_expense);

    const [result] = await pool.execute(`
      INSERT INTO financial_reports (program_id, total_income, total_expense, report_date, description, created_by)
      VALUES (?, ?, ?, ?, ?, ?)
    `, [program_id, total_income, total_expense, report_date, description, req.user.id]);

    res.status(201).json({ success: true, id: result.insertId, message: 'Laporan keuangan berhasil ditambahkan.' });
  } catch (error) { next(error); }
}

// Update laporan
async function updateFinancialReport(req, res, next) {
  try {
    const { id } = req.params;
    const { program_id, total_expense, report_date, description } = req.body;
    const total_income = await validateFinancialReport(program_id, total_expense);

    const [result] = await pool.execute(`
      UPDATE financial_reports
      SET program_id=?, total_income=?, total_expense=?, report_date=?, description=?
      WHERE id=?
    `, [program_id, total_income, total_expense, report_date, description, id]);

if (!result.affectedRows) {
  const err = new Error('Laporan keuangan tidak ditemukan.');
  err.statusCode = 404;
  throw err;
}

    res.json({ success: true, message: 'Laporan keuangan berhasil diperbarui.' });
  } catch (error) { next(error); }
}

// Delete laporan
async function deleteFinancialReport(req, res, next) {
  try {
    const { id } = req.params;
    const [result] = await pool.execute('DELETE FROM financial_reports WHERE id=?', [id]);

if (!result.affectedRows) {
  const err = new Error('Laporan keuangan tidak ditemukan.');
  err.statusCode = 404;
  throw err;
}

    res.json({ success: true, message: 'Laporan keuangan berhasil dihapus.' });
  } catch (error) { next(error); }
}

module.exports = {
  listFinancialReports,
  createFinancialReport,
  updateFinancialReport,
  deleteFinancialReport
};
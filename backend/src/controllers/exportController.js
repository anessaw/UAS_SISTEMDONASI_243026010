const pool = require('../config/db');
const { toCSV } = require('../utils/csv');

function formatRupiah(value) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0
  }).format(Number(value || 0));
}

// Helper untuk validasi format tanggal file
function isValidDateText(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(value || ''));
}

function todayDateText() {
  const today = new Date();

  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

function makeCsvFileName(role, startDate) {
  // Kalau user memilih tanggal filter, pakai tanggal filter.
  // Kalau tidak memilih tanggal, pakai tanggal saat download.
  const date = isValidDateText(startDate) ? startDate : todayDateText();

  if (role === 'Donatur') {
    return `my-donations-${date}.csv`;
  }

  return `donations-${date}.csv`;
}

async function exportDonations(req, res, next) {
  try {
    if (!['Koordinator', 'Donatur'].includes(req.user.role)) {
      const err = new Error('Hanya Koordinator dan Donatur yang dapat mengunduh CSV.');
      err.statusCode = 403;
      throw err;
    }

    const where = [];
    const params = [];

    if (req.user.role === 'Donatur') {
      where.push('d.user_id = ?');
      params.push(req.user.id);
    }

    if (req.query.start_date) {
      where.push('DATE(d.donated_at) = ?');
      params.push(req.query.start_date);
    }

    const [rows] = await pool.execute(`
      SELECT
        d.transaction_code,
        u.name AS donor_name,
        u.email AS donor_email,
        p.name AS program_name,
        d.amount,
        d.payment_method,
        d.status,
        DATE_FORMAT(d.donated_at, '%d/%m/%Y %H:%i') AS donated_at
      FROM donations d
      JOIN users u ON u.id = d.user_id
      JOIN programs p ON p.id = d.program_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY d.donated_at DESC
    `, params);

    const cleanRows = rows.map((row, index) => ({
      no: index + 1,
      ...row,
      amount: formatRupiah(row.amount),
      status: row.status === 'gagal'
        ? 'Gagal'
        : row.status.charAt(0).toUpperCase() + row.status.slice(1)
    }));

    const csv = toCSV(cleanRows, [
      { key: 'no', label: 'No' },
      { key: 'transaction_code', label: 'Kode Transaksi' },
      { key: 'donor_name', label: 'Donatur' },
      { key: 'donor_email', label: 'Email Donatur' },
      { key: 'program_name', label: 'Program' },
      { key: 'amount', label: 'Nominal' },
      { key: 'payment_method', label: 'Metode Pembayaran' },
      { key: 'status', label: 'Status' },
      { key: 'donated_at', label: 'Tanggal Donasi' }
    ], ';');

    const fileName = makeCsvFileName(
      req.user.role,
      req.query.start_date
    );

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
    res.send('\uFEFF' + csv);
  } catch (error) {
    next(error);
  }
}

module.exports = { exportDonations };
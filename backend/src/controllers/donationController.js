const pool = require('../config/db');

function makeTransactionCode() {
  const stamp = new Date().toISOString().replace(/[-:.TZ]/g, '').slice(0, 14);
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `TRX-${stamp}-${rand}`;
}

async function adjustProgramCollected(conn, oldStatus, newStatus, amount, programId) {
  if (oldStatus !== 'success' && newStatus === 'success') {
    await conn.execute(
      'UPDATE programs SET collected_amount = LEAST(collected_amount + ?, target_amount) WHERE id = ?',
      [amount, programId]
    );
  }
  if (oldStatus === 'success' && newStatus !== 'success') {
    await conn.execute(
      'UPDATE programs SET collected_amount = GREATEST(collected_amount - ?, 0) WHERE id = ?',
      [amount, programId]
    );
  }
}

async function listDonations(req, res, next) {
  try {
    const { status = '', start_date = '', search = '' } = req.query;
    const params = [];
    const where = [];
    if (req.user.role === 'Donatur') { where.push('d.user_id = ?'); params.push(req.user.id); }
    if (status) { where.push('d.status = ?'); params.push(status); }
    if (start_date) { where.push('DATE(d.donated_at) = ?'); params.push(start_date); }
    if (search) {
      where.push('(u.name LIKE ? OR p.name LIKE ? OR d.transaction_code LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const [rows] = await pool.execute(`
      SELECT d.*, u.name AS donor_name, u.email AS donor_email, p.name AS program_name
      FROM donations d
      JOIN users u ON u.id = d.user_id
      JOIN programs p ON p.id = d.program_id
      ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
      ORDER BY d.donated_at DESC, d.id DESC
    `, params);

    res.json({ success: true, data: rows });
  } catch (error) { next(error); }
}

async function createDonation(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { program_id, amount, payment_method } = req.body;
    await conn.beginTransaction();

    const [programs] = await conn.execute(`
  SELECT 
    id,
    name,
    target_amount,
    collected_amount,
    DATE_FORMAT(end_date, '%Y-%m-%d') AS end_date
  FROM programs
  WHERE id = ?
  FOR UPDATE
`, [program_id]);

    if (!programs.length) {
      const err = new Error('Program bantuan tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    const program = programs[0];

const today = new Date();
today.setMinutes(today.getMinutes() - today.getTimezoneOffset());
const todayText = today.toISOString().slice(0, 10);

if (program.end_date && todayText > program.end_date) {
  const err = new Error('Program bantuan sudah selesai, donasi baru tidak dapat dibuat.');
  err.statusCode = 409;
  throw err;
}

if (Number(program.collected_amount) >= Number(program.target_amount)) {
  const err = new Error('Program ini sudah mencapai 100%, donasi baru tidak dapat dibuat.');
  err.statusCode = 409;
  throw err;
}

    const trx = makeTransactionCode();
    const [result] = await conn.execute(`
      INSERT INTO donations (user_id, program_id, amount, payment_method, status, transaction_code, donated_at)
      VALUES (?, ?, ?, ?, 'pending', ?, NOW())
    `, [req.user.id, program_id, amount, payment_method, trx]);

    await conn.commit();
    res.status(201).json({
      success: true,
      id: result.insertId,
      transaction_code: trx,
      status: 'pending',
      message: 'Donasi tercatat dengan status pending.'
    });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally { conn.release(); }
}

async function updateDonationStatus(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    const { status } = req.body;
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      'SELECT id, status, amount, program_id FROM donations WHERE id = ? FOR UPDATE',
      [id]
    );

    if (!rows.length) {
      const err = new Error('Donasi tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    const donation = rows[0];
    await conn.execute('UPDATE donations SET status = ? WHERE id = ?', [status, id]);
    await adjustProgramCollected(conn, donation.status, status, donation.amount, donation.program_id);

    await conn.commit();
    res.json({ success: true, message: `Status donasi berubah menjadi ${status}.` });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally { conn.release(); }
}

async function deleteDonation(req, res, next) {
  const conn = await pool.getConnection();
  try {
    const { id } = req.params;
    await conn.beginTransaction();

    const [rows] = await conn.execute(
      'SELECT id, status, amount, program_id FROM donations WHERE id = ? FOR UPDATE',
      [id]
    );

    if (!rows.length) {
      const err = new Error('Donasi tidak ditemukan.');
      err.statusCode = 404;
      throw err;
    }

    if (rows[0].status === 'success') {
      await conn.execute(
        'UPDATE programs SET collected_amount = GREATEST(collected_amount - ?, 0) WHERE id = ?',
        [rows[0].amount, rows[0].program_id]
      );
    }

    await conn.execute('DELETE FROM donations WHERE id = ?', [id]);
    await conn.commit();

    res.json({ success: true, message: 'Donasi berhasil dihapus.' });
  } catch (error) {
    await conn.rollback();
    next(error);
  } finally { conn.release(); }
}

module.exports = { listDonations, createDonation, updateDonationStatus, deleteDonation };

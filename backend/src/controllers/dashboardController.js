const pool = require('../config/db');

function donationRange(start) {
  const where = [];
  const params = [];

  // Jika tanggal dipilih, dashboard hanya menampilkan data pada tanggal tersebut
  if (start) {
    where.push('DATE(d.donated_at) = ?');
    params.push(start);
  }

  return { where, params };
}

function financialRange(start) {
  const where = [];
  const params = [];

  if (start) {
    where.push('fr.report_date = ?');
    params.push(start);
  }

  return { where, params };
}

async function getDashboard(req, res, next) {
  try {
    const { start_date = '' } = req.query;
    const user = req.user;

    const ownClause = user.role === 'Donatur' ? ' AND d.user_id = ?' : '';
    const ownParams = user.role === 'Donatur' ? [user.id] : [];
    const dr = donationRange(start_date);
    const dateClause = dr.where.length ? ' AND ' + dr.where.join(' AND ') : '';
    const donationParams = [...dr.params, ...ownParams];

    const hasDateFilter = Boolean(start_date);

const programDateClause = hasDateFilter
  ? 'WHERE p.start_date <= ? AND p.end_date >= ?'
  : '';

const programDateParams = hasDateFilter
  ? [start_date, start_date]
  : [];

const reportDateClause = hasDateFilter
  ? 'WHERE DATE(COALESCE(r.activity_date, r.created_at)) = ?'
  : '';

const reportDateParams = hasDateFilter
  ? [start_date]
  : [];

    const [totals] = await pool.execute(`
  SELECT
    COALESCE(SUM(CASE WHEN d.status = 'success' THEN d.amount ELSE 0 END), 0) AS donasi_berhasil,
    COALESCE(SUM(CASE WHEN d.status = 'pending' THEN d.amount ELSE 0 END), 0) AS donasi_pending,
    COALESCE(SUM(CASE WHEN d.status = 'gagal' THEN d.amount ELSE 0 END), 0) AS donasi_gagal,
    COUNT(*) AS total_transaksi,
    COALESCE(SUM(CASE WHEN d.status = 'success' THEN 1 ELSE 0 END), 0) AS transaksi_success,
    COALESCE(SUM(CASE WHEN d.status = 'pending' THEN 1 ELSE 0 END), 0) AS transaksi_pending,
    COALESCE(SUM(CASE WHEN d.status = 'gagal' THEN 1 ELSE 0 END), 0) AS transaksi_gagal
  FROM donations d
  WHERE 1=1 ${dateClause} ${ownClause}
`, donationParams);

    const [statusRows] = await pool.execute(`
      SELECT d.status, COUNT(*) AS total, COALESCE(SUM(d.amount),0) AS amount
      FROM donations d
      WHERE 1=1 ${dateClause} ${ownClause}
      GROUP BY d.status
    `, donationParams);

    const [trendRows] = await pool.execute(`
      SELECT DATE_FORMAT(d.donated_at, '%b') AS label, MONTH(d.donated_at) AS month_num,
        COALESCE(SUM(CASE WHEN d.status='success' THEN d.amount ELSE 0 END), 0) AS total
      FROM donations d
      WHERE 1=1 ${dateClause} ${ownClause}
      GROUP BY MONTH(d.donated_at), DATE_FORMAT(d.donated_at, '%b')
      ORDER BY month_num
    `, donationParams);

    const [programRows] = await pool.execute(`
  SELECT p.id, p.name, p.description, p.location, p.photo_url, p.start_date, p.end_date,
    p.target_amount, p.collected_amount, u.name AS created_by_name,
    ROUND((p.collected_amount / NULLIF(p.target_amount,0)) * 100, 1) AS progress_percent,
    CASE WHEN p.collected_amount >= p.target_amount THEN 1 ELSE 0 END AS is_fully_funded
  FROM programs p
  LEFT JOIN users u ON u.id = p.created_by
  ${programDateClause}
  ORDER BY p.created_at DESC
  LIMIT 12
`, programDateParams);

    const fr = financialRange(start_date);
    const [financeTrend] = await pool.execute(`
      SELECT DATE_FORMAT(fr.report_date, '%b') AS label, MONTH(fr.report_date) AS month_num,
        COALESCE(SUM(fr.total_income),0) AS income,
        COALESCE(SUM(fr.total_expense),0) AS expense
      FROM financial_reports fr
      ${fr.where.length ? 'WHERE ' + fr.where.join(' AND ') : ''}
      GROUP BY MONTH(fr.report_date), DATE_FORMAT(fr.report_date, '%b')
      ORDER BY month_num
    `, fr.params);

    const [programFunding] = await pool.execute(`
  SELECT p.name AS label, p.target_amount AS target, p.collected_amount AS collected
  FROM programs p
  ${programDateClause}
  ORDER BY p.collected_amount DESC
  LIMIT 6
`, programDateParams);

    const [latestDonations] = await pool.execute(`
      SELECT d.id, d.transaction_code, d.amount, d.payment_method, d.status, d.donated_at,
        u.name AS donor_name, p.name AS program_name
      FROM donations d
      JOIN users u ON u.id = d.user_id
      JOIN programs p ON p.id = d.program_id
      WHERE 1=1 ${dateClause} ${ownClause}
      ORDER BY d.donated_at DESC, d.id DESC
      LIMIT 8
    `, donationParams);

    const [reports] = await pool.execute(`
  SELECT r.id, r.title, r.description, r.photo_url, r.created_at,
    p.name AS program_name, u.name AS created_by_name
  FROM reports r
  JOIN programs p ON p.id = r.program_id
  LEFT JOIN users u ON u.id = r.created_by
  ${reportDateClause}
  ORDER BY r.created_at DESC
  LIMIT 5
`, reportDateParams);

    const [counts] = await pool.execute(`
  SELECT
    (
      SELECT COUNT(*)
      FROM programs p
      ${programDateClause}
    ) AS total_programs,

    (SELECT COUNT(*) FROM users WHERE role='Donatur') AS active_donors,
    (SELECT COUNT(*) FROM users WHERE role='Relawan') AS volunteers,

    (
      SELECT COUNT(*)
      FROM reports r
      ${reportDateClause}
    ) AS impact_reports
`, [...programDateParams, ...reportDateParams]);

    res.json({
      success: true,
      role: user.role,
      user,
      kpi: totals[0],
      counts: counts[0],
      status: statusRows,
      trends: trendRows,
      programs: programRows,
      financeTrend,
      programFunding,
      latestDonations,
      latestReports: reports,
    });
  } catch (error) { next(error); }
}

module.exports = { getDashboard };

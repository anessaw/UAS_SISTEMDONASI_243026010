const router = require('express').Router();
const { listFinancialReports, createFinancialReport, updateFinancialReport, deleteFinancialReport } = require('../controllers/financialController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { financialReportSchema } = require('../validators/schemas');

router.use(verifyToken);
router.get('/', checkRole('Koordinator', 'Relawan'), listFinancialReports);
router.post('/', checkRole('Koordinator'), validate(financialReportSchema), createFinancialReport);
router.put('/:id', checkRole('Koordinator'), validate(financialReportSchema), updateFinancialReport);
router.delete('/:id', checkRole('Koordinator'), deleteFinancialReport);

module.exports = router;

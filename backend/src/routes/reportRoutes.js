const router = require('express').Router();
const { listReports, createReport, updateReport, deleteReport } = require('../controllers/reportController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const uploadImageField = require('../middleware/uploadImage');
const { reportSchema } = require('../validators/schemas');

router.use(verifyToken);
router.get('/', listReports);
router.post('/', checkRole('Koordinator', 'Relawan'), uploadImageField, validate(reportSchema), createReport);
router.put('/:id', checkRole('Koordinator', 'Relawan'), uploadImageField, validate(reportSchema), updateReport);
router.delete('/:id', checkRole('Koordinator', 'Relawan'), deleteReport);

module.exports = router;

const router = require('express').Router();
const { listPrograms, createProgram, updateProgram, deleteProgram } = require('../controllers/programController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const uploadImageField = require('../middleware/uploadImage');
const { programSchema } = require('../validators/schemas');

router.get('/', verifyToken, listPrograms);
router.post('/', verifyToken, checkRole('Koordinator'), uploadImageField, validate(programSchema), createProgram);
router.put('/:id', verifyToken, checkRole('Koordinator'), uploadImageField, validate(programSchema), updateProgram);
router.delete('/:id', verifyToken, checkRole('Koordinator'), deleteProgram);

module.exports = router;

const router = require('express').Router();
const { listUsers, createUser, updateUser, deleteUser } = require('../controllers/userController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { userSchema } = require('../validators/schemas');

router.use(verifyToken, checkRole('Koordinator'));
router.get('/', listUsers);
router.post('/', validate(userSchema), createUser);
router.put('/:id', validate(userSchema), updateUser);
router.delete('/:id', deleteUser);

module.exports = router;

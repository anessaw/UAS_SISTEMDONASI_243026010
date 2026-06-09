const router = require('express').Router();
const { login, register, registerDonor, me, updateMe } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { loginSchema, registerSchema, registerDonorSchema, profileSchema } = require('../validators/schemas');

router.post('/login', validate(loginSchema), login);
router.post('/register', validate(registerSchema), register);
router.post('/register-donor', validate(registerDonorSchema), registerDonor);
router.get('/me', verifyToken, me);
router.put('/me', verifyToken, validate(profileSchema), updateMe);

module.exports = router;

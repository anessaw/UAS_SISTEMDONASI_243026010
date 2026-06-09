const router = require('express').Router();
const { verifyToken } = require('../middleware/authMiddleware');
const { exportDonations } = require('../controllers/exportController');

router.get('/donations.csv', verifyToken, exportDonations);

module.exports = router;

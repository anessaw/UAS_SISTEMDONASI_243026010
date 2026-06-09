const router = require('express').Router();
const { listDonations, createDonation, updateDonationStatus, deleteDonation } = require('../controllers/donationController');
const { verifyToken, checkRole } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const { donationSchema, donationStatusSchema } = require('../validators/schemas');

router.use(verifyToken);
router.get('/', listDonations);
router.post('/', checkRole('Donatur'), validate(donationSchema), createDonation);
router.patch('/:id/status', checkRole('Koordinator'), validate(donationStatusSchema), updateDonationStatus);
router.delete('/:id', checkRole('Koordinator'), deleteDonation);

module.exports = router;

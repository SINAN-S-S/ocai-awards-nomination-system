const express = require('express');
const {
  submitNomination,
  getMyNominations,
  getMyDashboard,
  getMyNominationById,
} = require('../controllers/nominationController');
const { protect } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { createNominationValidation } = require('../validators/nominationValidator');

const router = express.Router();

router.use(protect);

router.post('/', createNominationValidation, validateRequest, submitNomination);
router.get('/me', getMyNominations);
router.get('/dashboard', getMyDashboard);
router.get('/:id', getMyNominationById);

module.exports = router;


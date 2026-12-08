const express = require('express');
const {
  getDashboard,
  getNominations,
  getNominationById,
  updateNominationStatus,
  getUsers,
  getUserById,
  getUserNominations,
} = require('../controllers/adminController');
const { getAwards, createAward, updateAward } = require('../controllers/awardController');
const { protect, adminOnly } = require('../middleware/authMiddleware');
const validateRequest = require('../middleware/validateMiddleware');
const { createAwardValidation, updateAwardValidation } = require('../validators/awardValidator');
const { updateNominationStatusValidation } = require('../validators/nominationValidator');

const router = express.Router();

router.use(protect, adminOnly);

router.get('/dashboard', getDashboard);

router.get('/nominations', getNominations);
router.get('/nominations/:id', getNominationById);
router.patch(
  '/nominations/:id/status',
  updateNominationStatusValidation,
  validateRequest,
  updateNominationStatus
);

router.get('/awards', getAwards);
router.post('/awards', createAwardValidation, validateRequest, createAward);
router.patch('/awards/:id', updateAwardValidation, validateRequest, updateAward);

router.get('/users', getUsers);
router.get('/users/:id', getUserById);
router.get('/users/:id/nominations', getUserNominations);

module.exports = router;


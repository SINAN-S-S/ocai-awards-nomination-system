const express = require('express');
const { getAwards, getAwardById } = require('../controllers/awardController');

const router = express.Router();

router.get('/', getAwards);
router.get('/:id', getAwardById);

module.exports = router;


const { body } = require('express-validator');

const createAwardValidation = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Award title is required')
    .isLength({ min: 3, max: 150 })
    .withMessage('Award title must be between 3 and 150 characters'),

  body('description')
    .trim()
    .notEmpty()
    .withMessage('Award description is required')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('eligibilityCriteria')
    .trim()
    .notEmpty()
    .withMessage('Eligibility criteria is required')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Eligibility criteria must be between 5 and 2000 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Active status must be a boolean'),
];

const updateAwardValidation = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Award title cannot be empty')
    .isLength({ min: 3, max: 150 })
    .withMessage('Award title must be between 3 and 150 characters'),

  body('description')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Award description cannot be empty')
    .isLength({ min: 10, max: 2000 })
    .withMessage('Description must be between 10 and 2000 characters'),

  body('eligibilityCriteria')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Eligibility criteria cannot be empty')
    .isLength({ min: 5, max: 2000 })
    .withMessage('Eligibility criteria must be between 5 and 2000 characters'),

  body('isActive')
    .optional()
    .isBoolean()
    .withMessage('Active status must be a boolean'),
];

module.exports = {
  createAwardValidation,
  updateAwardValidation,
};


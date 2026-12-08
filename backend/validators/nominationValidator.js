const { body } = require('express-validator');
const { isValidMobileNumber } = require('../utils/mobileValidator');

const createNominationValidation = [
  body('nominationType')
    .trim()
    .notEmpty()
    .withMessage('Nomination type is required')
    .isIn(['self', 'someone_else'])
    .withMessage('Nomination type must be self or someone_else'),

  body('nomineeName')
    .trim()
    .notEmpty()
    .withMessage('Nominee name is required')
    .isLength({ min: 2, max: 120 })
    .withMessage('Nominee name must be between 2 and 120 characters'),

  body('awardId')
    .trim()
    .notEmpty()
    .withMessage('Award category is required')
    .isMongoId()
    .withMessage('Invalid award category identifier'),

  body('ageGroup')
    .trim()
    .notEmpty()
    .withMessage('Age group is required')
    .isIn(['8-17', '18+'])
    .withMessage('Age group must be 8-17 or 18+'),

  body('mobile')
    .trim()
    .notEmpty()
    .withMessage('Mobile number is required')
    .custom((value) => {
      if (!isValidMobileNumber(value)) {
        throw new Error('Please provide a valid 10-digit Indian mobile number (+91)');
      }
      return true;
    }),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email address is required')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail({ gmail_remove_dots: false }),

  body('socialMediaUrl')
    .trim()
    .notEmpty()
    .withMessage('Social media profile URL is required')
    .isURL({ protocols: ['http', 'https'], require_protocol: true })
    .withMessage('Please provide a valid URL starting with http:// or https://'),

  body('biography')
    .trim()
    .notEmpty()
    .withMessage('Introduction / short biography is required')
    .isLength({ min: 20, max: 2000 })
    .withMessage('Biography must be between 20 and 2000 characters'),

  body('guardianDetails.name')
    .if(body('ageGroup').equals('8-17'))
    .trim()
    .notEmpty()
    .withMessage('Parent/Legal Guardian name is required for nominees aged 8-17')
    .isLength({ min: 2, max: 120 })
    .withMessage('Guardian name must be between 2 and 120 characters'),

  body('guardianDetails.relationship')
    .if(body('ageGroup').equals('8-17'))
    .trim()
    .notEmpty()
    .withMessage('Guardian relationship is required for nominees aged 8-17')
    .isLength({ min: 2, max: 60 })
    .withMessage('Relationship must be between 2 and 60 characters'),

  body('guardianDetails.mobile')
    .if(body('ageGroup').equals('8-17'))
    .trim()
    .notEmpty()
    .withMessage('Guardian mobile number is required for nominees aged 8-17')
    .custom((value) => {
      if (!isValidMobileNumber(value)) {
        throw new Error('Please provide a valid 10-digit Indian guardian mobile number (+91)');
      }
      return true;
    }),

  body('guardianDetails.email')
    .if(body('ageGroup').equals('8-17'))
    .trim()
    .notEmpty()
    .withMessage('Guardian email address is required for nominees aged 8-17')
    .isEmail()
    .withMessage('Please provide a valid guardian email address')
    .normalizeEmail({ gmail_remove_dots: false }),
];

const updateNominationStatusValidation = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(['Accepted', 'Rejected'])
    .withMessage('Status must be Accepted or Rejected'),

  body('adminRemarks')
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage('Admin remarks cannot exceed 1000 characters'),
];

module.exports = {
  createNominationValidation,
  updateNominationStatusValidation,
};


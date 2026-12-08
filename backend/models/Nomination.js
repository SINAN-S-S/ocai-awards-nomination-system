const mongoose = require('mongoose');

const guardianDetailsSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      maxlength: [120, 'Guardian name cannot exceed 120 characters'],
    },
    relationship: {
      type: String,
      trim: true,
      maxlength: [60, 'Relationship cannot exceed 60 characters'],
    },
    mobile: {
      type: String,
      trim: true,
    },
    email: {
      type: String,
      lowercase: true,
      trim: true,
    },
  },
  { _id: false }
);

const nominationSchema = new mongoose.Schema(
  {
    nominationId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    nominationType: {
      type: String,
      enum: ['self', 'someone_else'],
      required: [true, 'Nomination type is required'],
    },
    nomineeName: {
      type: String,
      required: [true, 'Nominee name is required'],
      trim: true,
      minlength: [2, 'Nominee name must be at least 2 characters'],
      maxlength: [120, 'Nominee name cannot exceed 120 characters'],
    },
    awardId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Award',
      required: [true, 'Award category is required'],
      index: true,
    },
    ageGroup: {
      type: String,
      enum: ['8-17', '18+'],
      required: [true, 'Age group is required'],
    },
    mobile: {
      type: String,
      required: [true, 'Mobile number is required'],
      trim: true,
      match: [/^[0-9+\-\s()]{7,20}$/, 'Please provide a valid mobile number'],
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    socialMediaUrl: {
      type: String,
      required: [true, 'Social media profile URL is required'],
      trim: true,
    },
    biography: {
      type: String,
      required: [true, 'Introduction / short biography is required'],
      trim: true,
      minlength: [20, 'Biography must be at least 20 characters'],
      maxlength: [2000, 'Biography cannot exceed 2000 characters'],
    },
    guardianDetails: {
      type: guardianDetailsSchema,
      default: undefined,
    },
    status: {
      type: String,
      enum: ['Pending', 'Accepted', 'Rejected'],
      default: 'Pending',
      index: true,
    },
    adminRemarks: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Admin remarks cannot exceed 1000 characters'],
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

// Prevent duplicate nominations by the same user for the same award category
nominationSchema.index({ userId: 1, awardId: 1 }, { unique: true });
nominationSchema.index({ userId: 1, submittedAt: -1 });
nominationSchema.index({ status: 1, submittedAt: -1 });
nominationSchema.index({ awardId: 1, status: 1 });

nominationSchema.pre('validate', function validateGuardian(next) {
  if (this.ageGroup === '8-17') {
    const guardian = this.guardianDetails || {};
    if (!guardian.name || !guardian.relationship || !guardian.mobile || !guardian.email) {
      return next(
        new Error('Parent or legal guardian details are required for nominees aged 8-17')
      );
    }
  } else {
    this.guardianDetails = undefined;
  }
  next();
});

module.exports = mongoose.model('Nomination', nominationSchema);


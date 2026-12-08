const mongoose = require('mongoose');

const awardSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Award title is required'],
      unique: true,
      trim: true,
      minlength: [3, 'Award title must be at least 3 characters'],
      maxlength: [150, 'Award title cannot exceed 150 characters'],
    },
    description: {
      type: String,
      required: [true, 'Award description is required'],
      trim: true,
      minlength: [10, 'Description must be at least 10 characters'],
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
    },
    eligibilityCriteria: {
      type: String,
      required: [true, 'Eligibility criteria is required'],
      trim: true,
      minlength: [5, 'Eligibility criteria must be at least 5 characters'],
      maxlength: [2000, 'Eligibility criteria cannot exceed 2000 characters'],
    },
    isActive: {
      type: Boolean,
      default: true,
      index: true,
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

awardSchema.index({ isActive: 1, createdAt: -1 });

module.exports = mongoose.model('Award', awardSchema);


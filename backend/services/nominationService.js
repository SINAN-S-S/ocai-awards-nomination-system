const mongoose = require('mongoose');
const Award = require('../models/Award');
const Counter = require('../models/Counter');
const Nomination = require('../models/Nomination');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta, escapeRegex } = require('../utils/pagination');

const MAX_DISTINCT_CATEGORIES = 2;

async function generateNominationId() {
  const counter = await Counter.findByIdAndUpdate(
    'nomination_2026',
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  return `OCAI-2026-${String(counter.seq).padStart(5, '0')}`;
}

async function createNomination(userId, payload) {
  const {
    nominationType,
    nomineeName,
    awardId,
    ageGroup,
    mobile,
    email,
    socialMediaUrl,
    biography,
    guardianDetails,
  } = payload;

  const award = await Award.findById(awardId);
  if (!award) {
    throw new AppError('Selected award category was not found', 404);
  }
  if (!award.isActive) {
    throw new AppError(
      'Selected award category is currently inactive and not accepting nominations',
      422
    );
  }

  if (ageGroup === '8-17') {
    const guardian = guardianDetails || {};
    if (!guardian.name || !guardian.relationship || !guardian.mobile || !guardian.email) {
      throw new AppError(
        'Parent or legal guardian details are required for nominees aged 8-17',
        422
      );
    }
  }

  const existingDuplicate = await Nomination.findOne({ userId, awardId });
  if (existingDuplicate) {
    throw new AppError(
      'You have already submitted a nomination for this award category',
      409
    );
  }

  const distinctAwardIds = await Nomination.distinct('awardId', { userId });
  if (distinctAwardIds.length >= MAX_DISTINCT_CATEGORIES) {
    throw new AppError(
      'Maximum two distinct award categories are allowed per user',
      422
    );
  }

  const nominationId = await generateNominationId();

  const nominationData = {
    nominationId,
    userId,
    nominationType,
    nomineeName,
    awardId,
    ageGroup,
    mobile,
    email,
    socialMediaUrl,
    biography,
    guardianDetails: ageGroup === '8-17' ? guardianDetails : undefined,
    status: 'Pending',
    submittedAt: new Date(),
  };

  const nomination = await Nomination.create(nominationData);

  // Guard against concurrent requests bypassing the 2-category cap on standalone MongoDB
  const userNominations = await Nomination.find({ userId })
    .sort({ createdAt: 1, _id: 1 })
    .select('_id awardId');

  const allowedIds = new Set();
  for (const item of userNominations) {
    allowedIds.add(String(item.awardId));
    if (allowedIds.size > MAX_DISTINCT_CATEGORIES && String(item._id) === String(nomination._id)) {
      await Nomination.deleteOne({ _id: nomination._id });
      throw new AppError(
        'Maximum two distinct award categories are allowed per user',
        422
      );
    }
  }

  await nomination.populate('awardId', 'title description eligibilityCriteria isActive');
  return nomination;
}

async function getUserNominations(userId, query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = { userId: new mongoose.Types.ObjectId(userId) };

  if (query.status && ['Pending', 'Accepted', 'Rejected'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.awardId && mongoose.Types.ObjectId.isValid(query.awardId)) {
    filter.awardId = new mongoose.Types.ObjectId(query.awardId);
  }

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { nominationId: regex },
      { nomineeName: regex },
      { email: regex },
    ];
  }

  const [nominations, totalRecords] = await Promise.all([
    Nomination.find(filter)
      .populate('awardId', 'title isActive')
      .sort({ submittedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Nomination.countDocuments(filter),
  ]);

  return {
    nominations,
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

async function getUserDashboardSummary(userId) {
  const objectUserId = new mongoose.Types.ObjectId(userId);

  const [statusAggregation, distinctAwards, recentNominations] = await Promise.all([
    Nomination.aggregate([
      { $match: { userId: objectUserId } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Nomination.distinct('awardId', { userId: objectUserId }),
    Nomination.find({ userId: objectUserId })
      .populate('awardId', 'title isActive')
      .sort({ submittedAt: -1, createdAt: -1 })
      .limit(5),
  ]);

  const counts = { Pending: 0, Accepted: 0, Rejected: 0 };
  for (const entry of statusAggregation) {
    counts[entry._id] = entry.count;
  }

  const totalNominations = counts.Pending + counts.Accepted + counts.Rejected;

  return {
    stats: {
      totalNominations,
      pendingNominations: counts.Pending,
      acceptedNominations: counts.Accepted,
      rejectedNominations: counts.Rejected,
      categoriesUsed: distinctAwards.length,
      maxCategories: MAX_DISTINCT_CATEGORIES,
      remainingCategories: Math.max(MAX_DISTINCT_CATEGORIES - distinctAwards.length, 0),
      nominatedAwardIds: distinctAwards.map((id) => String(id)),
    },
    recentNominations,
  };
}

async function getUserNominationById(userId, id) {
  const nomination = await Nomination.findOne({ _id: id, userId }).populate(
    'awardId',
    'title description eligibilityCriteria isActive'
  );

  if (!nomination) {
    throw new AppError('Nomination not found', 404);
  }

  return nomination;
}

module.exports = {
  generateNominationId,
  createNomination,
  getUserNominations,
  getUserDashboardSummary,
  getUserNominationById,
};


const mongoose = require('mongoose');
const Award = require('../models/Award');
const Nomination = require('../models/Nomination');
const User = require('../models/User');
const AppError = require('../utils/AppError');
const { parsePagination, buildPaginationMeta, escapeRegex } = require('../utils/pagination');

async function getDashboardStats() {
  const [
    totalUsers,
    statusAggregation,
    totalAwards,
    activeAwards,
    recentNominations,
  ] = await Promise.all([
    User.countDocuments({ role: 'customer' }),
    Nomination.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Award.countDocuments(),
    Award.countDocuments({ isActive: true }),
    Nomination.find()
      .populate('awardId', 'title')
      .populate('userId', 'name email')
      .sort({ submittedAt: -1, createdAt: -1 })
      .limit(5),
  ]);

  const counts = { Pending: 0, Accepted: 0, Rejected: 0 };
  for (const item of statusAggregation) {
    counts[item._id] = item.count;
  }

  const totalNominations = counts.Pending + counts.Accepted + counts.Rejected;

  return {
    stats: {
      totalUsers,
      totalNominations,
      pendingNominations: counts.Pending,
      acceptedNominations: counts.Accepted,
      rejectedNominations: counts.Rejected,
      totalAwards,
      activeAwards,
    },
    recentNominations,
  };
}

async function getAllNominations(query) {
  const { page, limit, skip } = parsePagination(query);
  const filter = {};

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

  if (query.startDate || query.endDate) {
    filter.submittedAt = {};
    if (query.startDate) {
      const start = new Date(query.startDate);
      if (!Number.isNaN(start.getTime())) {
        filter.submittedAt.$gte = start;
      }
    }
    if (query.endDate) {
      const end = new Date(query.endDate);
      if (!Number.isNaN(end.getTime())) {
        end.setHours(23, 59, 59, 999);
        filter.submittedAt.$lte = end;
      }
    }
    if (Object.keys(filter.submittedAt).length === 0) {
      delete filter.submittedAt;
    }
  }

  const [nominations, totalRecords] = await Promise.all([
    Nomination.find(filter)
      .populate('awardId', 'title isActive')
      .populate('userId', 'name email mobile')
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

async function getNominationDetails(id) {
  const nomination = await Nomination.findById(id)
    .populate('awardId', 'title description eligibilityCriteria isActive')
    .populate('userId', 'name email mobile role createdAt')
    .populate('reviewedBy', 'name email');

  if (!nomination) {
    throw new AppError('Nomination not found', 404);
  }

  return nomination;
}

async function updateNominationStatus(id, adminId, { status, adminRemarks }) {
  const nomination = await Nomination.findById(id);
  if (!nomination) {
    throw new AppError('Nomination not found', 404);
  }

  if (nomination.status !== 'Pending') {
    throw new AppError(
      `Nomination has already been ${nomination.status.toLowerCase()} and cannot be modified`,
      422
    );
  }

  nomination.status = status;
  nomination.adminRemarks = adminRemarks !== undefined ? adminRemarks : '';
  nomination.reviewedAt = new Date();
  nomination.reviewedBy = adminId;

  await nomination.save();
  await nomination.populate([
    { path: 'awardId', select: 'title description eligibilityCriteria isActive' },
    { path: 'userId', select: 'name email mobile' },
    { path: 'reviewedBy', select: 'name email' },
  ]);

  return nomination;
}

async function getAllUsers(query) {
  const { page, limit, skip } = parsePagination(query);
  const match = { role: 'customer' };

  if (query.search && query.search.trim()) {
    const regex = new RegExp(escapeRegex(query.search.trim()), 'i');
    match.$or = [{ name: regex }, { email: regex }, { mobile: regex }];
  }

  const [users, totalRecords] = await Promise.all([
    User.aggregate([
      { $match: match },
      { $sort: { createdAt: -1 } },
      { $skip: skip },
      { $limit: limit },
      {
        $lookup: {
          from: 'nominations',
          localField: '_id',
          foreignField: 'userId',
          as: 'nominations',
        },
      },
      {
        $project: {
          name: 1,
          email: 1,
          mobile: 1,
          role: 1,
          createdAt: 1,
          updatedAt: 1,
          nominationCount: { $size: '$nominations' },
        },
      },
    ]),
    User.countDocuments(match),
  ]);

  return {
    users,
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

async function getUserDetails(userId) {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const nominationCount = await Nomination.countDocuments({ userId: user._id });

  return {
    ...user.toJSON(),
    nominationCount,
  };
}

async function getUserNominationsForAdmin(userId, query) {
  const user = await User.findById(userId).select('-password');
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const { page, limit, skip } = parsePagination(query);
  const filter = { userId: new mongoose.Types.ObjectId(userId) };

  const [nominations, totalRecords] = await Promise.all([
    Nomination.find(filter)
      .populate('awardId', 'title isActive')
      .sort({ submittedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Nomination.countDocuments(filter),
  ]);

  return {
    user,
    nominations,
    pagination: buildPaginationMeta(page, limit, totalRecords),
  };
}

module.exports = {
  getDashboardStats,
  getAllNominations,
  getNominationDetails,
  updateNominationStatus,
  getAllUsers,
  getUserDetails,
  getUserNominationsForAdmin,
};

